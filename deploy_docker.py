import paramiko
import os
import sys

# Configuration
VPS_IP = "72.61.139.58"
USERNAME = "root"
PASSWORD = "/yDVYzUrMWv@Qj#JpQv3"
LOCAL_PACKAGE_DIR = "."
REMOTE_DIR = "/var/www/energy-dashboard"

def create_ssh_client():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    try:
        client.connect(VPS_IP, username=USERNAME, password=PASSWORD)
        print(f"Connected to {VPS_IP}")
        return client
    except Exception as e:
        print(f"Failed to connect: {e}")
        sys.exit(1)

def ensure_remote_dir(sftp, remote_path):
    """Recursively create remote directory."""
    remote_path = remote_path.replace("\\", "/")
    dirs = remote_path.split("/")
    current_path = ""
    for part in dirs:
        if not part: continue
        current_path += "/" + part
        try:
            sftp.stat(current_path)
        except FileNotFoundError:
            print(f"Creating directory: {current_path}")
            sftp.mkdir(current_path)

def upload_files(sftp, local_path, remote_path):
    remote_path = remote_path.replace("\\", "/")
    ensure_remote_dir(sftp, remote_path)
    
    for root, dirs, files in os.walk(local_path):
        # Exclude node_modules and dist/build folders
        if 'node_modules' in dirs:
            dirs.remove('node_modules')
        if 'dist' in dirs:
            dirs.remove('dist')
        if '.git' in dirs:
            dirs.remove('.git')
            
        rel_path = os.path.relpath(root, local_path).replace("\\", "/")
        if rel_path == ".":
            current_remote_dir = remote_path
        else:
            current_remote_dir = f"{remote_path}/{rel_path}"
        
        ensure_remote_dir(sftp, current_remote_dir)
            
        for file in files:
            local_file = os.path.join(root, file)
            remote_file = f"{current_remote_dir}/{file}"
            print(f"Uploading {local_file} -> {remote_file}")
            sftp.put(local_file, remote_file)

def main():
    client = create_ssh_client()
    sftp = client.open_sftp()

    print(">>> Starting Docker Deployment...")

    # 1. Stop existing services (Systemd & Nginx)
    print(">>> Stopping existing services...")
    client.exec_command("systemctl stop energy-dashboard")
    client.exec_command("systemctl stop nginx")
    client.exec_command("systemctl disable energy-dashboard")
    client.exec_command("systemctl disable nginx")

    # 2. Upload Docker Files
    print(">>> Uploading Docker Configuration...")
    files_to_upload = [
        ("docker-compose.v2.yml", f"{REMOTE_DIR}/docker-compose.yml"),
        ("Dockerfile.backend", f"{REMOTE_DIR}/Dockerfile.backend"),
        ("Dockerfile.frontend", f"{REMOTE_DIR}/Dockerfile.frontend"),
        ("nginx-docker.conf", f"{REMOTE_DIR}/nginx-docker.conf")
    ]
    
    for local, remote in files_to_upload:
        print(f"Uploading {local} -> {remote}")
        sftp.put(local, remote)

    # 3. Upload Application Code
    print(">>> Uploading Application Code...")
    upload_files(sftp, os.path.join(LOCAL_PACKAGE_DIR, "backend"), f"{REMOTE_DIR}/backend")
    upload_files(sftp, os.path.join(LOCAL_PACKAGE_DIR, "frontend"), f"{REMOTE_DIR}/frontend")

    # 4. Run Docker Compose
    print(">>> Building and Starting Containers...")
    # Check if docker compose plugin is installed, otherwise use docker-compose
    stdin, stdout, stderr = client.exec_command("docker compose version")
    if stdout.channel.recv_exit_status() == 0:
        cmd = f"cd {REMOTE_DIR} && docker compose up -d --build"
    else:
        cmd = f"cd {REMOTE_DIR} && docker-compose up -d --build"
        
    print(f"Executing: {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd)
    
    # Stream output
    while True:
        line = stdout.readline()
        if not line: break
        print(line.strip())
    
    err = stderr.read().decode().strip()
    if err: print(f"STDERR: {err}")

    sftp.close()
    client.close()
    print(">>> Docker Deployment Complete!")

if __name__ == "__main__":
    main()

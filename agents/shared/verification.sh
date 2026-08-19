#!/bin/bash
# Zero-Trust Verification Utilities
# All operations verified independently before trust

# Function: Verify file exists and is readable
verify_file() {
    local file="$1"
    local description="${2:-file}"
    
    if [[ ! -f "$file" ]]; then
        echo "ERROR: $description '$file' does not exist" >&2
        return 1
    fi
    
    if [[ ! -r "$file" ]]; then
        echo "ERROR: $description '$file' is not readable" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify directory exists and is writable
verify_directory() {
    local dir="$1"
    local description="${2:-directory}"
    
    if [[ ! -d "$dir" ]]; then
        echo "ERROR: $description '$dir' does not exist" >&2
        return 1
    fi
    
    if [[ ! -w "$dir" ]]; then
        echo "ERROR: $description '$dir' is not writable" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify command exists and is executable
verify_command() {
    local cmd="$1"
    local description="${2:-command}"
    
    if ! command -v "$cmd" &> /dev/null; then
        echo "ERROR: $description '$cmd' is not installed or not in PATH" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify service is running
verify_service() {
    local service="$1"
    
    if ! systemctl is-active --quiet "$service"; then
        echo "ERROR: Service '$service' is not running" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify API endpoint is responding
verify_api_endpoint() {
    local url="$1"
    local timeout="${2:-10}"
    
    if ! curl -f -s -m "$timeout" "$url" > /dev/null 2>&1; then
        echo "ERROR: API endpoint '$url' is not responding" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify port is open and listening
verify_port() {
    local port="$1"
    local host="${2:-127.0.0.1}"
    
    if ! nc -z "$host" "$port" 2>/dev/null; then
        echo "ERROR: Port $port on $host is not open or not listening" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify file permissions
verify_permissions() {
    local file="$1"
    local expected_mode="${2:-644}"
    
    if [[ ! -f "$file" ]]; then
        echo "ERROR: File '$file' does not exist" >&2
        return 1
    fi
    
    local current_mode=$(stat -f "%OLp" "$file" 2>/dev/null || stat -c "%a" "$file" 2>/dev/null)
    
    if [[ "$current_mode" != "$expected_mode" ]]; then
        echo "WARN: File '$file' permissions ($current_mode) differ from expected ($expected_mode)" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify string is not empty
verify_not_empty() {
    local value="$1"
    local description="${2:-value}"
    
    if [[ -z "$value" ]]; then
        echo "ERROR: $description is empty" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify integer value
verify_integer() {
    local value="$1"
    local description="${2:-value}"
    
    if ! [[ "$value" =~ ^[0-9]+$ ]]; then
        echo "ERROR: $description '$value' is not a valid integer" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify email format
verify_email() {
    local email="$1"
    
    if ! [[ "$email" =~ ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$ ]]; then
        echo "ERROR: '$email' is not a valid email address" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify IP address format
verify_ip() {
    local ip="$1"
    
    if ! [[ "$ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]; then
        echo "ERROR: '$ip' is not a valid IP address" >&2
        return 1
    fi
    
    # Verify each octet is 0-255
    IFS='.' read -ra ADDR <<< "$ip"
    for i in "${ADDR[@]}"; do
        if [[ $i -gt 255 ]]; then
            echo "ERROR: '$ip' contains invalid octet: $i" >&2
            return 1
        fi
    done
    
    return 0
}

# Function: Verify SSH connection to host
verify_ssh() {
    local host="$1"
    local user="${2:-root}"
    
    if ! ssh -o ConnectTimeout=5 -o BatchMode=yes "$user@$host" exit 2>/dev/null; then
        echo "ERROR: Cannot SSH to $user@$host" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify git repository status
verify_git_repo() {
    local repo_path="$1"
    
    if [[ ! -d "$repo_path/.git" ]]; then
        echo "ERROR: '$repo_path' is not a git repository" >&2
        return 1
    fi
    
    if ! git -C "$repo_path" rev-parse --git-dir > /dev/null 2>&1; then
        echo "ERROR: Git repository '$repo_path' is corrupted" >&2
        return 1
    fi
    
    return 0
}

# Function: Verify backup file integrity
verify_backup() {
    local backup_file="$1"
    
    if [[ ! -f "$backup_file" ]]; then
        echo "ERROR: Backup file '$backup_file' does not exist" >&2
        return 1
    fi
    
    # Verify it's a valid tar archive
    if ! tar -tzf "$backup_file" > /dev/null 2>&1; then
        echo "ERROR: Backup file '$backup_file' is not a valid tar archive" >&2
        return 1
    fi
    
    return 0
}

# Export all functions for use in agent scripts
export -f verify_file verify_directory verify_command verify_service verify_api_endpoint
export -f verify_port verify_permissions verify_not_empty verify_integer verify_email
export -f verify_ip verify_ssh verify_git_repo verify_backup


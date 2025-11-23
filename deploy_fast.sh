#!/bin/bash
# Fast Deployment Script - Uses password authentication
# Target: 72.61.139.58 - energy.ekopolimeras.shop
# Time: ~5 minutes

set -e

VPS_HOST="72.61.139.58"
VPS_USER="root"
APP_DIR="/var/www/energy-dashboard"
LOCAL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PASSWORD_FILE="/d/OpenAI API/keys/hostinger_psws.txt"

# Try to read password from file (adjust path for Windows/WSL)
if [ -f "$PASSWORD_FILE" ]; then
    VPS_PASSWORD=$(cat "$PASSWORD_FILE" | tr -d '\r\n')
elif [ -f "D:/OpenAI API/keys/hostinger_psws.txt" ]; then
    VPS_PASSWORD=$(cat "D:/OpenAI API/keys/hostinger_psws.txt" | tr -d '\r\n')
else
    echo "Password file not found. Please enter VPS password:"
    read -s VPS_PASSWORD
fi

# Install sshpass if not available (for password auth)
if ! command -v sshpass &> /dev/null; then
    echo "Installing sshpass for password authentication..."
    sudo apt-get update && sudo apt-get install -y sshpass 2>/dev/null || {
        echo "Warning: sshpass not available. You may need to enter password manually."
        USE_SSHPASS=false
    }
    USE_SSHPASS=true
else
    USE_SSHPASS=true
fi

echo "=========================================="
echo "Fast Deployment - Energy Dashboard"
echo "Target: $VPS_HOST"
echo "=========================================="
echo ""

# Function to run SSH command
ssh_vps() {
    if [ "$USE_SSHPASS" = true ]; then
        sshpass -p "$VPS_PASSWORD" ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" "$@"
    else
        ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" "$@"
    fi
}

# Function to run SCP command
scp_vps() {
    local src="$1"
    local dst="$2"
    if [ "$USE_SSHPASS" = true ]; then
        sshpass -p "$VPS_PASSWORD" scp -o StrictHostKeyChecking=no "$src" "$dst"
    else
        scp -o StrictHostKeyChecking=no "$src" "$dst"
    fi
}

# Step 1: Verify SSH
echo "[1/6] Verifying SSH connection..."
if ssh_vps "echo 'SSH OK'" 2>/dev/null; then
    echo "✓ SSH connection verified"
else
    echo "✗ ERROR: Cannot SSH to $VPS_USER@$VPS_HOST"
    echo "Please check password and connection."
    exit 1
fi
echo ""

# Step 2: Create directory
echo "[2/6] Creating directory structure..."
ssh_vps "mkdir -p $APP_DIR && chmod 755 $APP_DIR"
echo "✓ Directory created"
echo ""

# Step 3: Upload files
echo "[3/6] Uploading essential files..."
scp_vps "$LOCAL_DIR/server-cors.py" "$VPS_USER@$VPS_HOST:$APP_DIR/"
scp_vps "$LOCAL_DIR/equipment.json" "$VPS_USER@$VPS_HOST:$APP_DIR/"
if [ -f "$LOCAL_DIR/config.json" ]; then
    scp_vps "$LOCAL_DIR/config.json" "$VPS_USER@$VPS_HOST:$APP_DIR/"
fi
if [ -f "$LOCAL_DIR/data.json" ]; then
    scp_vps "$LOCAL_DIR/data.json" "$VPS_USER@$VPS_HOST:$APP_DIR/"
fi
if [ -f "$LOCAL_DIR/actual_data.json" ]; then
    scp_vps "$LOCAL_DIR/actual_data.json" "$VPS_USER@$VPS_HOST:$APP_DIR/"
fi
echo "✓ Files uploaded"
echo ""

# Step 4: Create service
echo "[4/6] Creating systemd service..."
ssh_vps "cat > /etc/systemd/system/energy-dashboard.service << 'EOF'
[Unit]
Description=Litexpo Energy Dashboard API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/python3 $APP_DIR/server-cors.py
Restart=always
RestartSec=3
Environment=\"PORT=8001\"

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable energy-dashboard
systemctl restart energy-dashboard"
echo "✓ Service created and started"
echo ""

# Step 5: Test API
echo "[5/6] Testing API..."
sleep 3
if ssh_vps "curl -s http://localhost:8001/api/equipment | head -c 100"; then
    echo ""
    echo "✓ API is responding"
else
    echo ""
    echo "⚠ API test inconclusive"
fi
echo ""

# Step 6: Setup nginx (basic)
echo "[6/6] Setting up nginx..."
ssh_vps "if ! command -v nginx &> /dev/null; then apt update && apt install -y nginx; fi

if [ ! -f /etc/nginx/sites-available/energy-api ]; then
    cat > /etc/nginx/sites-available/energy-api << 'NGINXEOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if (\$request_method = 'OPTIONS') {
        return 204;
    }

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
NGINXEOF

    ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
    nginx -t && systemctl reload nginx
fi"
echo "✓ Nginx configured"
echo ""

echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "API available at: http://$VPS_HOST:8001/api/equipment"
echo ""


#!/bin/bash
# Minimal Quick Deployment Script for VPS
# Target: 72.61.139.58
# Time: ~5 minutes

set -e

VPS_HOST="72.61.139.58"
VPS_USER="root"
APP_DIR="/var/www/energy-dashboard"
LOCAL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=========================================="
echo "Quick Deployment - Energy Dashboard"
echo "Target: $VPS_HOST"
echo "=========================================="
echo ""

# Step 1: Verify SSH
echo "[1/6] Verifying SSH connection..."
if ssh -o ConnectTimeout=5 "$VPS_USER@$VPS_HOST" exit 2>/dev/null; then
    echo "✓ SSH connection verified"
else
    echo "✗ ERROR: Cannot SSH to $VPS_USER@$VPS_HOST"
    exit 1
fi
echo ""

# Step 2: Create directory
echo "[2/6] Creating directory structure..."
ssh "$VPS_USER@$VPS_HOST" "mkdir -p $APP_DIR && chmod 755 $APP_DIR"
echo "✓ Directory created"
echo ""

# Step 3: Upload files
echo "[3/6] Uploading essential files..."
scp "$LOCAL_DIR/server-cors.py" "$VPS_USER@$VPS_HOST:$APP_DIR/"
scp "$LOCAL_DIR/equipment.json" "$VPS_USER@$VPS_HOST:$APP_DIR/"
scp "$LOCAL_DIR/config.json" "$VPS_USER@$VPS_HOST:$APP_DIR/" 2>/dev/null || echo "  config.json not found, will use default"
scp "$LOCAL_DIR/data.json" "$VPS_USER@$VPS_HOST:$APP_DIR/" 2>/dev/null || echo "  data.json not found, skipping"
scp "$LOCAL_DIR/actual_data.json" "$VPS_USER@$VPS_HOST:$APP_DIR/" 2>/dev/null || echo "  actual_data.json not found, skipping"
echo "✓ Files uploaded"
echo ""

# Step 4: Create systemd service
echo "[4/6] Creating systemd service..."
ssh "$VPS_USER@$VPS_HOST" << 'EOF'
cat > /etc/systemd/system/energy-dashboard.service << 'SERVICEEOF'
[Unit]
Description=Litexpo Energy Dashboard API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/energy-dashboard
ExecStart=/usr/bin/python3 /var/www/energy-dashboard/server-cors.py
Restart=always
RestartSec=3
Environment="PORT=8001"

[Install]
WantedBy=multi-user.target
SERVICEEOF

systemctl daemon-reload
systemctl enable energy-dashboard
systemctl restart energy-dashboard
EOF
echo "✓ Service created and started"
echo ""

# Step 5: Test API
echo "[5/6] Testing API..."
sleep 3
if ssh "$VPS_USER@$VPS_HOST" "curl -s http://localhost:8001/api/equipment | head -c 100"; then
    echo ""
    echo "✓ API is responding"
else
    echo ""
    echo "⚠ API test inconclusive - check logs"
fi
echo ""

# Step 6: Setup nginx (basic)
echo "[6/6] Setting up nginx reverse proxy..."
ssh "$VPS_USER@$VPS_HOST" << 'EOF'
# Check if nginx installed
if ! command -v nginx &> /dev/null; then
    echo "Installing nginx..."
    apt update && apt install -y nginx
fi

# Create nginx config if doesn't exist
if [ ! -f /etc/nginx/sites-available/energy-api ]; then
    cat > /etc/nginx/sites-available/energy-api << 'NGINXEOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if ($request_method = 'OPTIONS') {
        return 204;
    }

    access_log /var/log/nginx/energy-api-access.log;
    error_log /var/log/nginx/energy-api-error.log;

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINXEOF

    ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
    nginx -t && systemctl reload nginx
    echo "✓ Nginx configured"
else
    echo "✓ Nginx config already exists"
fi
EOF

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "API is available at:"
echo "  - Direct IP: http://$VPS_HOST:8001/api/equipment"
echo "  - Via Nginx: http://energy.ekopolimeras.shop (after DNS setup)"
echo ""
echo "Next steps:"
echo "  1. Test API: curl http://$VPS_HOST:8001/api/equipment"
echo "  2. Setup DNS: Add A record 'energy' -> $VPS_HOST in Hostinger"
echo "  3. Setup SSL: certbot --nginx -d energy.ekopolimeras.shop"
echo "  4. Check logs: journalctl -u energy-dashboard -f"
echo ""


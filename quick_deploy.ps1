# Quick Deployment Script - Energy Dashboard to VPS
# Target: 72.61.139.58 - energy.ekopolimeras.shop
# Time: ~10 minutes

$VPS_HOST = "72.61.139.58"
$VPS_USER = "root"
$APP_DIR = "/var/www/energy-dashboard"
$LOCAL_DIR = "D:\Sales Automation\Litexpo Energy\planb\viz"

Write-Host "=========================================" -ForegroundColor Green
Write-Host "Quick Deployment - Energy Dashboard" -ForegroundColor Green
Write-Host "Target: $VPS_HOST" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Step 1: Verify SSH connection
Write-Host "[1/7] Verifying SSH connection..." -ForegroundColor Yellow
$testConnection = ssh -o ConnectTimeout=5 -o BatchMode=yes "$VPS_USER@$VPS_HOST" exit 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Cannot SSH to $VPS_USER@$VPS_HOST" -ForegroundColor Red
    Write-Host "Please ensure SSH access is configured." -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ SSH connection verified" -ForegroundColor Green
Write-Host ""

# Step 2: Create directory structure on VPS
Write-Host "[2/7] Creating directory structure on VPS..." -ForegroundColor Yellow
ssh "$VPS_USER@$VPS_HOST" "mkdir -p $APP_DIR && chmod 755 $APP_DIR"
Write-Host "✓ Directory structure created" -ForegroundColor Green
Write-Host ""

# Step 3: Upload essential files
Write-Host "[3/7] Uploading essential files..." -ForegroundColor Yellow

$filesToUpload = @(
    "server-cors.py",
    "equipment.json",
    "config.json",
    "actual_data.json",
    "data.json",
    "detailed_data.json"
)

foreach ($file in $filesToUpload) {
    $localFile = Join-Path $LOCAL_DIR $file
    if (Test-Path $localFile) {
        Write-Host "  Uploading $file..." -ForegroundColor Cyan
        scp $localFile "${VPS_USER}@${VPS_HOST}:${APP_DIR}/"
    } else {
        Write-Host "  WARNING: $file not found, skipping..." -ForegroundColor Yellow
    }
}
Write-Host "✓ Files uploaded" -ForegroundColor Green
Write-Host ""

# Step 4: Create systemd service
Write-Host "[4/7] Creating systemd service..." -ForegroundColor Yellow

$serviceContent = @"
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
Environment="PORT=8001"

[Install]
WantedBy=multi-user.target
"@

# Create service file on VPS
ssh "$VPS_USER@$VPS_HOST" @"
cat > /etc/systemd/system/energy-dashboard.service << 'SERVICEEOF'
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
Environment="PORT=8001"

[Install]
WantedBy=multi-user.target
SERVICEEOF
"@

ssh "$VPS_USER@$VPS_HOST" "systemctl daemon-reload && systemctl enable energy-dashboard && systemctl restart energy-dashboard"
Write-Host "✓ Systemd service created and started" -ForegroundColor Green
Write-Host ""

# Step 5: Check service status
Write-Host "[5/7] Checking service status..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
$status = ssh "$VPS_USER@$VPS_HOST" "systemctl status energy-dashboard --no-pager -l | head -10"
Write-Host $status
Write-Host ""

# Step 6: Test API endpoint
Write-Host "[6/7] Testing API endpoint..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
$testResult = ssh "$VPS_USER@$VPS_HOST" "curl -s http://localhost:8001/api/equipment | head -c 100"
if ($testResult) {
    Write-Host "✓ API is responding" -ForegroundColor Green
    Write-Host "  Response preview: $($testResult.Substring(0, [Math]::Min(50, $testResult.Length)))..." -ForegroundColor Cyan
} else {
    Write-Host "⚠ API test inconclusive - check logs manually" -ForegroundColor Yellow
}
Write-Host ""

# Step 7: Setup nginx (if not already done)
Write-Host "[7/7] Setting up nginx reverse proxy..." -ForegroundColor Yellow
Write-Host "Checking if nginx is installed..." -ForegroundColor Cyan

$nginxInstalled = ssh "$VPS_USER@$VPS_HOST" "which nginx"
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Nginx is installed" -ForegroundColor Green
    
    # Check if config already exists
    $configExists = ssh "$VPS_USER@$VPS_HOST" "test -f /etc/nginx/sites-available/energy-api && echo 'exists'"
    if ($configExists -notmatch "exists") {
        Write-Host "Creating nginx configuration..." -ForegroundColor Cyan
        
        ssh "$VPS_USER@$VPS_HOST" @"
cat > /etc/nginx/sites-available/energy-api << 'NGINXEOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if (\$request_method = 'OPTIONS') {
        return 204;
    }

    access_log /var/log/nginx/energy-api-access.log;
    error_log /var/log/nginx/energy-api-error.log;

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGINXEOF
"@

        ssh "$VPS_USER@$VPS_HOST" "ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx"
        Write-Host "✓ Nginx configured and reloaded" -ForegroundColor Green
    } else {
        Write-Host "✓ Nginx config already exists" -ForegroundColor Green
    }
} else {
    Write-Host "⚠ Nginx not installed - installing now..." -ForegroundColor Yellow
    ssh "$VPS_USER@$VPS_HOST" "apt update && apt install -y nginx"
    
    # Create config after installation
    ssh "$VPS_USER@$VPS_HOST" @"
cat > /etc/nginx/sites-available/energy-api << 'NGINXEOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if (\$request_method = 'OPTIONS') {
        return 204;
    }

    access_log /var/log/nginx/energy-api-access.log;
    error_log /var/log/nginx/energy-api-error.log;

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGINXEOF
"@
    
    ssh "$VPS_USER@$VPS_HOST" "ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/ && nginx -t && systemctl restart nginx"
    Write-Host "✓ Nginx installed and configured" -ForegroundColor Green
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Test API: curl http://$VPS_HOST:8001/api/equipment" -ForegroundColor Cyan
Write-Host "2. Setup DNS: Add A record 'energy' -> $VPS_HOST in Hostinger" -ForegroundColor Cyan
Write-Host "3. Setup SSL: ssh $VPS_USER@$VPS_HOST 'certbot --nginx -d energy.ekopolimeras.shop'" -ForegroundColor Cyan
Write-Host "4. Check logs: ssh $VPS_USER@$VPS_HOST 'journalctl -u energy-dashboard -f'" -ForegroundColor Cyan
Write-Host ""
Write-Host "API will be available at: http://$VPS_HOST:8001 (until DNS configured)" -ForegroundColor Green
Write-Host "Once DNS configured: https://energy.ekopolimeras.shop" -ForegroundColor Green
Write-Host ""


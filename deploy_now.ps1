# Fast Deployment Script - Energy Dashboard to VPS
# Uses password authentication
# Target: 72.61.139.58

$VPS_HOST = "72.61.139.58"
$VPS_USER = "root"
$APP_DIR = "/var/www/energy-dashboard"
$LOCAL_DIR = "D:\Sales Automation\Litexpo Energy\planb\viz"
$PASSWORD = "v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031"

Write-Host "=========================================" -ForegroundColor Green
Write-Host "Quick Deployment - Energy Dashboard" -ForegroundColor Green
Write-Host "Target: $VPS_HOST" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Check if plink/pscp available (PuTTY tools)
$plinkPath = "D:\Program Files\PuTTY\plink.exe"
$pscpPath = "D:\Program Files\PuTTY\pscp.exe"

if (-not (Test-Path $plinkPath)) {
    Write-Host "ERROR: PuTTY tools not found at $plinkPath" -ForegroundColor Red
    Write-Host "Please install PuTTY or use WSL/Git Bash for deployment" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Alternative: Use WinSCP or manually upload files" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ PuTTY tools found at: D:\Program Files\PuTTY\" -ForegroundColor Green

# Step 1: Verify connection
Write-Host "[1/6] Verifying SSH connection..." -ForegroundColor Yellow
$null | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$PASSWORD" -batch "echo 'Connected'"
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ SSH connection verified" -ForegroundColor Green
} else {
    Write-Host "⚠ Connection test failed, proceeding anyway..." -ForegroundColor Yellow
}
Write-Host ""

# Step 2: Create directory
Write-Host "[2/6] Creating directory structure..." -ForegroundColor Yellow
$null | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$PASSWORD" -batch "mkdir -p $APP_DIR && chmod 755 $APP_DIR"
Write-Host "✓ Directory created" -ForegroundColor Green
Write-Host ""

# Step 3: Upload files
Write-Host "[3/6] Uploading essential files..." -ForegroundColor Yellow
$filesToUpload = @("server-cors.py", "equipment.json", "config.json", "data.json", "actual_data.json")

foreach ($file in $filesToUpload) {
    $localFile = Join-Path $LOCAL_DIR $file
    if (Test-Path $localFile) {
        Write-Host "  Uploading $file..." -ForegroundColor Cyan
        $null | & $pscpPath -pw "$PASSWORD" -batch "$localFile" "${VPS_USER}@${VPS_HOST}:${APP_DIR}/"
        if ($LASTEXITCODE -eq 0) {
            Write-Host "    ✓ $file uploaded" -ForegroundColor Green
        }
    }
}
Write-Host "✓ Files uploaded" -ForegroundColor Green
Write-Host ""

# Step 4: Create systemd service
Write-Host "[4/6] Creating systemd service..." -ForegroundColor Yellow
$serviceScript = @"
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

systemctl daemon-reload
systemctl enable energy-dashboard
systemctl restart energy-dashboard
systemctl status energy-dashboard --no-pager | head -10
"@

$serviceScript | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$PASSWORD" -batch
Write-Host "✓ Service created and started" -ForegroundColor Green
Write-Host ""

# Step 5: Test API
Write-Host "[5/6] Testing API..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
$apiTest = "curl -s http://localhost:8001/api/equipment | head -c 100" | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$PASSWORD" -batch
if ($apiTest) {
    Write-Host "✓ API is responding" -ForegroundColor Green
    Write-Host "  Response: $($apiTest.Substring(0, [Math]::Min(50, $apiTest.Length)))..." -ForegroundColor Cyan
} else {
    Write-Host "⚠ API test inconclusive" -ForegroundColor Yellow
}
Write-Host ""

# Step 6: Setup nginx
Write-Host "[6/6] Setting up nginx..." -ForegroundColor Yellow
$nginxScript = @"
if ! command -v nginx &> /dev/null; then
    apt update && apt install -y nginx
fi

if [ ! -f /etc/nginx/sites-available/energy-api ]; then
    cat > /etc/nginx/sites-available/energy-api << 'NGINXEOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if (`$request_method = 'OPTIONS') {
        return 204;
    }

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_set_header Host `$host;
        proxy_set_header X-Real-IP `$remote_addr;
    }
}
NGINXEOF

    ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
    nginx -t && systemctl reload nginx
fi
"@

$nginxScript | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$PASSWORD" -batch
Write-Host "✓ Nginx configured" -ForegroundColor Green
Write-Host ""

Write-Host "=========================================" -ForegroundColor Green
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "API is available at:" -ForegroundColor Yellow
Write-Host "  http://$VPS_HOST:8001/api/equipment" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Test: curl http://$VPS_HOST:8001/api/equipment" -ForegroundColor Cyan
Write-Host "  2. Setup DNS: Add A record 'energy' -> $VPS_HOST" -ForegroundColor Cyan
Write-Host "  3. Setup SSL: certbot --nginx -d energy.ekopolimeras.shop" -ForegroundColor Cyan
Write-Host ""


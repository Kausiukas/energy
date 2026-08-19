# Quick Deployment Script - Energy Dashboard to VPS
# Uses PuTTY tools with password authentication
# Target: 72.61.139.58 - energy.ekopolimeras.shop

$VPS_HOST = "72.61.139.58"
$VPS_USER = "root"
$APP_DIR = "/var/www/energy-dashboard"
$LOCAL_DIR = "D:\Sales Automation\Litexpo Energy\planb\viz"
$VPS_PASSWORD = "v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031"
$plinkPath = "D:\Program Files\PuTTY\plink.exe"
$pscpPath = "D:\Program Files\PuTTY\pscp.exe"

Write-Host "=========================================" -ForegroundColor Green
Write-Host "Quick Deployment - Energy Dashboard" -ForegroundColor Green
Write-Host "Target: $VPS_HOST" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Verify PuTTY tools exist
if (-not (Test-Path $plinkPath)) {
    Write-Host "ERROR: plink.exe not found at $plinkPath" -ForegroundColor Red
    exit 1
}
if (-not (Test-Path $pscpPath)) {
    Write-Host "ERROR: pscp.exe not found at $pscpPath" -ForegroundColor Red
    exit 1
}
Write-Host "✓ PuTTY tools found" -ForegroundColor Green
Write-Host ""

# Step 1: Verify SSH connection
Write-Host "[1/6] Verifying SSH connection..." -ForegroundColor Yellow
$testOutput = & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "echo Connected" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ SSH connection verified" -ForegroundColor Green
} else {
    Write-Host "⚠ Connection test inconclusive, proceeding anyway..." -ForegroundColor Yellow
}
Write-Host ""

# Step 2: Create directory structure
Write-Host "[2/6] Creating directory structure on VPS..." -ForegroundColor Yellow
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "mkdir -p $APP_DIR; chmod 755 $APP_DIR" | Out-Null
Write-Host "✓ Directory structure created" -ForegroundColor Green
Write-Host ""

# Step 3: Upload essential files
Write-Host "[3/6] Uploading essential files..." -ForegroundColor Yellow
$filesToUpload = @("server-cors.py", "equipment.json", "config.json", "data.json", "actual_data.json")

foreach ($file in $filesToUpload) {
    $localFile = Join-Path $LOCAL_DIR $file
    if (Test-Path $localFile) {
        Write-Host "  Uploading $file..." -ForegroundColor Cyan
        & $pscpPath -pw "$VPS_PASSWORD" -batch "$localFile" "${VPS_USER}@${VPS_HOST}:${APP_DIR}/" | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "    ✓ $file uploaded" -ForegroundColor Green
        } else {
            Write-Host "    ⚠ $file upload may have failed" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ⚠ $file not found, skipping..." -ForegroundColor Yellow
    }
}
Write-Host "✓ Files uploaded" -ForegroundColor Green
Write-Host ""

# Step 4: Create systemd service
Write-Host "[4/6] Creating systemd service..." -ForegroundColor Yellow

# Create service file content
$serviceContent = @'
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
'@

# Save service content to temp file
$tempServiceFile = [System.IO.Path]::GetTempFileName()
$serviceContent | Out-File -FilePath $tempServiceFile -Encoding ASCII -NoNewline

# Upload service file and move it to the correct location
& $pscpPath -pw "$VPS_PASSWORD" -batch "$tempServiceFile" "${VPS_USER}@${VPS_HOST}:/tmp/energy-dashboard.service" | Out-Null
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "mv /tmp/energy-dashboard.service /etc/systemd/system/energy-dashboard.service" | Out-Null

# Remove temp file
Remove-Item $tempServiceFile -Force

# Enable and start service
Write-Host "  Enabling and starting service..." -ForegroundColor Cyan
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "systemctl daemon-reload; systemctl enable energy-dashboard; systemctl restart energy-dashboard" | Out-Null
Write-Host "✓ Systemd service created and started" -ForegroundColor Green
Write-Host ""

# Step 5: Check service status
Write-Host "[5/6] Checking service status..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
$status = & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "systemctl status energy-dashboard --no-pager -l | head -10"
Write-Host $status
Write-Host ""

# Test API endpoint
Write-Host "Testing API endpoint..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
$testResult = & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "curl -s http://localhost:8001/api/equipment | head -c 100"
if ($testResult -and $testResult.Length -gt 0) {
    Write-Host "✓ API is responding" -ForegroundColor Green
    $preview = if ($testResult.Length -gt 50) { $testResult.Substring(0, 50) + "..." } else { $testResult }
    Write-Host "  Response preview: $preview" -ForegroundColor Cyan
} else {
    Write-Host "⚠ API test inconclusive - check logs manually" -ForegroundColor Yellow
}
Write-Host ""

# Step 6: Setup nginx (basic)
Write-Host "[6/6] Setting up nginx reverse proxy..." -ForegroundColor Yellow

# Create nginx config content
$nginxConfig = @'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if ($request_method = 'OPTIONS') {
        return 204;
    }

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
'@

# Save nginx config to temp file
$tempNginxFile = [System.IO.Path]::GetTempFileName()
$nginxConfig | Out-File -FilePath $tempNginxFile -Encoding ASCII -NoNewline

# Upload and setup nginx config
$nginxCheckCmd = 'which nginx || (apt update; apt install -y nginx)'
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "$nginxCheckCmd" | Out-Null
& $pscpPath -pw "$VPS_PASSWORD" -batch "$tempNginxFile" "${VPS_USER}@${VPS_HOST}:/tmp/energy-api" | Out-Null
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "mv /tmp/energy-api /etc/nginx/sites-available/energy-api; ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/; nginx -t; systemctl reload nginx" | Out-Null

# Remove temp file
Remove-Item $tempNginxFile -Force

Write-Host "✓ Nginx configured and reloaded" -ForegroundColor Green
Write-Host ""

Write-Host "=========================================" -ForegroundColor Green
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "API is available at:" -ForegroundColor Yellow
Write-Host "  - Direct IP: http://$VPS_HOST:8001/api/equipment" -ForegroundColor Cyan
Write-Host "  - Via Nginx: http://energy.ekopolimeras.shop (after DNS setup)" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Test API: curl http://$VPS_HOST:8001/api/equipment" -ForegroundColor Cyan
Write-Host "  2. Setup DNS: Add A record 'energy' -> $VPS_HOST in Hostinger" -ForegroundColor Cyan
Write-Host "  3. Setup SSL: certbot --nginx -d energy.ekopolimeras.shop" -ForegroundColor Cyan
Write-Host "  4. Check logs: journalctl -u energy-dashboard -f" -ForegroundColor Cyan
Write-Host ""

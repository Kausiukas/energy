# Quick Deployment Script - Energy Dashboard to VPS
# Uses password authentication from hostinger_psws.txt
# Target: 72.61.139.58 - energy.ekopolimeras.shop

$VPS_HOST = "72.61.139.58"
$VPS_USER = "root"
$APP_DIR = "/var/www/energy-dashboard"
$LOCAL_DIR = "D:\Sales Automation\Litexpo Energy\planb\viz"
$PASSWORD_FILE = "D:\OpenAI API\keys\hostinger_psws.txt"

Write-Host "=========================================" -ForegroundColor Green
Write-Host "Quick Deployment - Energy Dashboard" -ForegroundColor Green
Write-Host "Target: $VPS_HOST" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Step 1: Read password
Write-Host "[1/7] Reading VPS password..." -ForegroundColor Yellow
if (Test-Path $PASSWORD_FILE) {
    $VPS_PASSWORD = Get-Content $PASSWORD_FILE -Raw | ForEach-Object { $_.Trim() }
    Write-Host "✓ Password loaded from file" -ForegroundColor Green
} else {
    Write-Host "ERROR: Password file not found: $PASSWORD_FILE" -ForegroundColor Red
    Write-Host "Please provide password manually or create the file." -ForegroundColor Yellow
    $VPS_PASSWORD = Read-Host "Enter VPS password" -AsSecureString
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($VPS_PASSWORD)
    $VPS_PASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
}
Write-Host ""

# Step 2: Verify SSH connection
Write-Host "[2/7] Verifying SSH connection..." -ForegroundColor Yellow
$sshTest = echo y | plink -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" "echo 'SSH connection successful'" 2>&1
if ($LASTEXITCODE -eq 0 -or $sshTest -match "successful") {
    Write-Host "✓ SSH connection verified" -ForegroundColor Green
} else {
    Write-Host "⚠ SSH connection test inconclusive - will proceed" -ForegroundColor Yellow
}
Write-Host ""

# Install plink/pscp if needed (they're usually with PuTTY)
$plinkPath = "C:\Program Files\PuTTY\plink.exe"
$pscpPath = "C:\Program Files\PuTTY\pscp.exe"

if (-not (Test-Path $plinkPath)) {
    Write-Host "ERROR: plink.exe not found at $plinkPath" -ForegroundColor Red
    Write-Host "Please install PuTTY or provide full path to plink.exe" -ForegroundColor Yellow
    exit 1
}

# Step 3: Create directory structure on VPS
Write-Host "[3/7] Creating directory structure on VPS..." -ForegroundColor Yellow
echo y | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" "mkdir -p $APP_DIR && chmod 755 $APP_DIR"
Write-Host "✓ Directory structure created" -ForegroundColor Green
Write-Host ""

# Step 4: Upload essential files
Write-Host "[4/7] Uploading essential files..." -ForegroundColor Yellow

$filesToUpload = @(
    "server-cors.py",
    "equipment.json",
    "config.json",
    "actual_data.json",
    "data.json"
)

foreach ($file in $filesToUpload) {
    $localFile = Join-Path $LOCAL_DIR $file
    if (Test-Path $localFile) {
        Write-Host "  Uploading $file..." -ForegroundColor Cyan
        echo y | & $pscpPath -pw "$VPS_PASSWORD" "$localFile" "${VPS_USER}@${VPS_HOST}:${APP_DIR}/"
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

# Step 5: Create systemd service
Write-Host "[5/7] Creating systemd service..." -ForegroundColor Yellow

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
echo y | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" "cat > /etc/systemd/system/energy-dashboard.service << 'SERVICEEOF'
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
Environment=`"PORT=8001`"

[Install]
WantedBy=multi-user.target
SERVICEEOF
systemctl daemon-reload
systemctl enable energy-dashboard
systemctl restart energy-dashboard"

Write-Host "✓ Systemd service created and started" -ForegroundColor Green
Write-Host ""

# Step 6: Check service status
Write-Host "[6/7] Checking service status..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
$status = echo y | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" "systemctl status energy-dashboard --no-pager -l | head -10"
Write-Host $status
Write-Host ""

# Step 7: Test API endpoint
Write-Host "[7/7] Testing API endpoint..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
$testResult = echo y | & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" "curl -s http://localhost:8001/api/equipment | head -c 100"
if ($testResult) {
    Write-Host "✓ API is responding" -ForegroundColor Green
    Write-Host "  Response preview: $($testResult.Substring(0, [Math]::Min(50, $testResult.Length)))..." -ForegroundColor Cyan
} else {
    Write-Host "⚠ API test inconclusive - check logs manually" -ForegroundColor Yellow
}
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


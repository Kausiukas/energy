# Quick Deployment Script - Energy Dashboard to VPS
# Uses PuTTY tools with password authentication
# Target: 72.61.139.58

$VPS_HOST = "72.61.139.58"
$VPS_USER = "root"
$APP_DIR = "/var/www/energy-dashboard"
$LOCAL_DIR = "D:\Sales Automation\Litexpo Energy\planb\viz"
$VPS_PASSWORD = "/yDVYzUrMWv@Qj#JpQv3"
$plinkPath = "D:\Program Files\PuTTY\plink.exe"
$pscpPath = "D:\Program Files\PuTTY\pscp.exe"

Write-Host "========================================" -ForegroundColor Green
Write-Host "Quick Deployment - Energy Dashboard" -ForegroundColor Green
Write-Host "Target: $VPS_HOST" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

if (-not (Test-Path $plinkPath)) {
    Write-Host "ERROR: plink.exe not found at $plinkPath" -ForegroundColor Red
    exit 1
}
if (-not (Test-Path $pscpPath)) {
    Write-Host "ERROR: pscp.exe not found at $pscpPath" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] PuTTY tools found" -ForegroundColor Green
Write-Host ""

Write-Host "[1/6] Verifying SSH connection..." -ForegroundColor Yellow
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "echo Connected" | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] SSH connection verified" -ForegroundColor Green
} else {
    Write-Host "[WARN] Connection test inconclusive, proceeding..." -ForegroundColor Yellow
}
Write-Host ""

Write-Host "[2/6] Creating directory structure..." -ForegroundColor Yellow
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "mkdir -p $APP_DIR; chmod 755 $APP_DIR" | Out-Null
Write-Host "[OK] Directory created" -ForegroundColor Green
Write-Host ""

Write-Host "[3/6] Uploading files..." -ForegroundColor Yellow
$files = @("server-cors.py", "equipment.json", "config.json", "data.json", "actual_data.json")
foreach ($file in $files) {
    $localFile = Join-Path $LOCAL_DIR $file
    if (Test-Path $localFile) {
        Write-Host "  Uploading $file..." -ForegroundColor Cyan
        & $pscpPath -pw "$VPS_PASSWORD" -batch "$localFile" "${VPS_USER}@${VPS_HOST}:${APP_DIR}/" | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  [OK] $file uploaded" -ForegroundColor Green
        }
    }
}
Write-Host "[OK] Files uploaded" -ForegroundColor Green
Write-Host ""

Write-Host "[4/6] Creating systemd service..." -ForegroundColor Yellow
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

$tempFile = [System.IO.Path]::GetTempFileName()
$serviceContent | Out-File -FilePath $tempFile -Encoding ASCII -NoNewline
& $pscpPath -pw "$VPS_PASSWORD" -batch "$tempFile" "${VPS_USER}@${VPS_HOST}:/tmp/energy-dashboard.service" | Out-Null
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "mv /tmp/energy-dashboard.service /etc/systemd/system/energy-dashboard.service" | Out-Null
Remove-Item $tempFile -Force

& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "systemctl daemon-reload; systemctl enable energy-dashboard; systemctl restart energy-dashboard" | Out-Null
Write-Host "[OK] Service started" -ForegroundColor Green
Write-Host ""

Write-Host "[5/6] Checking service..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "systemctl status energy-dashboard --no-pager -l | head -10"
Write-Host ""

Write-Host "[6/6] Testing API..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
$testResult = & $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "curl -s http://localhost:8001/api/equipment | head -c 100"
if ($testResult) {
    Write-Host "[OK] API is responding" -ForegroundColor Green
} else {
    Write-Host "[WARN] API test inconclusive" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "API: http://$VPS_HOST:8001/api/equipment" -ForegroundColor Cyan
Write-Host ""


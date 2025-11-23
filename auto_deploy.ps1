# Automated VPS Upload Script with Authentication
# Uses sshpass for automated password authentication
# Run from: d:/Sales Automation/Litexpo Energy/planb/viz/

$VPS_USER = "root"
$VPS_HOST = "72.61.139.58"
$VPS_PASS = "/yDVYzUrMWv@Qj#JpQv3"
$VPS_DIR = "/root/energy-dashboard"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Automated Plan B Energy App Upload" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Note: This uses plink (PuTTY) for Windows. Install PuTTY if not available.
# Alternative: Use WinSCP or set up SSH keys for passwordless authentication

$files = @(
    "server-cors.py",
    "Dockerfile",
    "docker-compose.yml",
    "dashboard.html",
    "deploy.sh",
    "actual_data.json",
    "detailed_data.json",
    "equipment.json",
    "config.json",
    "projections.json"
)

Write-Host "Creating remote directory..." -ForegroundColor Yellow
echo y | plink -pw $VPS_PASS "$VPS_USER@$VPS_HOST" "mkdir -p $VPS_DIR"

Write-Host "Uploading files..." -ForegroundColor Yellow
foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "  Uploading $file..." -ForegroundColor Gray
        echo y | pscp -pw $VPS_PASS $file "${VPS_USER}@${VPS_HOST}:${VPS_DIR}/"
    }
    else {
        Write-Host "  WARNING: $file not found!" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "Upload complete!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Now deploying on VPS..." -ForegroundColor Cyan

# Execute deployment on VPS
echo y | plink -pw $VPS_PASS "$VPS_USER@$VPS_HOST" "cd $VPS_DIR && chmod +x deploy.sh && ./deploy.sh"

Write-Host ""
Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host "Access your app at: https://energy.ekopolimeras.shop" -ForegroundColor Cyan

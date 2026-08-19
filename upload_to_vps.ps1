# PowerShell script to upload Plan B Energy App to VPS
# Run this from: d:/Sales Automation/Litexpo Energy/planb/viz/

$VPS_USER = "root"
$VPS_HOST = "72.61.139.58"
$VPS_DIR = "/root/energy-dashboard"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Uploading Plan B Energy App to VPS" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Create directory on VPS
Write-Host "1. Creating directory on VPS..." -ForegroundColor Yellow
ssh "$VPS_USER@$VPS_HOST" "mkdir -p $VPS_DIR"

# Upload core application files
Write-Host "2. Uploading core application files..." -ForegroundColor Yellow
scp server-cors.py "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp Dockerfile "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp docker-compose.yml "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp dashboard.html "$VPS_USER@$VPS_HOST`:$VPS_DIR/"

# Upload deployment script
Write-Host "3. Uploading deployment script..." -ForegroundColor Yellow
scp deploy.sh "$VPS_USER@$VPS_HOST`:$VPS_DIR/"

# Upload data files
Write-Host "4. Uploading data files..." -ForegroundColor Yellow
scp actual_data.json "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp detailed_data.json "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp equipment.json "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp config.json "$VPS_USER@$VPS_HOST`:$VPS_DIR/"
scp projections.json "$VPS_USER@$VPS_HOST`:$VPS_DIR/"

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "Upload complete!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. SSH into your VPS: ssh $VPS_USER@$VPS_HOST"
Write-Host "2. Run these commands on the VPS:"
Write-Host "   cd $VPS_DIR"
Write-Host "   chmod +x deploy.sh"
Write-Host "   ./deploy.sh"
Write-Host ""

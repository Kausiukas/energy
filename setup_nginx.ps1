# Setup Nginx Reverse Proxy for Energy Dashboard
# Target: 72.61.139.58

$VPS_HOST = "72.61.139.58"
$VPS_USER = "root"
$VPS_PASSWORD = "/yDVYzUrMWv@Qj#JpQv3"
$plinkPath = "D:\Program Files\PuTTY\plink.exe"
$pscpPath = "D:\Program Files\PuTTY\pscp.exe"

Write-Host "Setting up Nginx reverse proxy..." -ForegroundColor Yellow

# Create nginx config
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
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
'@

# Save to temp file
$tempFile = [System.IO.Path]::GetTempFileName()
$nginxConfig | Out-File -FilePath $tempFile -Encoding ASCII -NoNewline

# Upload config
Write-Host "Uploading nginx config..." -ForegroundColor Cyan
& $pscpPath -pw "$VPS_PASSWORD" -batch "$tempFile" "${VPS_USER}@${VPS_HOST}:/tmp/energy-api" | Out-Null

# Setup on VPS
Write-Host "Configuring nginx..." -ForegroundColor Cyan
$setupCmd = @"
mv /tmp/energy-api /etc/nginx/sites-available/energy-api
ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
"@

& $plinkPath -ssh "$VPS_USER@$VPS_HOST" -pw "$VPS_PASSWORD" -batch "$setupCmd" | Out-Null

Remove-Item $tempFile -Force

Write-Host "[OK] Nginx configured and reloaded" -ForegroundColor Green
Write-Host ""
Write-Host "API will be available at:" -ForegroundColor Yellow
Write-Host "  http://energy.ekopolimeras.shop (after DNS setup)" -ForegroundColor Cyan
Write-Host "  http://$VPS_HOST:8001 (direct IP)" -ForegroundColor Cyan
Write-Host ""


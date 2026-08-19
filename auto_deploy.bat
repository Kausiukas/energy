@echo off
REM Batch script for uploading Plan B Energy App to VPS
REM Uses pscp (PuTTY Secure Copy) - install PuTTY first if needed
REM Run from: d:\Sales Automation\Litexpo Energy\planb\viz\

set VPS_USER=root
set VPS_HOST=72.61.139.58
set VPS_PASS=/yDVYzUrMWv@Qj#JpQv3
set VPS_DIR=/root/energy-dashboard

echo ==========================================
echo Plan B Energy App - Automated Upload
echo ==========================================
echo.

echo Creating directory on VPS...
echo y | plink -pw %VPS_PASS% %VPS_USER%@%VPS_HOST% "mkdir -p %VPS_DIR%"

echo.
echo Uploading files...
pscp -pw %VPS_PASS% server-cors.py %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% Dockerfile %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% docker-compose.yml %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% dashboard.html %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% deploy.sh %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% actual_data.json %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% detailed_data.json %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% equipment.json %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% config.json %VPS_USER%@%VPS_HOST%:%VPS_DIR%/
pscp -pw %VPS_PASS% projections.json %VPS_USER%@%VPS_HOST%:%VPS_DIR%/

echo.
echo ==========================================
echo Upload complete! Now deploying...
echo ==========================================
echo.

echo Deploying on VPS...
plink -pw %VPS_PASS% %VPS_USER%@%VPS_HOST% "cd %VPS_DIR% && chmod +x deploy.sh && ./deploy.sh"

echo.
echo ==========================================
echo Deployment complete!
echo ==========================================
echo.
echo Access at: https://energy.ekopolimeras.shop
pause

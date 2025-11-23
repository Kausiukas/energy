# Plan B Deployment Verification Steps

## Deployed Files
The following files have been uploaded to VPS at `/root/energy-dashboard/`:

### Core Application Files
- ✅ `server-cors.py` - Python backend server (port 8001)
- ✅ `Dockerfile` - Container image definition
- ✅ `docker-compose.yml` - Service configuration
- ✅ `dashboard.html` - Frontend application
- ✅ `deploy.sh` - Deployment automation script

### Data Files
- ✅ `actual_data.json` - Historical energy consumption data
- ✅ `detailed_data.json` - Granular energy data  
- ✅ `equipment.json` - Equipment configuration
- ✅ `config.json` - Application settings
- ⚠️  `projections.json` - Future projections (may need to be uploaded manually if missing)

## Deployment Status Check

The batch script is running the following on your VPS:
```bash
cd /root/energy-dashboard
chmod +x deploy.sh
./deploy.sh
```

This script will:
1. Stop any existing `litexpo-viz` container
2. Build a new Docker image from the Dockerfile
3. Start the container on port 8001
4. Display container logs and status

## Verification Commands

Once the deployment completes, verify with:

### 1. Check Docker Container
```bash
ssh root@72.61.139.58
docker ps | grep litexpo-viz
```
Expected output: A running container named `litexpo-viz`

### 2. Check Backend Response
```bash
curl http://localhost:8001/api/config
```
Expected output: JSON with `energy_price` and `co2_factor`

### 3. Check Nginx Status
```bash
nginx -t
systemctl status nginx
```

### 4. Test Public Access
Open browser to: `https://energy.ekopolimeras.shop`

## If Deployment Hangs

If the deployment script appears stuck, you can:

1. **Cancel and manually deploy**:
   - Press `Ctrl+C` to cancel
   - SSH to VPS: `ssh root@72.61.139.58`
   - Run: `cd /root/energy-dashboard && ./deploy.sh`

2. **Check for errors**:
   ```bash
   docker logs litexpo-viz
   docker-compose logs
   ```

3. **Rebuild if needed**:
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

## Next Steps After Successful Deployment

1. **Verify Nginx configuration** for `energy.ekopolimeras.shop`
2. **Test the application** at https://energy.ekopolimeras.shop
3. **Restrict CORS** in `server-cors.py` from `'*'` to specific domain
4. **Upload missing projections.json** if needed

## Troubleshooting

### Backend not responding
```bash
docker logs litexpo-viz --tail 50
docker restart litexpo-viz
```

### Port conflict
```bash
netstat -tlnp | grep 8001
docker-compose down
docker-compose up -d
```

### Nginx issues
```bash
nginx -t
systemctl reload nginx
tail -f /var/log/nginx/error.log
```

# Quick Deployment - 10 Minutes

## 🚀 Fast Deployment to energy.ekopolimeras.shop

Target: Deploy minimal application to `72.61.139.58` within 10 minutes.

---

## Prerequisites Check

Before starting, verify:

- [ ] SSH access to `72.61.139.58` works: `ssh root@72.61.139.58`
- [ ] Essential files exist locally (server-cors.py, equipment.json, etc.)

---

## Quick Deployment (Automated)

### Option 1: Use PowerShell Script (Recommended - 2 minutes)

```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"
.\quick_deploy.ps1
```

The script will:
1. ✅ Verify SSH connection
2. ✅ Create directory structure
3. ✅ Upload essential files
4. ✅ Create systemd service
5. ✅ Start the service
6. ✅ Test API endpoint
7. ✅ Setup nginx (if needed)

**Time**: ~2-3 minutes

---

## Manual Deployment (If script fails)

### Step 1: Upload Files (2 minutes)

```powershell
# Navigate to viz directory
cd "D:\Sales Automation\Litexpo Energy\planb\viz"

# Upload essential files
scp server-cors.py root@72.61.139.58:/var/www/energy-dashboard/
scp equipment.json root@72.61.139.58:/var/www/energy-dashboard/
scp config.json root@72.61.139.58:/var/www/energy-dashboard/
scp actual_data.json root@72.61.139.58:/var/www/energy-dashboard/
scp data.json root@72.61.139.58:/var/www/energy-dashboard/
```

### Step 2: Setup Service on VPS (3 minutes)

```bash
# SSH to VPS
ssh root@72.61.139.58

# Create directory if needed
mkdir -p /var/www/energy-dashboard
cd /var/www/energy-dashboard

# Create systemd service
cat > /etc/systemd/system/energy-dashboard.service << 'EOF'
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
EOF

# Enable and start
systemctl daemon-reload
systemctl enable energy-dashboard
systemctl start energy-dashboard
systemctl status energy-dashboard
```

### Step 3: Test API (1 minute)

```bash
# On VPS, test local API
curl http://localhost:8001/api/equipment

# Should return JSON with equipment data
```

### Step 4: Setup Nginx (3 minutes)

```bash
# On VPS, create nginx config
cat > /etc/nginx/sites-available/energy-api << 'EOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    if ($request_method = 'OPTIONS') {
        return 204;
    }

    access_log /var/log/nginx/energy-api-access.log;
    error_log /var/log/nginx/energy-api-error.log;

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Enable site
ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

---

## Verification

### Test API (from local machine)

```powershell
# Test API via IP (if DNS not configured yet)
curl http://72.61.139.58:8001/api/equipment

# Should return JSON data
```

### Check Service Status

```bash
ssh root@72.61.139.58 "systemctl status energy-dashboard"
# Should show: active (running)
```

### Check Logs

```bash
ssh root@72.61.139.58 "journalctl -u energy-dashboard -n 20 --no-pager"
# Should show recent log entries without errors
```

---

## Next Steps (After Basic Deployment)

1. **Setup DNS** (if not done):
   - Add A record: `energy` → `72.61.139.58` in Hostinger

2. **Setup SSL** (after DNS):
   ```bash
   ssh root@72.61.139.58
   certbot --nginx -d energy.ekopolimeras.shop
   ```

3. **Upload Frontend to WordPress**:
   - Upload `dashboard.html` to WordPress site
   - Configure API URL to `https://energy.ekopolimeras.shop`

---

## Minimal Files Needed

Essential files for basic deployment:

1. `server-cors.py` - Backend server (with CORS)
2. `equipment.json` - Equipment data
3. `config.json` - Configuration
4. `actual_data.json` - Historical data (optional)
5. `data.json` - Original data (optional)

---

## Troubleshooting

### Service Not Starting

```bash
ssh root@72.61.139.58
journalctl -u energy-dashboard -n 50
# Check for errors
```

### API Not Responding

```bash
# Check if port 8001 is listening
ssh root@72.61.139.58 "netstat -tlnp | grep 8001"

# Restart service
ssh root@72.61.139.58 "systemctl restart energy-dashboard"
```

### Files Missing

```bash
# Verify files uploaded
ssh root@72.61.139.58 "ls -la /var/www/energy-dashboard/"
```

---

## Quick Commands Reference

```powershell
# Upload single file
scp server-cors.py root@72.61.139.58:/var/www/energy-dashboard/

# Upload all JSON files
scp *.json root@72.61.139.58:/var/www/energy-dashboard/

# Restart service
ssh root@72.61.139.58 "systemctl restart energy-dashboard"

# Check status
ssh root@72.61.139.58 "systemctl status energy-dashboard"

# View logs
ssh root@72.61.139.58 "journalctl -u energy-dashboard -f"
```

---

**Estimated Time**: 5-10 minutes  
**Status**: Ready to deploy  
**Target**: energy.ekopolimeras.shop


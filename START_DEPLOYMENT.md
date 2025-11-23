# 🚀 START DEPLOYMENT NOW - Copy & Paste

**Password**: `v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031`  
**Target**: `72.61.139.58`

---

## STEP 1: Connect to VPS (30 seconds)

Open PowerShell or Git Bash, then:

```powershell
ssh root@72.61.139.58
```

**When prompted for password, enter:**
```
v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031
```

---

## STEP 2: Create Directory and Service (2 minutes)

**On VPS, copy and paste this entire block:**

```bash
# Create directory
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

# Enable and start service
systemctl daemon-reload
systemctl enable energy-dashboard
systemctl start energy-dashboard
systemctl status energy-dashboard --no-pager
```

**Press Enter, then exit VPS:**
```bash
exit
```

---

## STEP 3: Upload Files (2 minutes)

**From your local PowerShell/Git Bash, in the viz directory:**

```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"

# Upload files (will prompt for password: v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031)
scp server-cors.py root@72.61.139.58:/var/www/energy-dashboard/
scp equipment.json root@72.61.139.58:/var/www/energy-dashboard/
scp config.json root@72.61.139.58:/var/www/energy-dashboard/
scp data.json root@72.61.139.58:/var/www/energy-dashboard/
scp actual_data.json root@72.61.139.58:/var/www/energy-dashboard/
```

**For each file, enter password when prompted:**
```
v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031
```

---

## STEP 4: Restart Service and Test (1 minute)

**Connect to VPS again:**
```powershell
ssh root@72.61.139.58
# Password: v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031
```

**On VPS:**
```bash
# Restart service
systemctl restart energy-dashboard

# Test API
curl http://localhost:8001/api/equipment

# Should return JSON data
```

**If you see JSON output, deployment is successful! ✅**

---

## STEP 5: Setup Nginx (2 minutes)

**Still on VPS:**

```bash
# Install nginx if needed
apt update && apt install -y nginx

# Create nginx config
cat > /etc/nginx/sites-available/energy-api << 'EOF'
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
EOF

# Enable and reload
ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

---

## ✅ VERIFICATION

**From your local machine:**

```powershell
# Test API via IP
curl http://72.61.139.58:8001/api/equipment

# Should return JSON with equipment data
```

**If you see JSON output, deployment is complete! 🎉**

---

## 📋 Quick Command Reference

```powershell
# Connect to VPS
ssh root@72.61.139.58

# Check service status
ssh root@72.61.139.58 "systemctl status energy-dashboard --no-pager"

# View logs
ssh root@72.61.139.58 "journalctl -u energy-dashboard -n 20 --no-pager"

# Restart service
ssh root@72.61.139.58 "systemctl restart energy-dashboard"

# Test API
curl http://72.61.139.58:8001/api/equipment
```

---

## 🎯 Next Steps

1. **Setup DNS** (if not done):
   - Hostinger Control Panel → DNS
   - Add A record: `energy` → `72.61.139.58`

2. **Setup SSL** (after DNS):
   ```bash
   ssh root@72.61.139.58
   apt install -y certbot python3-certbot-nginx
   certbot --nginx -d energy.ekopolimeras.shop
   ```

3. **Upload Frontend to WordPress**:
   - Upload `dashboard.html` to WordPress
   - Update API URL to `https://energy.ekopolimeras.shop`

---

**Time**: ~5-10 minutes  
**Status**: Ready to deploy  
**Total Steps**: 5


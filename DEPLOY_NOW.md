# 🚀 Deploy NOW - 5 Minute Quick Start

## Immediate Deployment to energy.ekopolimeras.shop

**Target**: Get minimal application running on VPS in ~5 minutes

---

## ✅ Prerequisites Check (30 seconds)

Verify files exist:
```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"
ls server-cors.py, equipment.json, config.json
```

Verify SSH access:
```powershell
ssh root@72.61.139.58 "echo 'Connected'"
```

---

## 🚀 FASTEST DEPLOYMENT (2 minutes)

### Option 1: Automated Script (Recommended)

**Windows PowerShell:**
```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"
.\quick_deploy.ps1
```

**OR Linux/Mac/WSL:**
```bash
cd "D:\Sales Automation\Litexpo Energy\planb\viz"
bash deploy_minimal.sh
```

---

## 📋 Manual Deployment (5 minutes)

### Step 1: Upload Files (1 minute)

```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"

scp server-cors.py root@72.61.139.58:/var/www/energy-dashboard/
scp equipment.json root@72.61.139.58:/var/www/energy-dashboard/
scp config.json root@72.61.139.58:/var/www/energy-dashboard/
```

### Step 2: Setup Service (2 minutes)

```powershell
ssh root@72.61.139.58
```

Then on VPS:
```bash
# Create directory
mkdir -p /var/www/energy-dashboard
cd /var/www/energy-dashboard

# Create service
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

# Start service
systemctl daemon-reload
systemctl enable energy-dashboard
systemctl start energy-dashboard
systemctl status energy-dashboard
```

### Step 3: Test (30 seconds)

```bash
# Test API
curl http://localhost:8001/api/equipment

# Should return JSON data
```

### Step 4: Setup Nginx (2 minutes)

```bash
# Install nginx if needed
apt update && apt install -y nginx

# Create config
cat > /etc/nginx/sites-available/energy-api << 'EOF'
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;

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
nginx -t && systemctl reload nginx
```

---

## ✅ Verification (1 minute)

### Test from Local Machine

```powershell
# Test via IP (works immediately)
curl http://72.61.139.58:8001/api/equipment

# Should return JSON with equipment data
```

### Check Service Status

```powershell
ssh root@72.61.139.58 "systemctl status energy-dashboard --no-pager"
```

Should show: `active (running)`

### Check Logs

```powershell
ssh root@72.61.139.58 "journalctl -u energy-dashboard -n 10 --no-pager"
```

---

## 🎯 What's Deployed

- ✅ Python backend server (server-cors.py) on port 8001
- ✅ Equipment data (equipment.json)
- ✅ Configuration (config.json)
- ✅ Systemd service (auto-starts on boot)
- ✅ Nginx reverse proxy (if configured)

---

## 🔗 Access URLs

**Immediate Access (no DNS needed):**
- Direct IP: `http://72.61.139.58:8001/api/equipment`

**After DNS Setup:**
- Via Nginx: `http://energy.ekopolimeras.shop/api/equipment`
- After SSL: `https://energy.ekopolimeras.shop/api/equipment`

---

## 📝 Next Steps (After Basic Deployment)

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

## 🐛 Quick Troubleshooting

### Service Not Running

```bash
ssh root@72.61.139.58
systemctl restart energy-dashboard
journalctl -u energy-dashboard -n 50
```

### API Not Responding

```bash
# Check port
ssh root@72.61.139.58 "netstat -tlnp | grep 8001"

# Check service
ssh root@72.61.139.58 "systemctl status energy-dashboard"
```

### Files Missing

```bash
# List files on VPS
ssh root@72.61.139.58 "ls -la /var/www/energy-dashboard/"
```

---

## ⚡ FASTEST PATH (Copy-Paste Ready)

**Windows PowerShell - One Command:**
```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"; scp server-cors.py,equipment.json,config.json root@72.61.139.58:/var/www/energy-dashboard/; ssh root@72.61.139.58 "cd /var/www/energy-dashboard && cat > /etc/systemd/system/energy-dashboard.service << 'EOF'
[Unit]
Description=Energy Dashboard
After=network.target
[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/energy-dashboard
ExecStart=/usr/bin/python3 /var/www/energy-dashboard/server-cors.py
Restart=always
Environment=\"PORT=8001\"
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload && systemctl enable energy-dashboard && systemctl start energy-dashboard && systemctl status energy-dashboard"
```

---

**Status**: Ready to Deploy  
**Time**: ~5 minutes  
**Target**: 72.61.139.58 → energy.ekopolimeras.shop


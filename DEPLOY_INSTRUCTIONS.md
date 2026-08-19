# Fast Deployment Instructions - 5 Minutes

## 🚀 Quick Deployment to energy.ekopolimeras.shop

**Password**: Loaded from `D:\OpenAI API\keys\hostinger_psws.txt`  
**Target**: `72.61.139.58`  
**Time**: ~5 minutes

---

## Option 1: Using PowerShell Script (Requires PuTTY)

If you have PuTTY installed:

```powershell
cd "D:\Sales Automation\Litexpo Energy\planb\viz"
.\deploy_now.ps1
```

---

## Option 2: Manual Step-by-Step (No PuTTY Needed)

### Step 1: Upload Files (2 minutes)

**Using WinSCP or FileZilla:**

1. Connect to: `72.61.139.58`
2. Username: `root`
3. Password: `v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031`
4. Upload these files to `/var/www/energy-dashboard/`:
   - `server-cors.py`
   - `equipment.json`
   - `config.json`
   - `data.json`
   - `actual_data.json`

---

### Step 2: SSH to VPS and Setup Service (2 minutes)

```powershell
ssh root@72.61.139.58
# Password: v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031
```

**On VPS, run:**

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

# Start service
systemctl daemon-reload
systemctl enable energy-dashboard
systemctl start energy-dashboard
systemctl status energy-dashboard
```

---

### Step 3: Test API (1 minute)

**On VPS:**

```bash
# Test API
curl http://localhost:8001/api/equipment

# Should return JSON data
```

**From local machine:**

```powershell
# Test via IP
curl http://72.61.139.58:8001/api/equipment

# Should return JSON with equipment data
```

---

### Step 4: Setup Nginx (1 minute)

**On VPS:**

```bash
# Install nginx if not installed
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

# Enable site
ln -sf /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

---

## ✅ Verification

### Test API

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

## ⚡ FASTEST PATH (Copy-Paste Ready)

### One-Line SSH Connection

```powershell
ssh root@72.61.139.58
# Password when prompted: v8zLd0wXRVXNILpB0WKTfFLTNGOsSZMAFsYj5zgi7944f031
```

Then paste this entire block on VPS:

```bash
mkdir -p /var/www/energy-dashboard && cd /var/www/energy-dashboard && cat > /etc/systemd/system/energy-dashboard.service << 'EOF'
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
systemctl daemon-reload && systemctl enable energy-dashboard && systemctl start energy-dashboard && systemctl status energy-dashboard
```

---

**Time**: ~5 minutes  
**Status**: Ready to deploy  
**Password**: Loaded from file


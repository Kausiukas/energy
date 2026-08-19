# Deployment Guide - Ekopolimeras Setup

## Your Infrastructure

- **WordPress Site**: `https://blog.ekopolimeras.shop`
- **VPS Server**: `72.61.139.58`
- **Backend API**: Will use `https://energy.ekopolimeras.shop` OR `http://72.61.139.58:8001`

---

## 🎯 Deployment Strategy

### Architecture:
```
WordPress (blog.ekopolimeras.shop/energy)  →  VPS (energy.ekopolimeras.shop OR 72.61.139.58:8001)
        Frontend (dashboard.html)          →         Backend (server.py + data)
```

---

## 📋 Step-by-Step Deployment

### Phase 1: VPS Backend Setup (30 minutes)

#### 1.1 Connect to VPS
```bash
ssh root@72.61.139.58
```

#### 1.2 Update System & Install Dependencies
```bash
# Update system
apt update && apt upgrade -y

# Install Python3 (if not installed)
apt install python3 python3-pip -y

# Install nginx
apt install nginx -y

# Install certbot for SSL
apt install certbot python3-certbot-nginx -y
```

#### 1.3 Create Application Directory
```bash
# Create directory
mkdir -p /var/www/energy-dashboard
cd /var/www/energy-dashboard

# Set permissions
chown -R www-data:www-data /var/www/energy-dashboard
chmod -R 755 /var/www/energy-dashboard
```

#### 1.4 Upload Files to VPS

**From your local machine**, upload the files:

```powershell
# Using SCP from Windows PowerShell
scp server.py root@72.61.139.58:/var/www/energy-dashboard/
scp equipment.json root@72.61.139.58:/var/www/energy-dashboard/
scp config.json root@72.61.139.58:/var/www/energy-dashboard/
scp actual_data.json root@72.61.139.58:/var/www/energy-dashboard/
scp detailed_data.json root@72.61.139.58:/var/www/energy-dashboard/
scp data.json root@72.61.139.58:/var/www/energy-dashboard/
```

**OR** use WinSCP or FileZilla for GUI upload.

#### 1.5 Create Systemd Service

```bash
# On VPS, create service file
nano /etc/systemd/system/energy-dashboard.service
```

**Paste this content:**
```ini
[Unit]
Description=Litexpo Energy Dashboard API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/energy-dashboard
ExecStart=/usr/bin/python3 /var/www/energy-dashboard/server.py
Restart=always
RestartSec=3

Environment="PORT=8001"

[Install]
WantedBy=multi-user.target
```

**Enable and start:**
```bash
systemctl daemon-reload
systemctl enable energy-dashboard
systemctl start energy-dashboard
systemctl status energy-dashboard
```

---

### Phase 2: DNS & Subdomain Setup (15 minutes)

#### Option A: Use Subdomain (Recommended)

**In Hostinger Control Panel:**
1. Go to **DNS / Name Servers**
2. Add new **A Record**:
   - Type: `A`
   - Name: `energy`
   - Points to: `72.61.139.58`
   - TTL: `300`
3. Save and wait 5-10 minutes for propagation

**Test DNS:**
```bash
ping energy.ekopolimeras.shop
# Should return 72.61.139.58
```

#### Option B: Use Direct IP (Simpler, less professional)

Skip DNS setup, use `http://72.61.139.58:8001` directly in configuration.

---

### Phase 3: Nginx Configuration (20 minutes)

**On VPS:**

```bash
# Create nginx config
nano /etc/nginx/sites-available/energy-api
```

**Paste this configuration:**

```nginx
server {
    listen 80;
    server_name energy.ekopolimeras.shop;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    
    # CORS headers - Allow WordPress site
    add_header 'Access-Control-Allow-Origin' 'https://blog.ekopolimeras.shop' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;

    # Handle preflight
    if ($request_method = 'OPTIONS') {
        return 204;
    }

    # Logs
    access_log /var/log/nginx/energy-api-access.log;
    error_log /var/log/nginx/energy-api-error.log;

    # Reverse proxy to Python server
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
```

**Enable site:**
```bash
ln -s /etc/nginx/sites-available/energy-api /etc/nginx/sites-enabled/
nginx -t  # Test configuration
systemctl reload nginx
```

#### Setup SSL (Free HTTPS)

```bash
# Get SSL certificate
certbot --nginx -d energy.ekopolimeras.shop

# Follow prompts:
# - Enter email
# - Agree to terms
# - Choose to redirect HTTP to HTTPS: Yes

# Test auto-renewal
certbot renew --dry-run
```

**After SSL, your API will be:** `https://energy.ekopolimeras.shop`

---

### Phase 4: WordPress Frontend Setup (20 minutes)

#### 4.1 Upload Modified dashboard.html

**Upload dashboard-wordpress.html (created separately) to WordPress:**

**Method 1: WordPress Page (Easiest)**

1. Login to WordPress admin: `https://blog.ekopolimeras.shop/wp-admin`
2. Go to **Pages → Add New**
3. Title: "Energy Dashboard"
4. Switch to **Text/HTML** editor (not Visual)
5. Paste entire content of `dashboard-wordpress.html`
6. Set permalink: `/energy-dashboard`
7. Publish

**Access**: `https://blog.ekopolimeras.shop/energy-dashboard/`

**Method 2: Upload to WordPress Directory**

Via FTP/SFTP:
```
/public_html/wp-content/uploads/energy/
└── dashboard.html
```

**Access**: `https://blog.ekopolimeras.shop/wp-content/uploads/energy/dashboard.html`

**Method 3: Custom Page Template**

1. Access WordPress via SFTP
2. Navigate to theme directory: `/wp-content/themes/your-theme/`
3. Create file: `template-energy.php`
4. Paste dashboard content with WordPress template wrapper
5. Create new page in WordPress and select "Energy Dashboard" template

---

### Phase 5: Firewall Configuration (10 minutes)

**On VPS:**

```bash
# Setup UFW firewall
ufw allow 22/tcp      # SSH
ufw allow 80/tcp      # HTTP
ufw allow 443/tcp     # HTTPS
ufw enable

# Check status
ufw status
```

---

### Phase 6: Testing (15 minutes)

#### 6.1 Test Backend API

```bash
# From VPS
curl http://localhost:8001/api/equipment

# From local machine
curl https://energy.ekopolimeras.shop/api/equipment
```

#### 6.2 Test Frontend

1. Visit: `https://blog.ekopolimeras.shop/energy-dashboard/`
2. Open browser console (F12)
3. Check for errors
4. Test features:
   - Click "Settings" gear icon
   - Switch to "Equipment Manager" tab
   - Switch to "Actual Historical Data" tab
   - Verify charts load
   - Test saving configuration

#### 6.3 Verify CORS

In browser console, you should **NOT** see:
```
Access to fetch at 'https://energy.ekopolimeras.shop/api/...' 
from origin 'https://blog.ekopolimeras.shop' has been blocked by CORS policy
```

If you see CORS error, check server.py CORS headers.

---

## 🔧 Configuration Files

### API Endpoint Setup

Your dashboard will use:
```javascript
const API_BASE_URL = 'https://energy.ekopolimeras.shop';
// OR if not using subdomain:
// const API_BASE_URL = 'http://72.61.139.58:8001';
```

---

## 🔒 Security Checklist

- [ ] VPS firewall enabled (UFW)
- [ ] SSL certificate installed (`https://` working)
- [ ] CORS restricted to WordPress domain only
- [ ] Python server running as `www-data` (not root)
- [ ] SSH key authentication enabled (disable password login)
- [ ] Regular backups scheduled

### Optional: SSH Key Setup (Recommended)

```bash
# Generate SSH key on local machine (if you don't have one)
ssh-keygen -t rsa -b 4096

# Copy to VPS
ssh-copy-id root@72.61.139.58

# Disable password authentication
nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
systemctl restart sshd
```

---

## 📊 Monitoring

### Check Service Status
```bash
systemctl status energy-dashboard
```

### View Logs
```bash
# Application logs
journalctl -u energy-dashboard -f

# Nginx logs
tail -f /var/log/nginx/energy-api-access.log
tail -f /var/log/nginx/energy-api-error.log
```

### Check if Server is Running
```bash
netstat -tulpn | grep 8001
```

---

## 🔄 Updates & Maintenance

### Update Dashboard Code

```bash
# SSH to VPS
ssh root@72.61.139.58

# Navigate to directory
cd /var/www/energy-dashboard

# Backup current version
cp server.py server.py.backup

# Upload new file (from local machine)
scp server.py root@72.61.139.58:/var/www/energy-dashboard/

# Restart service
systemctl restart energy-dashboard
```

### Update WordPress Frontend

1. Edit page in WordPress admin
2. Paste new dashboard.html content
3. Save/Update page

---

## ⚠️ Troubleshooting

### Issue: Can't connect to VPS
```bash
# Check if VPS is running (from Hostinger panel)
# Check firewall
ufw status

# Check if port 22 is open
nmap 72.61.139.58 -p 22
```

### Issue: API not responding
```bash
# Check if service is running
systemctl status energy-dashboard

# Check if port 8001 is listening
ss -tlnp | grep 8001

# Restart service
systemctl restart energy-dashboard
```

### Issue: CORS errors in browser
**Fix**: Update server.py CORS headers (see server-cors.py file)

### Issue: 502 Bad Gateway
**Cause**: Python server not running

**Fix**:
```bash
systemctl start energy-dashboard
systemctl status energy-dashboard
```

### Issue: SSL not working
```bash
# Re-run certbot
certbot --nginx -d energy.ekopolimeras.shop --force-renewal
```

---

## 📝 Quick Reference

### Your URLs:
- **WordPress Site**: https://blog.ekopolimeras.shop
- **Dashboard Page**: https://blog.ekopolimeras.shop/energy-dashboard/
- **API Backend**: https://energy.ekopolimeras.shop
- **VPS SSH**: `ssh root@72.61.139.58`

### Important Paths on VPS:
- **Application**: `/var/www/energy-dashboard/`
- **Service**: `/etc/systemd/system/energy-dashboard.service`
- **Nginx Config**: `/etc/nginx/sites-available/energy-api`
- **Logs**: `/var/log/nginx/energy-api-*.log`

### Key Commands:
```bash
# Restart backend
systemctl restart energy-dashboard

# View logs
journalctl -u energy-dashboard -f

# Restart nginx
systemctl reload nginx

# Check SSL expiry
certbot certificates
```

---

## 🚀 Go-Live Checklist

- [ ] VPS configured and Python server running
- [ ] DNS subdomain created (energy.ekopolimeras.shop)
- [ ] Nginx configured with SSL
- [ ] CORS enabled for blog.ekopolimeras.shop
- [ ] Firewall configured
- [ ] Dashboard uploaded to WordPress
- [ ] All features tested (Settings, Equipment, Charts)
- [ ] Browser console shows no errors
- [ ] Mobile responsive tested
- [ ] Backup strategy in place

---

**Estimated Total Time**: 2 hours  
**Difficulty**: Intermediate  
**Cost**: $0 (using existing infrastructure)

---

**Document Version**: 1.0  
**Created for**: Ekopolimeras Energy Dashboard  
**Last Updated**: November 2025

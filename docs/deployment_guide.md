# VPS Deployment Guide - Litexpo Energy Dashboard

## Overview

This guide covers deploying the Litexpo Energy Dashboard to a VPS server (e.g., DigitalOcean, Linode, Vultr) or Hostinger VPS, including subdomain setup, SSL configuration, and production best practices.

---

## 🌐 Hosting Options

### Option 1: Subdomain via VPS
**Example**: `energy.yourdomain.com`

**Pros**:
- ✅ Clean, professional URL
- ✅ Separate from main website
- ✅ Easy to manage
- ✅ Free SSL with Let's Encrypt

**Setup**: Covered in this guide

### Option 2: Subdirectory on Main Site
**Example**: `yourdomain.com/energy-dashboard`

**Pros**:
- ✅ Uses existing domain
- ✅ Simpler DNS setup

**Cons**:
- ⚠️ URL routing more complex
- ⚠️ Shares resources with main site

---

## 🚀 Quick Deployment (Current Python Stack)

### Prerequisites
- VPS with Ubuntu 20.04+ (or similar)
- SSH access to VPS
- Domain name (e.g., yourdomain.com)
- Basic Linux command knowledge

### Step 1: Prepare Your VPS

```bash
# SSH into your VPS
ssh username@your-vps-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Python 3 (if not already installed)
sudo apt install python3 python3-pip -y

# Install nginx (web server)
sudo apt install nginx -y

# Install certbot (for SSL)
sudo apt install certbot python3-certbot-nginx -y

# Create application directory
sudo mkdir -p /var/www/energy-dashboard
sudo chown $USER:$USER /var/www/energy-dashboard
```

### Step 2: Upload Your Application

**Option A: Using SCP**
```bash
# From your local machine
scp -r "d:\Sales Automation\Litexpo Energy\planb\viz"/* username@your-vps-ip:/var/www/energy-dashboard/
```

**Option B: Using Git (Recommended)**
```bash
# On VPS
cd /var/www/energy-dashboard
git clone https://github.com/Kausiukas/energy.git .
```

### Step 3: Setup systemd Service

Create a service file to keep Python server running:

```bash
sudo nano /etc/systemd/system/energy-dashboard.service
```

**File contents**:
```ini
[Unit]
Description=Litexpo Energy Dashboard
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/energy-dashboard
ExecStart=/usr/bin/python3 server.py
Restart=always
RestartSec=3

Environment="PORT=8001"

[Install]
WantedBy=multi-user.target
```

**Enable and start service**:
```bash
sudo systemctl daemon-reload
sudo systemctl enable energy-dashboard
sudo systemctl start energy-dashboard
sudo systemctl status energy-dashboard
```

### Step 4: DNS Configuration

**A. Create Subdomain** (energy.yourdomain.com)

In your DNS provider (Hostinger, Cloudflare, etc.):
```
Type: A
Name: energy
Value: Your-VPS-IP-Address
TTL: 300 (5 minutes)
```

Wait 5-10 minutes for DNS propagation.

**Test DNS**:
```bash
# Check if DNS is working
ping energy.yourdomain.com
```

### Step 5: Configure Nginx Reverse Proxy

```bash
sudo nano /etc/nginx/sites-available/energy-dashboard
```

**Configuration**:
```nginx
server {
    listen 80;
    server_name energy.yourdomain.com;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Logs
    access_log /var/log/nginx/energy-dashboard-access.log;
    error_log /var/log/nginx/energy-dashboard-error.log;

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

    # Cache static files
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|json)$ {
        proxy_pass http://127.0.0.1:8001;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Enable site**:
```bash
sudo ln -s /etc/nginx/sites-available/energy-dashboard /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl reload nginx
```

### Step 6: Enable SSL (HTTPS)

```bash
# Get free SSL certificate from Let's Encrypt
sudo certbot --nginx -d energy.yourdomain.com

# Follow prompts:
# - Enter your email
# - Agree to terms
# - Choose whether to redirect HTTP to HTTPS (recommended: yes)

# Auto-renewal is automatic, but test it:
sudo certbot renew --dry-run
```

**Your site is now live at**: `https://energy.yourdomain.com` 🎉

---

## 🔒 Security Hardening

### 1. Setup Firewall

```bash
# Allow SSH, HTTP, HTTPS
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 2. Rate Limiting (nginx)

Add to nginx config:
```nginx
# Rate limiting zone
limit_req_zone $binary_remote_addr zone=dashboard_limit:10m rate=10r/s;

server {
    # ... existing config ...
    
    location / {
        limit_req zone=dashboard_limit burst=20 nodelay;
        # ... proxy_pass ...
    }
}
```

### 3. IP Whitelisting (Optional - for internal use)

```nginx
# Allow only specific IPs
location / {
    allow 203.0.113.0/24;  # Your office IP range
    allow 198.51.100.45;    # Your home IP
    deny all;
    
    proxy_pass http://127.0.0.1:8001;
}
```

### 4. Basic Authentication (Optional)

```bash
# Install htpasswd utility
sudo apt install apache2-utils -y

# Create password file
sudo htpasswd -c /etc/nginx/.htpasswd admin

# Add to nginx config
location / {
    auth_basic "Restricted Access";
    auth_basic_user_file /etc/nginx/.htpasswd;
    proxy_pass http://127.0.0.1:8001;
}
```

---

## 📊 Monitoring & Maintenance

### Check Application Status

```bash
# Check service status
sudo systemctl status energy-dashboard

# View logs
sudo journalctl -u energy-dashboard -f

# Check nginx logs
sudo tail -f /var/log/nginx/energy-dashboard-access.log
sudo tail -f /var/log/nginx/energy-dashboard-error.log
```

### Restart Application

```bash
# Restart Python server
sudo systemctl restart energy-dashboard

# Reload nginx config
sudo systemctl reload nginx

# If code changes are made
cd /var/www/energy-dashboard
git pull origin main
sudo systemctl restart energy-dashboard
```

### Setup Automatic Updates

```bash
# Create update script
nano ~/update-dashboard.sh
```

**Script contents**:
```bash
#!/bin/bash
cd /var/www/energy-dashboard
git pull origin main
sudo systemctl restart energy-dashboard
echo "Dashboard updated at $(date)" >> ~/update-log.txt
```

```bash
chmod +x ~/update-dashboard.sh

# Run manually
~/update-dashboard.sh

# Or setup cron for weekly updates
crontab -e
# Add line:
0 2 * * 0 /home/username/update-dashboard.sh
```

---

## 📈 Performance Optimization

### 1. Enable Gzip Compression

Add to nginx config:
```nginx
http {
    # Gzip Settings
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss;
}
```

### 2. Browser Caching

Already included in nginx config above (static files: 1 year cache)

### 3. CDN Integration (Optional)

Use Cloudflare free tier:
1. Add your domain to Cloudflare
2. Update nameservers
3. Enable Cloudflare proxy (orange cloud icon)
4. **Benefits**: DDoS protection, global CDN, faster loading

---

## 🎯 Hostinger Specific Instructions

### If Using Hostinger VPS:

1. **Access**: Use Hostinger's VPS management panel
2. **OS**: Usually Ubuntu pre-installed
3. **Domain**: If domain registered with Hostinger:
   - Go to DNS/Name Servers section
   - Add A record as shown above
4. **SSL**: Hostinger provides free SSL management or use certbot

### If Using Hostinger Shared Hosting:

**Note**: Python server won't work on shared hosting. You'll need to:

**Option A**: Use Hostinger VPS instead (recommended)

**Option B**: Host static export only
- Export dashboard to pure HTML/JS (no server)
- Upload via FTP to `public_html/energy/`
- Access via `yourdomain.com/energy/`
- **Limitation**: No data persistence, read-only

---

## 🐛 Troubleshooting

### Issue: Site not loading

**Check**:
```bash
# Is Python server running?
sudo systemctl status energy-dashboard

# Is nginx running?
sudo systemctl status nginx

# Is port 8001 listening?
sudo netstat -tulpn | grep 8001

# Check nginx error log
sudo tail -50 /var/log/nginx/error.log
```

### Issue: 502 Bad Gateway

**Cause**: Python server not running or wrong port

**Fix**:
```bash
sudo systemctl start energy-dashboard
sudo systemctl status energy-dashboard
```

### Issue: SSL not working

**Re-run certbot**:
```bash
sudo certbot --nginx -d energy.yourdomain.com --force-renewal
```

### Issue: Can't connect to VPS

**Check**:
1. VPS is running (check hosting panel)
2. SSH port is open (usually 22)
3. Firewall allows your IP

---

## 🔄 Continuous Deployment (Advanced)

### Option: GitHub Webhook Auto-Deploy

```bash
# Install webhook listener
sudo npm install -g webhook

# Create webhook script
nano /var/www/webhook-listener.js
```

**Script**:
```javascript
const http = require('http');
const { execSync } = require('child_process');

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/deploy') {
    try {
      execSync('cd /var/www/energy-dashboard && git pull && sudo systemctl restart energy-dashboard');
      res.writeHead(200);
      res.end('Deployed successfully');
    } catch (error) {
      res.writeHead(500);
      res.end('Deployment failed');
    }
  }
}).listen(9000);
```

**Setup in GitHub**:
1. Go to repository settings → Webhooks
2. Add webhook: `http://your-vps-ip:9000/deploy`
3. Content type: `application/json`
4. Events: Just the push event

---

## 📋 Pre-Deployment Checklist

Before going live:

- [ ] DNS configured and propagated
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] Service auto-starts on boot
- [ ] Backups configured (see below)
- [ ] Monitoring setup
- [ ] Test all features work
- [ ] Documentation updated with production URL

---

## 💾 Backup Strategy

### Automated Daily Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-dashboard.sh
```

**Script**:
```bash
#!/bin/bash
BACKUP_DIR="/backups/energy-dashboard"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup data files
tar -czf $BACKUP_DIR /dashboard-data-$DATE.tar.gz \
  /var/www/energy-dashboard/equipment.json \
  /var/www/energy-dashboard/config.json \
  /var/www/energy-dashboard/actual_data.json

# Keep only last 7 days
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

```bash
chmod +x /usr/local/bin/backup-dashboard.sh

# Daily backup at 3 AM
sudo crontab -e
0 3 * * * /usr/local/bin/backup-dashboard.sh
```

---

## 📞 Support Resources

- **nginx docs**: https://nginx.org/en/docs/
- **Let's Encrypt**: https://letsencrypt.org/docs/
- **Ubuntu Server Guide**: https://ubuntu.com/server/docs
- **Hostinger VPS Help**: https://www.hostinger.com/tutorials/vps

---

**Your dashboard will be live at**: `https://energy.yourdomain.com` 🚀

**Estimated Setup Time**: 30-45 minutes

**Document Version**: 1.0  
**Last Updated**: November 2025

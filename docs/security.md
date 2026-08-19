# Security Guide - Litexpo Energy Dashboard

## Overview

This document outlines comprehensive security measures for the Litexpo Energy Dashboard deployed on **blog.ekopolimeras.shop** (WordPress) and **energy.ekopolimeras.shop** (VPS API).

**Security Levels:**
- 🔒 **Basic**: Essential protection (minimum requirement)
- 🔐 **Standard**: Recommended for business use
- 🛡️ **Advanced**: Maximum security for sensitive data

---

## 🎯 Access Control Strategies

### Strategy 1: HTTP Basic Authentication (🔒 Basic)

**Best for**: Small team, internal use, quick setup  
**Effort**: 10 minutes  
**Security**: Medium

#### Implementation:

**On VPS (nginx):**

```bash
# Create password file
sudo apt install apache2-utils
sudo htpasswd -c /etc/nginx/.htpasswd litexpo_admin

# Enter password when prompted
# Add more users:
sudo htpasswd /etc/nginx/.htpasswd user2
```

**Update nginx config** (`/etc/nginx/sites-available/energy-api`):

```nginx
server {
    server_name energy.ekopolimeras.shop;
    
    # Basic Authentication
    auth_basic "Litexpo Energy Dashboard - Restricted Access";
    auth_basic_user_file /etc/nginx/.htpasswd;
    
    location / {
        proxy_pass http://127.0.0.1:8001;
        # ... other settings
    }
}
```

**On WordPress Page:**

Add authentication to the dashboard page using plugin:
- Install: **Password Protected** plugin
- Or use: **WP-Members** plugin for user-based access

**Pros**: ✅ Simple, quick, works everywhere  
**Cons**: ⚠️ Single password, no user management, browser remembers

---

### Strategy 2: IP Whitelisting (🔐 Standard)

**Best for**: Fixed office locations, specific users  
**Effort**: 15 minutes  
**Security**: High

#### Implementation:

**Method A: nginx IP Restriction**

```nginx
server {
    server_name energy.ekopolimeras.shop;
    
    # Allow specific IPs only
    allow 203.0.113.10;      # Office IP
    allow 198.51.100.45;     # Home IP
    allow 192.0.2.0/24;      # IP range
    deny all;                # Block everyone else
    
    location / {
        proxy_pass http://127.0.0.1:8001;
    }
}
```

**Method B: Cloudflare IP Access Rules** (if using Cloudflare)

1. Login to Cloudflare
2. Go to **Security → WAF → Tools**
3. Create **IP Access Rule**:
   - IP: `YOUR_OFFICE_IP`
   - Action: `Allow`
4. Create blocking rule:
   - IP: `0.0.0.0/0` (all IPs)
   - Action: `Block`

**How to find your IP:**
```powershell
# Visit in browser:
https://whatismyipaddress.com

# Or in PowerShell:
(Invoke-WebRequest -Uri "https://api.ipify.org").Content
```

**Pros**: ✅ Transparent to users, no login needed  
**Cons**: ⚠️ Dynamic IPs change, blocks mobile users

---

### Strategy 3: VPN Access (🛡️ Advanced)

**Best for**: Remote team, maximum security  
**Effort**: 2-3 hours  
**Security**: Very High

#### Implementation:

**Option A: WireGuard VPN** (Recommended)

```bash
# On VPS, install WireGuard
sudo apt install wireguard -y

# Generate server keys
wg genkey | tee /etc/wireguard/server_private.key | wg pubkey > /etc/wireguard/server_public.key

# Create config
sudo nano /etc/wireguard/wg0.conf
```

**Config:**
```ini
[Interface]
PrivateKey = <SERVER_PRIVATE_KEY>
Address = 10.0.0.1/24
ListenPort = 51820

[Peer]
# User 1
PublicKey = <USER1_PUBLIC_KEY>
AllowedIPs = 10.0.0.2/32

[Peer]
# User 2
PublicKey = <USER2_PUBLIC_KEY>
AllowedIPs = 10.0.0.3/32
```

**Start VPN:**
```bash
sudo systemctl enable wg-quick@wg0
sudo systemctl start wg-quick@wg0
```

**Then restrict nginx to VPN IPs:**
```nginx
allow 10.0.0.0/24;  # VPN network
deny all;
```

**Pros**: ✅ Encrypted tunnel, multi-user, secure  
**Cons**: ⚠️ Complex setup, requires client software

---

### Strategy 4: OAuth/SSO Authentication (🛡️ Advanced)

**Best for**: Corporate environment with existing auth  
**Effort**: 4-6 hours  
**Security**: Very High

#### Implementation:

Use **Authelia** or **OAuth2 Proxy** with Google/Microsoft accounts.

**Quick Setup with OAuth2 Proxy:**

```bash
# On VPS
wget https://github.com/oauth2-proxy/oauth2-proxy/releases/download/v7.5.1/oauth2-proxy-v7.5.1.linux-amd64.tar.gz
tar -xzf oauth2-proxy-v7.5.1.linux-amd64.tar.gz
sudo mv oauth2-proxy-v7.5.1.linux-amd64/oauth2-proxy /usr/local/bin/
```

**Configure for Google OAuth:**
1. Create OAuth credentials in Google Cloud Console
2. Configure oauth2-proxy
3. Place oauth2-proxy in front of nginx

**Pros**: ✅ Enterprise-grade, audit logs, user management  
**Cons**: ⚠️ Requires OAuth provider setup, complex

---

### Strategy 5: Custom User Database (🛡️ Advanced)

**Best for**: Custom requirements, many users  
**Effort**: 8-12 hours development  
**Security**: High (if implemented correctly)

#### Implementation:

**Add authentication to server.py:**

```python
# server.py additions
import jwt
import hashlib
from datetime import datetime, timedelta

# User database (use PostgreSQL in production)
USERS = {
    'admin': {
        'password_hash': hashlib.sha256('secure_password'.encode()).hexdigest(),
        'role': 'admin'
    }
}

SECRET_KEY = 'your-secret-key-change-this'

def verify_token(token):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        return payload['username']
    except:
        return None

# Add authentication middleware
def do_GET(self):
    # Check Authorization header
    auth_header = self.headers.get('Authorization')
    if not auth_header or not verify_token(auth_header.replace('Bearer ', '')):
        self.send_response(401)
        self.end_headers()
        return
    
    # Proceed with normal request handling
    super().do_GET()
```

**Pros**: ✅ Full control, custom features, user management  
**Cons**: ⚠️ Development time, security responsibility, maintenance

---

## 🔐 Hostinger Security Services

### 1. **Free SSL Certificate** (Already Available)

✅ **What it does**: Encrypts traffic between users and server  
✅ **How to enable**: Automatic with Let's Encrypt (`certbot`)

```bash
sudo certbot --nginx -d energy.ekopolimeras.shop
```

### 2. **Cloudflare Integration** (Free Tier Available)

**Benefits:**
- DDoS protection
- WAF (Web Application Firewall)
- IP blocking/allowing
- Rate limiting
- Analytics
- CDN (faster loading)

**Setup:**
1. Add `ekopolimeras.shop` to Cloudflare (free)
2. Change nameservers in Hostinger to Cloudflare's
3. Enable **Proxy** (orange cloud) for `energy` subdomain
4. Configure security rules in Cloudflare dashboard

**Recommended Cloudflare Settings:**
- Security Level: `High`
- Browser Integrity Check: `On`
- Challenge Passage: `30 minutes`
- TLS/SSL: `Full (strict)`

### 3. **Hostinger VPS Firewall**

**Via Hostinger hPanel:**
- Go to **VPS → Firewall**
- Create rules to allow only specific ports:
  ```
  Allow: Port 22 (SSH) - Only your IP
  Allow: Port 80 (HTTP)
  Allow: Port 443 (HTTPS)
  Block: All other ports
  ```

### 4. **Automatic Backups**

**Enable in Hostinger:**
- Go to **VPS → Backups**
- Enable **Automatic Weekly Backups**
- Cost: Usually €3-5/month
- Keep 7-14 days of backups

### 5. **Malware Scanner** (If using Hostinger Premium)

- Scan for malware: Weekly
- Auto-remove threats: Enable
- Email notifications: Enable

---

## 🛡️ VPS-Level Security Hardening

### 1. **Firewall (UFW) - CRITICAL**

```bash
# Setup firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (change port if you modified it)
sudo ufw allow 22/tcp

# Allow HTTP & HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow WireGuard (if using VPN)
sudo ufw allow 51820/udp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status verbose
```

### 2. **Fail2Ban - Auto-block Brute Force**

```bash
# Install
sudo apt install fail2ban -y

# Create config
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo nano /etc/fail2ban/jail.local
```

**Configure:**
```ini
[DEFAULT]
bantime = 3600        # 1 hour ban
findtime = 600        # 10 minutes window
maxretry = 5          # 5 failed attempts

[sshd]
enabled = true
port = 22
logpath = /var/log/auth.log

[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
```

**Start:**
```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. **SSH Hardening**

```bash
sudo nano /etc/ssh/sshd_config
```

**Secure settings:**
```bash
# Disable root login
PermitRootLogin no

# Disable password authentication (use keys only)
PasswordAuthentication no

# Allow only specific users
AllowUsers yourusername

# Use SSH protocol 2 only
Protocol 2

# Change port (optional, security through obscurity)
Port 2222
```

**Restart SSH:**
```bash
sudo systemctl restart sshd
```

### 4. **Automatic Security Updates**

```bash
# Install unattended-upgrades
sudo apt install unattended-upgrades -y

# Configure
sudo dpkg-reconfigure -plow unattended-upgrades

# Enable
sudo systemctl enable unattended-upgrades
```

### 5. **Disable Root Account**

```bash
# Create regular user
sudo adduser litexpo_admin
sudo usermod -aG sudo litexpo_admin

# Lock root account
sudo passwd -l root
```

---

## 🔒 Application-Level Security

### 1. **Rate Limiting in nginx**

```nginx
# Define rate limit zone
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/m;

server {
    server_name energy.ekopolimeras.shop;
    
    # Apply rate limiting
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:8001;
    }
    
    location /api/login {
        limit_req zone=login_limit burst=2 nodelay;
        proxy_pass http://127.0.0.1:8001;
    }
}
```

### 2. **CORS Restrictions**

**In server-cors.py (already configured):**

```python
# Only allow specific origin
ALLOWED_ORIGIN = 'https://blog.ekopolimeras.shop'

# NOT this:
# ALLOWED_ORIGIN = '*'  # DO NOT USE IN PRODUCTION
```

### 3. **Input Validation**

**Add to server.py:**

```python
import re

def validate_input(data):
    """Validate and sanitize user input"""
    # Check for SQL injection attempts
    dangerous_patterns = [';--', 'DROP', 'DELETE', '<script']
    
    data_str = str(data)
    for pattern in dangerous_patterns:
        if pattern.lower() in data_str.lower():
            raise ValueError("Invalid input detected")
    
    return True

# Use in POST handlers
def handle_save_equipment(self, data):
    try:
        validate_input(data)
        # ... rest of code
    except ValueError:
        self.send_error(400, "Invalid data")
```

### 4. **Content Security Policy (CSP)**

**Add to nginx:**

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://energy.ekopolimeras.shop;" always;
```

### 5. **Security Headers**

**nginx configuration:**

```nginx
# Security headers
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

# HSTS (force HTTPS)
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

---

## 📊 Monitoring & Logging

### 1. **Log Collection**

```bash
# Create log rotation
sudo nano /etc/logrotate.d/energy-dashboard
```

```
/var/log/nginx/energy-*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        systemctl reload nginx
    endscript
}
```

### 2. **Intrusion Detection**

```bash
# Install AIDE (Advanced Intrusion Detection Environment)
sudo apt install aide -y

# Initialize database
sudo aideinit

# Check for changes daily
sudo cp /var/lib/aide/aide.db.new /var/lib/aide/aide.db
```

### 3. **Log Monitoring with Logwatch**

```bash
# Install
sudo apt install logwatch -y

# Configure daily email reports
sudo nano /etc/cron.daily/00logwatch
```

```bash
#!/bin/bash
/usr/sbin/logwatch --output mail --mailto your@email.com --detail high
```

### 4. **Uptime Monitoring**

**Use free services:**
- **UptimeRobot**: https://uptimerobot.com (free, 50 monitors)
- **StatusCake**: https://www.statuscake.com
- **Pingdom**: https://www.pingdom.com

**Monitor:**
- `https://energy.ekopolimeras.shop/api/equipment`
- `https://blog.ekopolimeras.shop/energy-dashboard`

**Alerts**: Email + SMS when site is down

---

## 🗄️ Data Protection

### 1. **Encrypt Sensitive Data**

**For config.json with passwords:**

```python
from cryptography.fernet import Fernet

# Generate key once
KEY = Fernet.generate_key()
cipher = Fernet(KEY)

# Encrypt sensitive config
encrypted_data = cipher.encrypt(json.dumps(config).encode())

# Save encrypted
with open('config.json.enc', 'wb') as f:
    f.write(encrypted_data)

# Decrypt when needed
with open('config.json.enc', 'rb') as f:
    decrypted = cipher.decrypt(f.read())
    config = json.loads(decrypted)
```

### 2. **Backup Strategy**

**Automated daily backups:**

```bash
#!/bin/bash
# /usr/local/bin/backup-dashboard.sh

BACKUP_DIR="/backups/energy"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup data files
tar -czf $BACKUP_DIR/data-$DATE.tar.gz \
    /var/www/energy-dashboard/*.json

# Backup to remote (optional)
rsync -avz $BACKUP_DIR/ user@backup-server:/backups/energy/

# Keep only last 30 days
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE" >> $BACKUP_DIR/backup.log
```

**Schedule:**
```bash
sudo crontab -e
# Add:
0 2 * * * /usr/local/bin/backup-dashboard.sh
```

### 3. **File Permissions**

```bash
# Secure file permissions
cd /var/www/energy-dashboard

# Files: read/write for owner, read-only for group
chmod 640 *.json
chmod 640 server.py

# Directory
chmod 750 /var/www/energy-dashboard

# Owner
chown -R www-data:www-data /var/www/energy-dashboard
```

---

## 📋 Security Checklist

### Before Launch:

- [ ] ✅ SSL/TLS certificate installed (`https://`)
- [ ] ✅ Firewall configured (UFW)
- [ ] ✅ Fail2Ban installed and active
- [ ] ✅ SSH hardened (no root, key-only)
- [ ] ✅ Access control implemented (choose one method)
- [ ] ✅ Security headers configured
- [ ] ✅ Rate limiting enabled
- [ ] ✅ CORS restricted to specific origin
- [ ] ✅ Automatic updates enabled
- [ ] ✅ Backup strategy implemented
- [ ] ✅ Monitoring tools configured
- [ ] ✅ Log rotation configured
- [ ] ✅ File permissions set correctly
- [ ] ✅ Sensitive data encrypted
- [ ] ✅ Test penetration (basic security audit)

### Monthly Maintenance:

- [ ] Review access logs
- [ ] Check Fail2Ban ban list
- [ ] Update system packages
- [ ] Verify backups work
- [ ] Review Cloudflare analytics
- [ ] Check SSL certificate expiry
- [ ] Rotate passwords/keys

---

## 🎯 Recommended Security Setup (Balanced)

**For Litexpo Dashboard, I recommend:**

### Tier 1: Essential (Do First - 1 hour)
1. ✅ **SSL/HTTPS** - Free with Let's Encrypt
2. ✅ **UFW Firewall** - Block unnecessary ports
3. ✅ **HTTP Basic Auth** - Quick access control
4. ✅ **Security Headers** - nginx configuration

### Tier 2: Standard (Do Week 1 - 2 hours)
5. ✅ **IP Whitelisting** - Office + home IPs
6. ✅ **Fail2Ban** - Auto-block brute force
7. ✅ **SSH Hardening** - Key-only authentication
8. ✅ **Automatic Backups** - Daily cron job

### Tier 3: Advanced (Optional - 4 hours)
9. ✅ **Cloudflare WAF** - DDoS protection
10. ✅ **VPN Access** - WireGuard for remote
11. ✅ **Monitoring** - UptimeRobot alerts
12. ✅ **Log Analysis** - Logwatch emails

---

## 🚨 Incident Response Plan

### If Breach Detected:

1. **Immediate Actions** (First 10 minutes):
   ```bash
   # Disconnect from internet
   sudo ufw deny out
   
   # Stop services
   sudo systemctl stop energy-dashboard
   sudo systemctl stop nginx
   
   # Preserve logs
   sudo cp -r /var/log /backup/incident-logs-$(date +%s)
   ```

2. **Investigation** (Next 1 hour):
   - Review access logs: `/var/log/nginx/`
   - Check auth logs: `/var/log/auth.log`
   - Look for unauthorized changes: `sudo aide --check`

3. **Recovery** (Next 2-4 hours):
   - Restore from backup
   - Change all passwords/keys
   - Update security rules
   - Patch vulnerabilities

4. **Post-Incident**:
   - Document what happened
   - Update security procedures
   - Notify affected parties (if needed)
   - Enhance monitoring

---

## 📞 Security Resources

### Tools for Testing:
- **SSL Test**: https://www.ssllabs.com/ssltest/
- **Security Headers**: https://securityheaders.com/
- **nmap**: Port scanning `nmap energy.ekopolimeras.shop`
- **OWASP ZAP**: Vulnerability scanning

### Stay Updated:
- **CVE Database**: https://cve.mitre.org/
- **nginx Security**: https://nginx.org/en/security_advisories.html
- **Ubuntu Security**: `sudo apt list --upgradable`

---

## Summary: Quick Wins

**Spend 1 hour implementing these for 80% security:**

```bash
# 1. Enable firewall (5 min)
sudo ufw enable

# 2. Install SSL (5 min)
sudo certbot --nginx -d energy.ekopolimeras.shop

# 3. Add Basic Auth (10 min)
sudo htpasswd -c /etc/nginx/.htpasswd admin

# 4. Configure security headers (15 min)
# Edit /etc/nginx/sites-available/energy-api
# Add all security headers

# 5. Setup Fail2Ban (10 min)
sudo apt install fail2ban -y

# 6. Enable automatic updates (5 min)
sudo apt install unattended-upgrades -y

# 7. Create backup script (10 min)
# Create /usr/local/bin/backup-dashboard.sh
```

**Result**: Professional-grade security for minimal effort!

---

**Document Version**: 1.0  
**Last Updated**: November 2025  
**Next Review**: Monthly

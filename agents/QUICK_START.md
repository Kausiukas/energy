# Quick Start Guide - Agent Deployment

## 🚀 5-Minute Deployment

### Step 1: Verify SSH Access (1 minute)

```bash
# Test SSH connection
ssh root@72.61.139.58

# If connection works, exit
exit
```

### Step 2: Run Deployment Script (2 minutes)

```bash
# Navigate to deployment directory
cd "D:\Sales Automation\Litexpo Energy\planb\viz\agents\deploy"

# Run deployment script
bash deploy_agents.sh
```

The script will:
- ✅ Create directory structure on VPS
- ✅ Upload all agent files
- ✅ Set file permissions
- ✅ Create configuration files
- ✅ Setup cron jobs
- ✅ Verify deployment

### Step 3: Configure Email Addresses (1 minute)

```bash
# SSH to VPS
ssh root@72.61.139.58

# Edit each config file and update email address
nano /opt/agents/guardian/config.yaml
nano /opt/agents/curator/config.yaml
nano /opt/agents/observer/config.yaml
nano /opt/agents/deployer/config.yaml
```

**Important**: Change `admin@litexpo.com` to your actual email address in all 4 files!

### Step 4: Test Agents (1 minute)

```bash
# Test Guardian
/opt/agents/guardian/scan.sh

# Test Observer
/opt/agents/observer/monitor_performance.sh

# Check logs
tail -20 /var/log/agents/*.log
```

## ✅ Verification Checklist

After deployment, verify:

- [ ] All agents exist: `ls -la /opt/agents/*/*.sh`
- [ ] Config files exist: `ls -la /opt/agents/*/config.yaml`
- [ ] Cron jobs installed: `crontab -l | grep "Litexpo Energy Agents"`
- [ ] Log files created: `ls -la /var/log/agents/*.log`
- [ ] Agents executable: All scripts show executable permission
- [ ] Email addresses updated in all config files

## 📊 Monitor Agents

### View Live Logs

```bash
# View all agent logs
tail -f /var/log/agents/*.log

# View specific agent
tail -f /var/log/agents/guardian.log
```

### Check Agent Status

```bash
# Check cron jobs
crontab -l

# Check if agents are scheduled
crontab -l | grep -E "(guardian|curator|observer)"

# Check cron service
systemctl status cron
```

### Verify Agents Running

```bash
# Check Guardian (every 5 minutes)
grep guardian /var/log/syslog | tail -5

# Check Curator (daily at 2 AM)
grep curator /var/log/syslog | tail -5

# Check Observer (every 5 minutes)
grep observer /var/log/syslog | tail -5
```

## 🔧 Quick Commands

### Manual Agent Execution

```bash
# Run Guardian
/opt/agents/guardian/scan.sh

# Run Curator (create backup)
/opt/agents/curator/backup.sh

# Run Observer
/opt/agents/observer/monitor_performance.sh

# Run Deployer (deploy code)
/opt/agents/deployer/deploy.sh
```

### View Recent Activity

```bash
# View Guardian blocked IPs
cat /var/log/guardian-blocks.log

# View performance metrics
tail -20 /var/log/performance-metrics.csv

# View backups
ls -lth /var/www/energy-dashboard/backups/
```

### Check Agent Health

```bash
# Test Guardian
/opt/agents/guardian/scan.sh && echo "✓ Guardian OK"

# Test Observer
/opt/agents/observer/monitor_performance.sh && echo "✓ Observer OK"

# Test Curator (backup)
/opt/agents/curator/backup.sh && echo "✓ Curator OK"
```

## 📧 Email Notifications

Agents send email alerts. To test:

```bash
# Test mail command
echo "Test email from VPS" | mail -s "Test" your-email@example.com

# If mail not working, install:
apt install mailutils -y
dpkg-reconfigure postfix
```

## 🆘 Troubleshooting

### Agents Not Running

```bash
# Check cron service
systemctl status cron
systemctl start cron  # if not running

# Verify cron jobs
crontab -l

# Check cron logs
grep CRON /var/log/syslog | tail -20
```

### Permission Errors

```bash
# Fix permissions
chmod +x /opt/agents/*/*.sh
chmod +x /opt/agents/shared/*.sh

# Fix log permissions
chmod 755 /var/log/agents
chmod 644 /var/log/agents/*.log
```

### Email Not Working

```bash
# Install mailutils
apt install mailutils -y

# Configure postfix
dpkg-reconfigure postfix

# Test email
echo "Test" | mail -s "Test" your-email@example.com
```

## 📚 Next Steps

1. **Monitor for 24 hours**: Watch logs to ensure agents work correctly
2. **Review alerts**: Check email for any alerts
3. **Test each agent**: Run each agent manually once
4. **Review configs**: Adjust thresholds as needed
5. **Document any customizations**: Note any changes made

## 📖 Full Documentation

- **Deployment Guide**: `deploy/README.md`
- **Agent Overview**: `README.md`
- **Deployment Summary**: `DEPLOYMENT_SUMMARY.md`
- **Individual Agent Docs**: `*/README.md`

---

**Total Deployment Time**: ~5 minutes  
**Status**: Ready to deploy  
**VPS Target**: 72.61.139.58


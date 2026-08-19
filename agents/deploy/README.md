# Agent Deployment Guide

## Overview

This directory contains scripts for deploying the four core operational agents to the VPS at `72.61.139.58`:

1. **Guardian** - Security Monitoring Agent
2. **Curator** - Backup Automation Agent
3. **Observer** - Performance Monitoring Agent
4. **Deployer** - CI/CD Automation Agent

## Prerequisites

Before deploying agents, ensure you have:

- [ ] SSH access to VPS (`72.61.139.58`)
- [ ] SSH key configured for password-less login
- [ ] Root or sudo access on VPS
- [ ] Git repository access (for Deployer)
- [ ] Mail command configured (for alerts)
- [ ] UFW firewall installed (for Guardian)
- [ ] Nginx logs accessible (for Guardian and Observer)

## Deployment Steps

### Step 1: Verify SSH Access

```bash
# Test SSH connection
ssh root@72.61.139.58

# If SSH key not configured, add it:
ssh-copy-id root@72.61.139.58
```

### Step 2: Run Deployment Script

From the local machine:

```bash
cd "D:\Sales Automation\Litexpo Energy\planb\viz\agents\deploy"

# Make deployment script executable (if needed)
chmod +x deploy_agents.sh

# Run deployment script
bash deploy_agents.sh
```

The script will:
1. Verify SSH access
2. Create directory structure on VPS
3. Upload agent files
4. Set file permissions
5. Create configuration files
6. Setup cron jobs
7. Verify deployment

### Step 3: Configure Agents

After deployment, edit configuration files on VPS:

```bash
ssh root@72.61.139.58

# Edit Guardian config
nano /opt/agents/guardian/config.yaml

# Edit Curator config
nano /opt/agents/curator/config.yaml

# Edit Observer config
nano /opt/agents/observer/config.yaml

# Edit Deployer config
nano /opt/agents/deployer/config.yaml
```

**Important**: Update email addresses in all config files!

### Step 4: Verify Deployment

Check agent status:

```bash
# Check cron jobs
crontab -l | grep "Litexpo Energy Agents"

# Check log files
ls -lh /var/log/agents/

# Test agent execution
/opt/agents/guardian/scan.sh
/opt/agents/observer/monitor_performance.sh
```

## Agent Schedules

After deployment, agents run on the following schedules:

| Agent | Schedule | Description |
|-------|----------|-------------|
| **Guardian** | Every 5 minutes | Security monitoring |
| **Curator** | Daily at 2 AM | Backup automation |
| **Observer** | Every 5 minutes | Performance monitoring |
| **Deployer** | On-demand | CI/CD automation |

## Manual Agent Execution

You can run agents manually at any time:

```bash
# Run Guardian
/opt/agents/guardian/scan.sh

# Run Curator (create backup)
/opt/agents/curator/backup.sh

# Run Observer
/opt/agents/observer/monitor_performance.sh

# Run Deployer (deploy new code)
/opt/agents/deployer/deploy.sh
```

## Monitoring Agent Activity

### View Logs

```bash
# View Guardian logs
tail -f /var/log/agents/guardian.log

# View Curator logs
tail -f /var/log/agents/curator.log

# View Observer logs
tail -f /var/log/agents/observer.log

# View Deployer logs
tail -f /var/log/agents/deployer.log

# View all logs
tail -f /var/log/agents/*.log
```

### Check Agent Status

```bash
# Check if agents are running (via cron)
ps aux | grep -E "(guardian|curator|observer|deployer)" | grep -v grep

# Check cron service status
systemctl status cron

# View cron execution history
grep CRON /var/log/syslog | tail -20
```

## Troubleshooting

### Agent Not Running

**Problem**: Agent not executing on schedule

**Solution**:
```bash
# Check cron service
systemctl status cron

# Check cron logs
grep CRON /var/log/syslog

# Verify cron jobs installed
crontab -l

# Test agent manually
/opt/agents/guardian/scan.sh
```

### Permission Denied

**Problem**: Scripts fail with "Permission denied"

**Solution**:
```bash
# Make scripts executable
chmod +x /opt/agents/*/*.sh
chmod +x /opt/agents/shared/*.sh

# Verify permissions
ls -lh /opt/agents/*/*.sh
```

### Email Not Sending

**Problem**: Alerts not received via email

**Solution**:
```bash
# Test mail command
echo "Test" | mail -s "Test" admin@litexpo.com

# Install mail command if missing
apt install mailutils -y

# Configure mail (postfix)
dpkg-reconfigure postfix
```

### Log Directory Not Writable

**Problem**: Logs not being written

**Solution**:
```bash
# Create log directory
mkdir -p /var/log/agents

# Set permissions
chmod 755 /var/log/agents

# Create log files
touch /var/log/agents/{guardian,curator,observer,deployer}.log
chmod 644 /var/log/agents/*.log
```

## Agent Configuration

Each agent has a `config.yaml` file in its directory. Edit these to customize behavior:

### Guardian Configuration

```yaml
name: guardian
type: security_monitoring
interval: 300s
alerts:
  email: admin@litexpo.com  # UPDATE THIS
thresholds:
  failed_login_attempts: 5
  request_rate_per_minute: 100
```

### Curator Configuration

```yaml
name: curator
type: backup_automation
backup:
  directory: /var/www/energy-dashboard/backups
  source_directory: /var/www/energy-dashboard
  retention_days: 30
alerts:
  email: admin@litexpo.com  # UPDATE THIS
```

### Observer Configuration

```yaml
name: observer
type: performance_monitoring
api:
  url: https://energy.ekopolimeras.shop/api/equipment
thresholds:
  response_time_warning_ms: 500
  response_time_critical_ms: 2000
  error_rate_critical_percent: 5
alerts:
  email: admin@litexpo.com  # UPDATE THIS
```

### Deployer Configuration

```yaml
name: deployer
type: ci_cd
repository:
  url: https://github.com/Kausiukas/energy.git
  branch: main
deploy:
  directory: /var/www/energy-dashboard
  backup_directory: /var/www/energy-dashboard/backups
service:
  name: energy-dashboard
api:
  url: https://energy.ekopolimeras.shop/api/equipment
test_before_deploy: true
rollback_on_failure: true
alerts:
  email: admin@litexpo.com  # UPDATE THIS
```

## Updating Agents

To update agents after initial deployment:

```bash
# From local machine
cd "D:\Sales Automation\Litexpo Energy\planb\viz\agents"

# Upload updated files
scp guardian/scan.sh root@72.61.139.58:/opt/agents/guardian/
scp curator/backup.sh root@72.61.139.58:/opt/agents/curator/
scp observer/monitor_performance.sh root@72.61.139.58:/opt/agents/observer/
scp deployer/deploy.sh root@72.61.139.58:/opt/agents/deployer/
scp shared/*.sh root@72.61.139.58:/opt/agents/shared/

# On VPS, set permissions
ssh root@72.61.139.58 "chmod +x /opt/agents/*/*.sh /opt/agents/shared/*.sh"
```

## Uninstalling Agents

To remove agents from VPS:

```bash
ssh root@72.61.139.58

# Remove cron jobs
crontab -l | grep -v "# Litexpo Energy Agents" | crontab -

# Remove agent files
rm -rf /opt/agents

# Remove log files (optional)
rm -f /var/log/agents/*.log
rm -f /var/log/guardian-blocks.log
rm -f /var/log/performance-metrics.csv
```

---

**Last Updated**: 2024  
**Status**: Ready for deployment  
**VPS Target**: 72.61.139.58


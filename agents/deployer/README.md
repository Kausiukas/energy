# Deployer - CI/CD Automation Agent

## Overview

Deployer is the CI/CD automation agent that handles automated deployments, testing, and rollback of the energy dashboard application.

## Functionality

### Deployment Operations
- **Code Pulling**: Pulls latest code from Git repository
- **Pre-Deployment Backup**: Creates backup before deploying
- **Testing**: Runs tests before deployment (if enabled)
- **Service Restart**: Restarts application service
- **Health Checks**: Verifies deployment success
- **Automatic Rollback**: Rolls back on failure

### Actions
- **Git Integration**: Pulls from configured repository and branch
- **Backup Creation**: Creates timestamped backups before changes
- **Service Management**: Handles systemd service restarts
- **Email Notifications**: Sends deployment status notifications

## Schedule

- **Frequency**: On-demand (manual execution or webhook)
- **Manual Execution**: Run with `/opt/agents/deployer/deploy.sh`
- **Webhook**: Can be triggered via GitHub webhook (future enhancement)

## Configuration

Edit `/opt/agents/deployer/config.yaml` to customize:

```yaml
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

alerts:
  email: your-email@example.com  # UPDATE THIS
```

## Deployment Process

1. **Verify Prerequisites**: Checks Git repo, service, and API
2. **Create Backup**: Creates pre-deployment backup
3. **Pull Latest Code**: Fetches and pulls from repository
4. **Run Tests**: Executes test suite (if enabled)
5. **Restart Service**: Restarts application service
6. **Health Check**: Verifies API is responding
7. **Rollback if Failed**: Automatically rolls back on failure
8. **Send Notifications**: Emails deployment status

## Logs

- **Agent Log**: `/var/log/agents/deployer.log`
- **Pre-Deployment Backups**: `/var/www/energy-dashboard/backups/pre-deploy-*.tar.gz`
- **Service Logs**: `journalctl -u energy-dashboard`

## Manual Execution

```bash
# Deploy latest code
/opt/agents/deployer/deploy.sh

# View deployment logs
tail -f /var/log/agents/deployer.log

# Check service status after deployment
systemctl status energy-dashboard

# Verify API is working
curl https://energy.ekopolimeras.shop/api/equipment
```

## Manual Rollback

If automatic rollback fails or you need to rollback manually:

```bash
# 1. List available backups
ls -lth /var/www/energy-dashboard/backups/pre-deploy-*.tar.gz

# 2. Stop service
systemctl stop energy-dashboard

# 3. Extract backup
cd /var/www
tar -xzf energy-dashboard/backups/pre-deploy-YYYYMMDD_HHMMSS.tar.gz

# 4. Restart service
systemctl start energy-dashboard

# 5. Verify
systemctl status energy-dashboard
curl https://energy.ekopolimeras.shop/api/equipment
```

## GitHub Webhook Setup (Future)

To enable automatic deployments on Git push:

1. Create webhook in GitHub repository
2. Set webhook URL: `http://72.61.139.58:8080/webhook/deploy`
3. Configure webhook to trigger on push to `main` branch
4. Deployer will automatically deploy on push

## Troubleshooting

### Deployment Failed - Git Pull Error
- Check Git credentials: `git config --list`
- Verify repository URL: `cd /var/www/energy-dashboard && git remote -v`
- Check network connectivity: `ping github.com`
- Verify SSH key access if using SSH URL

### Service Restart Failed
- Check service file: `systemctl cat energy-dashboard`
- Verify service exists: `systemctl list-unit-files | grep energy-dashboard`
- Check service logs: `journalctl -u energy-dashboard -n 50`
- Test manual restart: `systemctl restart energy-dashboard`

### Health Check Failed
- Test API manually: `curl https://energy.ekopolimeras.shop/api/equipment`
- Check nginx configuration: `nginx -t`
- Verify nginx is running: `systemctl status nginx`
- Check firewall rules: `ufw status`

### Rollback Failed
- Verify backup file exists: `ls -l /var/www/energy-dashboard/backups/pre-deploy-*.tar.gz`
- Check backup integrity: `tar -tzf backup-*.tar.gz > /dev/null`
- Ensure sufficient disk space: `df -h`
- Check file permissions: `ls -ld /var/www/energy-dashboard`

## Prerequisites

- Git repository access
- SSH key configured (if using SSH URL)
- Read/write access to deployment directory
- Systemd service configured
- API endpoint accessible
- Email configured for notifications

## Safety Features

- **Pre-Deployment Backups**: Always creates backup before changes
- **Automatic Rollback**: Rolls back on any failure
- **Health Checks**: Verifies deployment success
- **Test Execution**: Runs tests before deploying (optional)
- **Email Notifications**: Alerts on success/failure

---

**Status**: Active  
**Trigger**: Manual execution or webhook (future)


# Curator - Backup Automation Agent

## Overview

Curator is the backup automation agent that creates regular backups of the energy dashboard application and data.

## Functionality

### Backup Operations
- **Automated Backups**: Creates daily backups at 2 AM
- **Backup Integrity**: Verifies backup integrity after creation
- **Retention Management**: Automatically cleans up old backups
- **Backup Listing**: Provides backup inventory and status

### Actions
- **Compressed Backups**: Creates tar.gz archives
- **Email Notifications**: Sends success/failure notifications
- **Backup Reports**: Generates backup status reports

## Schedule

- **Frequency**: Daily at 2:00 AM (via cron)
- **Manual Execution**: Can be run anytime with `/opt/agents/curator/backup.sh`

## Configuration

Edit `/opt/agents/curator/config.yaml` to customize:

```yaml
backup:
  directory: /var/www/energy-dashboard/backups
  source_directory: /var/www/energy-dashboard
  retention_days: 30  # Keep backups for 30 days

alerts:
  email: your-email@example.com  # UPDATE THIS
```

## Logs

- **Agent Log**: `/var/log/agents/curator.log`
- **Backup Location**: `/var/www/energy-dashboard/backups/`
- **Backup Format**: `backup-YYYYMMDD_HHMMSS.tar.gz`

## Manual Execution

```bash
# Create backup manually
/opt/agents/curator/backup.sh

# View recent logs
tail -f /var/log/agents/curator.log

# List backups
ls -lh /var/www/energy-dashboard/backups/

# View backup details
tar -tzf /var/www/energy-dashboard/backups/backup-*.tar.gz | head -20

# Restore from backup
cd /var/www/energy-dashboard
tar -xzf ../backups/backup-YYYYMMDD_HHMMSS.tar.gz
```

## Restore from Backup

### Full Restore

```bash
# 1. Stop service
systemctl stop energy-dashboard

# 2. Navigate to parent directory
cd /var/www

# 3. Extract backup
tar -xzf energy-dashboard/backups/backup-YYYYMMDD_HHMMSS.tar.gz

# 4. Restart service
systemctl start energy-dashboard

# 5. Verify service
systemctl status energy-dashboard
curl https://energy.ekopolimeras.shop/api/equipment
```

### Selective Restore

```bash
# Restore specific file
tar -xzf backup-*.tar.gz path/to/specific/file.json

# List backup contents
tar -tzf backup-*.tar.gz | grep filename
```

## Backup Verification

Curator automatically verifies backup integrity. To manually verify:

```bash
# Check backup integrity
tar -tzf /var/www/energy-dashboard/backups/backup-*.tar.gz > /dev/null

# Check backup size
du -h /var/www/energy-dashboard/backups/backup-*.tar.gz
```

## Troubleshooting

### Backup Creation Failed
- Check disk space: `df -h`
- Verify source directory exists: `ls -ld /var/www/energy-dashboard`
- Check write permissions: `ls -ld /var/www/energy-dashboard/backups`

### Old Backups Not Deleted
- Check retention_days setting in config
- Verify cron job is running: `crontab -l`
- Check curator log for errors: `tail -50 /var/log/agents/curator.log`

### Disk Space Issues
- Check backup directory size: `du -sh /var/www/energy-dashboard/backups`
- Reduce retention_days if needed
- Manually delete old backups: `find /var/www/energy-dashboard/backups -name "*.tar.gz" -mtime +30 -delete`

## Prerequisites

- Write access to backup directory
- Read access to source directory
- Sufficient disk space for backups
- `tar` command available

---

**Status**: Active  
**Cron Schedule**: `0 2 * * *` (daily at 2 AM)


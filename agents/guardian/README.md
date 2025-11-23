# Guardian - Security Monitoring Agent

## Overview

Guardian is the security monitoring agent that continuously monitors the system for security threats and suspicious activity.

## Functionality

### Security Monitoring
- **Brute Force Detection**: Monitors for repeated failed login attempts (401, 403, 429 responses)
- **High Request Rate Detection**: Alerts on IPs making excessive requests
- **SSL Certificate Monitoring**: Checks SSL certificate expiry dates
- **Traffic Pattern Analysis**: Identifies suspicious patterns in access logs

### Actions
- **Automatic IP Blocking**: Blocks IPs after threshold of failed attempts
- **Email Alerts**: Sends email notifications on security events
- **Security Reports**: Generates periodic security reports

## Schedule

- **Frequency**: Every 5 minutes (via cron)
- **Manual Execution**: Can be run anytime with `/opt/agents/guardian/scan.sh`

## Configuration

Edit `/opt/agents/guardian/config.yaml` to customize:

```yaml
alerts:
  email: your-email@example.com  # UPDATE THIS

thresholds:
  failed_login_attempts: 5  # Adjust based on your needs
  request_rate_per_minute: 100
```

## Logs

- **Agent Log**: `/var/log/agents/guardian.log`
- **Blocked IPs**: `/var/log/guardian-blocks.log`
- **Security Reports**: `/var/log/agents/guardian-report-*.txt`

## Manual Execution

```bash
# Run security scan
/opt/agents/guardian/scan.sh

# View recent logs
tail -f /var/log/agents/guardian.log

# Check blocked IPs
cat /var/log/guardian-blocks.log

# View firewall rules (if using ufw)
ufw status numbered
```

## Troubleshooting

### IP Blocking Not Working
- Check if `ufw` is installed: `which ufw`
- Verify permissions: `sudo ufw status`
- Check firewall service: `systemctl status ufw`

### Email Alerts Not Sending
- Test mail command: `echo "Test" | mail -s "Test" your-email@example.com`
- Check mail configuration: `dpkg-reconfigure postfix`
- Verify email address in config file

### Logs Not Accessible
- Check nginx log paths in config
- Verify log file permissions: `ls -l /var/log/nginx/`
- Check if nginx is running: `systemctl status nginx`

## Prerequisites

- `ufw` or `iptables` for IP blocking
- `mail` command for email alerts
- Access to nginx log files
- Read access to log directories

---

**Status**: Active  
**Cron Schedule**: `*/5 * * * *` (every 5 minutes)


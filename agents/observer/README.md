# Observer - Performance Monitoring Agent

## Overview

Observer is the performance monitoring agent that continuously monitors API performance, resource usage, and service health.

## Functionality

### Performance Monitoring
- **API Response Time**: Tracks API endpoint response times
- **Error Rate Calculation**: Monitors error rates from recent requests
- **Service Status**: Verifies services are running
- **Resource Usage**: Tracks CPU, Memory, and Disk usage

### Actions
- **Performance Alerts**: Sends alerts on slow responses or high error rates
- **Resource Alerts**: Alerts on high resource usage
- **Performance Reports**: Generates daily performance reports
- **Metrics Logging**: Logs metrics to CSV for analysis

## Schedule

- **Frequency**: Every 5 minutes (via cron)
- **Manual Execution**: Can be run anytime with `/opt/agents/observer/monitor_performance.sh`

## Configuration

Edit `/opt/agents/observer/config.yaml` to customize:

```yaml
api:
  url: https://energy.ekopolimeras.shop/api/equipment

thresholds:
  response_time_warning_ms: 500
  response_time_critical_ms: 2000
  error_rate_critical_percent: 5

alerts:
  email: your-email@example.com  # UPDATE THIS
```

## Logs

- **Agent Log**: `/var/log/agents/observer.log`
- **Metrics CSV**: `/var/log/performance-metrics.csv`
- **Performance Reports**: `/var/log/agents/observer-report-*.txt`

## Metrics

Metrics are logged in CSV format:

```
timestamp,response_time_ms,status_code,error
2024-01-01 12:00:00,245,200,
2024-01-01 12:05:00,1800,200,warning_slow
2024-01-01 12:10:00,0,0,connection_failed
```

## Manual Execution

```bash
# Run performance check
/opt/agents/observer/monitor_performance.sh

# View recent logs
tail -f /var/log/agents/observer.log

# View metrics
tail -20 /var/log/performance-metrics.csv

# Analyze metrics
awk -F',' '{print $2}' /var/log/performance-metrics.csv | sort -n | tail -10
```

## Performance Analysis

### Average Response Time

```bash
awk -F',' 'NR>1 {sum+=$2; count++} END {print "Average:", sum/count "ms"}' \
  /var/log/performance-metrics.csv
```

### Error Rate

```bash
total=$(wc -l < /var/log/performance-metrics.csv)
errors=$(grep -v "^timestamp" /var/log/performance-metrics.csv | \
  awk -F',' '$3 >= 400 || $4 != ""' | wc -l)
rate=$(echo "scale=2; $errors * 100 / ($total - 1)" | bc)
echo "Error rate: ${rate}%"
```

### Service Status

```bash
# Check service status
systemctl status energy-dashboard

# View service logs
journalctl -u energy-dashboard -n 50
```

## Troubleshooting

### API Not Responding
- Check service status: `systemctl status energy-dashboard`
- Test API manually: `curl https://energy.ekopolimeras.shop/api/equipment`
- Check nginx status: `systemctl status nginx`
- Review service logs: `journalctl -u energy-dashboard -n 50`

### High Response Times
- Check server resources: `top`, `free -h`, `df -h`
- Review application logs for errors
- Check database performance (if applicable)
- Review nginx configuration

### Metrics Not Logging
- Check metrics file permissions: `ls -l /var/log/performance-metrics.csv`
- Verify log directory exists: `ls -ld /var/log/agents`
- Check disk space: `df -h`

## Prerequisites

- `curl` command for API testing
- `bc` command for calculations
- Access to systemd services
- Write access to metrics file

---

**Status**: Active  
**Cron Schedule**: `*/5 * * * *` (every 5 minutes)


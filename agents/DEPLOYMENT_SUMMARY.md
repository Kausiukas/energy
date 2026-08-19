# Core Operational Agents - Deployment Summary

## ✅ Status: Ready for Deployment

All four core operational agents have been implemented and are ready for deployment to VPS at `72.61.139.58`.

---

## 📦 Deployment Package Contents

### Agents Implemented

1. **Guardian** - Security Monitoring Agent
   - File: `guardian/scan.sh`
   - Config: `guardian/config.yaml`
   - Function: Real-time security monitoring, threat detection, IP blocking

2. **Curator** - Backup Automation Agent
   - File: `curator/backup.sh`
   - Config: `curator/config.yaml`
   - Function: Automated backups, backup integrity verification, cleanup

3. **Observer** - Performance Monitoring Agent
   - File: `observer/monitor_performance.sh`
   - Config: `observer/config.yaml`
   - Function: API performance monitoring, resource usage tracking, alerts

4. **Deployer** - CI/CD Automation Agent
   - File: `deployer/deploy.sh`
   - Config: `deployer/config.yaml`
   - Function: Automated deployments, rollback on failure, health checks

### Shared Utilities

- `shared/logging.sh` - Centralized logging utilities
- `shared/verification.sh` - Zero-trust verification functions

### Deployment Scripts

- `deploy/deploy_agents.sh` - Main deployment script
- `deploy/README.md` - Deployment guide and instructions

---

## 🚀 Quick Start Deployment

### Prerequisites

Before deploying, ensure:

- [ ] SSH access to `72.61.139.58`
- [ ] SSH key configured for password-less login
- [ ] Root or sudo access on VPS
- [ ] Git repository access (for Deployer)
- [ ] Mail command configured (for alerts)
- [ ] UFW firewall installed (for Guardian)
- [ ] Nginx logs accessible (for Guardian and Observer)

### Deployment Steps

1. **Verify SSH Access**
   ```bash
   ssh root@72.61.139.58
   ```

2. **Run Deployment Script**
   ```bash
   cd "D:\Sales Automation\Litexpo Energy\planb\viz\agents\deploy"
   bash deploy_agents.sh
   ```

3. **Configure Agents** (after deployment)
   ```bash
   ssh root@72.61.139.58
   nano /opt/agents/guardian/config.yaml
   nano /opt/agents/curator/config.yaml
   nano /opt/agents/observer/config.yaml
   nano /opt/agents/deployer/config.yaml
   ```
   
   **Important**: Update email addresses in all config files!

4. **Verify Deployment**
   ```bash
   # Check cron jobs
   crontab -l | grep "Litexpo Energy Agents"
   
   # Check log files
   ls -lh /var/log/agents/
   
   # Test agent execution
   /opt/agents/guardian/scan.sh
   /opt/agents/observer/monitor_performance.sh
   ```

---

## 📋 Agent Schedules

After deployment, agents run on the following schedules:

| Agent | Schedule | Description |
|-------|----------|-------------|
| **Guardian** | Every 5 minutes | Security monitoring |
| **Curator** | Daily at 2 AM | Backup automation |
| **Observer** | Every 5 minutes | Performance monitoring |
| **Deployer** | On-demand | CI/CD automation |

---

## 🔧 Configuration

Each agent has a `config.yaml` file that can be customized:

### Guardian Configuration
- Email alerts: `alerts.email`
- Failed login threshold: `thresholds.failed_login_attempts`
- Request rate threshold: `thresholds.request_rate_per_minute`

### Curator Configuration
- Backup directory: `backup.directory`
- Source directory: `backup.source_directory`
- Retention days: `backup.retention_days`

### Observer Configuration
- API URL: `api.url`
- Response time warning: `thresholds.response_time_warning_ms`
- Response time critical: `thresholds.response_time_critical_ms`

### Deployer Configuration
- Repository URL: `repository.url`
- Repository branch: `repository.branch`
- Service name: `service.name`
- API URL: `api.url`

**Note**: Update email addresses in all config files before deployment!

---

## 📊 Monitoring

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
# Check cron jobs
crontab -l | grep "Litexpo Energy Agents"

# Check if agents are running
ps aux | grep -E "(guardian|curator|observer|deployer)" | grep -v grep

# Check cron service status
systemctl status cron
```

---

## 🔒 Zero-Trust Verification Principles

All agents follow zero-trust verification principles:

- ✅ **Verify before trust**: Every operation verified independently
- ✅ **Least privilege**: Minimal permissions required
- ✅ **Audit everything**: All actions logged
- ✅ **Fail secure**: Default deny on errors
- ✅ **Explicit validation**: All inputs validated

---

## 🛠️ Manual Agent Execution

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

---

## 🔄 Updating Agents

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

---

## 📝 Files Structure

```
agents/
├── README.md                      # Overview and quick start
├── DEPLOYMENT_SUMMARY.md          # This file
├── guardian/
│   ├── scan.sh                    # Security monitoring script
│   └── config.yaml                # Guardian configuration
├── curator/
│   ├── backup.sh                  # Backup automation script
│   └── config.yaml                # Curator configuration
├── observer/
│   ├── monitor_performance.sh     # Performance monitoring script
│   └── config.yaml                # Observer configuration
├── deployer/
│   ├── deploy.sh                  # Deployment automation script
│   └── config.yaml                # Deployer configuration
├── shared/
│   ├── logging.sh                 # Shared logging utilities
│   └── verification.sh            # Verification functions
└── deploy/
    ├── deploy_agents.sh           # Main deployment script
    └── README.md                  # Deployment guide
```

---

## ✅ Verification Checklist

After deployment, verify:

- [ ] All agent scripts exist and are executable
- [ ] Configuration files exist and have correct email addresses
- [ ] Cron jobs are installed and scheduled correctly
- [ ] Log directories exist and are writable
- [ ] Agents can be executed manually without errors
- [ ] Logs are being written to `/var/log/agents/`
- [ ] Email alerts are working (test with Guardian or Observer)
- [ ] Backups are being created (test with Curator)
- [ ] Deployment automation works (test with Deployer)

---

## 🐛 Troubleshooting

See `deploy/README.md` for detailed troubleshooting guide.

Common issues:
- **Permission denied**: Run `chmod +x /opt/agents/*/*.sh`
- **Email not sending**: Configure mail command (`apt install mailutils`)
- **Logs not writing**: Create log directory (`mkdir -p /var/log/agents`)
- **Cron not running**: Check cron service (`systemctl status cron`)

---

## 📚 Additional Documentation

- **Deployment Guide**: `deploy/README.md`
- **Agent Specifications**: `../docs/agents.md`
- **Implementation Plan**: `../docs/implementation_plan.md`
- **Cursor Rules**: `../.cursor/rules/`

---

## 🎯 Next Steps

After deploying core agents:

1. **Monitor First Run**: Watch logs for 24 hours to ensure agents work correctly
2. **Configure Alerts**: Update email addresses in all config files
3. **Test Each Agent**: Run each agent manually to verify functionality
4. **Review Logs**: Check logs daily for the first week
5. **Phase 2 Agents**: Deploy user support agents (Concierge, Ticket Master)
6. **Phase 3 Agents**: Deploy development agents (Librarian, Debugger, Innovator)
7. **Master Orchestrator**: Deploy Conductor for agent coordination

---

**Status**: ✅ Ready for Deployment  
**VPS Target**: 72.61.139.58  
**Last Updated**: 2024


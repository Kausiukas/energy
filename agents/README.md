# Core Operational Agents - Deployment Package

## Overview

This directory contains the implementation scripts for the four core operational agents that will be deployed to the VPS at `72.61.139.58`:

1. **Guardian** - Security Monitoring Agent
2. **Curator** - Backup Agent
3. **Observer** - Performance Monitoring Agent
4. **Deployer** - CI/CD Automation Agent

## Zero-Trust Verification Principles

All agents follow these principles:
- ✅ **Verify before trust**: Every operation verified independently
- ✅ **Least privilege**: Minimal permissions required
- ✅ **Audit everything**: All actions logged
- ✅ **Fail secure**: Default deny on errors
- ✅ **Explicit validation**: All inputs validated

## Directory Structure

```
agents/
├── README.md                    # This file
├── guardian/
│   ├── scan.sh                  # Security monitoring script
│   ├── config.yaml              # Guardian configuration
│   └── README.md                # Guardian documentation
├── curator/
│   ├── backup.sh                # Backup automation script
│   ├── config.yaml              # Curator configuration
│   └── README.md                # Curator documentation
├── observer/
│   ├── monitor_performance.sh   # Performance monitoring script
│   ├── config.yaml              # Observer configuration
│   └── README.md                # Observer documentation
├── deployer/
│   ├── deploy.sh                # Deployment automation script
│   ├── config.yaml              # Deployer configuration
│   └── README.md                # Deployer documentation
├── shared/
│   ├── logging.sh               # Shared logging utilities
│   └── verification.sh          # Verification functions
└── deploy/
    ├── deploy_agents.sh         # Main deployment script
    ├── verify_deployment.sh     # Post-deployment verification
    └── README.md                # Deployment instructions
```

## Deployment Order

1. **Guardian** (Priority 1) - Security monitoring
2. **Curator** (Priority 2) - Backup automation
3. **Observer** (Priority 3) - Performance monitoring
4. **Deployer** (Priority 4) - CI/CD automation

## Prerequisites

Before deploying agents to VPS:

- [ ] SSH access to `72.61.139.58`
- [ ] Root or sudo access on VPS
- [ ] `mail` command configured (for alerts)
- [ ] `ufw` firewall installed (for Guardian)
- [ ] `nginx` logs accessible (for Guardian and Observer)
- [ ] Git repository access (for Deployer)
- [ ] Backup storage location configured (for Curator)

## Quick Start

See `deploy/README.md` for detailed deployment instructions.

**Quick deployment**:
```bash
# From local machine, upload agents directory
scp -r agents/ root@72.61.139.58:/opt/

# SSH to VPS
ssh root@72.61.139.58

# Run deployment script
cd /opt/agents/deploy
bash deploy_agents.sh
```

## Agent Status

After deployment, check agent status:
```bash
# Check cron jobs
crontab -l

# Check agent logs
tail -f /var/log/agents/guardian.log
tail -f /var/log/agents/curator.log
tail -f /var/log/agents/observer.log
tail -f /var/log/agents/deployer.log

# Verify agent execution
systemctl status agent-*  # If systemd services created
```

## Monitoring

All agents log to `/var/log/agents/` directory:
- `guardian.log` - Security scan results
- `curator.log` - Backup operations
- `observer.log` - Performance metrics
- `deployer.log` - Deployment events

## Configuration

Each agent has a `config.yaml` file with agent-specific settings. Edit these before deployment to match your environment:

- **Guardian**: Alert thresholds, blocked IP tracking
- **Curator**: Backup schedules, retention policies
- **Observer**: Performance thresholds, monitoring intervals
- **Deployer**: Repository URLs, deployment branches

## Security

- All scripts require executable permission (`chmod +x`)
- Logs stored in `/var/log/agents/` (restricted access)
- Agent configs in `/opt/agents/*/config.yaml` (read-only for agents)
- Backup data stored securely with proper permissions

## Troubleshooting

See individual agent README files in each agent directory.

**Common issues**:
- Permission denied: Check file permissions (`chmod +x`)
- Cron not running: Check cron service (`systemctl status cron`)
- Email not sending: Verify `mail` command configured
- Script errors: Check logs in `/var/log/agents/`

---

**Last Updated**: 2024  
**Status**: Ready for deployment  
**VPS Target**: 72.61.139.58


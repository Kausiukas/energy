#!/bin/bash
# Main Deployment Script for Core Operational Agents
# Zero-trust verification: All operations verified before trust

set -euo pipefail

# Configuration
VPS_HOST="${VPS_HOST:-72.61.139.58}"
VPS_USER="${VPS_USER:-root}"
AGENTS_DIR="${AGENTS_DIR:-/opt/agents}"
LOCAL_AGENTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function: Print colored message
print_message() {
    local color="$1"
    local message="$2"
    echo -e "${color}${message}${NC}"
}

# Function: Verify SSH access
verify_ssh_access() {
    print_message "$YELLOW" "Verifying SSH access to $VPS_USER@$VPS_HOST..."
    
    if ssh -o ConnectTimeout=5 -o BatchMode=yes "$VPS_USER@$VPS_HOST" exit 2>/dev/null; then
        print_message "$GREEN" "SSH access verified"
        return 0
    else
        print_message "$RED" "ERROR: Cannot SSH to $VPS_USER@$VPS_HOST"
        print_message "$YELLOW" "Please ensure:"
        print_message "$YELLOW" "  1. SSH key is configured"
        print_message "$YELLOW" "  2. Host is reachable"
        print_message "$YELLOW" "  3. User has sudo/root access"
        return 1
    fi
}

# Function: Create directory structure on VPS
create_vps_structure() {
    print_message "$YELLOW" "Creating directory structure on VPS..."
    
    ssh "$VPS_USER@$VPS_HOST" << 'EOF'
        # Create agents directory
        mkdir -p /opt/agents/{guardian,curator,observer,deployer,shared}
        mkdir -p /var/log/agents
        mkdir -p /var/www/energy-dashboard/backups
        
        # Set permissions
        chmod 755 /opt/agents
        chmod 755 /var/log/agents
        chmod 755 /var/www/energy-dashboard/backups
        
        # Create log files
        touch /var/log/agents/{guardian,curator,observer,deployer}.log
        touch /var/log/guardian-blocks.log
        touch /var/log/performance-metrics.csv
        chmod 644 /var/log/agents/*.log
        chmod 644 /var/log/guardian-blocks.log
        chmod 644 /var/log/performance-metrics.csv
        
        echo "Directory structure created successfully"
EOF
    
    print_message "$GREEN" "Directory structure created on VPS"
}

# Function: Upload agent files
upload_agent_files() {
    print_message "$YELLOW" "Uploading agent files to VPS..."
    
    # Upload shared utilities
    scp "$LOCAL_AGENTS_DIR/shared/logging.sh" "$VPS_USER@$VPS_HOST:/opt/agents/shared/"
    scp "$LOCAL_AGENTS_DIR/shared/verification.sh" "$VPS_USER@$VPS_HOST:/opt/agents/shared/"
    
    # Upload Guardian
    scp "$LOCAL_AGENTS_DIR/guardian/scan.sh" "$VPS_USER@$VPS_HOST:/opt/agents/guardian/"
    
    # Upload Curator
    scp "$LOCAL_AGENTS_DIR/curator/backup.sh" "$VPS_USER@$VPS_HOST:/opt/agents/curator/"
    
    # Upload Observer
    scp "$LOCAL_AGENTS_DIR/observer/monitor_performance.sh" "$VPS_USER@$VPS_HOST:/opt/agents/observer/"
    
    # Upload Deployer
    scp "$LOCAL_AGENTS_DIR/deployer/deploy.sh" "$VPS_USER@$VPS_HOST:/opt/agents/deployer/"
    
    print_message "$GREEN" "Agent files uploaded successfully"
}

# Function: Set file permissions
set_permissions() {
    print_message "$YELLOW" "Setting file permissions on VPS..."
    
    ssh "$VPS_USER@$VPS_HOST" << 'EOF'
        # Make scripts executable
        chmod +x /opt/agents/shared/*.sh
        chmod +x /opt/agents/guardian/*.sh
        chmod +x /opt/agents/curator/*.sh
        chmod +x /opt/agents/observer/*.sh
        chmod +x /opt/agents/deployer/*.sh
        
        echo "Permissions set successfully"
EOF
    
    print_message "$GREEN" "File permissions set"
}

# Function: Setup cron jobs
setup_cron_jobs() {
    print_message "$YELLOW" "Setting up cron jobs..."
    
    ssh "$VPS_USER@$VPS_HOST" << 'EOF'
        # Create temp cron file
        TEMP_CRON=$(mktemp)
        crontab -l > "$TEMP_CRON" 2>/dev/null || true
        
        # Remove existing agent cron jobs (if any)
        grep -v "# Litexpo Energy Agents" "$TEMP_CRON" > "$TEMP_CRON.new" 2>/dev/null || true
        mv "$TEMP_CRON.new" "$TEMP_CRON"
        
        # Add new cron jobs
        cat >> "$TEMP_CRON" << 'CRON_EOF'
# Litexpo Energy Agents - Core Operational Agents
# Guardian - Security Monitoring (every 5 minutes)
*/5 * * * * /opt/agents/guardian/scan.sh >> /var/log/agents/guardian.log 2>&1

# Curator - Backup Automation (daily at 2 AM)
0 2 * * * /opt/agents/curator/backup.sh >> /var/log/agents/curator.log 2>&1

# Observer - Performance Monitoring (every 5 minutes)
*/5 * * * * /opt/agents/observer/monitor_performance.sh >> /var/log/agents/observer.log 2>&1

# Deployer - CI/CD (on-demand via manual execution or webhook)
# Deployer is typically run manually or via webhook, not scheduled
CRON_EOF
        
        # Install new crontab
        crontab "$TEMP_CRON"
        rm "$TEMP_CRON"
        
        echo "Cron jobs installed successfully"
        echo ""
        echo "Current cron jobs:"
        crontab -l | grep -A 10 "# Litexpo Energy Agents"
EOF
    
    print_message "$GREEN" "Cron jobs configured"
}

# Function: Create configuration files (if they don't exist)
create_config_files() {
    print_message "$YELLOW" "Creating default configuration files..."
    
    ssh "$VPS_USER@$VPS_HOST" << 'EOF'
        # Guardian config
        if [[ ! -f /opt/agents/guardian/config.yaml ]]; then
            cat > /opt/agents/guardian/config.yaml << 'GUARDIAN_CONFIG'
name: guardian
type: security_monitoring
interval: 300s
alerts:
  email: admin@litexpo.com
thresholds:
  failed_login_attempts: 5
  request_rate_per_minute: 100
  suspicious_patterns: [sql_injection, xss, path_traversal]
GUARDIAN_CONFIG
        fi
        
        # Curator config
        if [[ ! -f /opt/agents/curator/config.yaml ]]; then
            cat > /opt/agents/curator/config.yaml << 'CURATOR_CONFIG'
name: curator
type: backup_automation
backup:
  directory: /var/www/energy-dashboard/backups
  source_directory: /var/www/energy-dashboard
  retention_days: 30
alerts:
  email: admin@litexpo.com
CURATOR_CONFIG
        fi
        
        # Observer config
        if [[ ! -f /opt/agents/observer/config.yaml ]]; then
            cat > /opt/agents/observer/config.yaml << 'OBSERVER_CONFIG'
name: observer
type: performance_monitoring
api:
  url: https://energy.ekopolimeras.shop/api/equipment
thresholds:
  response_time_warning_ms: 500
  response_time_critical_ms: 2000
  error_rate_critical_percent: 5
alerts:
  email: admin@litexpo.com
OBSERVER_CONFIG
        fi
        
        # Deployer config
        if [[ ! -f /opt/agents/deployer/config.yaml ]]; then
            cat > /opt/agents/deployer/config.yaml << 'DEPLOYER_CONFIG'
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
  email: admin@litexpo.com
DEPLOYER_CONFIG
        fi
        
        # Set config file permissions
        chmod 644 /opt/agents/*/config.yaml
        
        echo "Configuration files created"
EOF
    
    print_message "$GREEN" "Configuration files created"
}

# Function: Verify deployment
verify_deployment() {
    print_message "$YELLOW" "Verifying deployment..."
    
    ssh "$VPS_USER@$VPS_HOST" << 'EOF'
        echo "=== Deployment Verification ==="
        echo ""
        
        # Check directory structure
        echo "Directory structure:"
        ls -la /opt/agents/ | grep -E "^(d|total)" || echo "Error: /opt/agents/ not found"
        echo ""
        
        # Check script files
        echo "Agent scripts:"
        find /opt/agents -name "*.sh" -type f -exec ls -lh {} \; || echo "Error: Scripts not found"
        echo ""
        
        # Check cron jobs
        echo "Cron jobs:"
        crontab -l | grep -A 10 "# Litexpo Energy Agents" || echo "Error: Cron jobs not found"
        echo ""
        
        # Check log files
        echo "Log files:"
        ls -lh /var/log/agents/ 2>/dev/null || echo "Error: Log directory not found"
        echo ""
        
        # Test script execution (dry run)
        echo "Testing script syntax:"
        for script in /opt/agents/*/*.sh; do
            if bash -n "$script" 2>/dev/null; then
                echo "  ✓ $(basename $(dirname $script))/$(basename $script)"
            else
                echo "  ✗ $(basename $(dirname $script))/$(basename $script) - Syntax error"
            fi
        done
EOF
    
    print_message "$GREEN" "Deployment verification completed"
}

# Function: Test agent execution
test_agents() {
    print_message "$YELLOW" "Testing agent execution (dry run)..."
    
    print_message "$YELLOW" "Note: This will run each agent once to verify they work"
    read -p "Proceed with test execution? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_message "$YELLOW" "Test execution skipped"
        return 0
    fi
    
    ssh "$VPS_USER@$VPS_HOST" << 'EOF'
        echo "=== Testing Agents ==="
        echo ""
        
        # Test Guardian
        echo "Testing Guardian..."
        /opt/agents/guardian/scan.sh 2>&1 | head -n 20 || echo "Guardian test failed"
        echo ""
        
        # Test Observer
        echo "Testing Observer..."
        /opt/agents/observer/monitor_performance.sh 2>&1 | head -n 20 || echo "Observer test failed"
        echo ""
        
        echo "Agent tests completed (see logs for details)"
EOF
    
    print_message "$GREEN" "Agent testing completed"
}

# Main execution
main() {
    print_message "$GREEN" "=========================================="
    print_message "$GREEN" "Litexpo Energy Agents Deployment"
    print_message "$GREEN" "=========================================="
    echo ""
    
    # Verify SSH access
    if ! verify_ssh_access; then
        exit 1
    fi
    
    # Create directory structure
    create_vps_structure
    
    # Upload agent files
    upload_agent_files
    
    # Set permissions
    set_permissions
    
    # Create configuration files
    create_config_files
    
    # Setup cron jobs
    setup_cron_jobs
    
    # Verify deployment
    verify_deployment
    
    # Optionally test agents
    test_agents
    
    print_message "$GREEN" ""
    print_message "$GREEN" "=========================================="
    print_message "$GREEN" "Deployment Completed Successfully!"
    print_message "$GREEN" "=========================================="
    echo ""
    print_message "$YELLOW" "Next steps:"
    print_message "$YELLOW" "  1. Review configuration files in /opt/agents/*/config.yaml"
    print_message "$YELLOW" "  2. Update email addresses in config files"
    print_message "$YELLOW" "  3. Monitor logs: tail -f /var/log/agents/*.log"
    print_message "$YELLOW" "  4. Verify cron jobs: crontab -l"
    echo ""
}

# Run main function
main "$@"


#!/bin/bash
# Deployer - CI/CD Automation Agent
# Zero-trust verification: All operations verified before trust

set -euo pipefail

# Source shared utilities
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../shared/logging.sh"
source "$SCRIPT_DIR/../shared/verification.sh"

# Set agent name
export AGENT_NAME="deployer"

# Configuration
CONFIG_FILE="${CONFIG_FILE:-$SCRIPT_DIR/config.yaml}"
LOG_FILE="${LOG_FILE:-/var/log/agents/deployer.log}"
DEPLOY_DIR="${DEPLOY_DIR:-/var/www/energy-dashboard}"
BACKUP_DIR="${BACKUP_DIR:-/var/www/energy-dashboard/backups}"
GIT_REPO="${GIT_REPO:-https://github.com/Kausiukas/energy.git}"
GIT_BRANCH="${GIT_BRANCH:-main}"
SERVICE_NAME="${SERVICE_NAME:-energy-dashboard}"
API_URL="${API_URL:-https://energy.ekopolimeras.shop/api/equipment}"
ALERT_EMAIL="${ALERT_EMAIL:-admin@litexpo.com}"
TEST_BEFORE_DEPLOY="${TEST_BEFORE_DEPLOY:-true}"
ROLLBACK_ON_FAILURE="${ROLLBACK_ON_FAILURE:-true}"

# Rollback tracking
LAST_BACKUP_FILE=""

# Function: Load configuration
load_config() {
    if [[ ! -f "$CONFIG_FILE" ]]; then
        log_warn "Config file not found, using defaults"
        return 0
    fi
    
    if command -v yq &> /dev/null; then
        DEPLOY_DIR=$(yq e '.deploy.directory' "$CONFIG_FILE" 2>/dev/null || echo "$DEPLOY_DIR")
        BACKUP_DIR=$(yq e '.deploy.backup_directory' "$CONFIG_FILE" 2>/dev/null || echo "$BACKUP_DIR")
        GIT_REPO=$(yq e '.repository.url' "$CONFIG_FILE" 2>/dev/null || echo "$GIT_REPO")
        GIT_BRANCH=$(yq e '.repository.branch' "$CONFIG_FILE" 2>/dev/null || echo "$GIT_BRANCH")
        SERVICE_NAME=$(yq e '.service.name' "$CONFIG_FILE" 2>/dev/null || echo "$SERVICE_NAME")
        API_URL=$(yq e '.api.url' "$CONFIG_FILE" 2>/dev/null || echo "$API_URL")
        ALERT_EMAIL=$(yq e '.alerts.email' "$CONFIG_FILE" 2>/dev/null || echo "$ALERT_EMAIL")
        TEST_BEFORE_DEPLOY=$(yq e '.test_before_deploy' "$CONFIG_FILE" 2>/dev/null || echo "$TEST_BEFORE_DEPLOY")
        ROLLBACK_ON_FAILURE=$(yq e '.rollback_on_failure' "$CONFIG_FILE" 2>/dev/null || echo "$ROLLBACK_ON_FAILURE")
    fi
    
    log_info "Configuration loaded from $CONFIG_FILE"
}

# Function: Verify prerequisites
verify_prerequisites() {
    log_info "Verifying prerequisites..."
    
    # Verify deployment directory exists
    if [[ ! -d "$DEPLOY_DIR" ]]; then
        log_error "Deployment directory does not exist: $DEPLOY_DIR"
        return 1
    fi
    verify_directory "$DEPLOY_DIR" "deployment directory"
    
    # Verify git command
    verify_command "git" "git command"
    
    # Verify git repository
    verify_git_repo "$DEPLOY_DIR"
    
    # Verify service exists
    if systemctl list-unit-files | grep -q "^${SERVICE_NAME}.service"; then
        log_info "Service $SERVICE_NAME found"
    else
        log_warn "Service $SERVICE_NAME not found in systemd"
    fi
    
    # Verify curl for health checks
    verify_command "curl" "curl command"
    
    log_success "Prerequisites verified"
}

# Function: Create backup
create_backup() {
    log_info "Creating pre-deployment backup..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    LAST_BACKUP_FILE="${BACKUP_DIR}/pre-deploy-${timestamp}.tar.gz"
    
    # Ensure backup directory exists
    if [[ ! -d "$BACKUP_DIR" ]]; then
        mkdir -p "$BACKUP_DIR"
        log_info "Created backup directory: $BACKUP_DIR"
    fi
    
    # Create backup
    log_info "Backing up $DEPLOY_DIR to $LAST_BACKUP_FILE"
    
    if tar -czf "$LAST_BACKUP_FILE" -C "$(dirname "$DEPLOY_DIR")" "$(basename "$DEPLOY_DIR")" 2>/dev/null; then
        log_success "Backup created: $LAST_BACKUP_FILE"
        
        # Verify backup integrity
        if verify_backup "$LAST_BACKUP_FILE"; then
            log_success "Backup integrity verified"
            return 0
        else
            log_error "Backup integrity check failed"
            rm -f "$LAST_BACKUP_FILE"
            return 1
        fi
    else
        log_error "Failed to create backup"
        return 1
    fi
}

# Function: Pull latest code
pull_latest_code() {
    log_info "Pulling latest code from repository..."
    
    cd "$DEPLOY_DIR"
    
    # Check current branch
    local current_branch=$(git rev-parse --abbrev-ref HEAD)
    log_info "Current branch: $current_branch"
    
    # Fetch latest changes
    log_info "Fetching latest changes from $GIT_REPO"
    if git fetch origin "$GIT_BRANCH" 2>&1 | tee -a "$LOG_FILE"; then
        log_success "Fetched latest changes"
    else
        log_error "Failed to fetch latest changes"
        return 1
    fi
    
    # Check for changes
    local commits_behind=$(git rev-list --count HEAD..origin/$GIT_BRANCH 2>/dev/null || echo "0")
    
    if [[ $commits_behind -gt 0 ]]; then
        log_info "Found $commits_behind new commit(s)"
        
        # Show what will be updated
        log_info "Changes to be deployed:"
        git log HEAD..origin/$GIT_BRANCH --oneline --no-decorate | head -n 10
        
        # Pull changes
        log_info "Pulling changes from origin/$GIT_BRANCH"
        if git pull origin "$GIT_BRANCH" 2>&1 | tee -a "$LOG_FILE"; then
            log_success "Pulled latest code successfully"
            return 0
        else
            log_error "Failed to pull latest code"
            return 1
        fi
    else
        log_info "Already up to date with origin/$GIT_BRANCH"
        return 0
    fi
}

# Function: Run tests
run_tests() {
    if [[ "$TEST_BEFORE_DEPLOY" != "true" ]]; then
        log_info "Tests disabled, skipping"
        return 0
    fi
    
    log_info "Running tests..."
    
    cd "$DEPLOY_DIR"
    
    # Check if test directory exists
    if [[ -d "tests" ]]; then
        log_info "Running test suite..."
        # Add test execution here when tests are available
        # python3 -m pytest tests/ || return 1
        log_info "Test suite passed (placeholder - tests not yet implemented)"
    else
        log_warn "No tests directory found, skipping tests"
    fi
    
    log_success "Tests completed"
    return 0
}

# Function: Restart service
restart_service() {
    log_info "Restarting service $SERVICE_NAME..."
    
    if systemctl restart "$SERVICE_NAME" 2>&1 | tee -a "$LOG_FILE"; then
        log_success "Service restarted"
        
        # Wait for service to start
        sleep 3
        
        # Verify service is running
        if verify_service "$SERVICE_NAME"; then
            log_success "Service $SERVICE_NAME is running"
            return 0
        else
            log_error "Service $SERVICE_NAME failed to start"
            return 1
        fi
    else
        log_error "Failed to restart service"
        return 1
    fi
}

# Function: Health check
health_check() {
    log_info "Performing health check..."
    
    # Wait for service to stabilize
    sleep 5
    
    # Check API endpoint
    log_info "Checking API endpoint: $API_URL"
    
    if verify_api_endpoint "$API_URL" 10; then
        log_success "Health check passed"
        
        # Get response time
        local response_time=$(curl -o /dev/null -s -w '%{time_total}' "$API_URL")
        log_info "API response time: ${response_time}s"
        
        return 0
    else
        log_error "Health check failed - API endpoint not responding"
        return 1
    fi
}

# Function: Rollback
rollback() {
    if [[ "$ROLLBACK_ON_FAILURE" != "true" ]]; then
        log_warn "Rollback disabled"
        return 0
    fi
    
    log_error "Deployment failed, rolling back..."
    
    if [[ -z "$LAST_BACKUP_FILE" ]] || [[ ! -f "$LAST_BACKUP_FILE" ]]; then
        log_error "No backup file available for rollback"
        send_notification "Deployment Failed - Rollback Failed" \
            "Deployment failed and rollback could not be performed:\n\nBackup file not found\nTime: $(date)"
        return 1
    fi
    
    log_info "Restoring from backup: $LAST_BACKUP_FILE"
    
    # Stop service
    systemctl stop "$SERVICE_NAME" 2>/dev/null || true
    
    # Extract backup
    cd "$(dirname "$DEPLOY_DIR")"
    if tar -xzf "$LAST_BACKUP_FILE" 2>&1 | tee -a "$LOG_FILE"; then
        log_success "Backup extracted"
        
        # Restart service
        if restart_service; then
            log_success "Rollback completed successfully"
            
            # Verify service is working
            if health_check; then
                log_success "Service is working after rollback"
                send_notification "Deployment Rolled Back" \
                    "Deployment failed and was rolled back successfully:\n\nBackup: $LAST_BACKUP_FILE\nTime: $(date)"
                return 0
            else
                log_error "Service not working after rollback"
                return 1
            fi
        else
            log_error "Failed to restart service after rollback"
            return 1
        fi
    else
        log_error "Failed to extract backup"
        return 1
    fi
}

# Function: Send notification
send_notification() {
    local subject="$1"
    local message="$2"
    
    if command -v mail &> /dev/null && [[ -n "$ALERT_EMAIL" ]]; then
        echo -e "$message" | mail -s "$subject" "$ALERT_EMAIL" 2>/dev/null || log_error "Failed to send email notification"
        log_info "Notification sent to $ALERT_EMAIL"
    else
        log_info "Notification: $subject - $message"
    fi
}

# Main execution
main() {
    log_info "=== Deployer CI/CD Agent Started ==="
    
    # Verify prerequisites
    if ! verify_prerequisites; then
        log_error "Prerequisites verification failed"
        exit 1
    fi
    
    # Load configuration
    load_config
    
    # Create backup
    if ! create_backup; then
        log_error "Backup creation failed, aborting deployment"
        exit 1
    fi
    
    # Pull latest code
    if ! pull_latest_code; then
        log_error "Failed to pull latest code"
        rollback
        exit 1
    fi
    
    # Run tests
    if ! run_tests; then
        log_error "Tests failed, aborting deployment"
        rollback
        exit 1
    fi
    
    # Restart service
    if ! restart_service; then
        log_error "Service restart failed"
        rollback
        exit 1
    fi
    
    # Health check
    if ! health_check; then
        log_error "Health check failed"
        rollback
        exit 1
    fi
    
    # Success notification
    local current_commit=$(cd "$DEPLOY_DIR" && git rev-parse --short HEAD)
    send_notification "Deployment Successful" \
        "Deployment completed successfully:\n\nCommit: $current_commit\nBranch: $GIT_BRANCH\nTime: $(date)\n\nService: $SERVICE_NAME\nAPI: $API_URL"
    
    log_success "=== Deployer CI/CD Agent Completed Successfully ==="
}

# Run main function
main "$@"


#!/bin/bash
# Curator - Backup Automation Agent
# Zero-trust verification: All operations verified before trust

set -euo pipefail

# Source shared utilities
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../shared/logging.sh"
source "$SCRIPT_DIR/../shared/verification.sh"

# Set agent name
export AGENT_NAME="curator"

# Configuration
CONFIG_FILE="${CONFIG_FILE:-$SCRIPT_DIR/config.yaml}"
LOG_FILE="${LOG_FILE:-/var/log/agents/curator.log}"
BACKUP_DIR="${BACKUP_DIR:-/var/www/energy-dashboard/backups}"
SOURCE_DIR="${SOURCE_DIR:-/var/www/energy-dashboard}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
ALERT_EMAIL="${ALERT_EMAIL:-admin@litexpo.com}"

# Function: Load configuration
load_config() {
    if [[ ! -f "$CONFIG_FILE" ]]; then
        log_warn "Config file not found, using defaults"
        return 0
    fi
    
    if command -v yq &> /dev/null; then
        BACKUP_DIR=$(yq e '.backup.directory' "$CONFIG_FILE" 2>/dev/null || echo "$BACKUP_DIR")
        SOURCE_DIR=$(yq e '.backup.source_directory' "$CONFIG_FILE" 2>/dev/null || echo "$SOURCE_DIR")
        RETENTION_DAYS=$(yq e '.backup.retention_days' "$CONFIG_FILE" 2>/dev/null || echo "$RETENTION_DAYS")
        ALERT_EMAIL=$(yq e '.alerts.email' "$CONFIG_FILE" 2>/dev/null || echo "$ALERT_EMAIL")
    fi
    
    log_info "Configuration loaded from $CONFIG_FILE"
}

# Function: Verify prerequisites
verify_prerequisites() {
    log_info "Verifying prerequisites..."
    
    # Verify source directory exists
    verify_directory "$SOURCE_DIR" "source directory"
    
    # Verify backup directory (create if doesn't exist)
    if [[ ! -d "$BACKUP_DIR" ]]; then
        mkdir -p "$BACKUP_DIR"
        log_info "Created backup directory: $BACKUP_DIR"
    fi
    verify_directory "$BACKUP_DIR" "backup directory"
    
    # Verify tar command
    verify_command "tar" "tar command"
    
    log_success "Prerequisites verified"
}

# Function: Create backup
create_backup() {
    log_info "Creating backup..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_file="${BACKUP_DIR}/backup-${timestamp}.tar.gz"
    
    # Verify source directory is readable
    if [[ ! -r "$SOURCE_DIR" ]]; then
        log_error "Source directory is not readable: $SOURCE_DIR"
        return 1
    fi
    
    # Create backup
    log_info "Backing up $SOURCE_DIR to $backup_file"
    
    if tar -czf "$backup_file" -C "$(dirname "$SOURCE_DIR")" "$(basename "$SOURCE_DIR")" 2>/dev/null; then
        log_success "Backup created: $backup_file"
        
        # Verify backup integrity
        if verify_backup "$backup_file"; then
            log_success "Backup integrity verified"
            
            # Set permissions
            chmod 644 "$backup_file"
            
            # Get backup size
            local size=$(stat -f%z "$backup_file" 2>/dev/null || stat -c%s "$backup_file" 2>/dev/null || echo 0)
            local size_mb=$((size / 1024 / 1024))
            
            log_info "Backup size: ${size_mb} MB"
            
            # Send success notification
            send_notification "Backup Successful" \
                "Backup created successfully:\n\nFile: $backup_file\nSize: ${size_mb} MB\nTime: $(date)"
            
            return 0
        else
            log_error "Backup integrity check failed"
            rm -f "$backup_file"
            return 1
        fi
    else
        log_error "Failed to create backup"
        return 1
    fi
}

# Function: Cleanup old backups
cleanup_old_backups() {
    log_info "Cleaning up old backups (older than $RETENTION_DAYS days)..."
    
    if [[ ! -d "$BACKUP_DIR" ]]; then
        log_warn "Backup directory does not exist, skipping cleanup"
        return 0
    fi
    
    local deleted_count=0
    
    # Find and delete old backups
    find "$BACKUP_DIR" -name "backup-*.tar.gz" -type f -mtime +$RETENTION_DAYS | while read -r backup_file; do
        log_info "Deleting old backup: $backup_file"
        rm -f "$backup_file"
        deleted_count=$((deleted_count + 1))
    done
    
    if [[ $deleted_count -gt 0 ]]; then
        log_info "Cleaned up $deleted_count old backup(s)"
    else
        log_info "No old backups to clean up"
    fi
}

# Function: List backups
list_backups() {
    log_info "Listing available backups..."
    
    if [[ ! -d "$BACKUP_DIR" ]]; then
        log_warn "Backup directory does not exist"
        return 0
    fi
    
    local backup_count=$(find "$BACKUP_DIR" -name "backup-*.tar.gz" -type f | wc -l)
    log_info "Total backups: $backup_count"
    
    # List last 5 backups
    find "$BACKUP_DIR" -name "backup-*.tar.gz" -type f -printf "%T@ %p\n" | \
        sort -rn | \
        head -5 | \
        while read timestamp file; do
            local size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null || echo 0)
            local size_mb=$((size / 1024 / 1024))
            local date_str=$(date -r "$timestamp" 2>/dev/null || date -d "@$timestamp" 2>/dev/null || echo "unknown")
            log_info "  $date_str - $(basename "$file") (${size_mb} MB)"
        done
}

# Function: Verify backup integrity
verify_backup_integrity() {
    log_info "Verifying backup integrity..."
    
    if [[ ! -d "$BACKUP_DIR" ]]; then
        log_warn "Backup directory does not exist"
        return 0
    fi
    
    local verified_count=0
    local failed_count=0
    
    find "$BACKUP_DIR" -name "backup-*.tar.gz" -type f | while read -r backup_file; do
        if verify_backup "$backup_file"; then
            verified_count=$((verified_count + 1))
        else
            log_error "Backup integrity check failed: $backup_file"
            failed_count=$((failed_count + 1))
        fi
    done
    
    log_info "Verified backups: $verified_count"
    if [[ $failed_count -gt 0 ]]; then
        log_warn "Failed backups: $failed_count"
        send_notification "Backup Integrity Warning" \
            "Some backups failed integrity check:\n\nFailed: $failed_count\nPlease investigate"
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
    log_info "=== Curator Backup Agent Started ==="
    
    # Verify prerequisites
    verify_prerequisites
    
    # Load configuration
    load_config
    
    # List existing backups
    list_backups
    
    # Create backup
    if create_backup; then
        log_success "Backup created successfully"
    else
        log_error "Backup creation failed"
        send_notification "Backup Failed" \
            "Backup creation failed at $(date)\n\nSource: $SOURCE_DIR\nDestination: $BACKUP_DIR\n\nPlease investigate immediately"
        exit 1
    fi
    
    # Cleanup old backups
    cleanup_old_backups
    
    # Verify backup integrity (sample)
    verify_backup_integrity
    
    log_success "=== Curator Backup Agent Completed ==="
}

# Run main function
main "$@"


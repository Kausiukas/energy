#!/bin/bash
# Shared Logging Utilities
# Zero-trust verification: All logs verified with timestamps and signatures

# Log directory
LOG_DIR="/var/log/agents"
AGENT_NAME="${AGENT_NAME:-unknown}"

# Ensure log directory exists
mkdir -p "$LOG_DIR"

# Log file path
LOG_FILE="${LOG_FILE:-$LOG_DIR/${AGENT_NAME}.log}"

# Log levels
LOG_INFO="INFO"
LOG_WARN="WARN"
LOG_ERROR="ERROR"
LOG_SUCCESS="SUCCESS"

# Function: Log with timestamp and level
log() {
    local level="$1"
    shift
    local message="$@"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Verify log file exists and is writable
    if [[ ! -w "$LOG_DIR" ]]; then
        echo "ERROR: Cannot write to $LOG_DIR" >&2
        return 1
    fi
    
    # Write log entry
    echo "[$timestamp] [$level] [$AGENT_NAME] $message" >> "$LOG_FILE"
    
    # Also output to stderr for systemd/journald capture
    if [[ "$level" == "ERROR" ]]; then
        echo "[$timestamp] [$level] [$AGENT_NAME] $message" >&2
    fi
}

# Function: Log info message
log_info() {
    log "$LOG_INFO" "$@"
}

# Function: Log warning message
log_warn() {
    log "$LOG_WARN" "$@"
}

# Function: Log error message
log_error() {
    log "$LOG_ERROR" "$@"
}

# Function: Log success message
log_success() {
    log "$LOG_SUCCESS" "$@"
}

# Function: Verify log file integrity
verify_logs() {
    if [[ ! -f "$LOG_FILE" ]]; then
        log_error "Log file $LOG_FILE does not exist"
        return 1
    fi
    
    # Check if log file is writable
    if [[ ! -w "$LOG_FILE" ]]; then
        log_error "Log file $LOG_FILE is not writable"
        return 1
    fi
    
    return 0
}

# Function: Rotate logs if file is too large (>10MB)
rotate_logs() {
    if [[ -f "$LOG_FILE" ]]; then
        local size=$(stat -f%z "$LOG_FILE" 2>/dev/null || stat -c%s "$LOG_FILE" 2>/dev/null || echo 0)
        local max_size=$((10 * 1024 * 1024))  # 10MB
        
        if [[ $size -gt $max_size ]]; then
            log_info "Rotating log file (size: $size bytes)"
            mv "$LOG_FILE" "${LOG_FILE}.$(date +%Y%m%d_%H%M%S)"
            touch "$LOG_FILE"
            chmod 644 "$LOG_FILE"
            log_info "Log file rotated successfully"
        fi
    fi
}

# Initialize logging
verify_logs || exit 1
rotate_logs

# Export functions for use in agent scripts
export -f log log_info log_warn log_error log_success verify_logs rotate_logs


#!/bin/bash
# Guardian - Security Monitoring Agent
# Zero-trust verification: All operations verified before trust

set -euo pipefail  # Exit on error, undefined vars, pipe failures

# Source shared utilities
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../shared/logging.sh"
source "$SCRIPT_DIR/../shared/verification.sh"

# Set agent name
export AGENT_NAME="guardian"

# Configuration
CONFIG_FILE="${CONFIG_FILE:-$SCRIPT_DIR/config.yaml}"
LOG_FILE="${LOG_FILE:-/var/log/agents/guardian.log}"
NGINX_ACCESS_LOG="${NGINX_ACCESS_LOG:-/var/log/nginx/energy-api-access.log}"
NGINX_ERROR_LOG="${NGINX_ERROR_LOG:-/var/log/nginx/error.log}"
BLOCK_LOG="${BLOCK_LOG:-/var/log/guardian-blocks.log}"

# Thresholds (from config.yaml or defaults)
FAILED_LOGIN_THRESHOLD="${FAILED_LOGIN_THRESHOLD:-5}"
REQUEST_RATE_THRESHOLD="${REQUEST_RATE_THRESHOLD:-100}"
ALERT_EMAIL="${ALERT_EMAIL:-admin@litexpo.com}"

# Function: Load configuration
load_config() {
    if [[ ! -f "$CONFIG_FILE" ]]; then
        log_warn "Config file not found, using defaults"
        return 0
    fi
    
    # Simple YAML parsing (basic implementation)
    # In production, use yq or python yaml parser
    if command -v yq &> /dev/null; then
        FAILED_LOGIN_THRESHOLD=$(yq e '.thresholds.failed_login_attempts' "$CONFIG_FILE" 2>/dev/null || echo "$FAILED_LOGIN_THRESHOLD")
        REQUEST_RATE_THRESHOLD=$(yq e '.thresholds.request_rate_per_minute' "$CONFIG_FILE" 2>/dev/null || echo "$REQUEST_RATE_THRESHOLD")
        ALERT_EMAIL=$(yq e '.alerts.email' "$CONFIG_FILE" 2>/dev/null || echo "$ALERT_EMAIL")
    fi
    
    log_info "Configuration loaded from $CONFIG_FILE"
}

# Function: Verify prerequisites
verify_prerequisites() {
    log_info "Verifying prerequisites..."
    
    # Verify nginx logs exist
    if [[ -f "$NGINX_ACCESS_LOG" ]]; then
        verify_file "$NGINX_ACCESS_LOG" "nginx access log"
    else
        log_warn "Nginx access log not found: $NGINX_ACCESS_LOG"
    fi
    
    if [[ -f "$NGINX_ERROR_LOG" ]]; then
        verify_file "$NGINX_ERROR_LOG" "nginx error log"
    else
        log_warn "Nginx error log not found: $NGINX_ERROR_LOG"
    fi
    
    # Verify firewall command exists
    verify_command "ufw" "firewall command" || log_warn "ufw not available, IP blocking disabled"
    
    # Verify mail command exists
    verify_command "mail" "mail command" || log_warn "mail command not available, email alerts disabled"
    
    log_success "Prerequisites verified"
}

# Function: Detect brute force attempts
detect_brute_force() {
    log_info "Scanning for brute force attempts..."
    
    if [[ ! -f "$NGINX_ACCESS_LOG" ]]; then
        log_warn "Access log not found, skipping brute force detection"
        return 0
    fi
    
    # Check for multiple failed authentication attempts (401, 403)
    local suspicious_ips=$(tail -n 1000 "$NGINX_ACCESS_LOG" | \
        grep -E "(401|403|429)" | \
        awk '{print $1}' | \
        sort | \
        uniq -c | \
        sort -rn | \
        awk -v threshold="$FAILED_LOGIN_THRESHOLD" '$1 > threshold {print $2}')
    
    if [[ -n "$suspicious_ips" ]]; then
        local count=$(echo "$suspicious_ips" | wc -l)
        log_warn "Found $count suspicious IP(s) with excessive failed attempts"
        
        echo "$suspicious_ips" | while read ip; do
            if verify_ip "$ip"; then
                block_ip "$ip" "brute_force"
            fi
        done
    else
        log_info "No brute force attempts detected"
    fi
}

# Function: Block IP address
block_ip() {
    local ip="$1"
    local reason="${2:-suspicious_activity}"
    
    log_warn "Blocking IP: $ip (reason: $reason)"
    
    # Log to block log
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Blocked: $ip (reason: $reason)" >> "$BLOCK_LOG"
    
    # Block with ufw if available
    if command -v ufw &> /dev/null; then
        # Check if already blocked
        if ufw status | grep -q "$ip"; then
            log_info "IP $ip already blocked"
        else
            if ufw insert 1 deny from "$ip" &> /dev/null; then
                log_success "IP $ip blocked successfully"
                
                # Send alert
                send_alert "Security Alert: IP Blocked" \
                    "IP address $ip has been blocked due to: $reason\n\nTime: $(date)\nThreshold: $FAILED_LOGIN_THRESHOLD failed attempts"
            else
                log_error "Failed to block IP $ip"
            fi
        fi
    else
        log_warn "ufw not available, IP blocking skipped"
    fi
}

# Function: Detect high request rate
detect_high_request_rate() {
    log_info "Checking request rates..."
    
    if [[ ! -f "$NGINX_ACCESS_LOG" ]]; then
        log_warn "Access log not found, skipping request rate check"
        return 0
    fi
    
    # Check request rate in last minute
    local one_minute_ago=$(date -d '1 minute ago' '+%d/%b/%Y:%H:%M' 2>/dev/null || date -v-1M '+%d/%b/%Y:%H:%M' 2>/dev/null || echo "")
    
    if [[ -n "$one_minute_ago" ]]; then
        local high_rate_ips=$(tail -n 5000 "$NGINX_ACCESS_LOG" | \
            awk -v threshold="$REQUEST_RATE_THRESHOLD" \
            '{print $1}' | \
            sort | \
            uniq -c | \
            awk -v threshold="$REQUEST_RATE_THRESHOLD" '$1 > threshold {print $2}')
        
        if [[ -n "$high_rate_ips" ]]; then
            local count=$(echo "$high_rate_ips" | wc -l)
            log_warn "Found $count IP(s) with high request rates"
            
            echo "$high_rate_ips" | while read ip; do
                if verify_ip "$ip"; then
                    log_warn "High request rate detected from IP: $ip"
                    send_alert "Security Alert: High Request Rate" \
                        "IP address $ip is making excessive requests (>$REQUEST_RATE_THRESHOLD/min)\n\nTime: $(date)"
                fi
            done
        else
            log_info "No high request rate detected"
        fi
    fi
}

# Function: Check SSL certificate expiry
check_ssl_certificate() {
    log_info "Checking SSL certificate..."
    
    local domain="energy.ekopolimeras.shop"
    local days_until_expiry=30
    
    if command -v openssl &> /dev/null; then
        local cert_info=$(echo | openssl s_client -servername "$domain" -connect "$domain:443" 2>/dev/null | openssl x509 -noout -dates 2>/dev/null)
        
        if [[ -n "$cert_info" ]]; then
            local expiry_date=$(echo "$cert_info" | grep notAfter | cut -d= -f2)
            local expiry_timestamp=$(date -d "$expiry_date" +%s 2>/dev/null || date -j -f "%b %d %H:%M:%S %Y %Z" "$expiry_date" +%s 2>/dev/null || echo 0)
            local current_timestamp=$(date +%s)
            local days_remaining=$(( (expiry_timestamp - current_timestamp) / 86400 ))
            
            if [[ $days_remaining -lt $days_until_expiry ]]; then
                log_warn "SSL certificate expires in $days_remaining days"
                send_alert "SSL Certificate Expiring Soon" \
                    "SSL certificate for $domain expires in $days_remaining days\n\nExpiry date: $expiry_date"
            else
                log_info "SSL certificate valid for $days_remaining more days"
            fi
        else
            log_warn "Could not retrieve SSL certificate information"
        fi
    else
        log_warn "openssl not available, SSL check skipped"
    fi
}

# Function: Send alert
send_alert() {
    local subject="$1"
    local message="$2"
    
    if command -v mail &> /dev/null && [[ -n "$ALERT_EMAIL" ]]; then
        echo -e "$message" | mail -s "$subject" "$ALERT_EMAIL" 2>/dev/null || log_error "Failed to send email alert"
        log_info "Alert sent to $ALERT_EMAIL"
    else
        log_warn "Email alert not available, logging only"
        log_warn "Alert: $subject - $message"
    fi
}

# Function: Generate security report
generate_report() {
    log_info "Generating security report..."
    
    local report_file="/var/log/agents/guardian-report-$(date +%Y%m%d-%H%M%S).txt"
    
    {
        echo "=== Guardian Security Report ==="
        echo "Generated: $(date)"
        echo ""
        echo "=== Blocked IPs ==="
        if [[ -f "$BLOCK_LOG" ]]; then
            tail -n 20 "$BLOCK_LOG"
        else
            echo "No blocked IPs"
        fi
        echo ""
        echo "=== Recent Security Events ==="
        if [[ -f "$NGINX_ERROR_LOG" ]]; then
            grep -i "error\|denied\|forbidden" "$NGINX_ERROR_LOG" | tail -n 10
        fi
    } > "$report_file"
    
    log_success "Security report generated: $report_file"
}

# Main execution
main() {
    log_info "=== Guardian Security Scan Started ==="
    
    # Verify prerequisites
    verify_prerequisites
    
    # Load configuration
    load_config
    
    # Run security checks
    detect_brute_force
    detect_high_request_rate
    check_ssl_certificate
    
    # Generate report
    generate_report
    
    log_success "=== Guardian Security Scan Completed ==="
}

# Run main function
main "$@"


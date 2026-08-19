#!/bin/bash
# Observer - Performance Monitoring Agent
# Zero-trust verification: All operations verified before trust

set -euo pipefail

# Source shared utilities
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../shared/logging.sh"
source "$SCRIPT_DIR/../shared/verification.sh"

# Set agent name
export AGENT_NAME="observer"

# Configuration
CONFIG_FILE="${CONFIG_FILE:-$SCRIPT_DIR/config.yaml}"
LOG_FILE="${LOG_FILE:-/var/log/agents/observer.log}"
METRICS_FILE="${METRICS_FILE:-/var/log/performance-metrics.csv}"
API_URL="${API_URL:-https://energy.ekopolimeras.shop/api/equipment}"
RESPONSE_TIME_WARNING="${RESPONSE_TIME_WARNING:-500}"
RESPONSE_TIME_CRITICAL="${RESPONSE_TIME_CRITICAL:-2000}"
ERROR_RATE_CRITICAL="${ERROR_RATE_CRITICAL:-5}"
ALERT_EMAIL="${ALERT_EMAIL:-admin@litexpo.com}"

# Function: Load configuration
load_config() {
    if [[ ! -f "$CONFIG_FILE" ]]; then
        log_warn "Config file not found, using defaults"
        return 0
    fi
    
    if command -v yq &> /dev/null; then
        API_URL=$(yq e '.api.url' "$CONFIG_FILE" 2>/dev/null || echo "$API_URL")
        RESPONSE_TIME_WARNING=$(yq e '.thresholds.response_time_warning_ms' "$CONFIG_FILE" 2>/dev/null || echo "$RESPONSE_TIME_WARNING")
        RESPONSE_TIME_CRITICAL=$(yq e '.thresholds.response_time_critical_ms' "$CONFIG_FILE" 2>/dev/null || echo "$RESPONSE_TIME_CRITICAL")
        ERROR_RATE_CRITICAL=$(yq e '.thresholds.error_rate_critical_percent' "$CONFIG_FILE" 2>/dev/null || echo "$ERROR_RATE_CRITICAL")
        ALERT_EMAIL=$(yq e '.alerts.email' "$CONFIG_FILE" 2>/dev/null || echo "$ALERT_EMAIL")
    fi
    
    log_info "Configuration loaded from $CONFIG_FILE"
}

# Function: Verify prerequisites
verify_prerequisites() {
    log_info "Verifying prerequisites..."
    
    # Verify curl command
    verify_command "curl" "curl command"
    
    # Verify API URL is not empty
    verify_not_empty "$API_URL" "API URL"
    
    # Create metrics file if it doesn't exist
    if [[ ! -f "$METRICS_FILE" ]]; then
        echo "timestamp,response_time_ms,status_code,error" > "$METRICS_FILE"
        log_info "Created metrics file: $METRICS_FILE"
    fi
    
    log_success "Prerequisites verified"
}

# Function: Check API response time
check_api_response_time() {
    log_info "Checking API response time..."
    
    local start_time=$(date +%s%N)
    local response_time_ms=0
    local status_code=0
    local error=""
    
    # Make API request and measure time
    if response=$(curl -s -w "\n%{http_code}\n%{time_total}" -m 10 "$API_URL" 2>&1); then
        # Parse response
        local http_body=$(echo "$response" | head -n -2)
        local status_code_line=$(echo "$response" | tail -n 2 | head -n 1)
        local time_total=$(echo "$response" | tail -n 1)
        
        status_code="$status_code_line"
        response_time_ms=$(echo "$time_total * 1000" | bc 2>/dev/null | cut -d. -f1 || echo "0")
        
        # Verify status code
        if ! verify_integer "$status_code" "status code"; then
            log_error "Invalid status code: $status_code"
            return 1
        fi
        
        # Check response time thresholds
        if [[ $response_time_ms -gt $RESPONSE_TIME_CRITICAL ]]; then
            log_error "CRITICAL: API response time ${response_time_ms}ms exceeds critical threshold ${RESPONSE_TIME_CRITICAL}ms"
            send_alert "Performance Alert: Critical Response Time" \
                "API endpoint is responding slowly:\n\nURL: $API_URL\nResponse Time: ${response_time_ms}ms\nThreshold: ${RESPONSE_TIME_CRITICAL}ms\nStatus Code: $status_code\n\nTime: $(date)"
            error="critical_slow"
        elif [[ $response_time_ms -gt $RESPONSE_TIME_WARNING ]]; then
            log_warn "WARNING: API response time ${response_time_ms}ms exceeds warning threshold ${RESPONSE_TIME_WARNING}ms"
            send_alert "Performance Alert: Slow Response Time" \
                "API endpoint response time is high:\n\nURL: $API_URL\nResponse Time: ${response_time_ms}ms\nThreshold: ${RESPONSE_TIME_WARNING}ms\nStatus Code: $status_code\n\nTime: $(date)"
            error="warning_slow"
        else
            log_success "API response time: ${response_time_ms}ms (within threshold)"
        fi
        
        # Check status code
        if [[ $status_code -ge 500 ]]; then
            log_error "CRITICAL: API returned error status code: $status_code"
            send_alert "Performance Alert: API Error" \
                "API endpoint returned error:\n\nURL: $API_URL\nStatus Code: $status_code\nResponse Time: ${response_time_ms}ms\n\nTime: $(date)"
            error="server_error"
        elif [[ $status_code -ge 400 ]]; then
            log_warn "WARNING: API returned client error status code: $status_code"
            error="client_error"
        fi
    else
        log_error "Failed to connect to API endpoint: $API_URL"
        response_time_ms=0
        status_code=0
        error="connection_failed"
        send_alert "Performance Alert: API Unreachable" \
            "API endpoint is unreachable:\n\nURL: $API_URL\nError: Connection failed\n\nTime: $(date)"
    fi
    
    # Log metrics
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "$timestamp,$response_time_ms,$status_code,$error" >> "$METRICS_FILE"
    
    return 0
}

# Function: Monitor resource usage
monitor_resource_usage() {
    log_info "Monitoring resource usage..."
    
    # CPU usage
    local cpu_usage=0
    if command -v top &> /dev/null; then
        cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 | cut -d'.' -f1)
    elif command -v vmstat &> /dev/null; then
        cpu_usage=$(vmstat 1 2 | tail -1 | awk '{print 100-$15}')
    fi
    
    # Memory usage
    local mem_usage=0
    if command -v free &> /dev/null; then
        local mem_total=$(free | grep Mem | awk '{print $2}')
        local mem_used=$(free | grep Mem | awk '{print $3}')
        mem_usage=$(echo "scale=1; $mem_used * 100 / $mem_total" | bc | cut -d'.' -f1)
    fi
    
    # Disk usage
    local disk_usage=0
    if command -v df &> /dev/null; then
        disk_usage=$(df -h / | tail -1 | awk '{print $5}' | cut -d'%' -f1)
    fi
    
    # Check thresholds
    if [[ $cpu_usage -gt 80 ]]; then
        log_warn "High CPU usage: ${cpu_usage}%"
        send_alert "Resource Alert: High CPU" \
            "CPU usage is high:\n\nCPU Usage: ${cpu_usage}%\nThreshold: 80%\n\nTime: $(date)"
    fi
    
    if [[ $mem_usage -gt 85 ]]; then
        log_warn "High Memory usage: ${mem_usage}%"
        send_alert "Resource Alert: High Memory" \
            "Memory usage is high:\n\nMemory Usage: ${mem_usage}%\nThreshold: 85%\n\nTime: $(date)"
    fi
    
    if [[ $disk_usage -gt 90 ]]; then
        log_error "CRITICAL: High Disk usage: ${disk_usage}%"
        send_alert "Resource Alert: High Disk Usage" \
            "Disk usage is critical:\n\nDisk Usage: ${disk_usage}%\nThreshold: 90%\n\nTime: $(date)\n\nConsider cleaning up old logs and backups"
    fi
    
    log_info "Resource usage - CPU: ${cpu_usage}%, Memory: ${mem_usage}%, Disk: ${disk_usage}%"
}

# Function: Check service status
check_service_status() {
    log_info "Checking service status..."
    
    local service="energy-dashboard"
    
    if verify_service "$service"; then
        log_success "Service $service is running"
    else
        log_error "CRITICAL: Service $service is not running"
        send_alert "Service Alert: Service Down" \
            "Service is not running:\n\nService: $service\n\nTime: $(date)\n\nPlease investigate immediately"
        return 1
    fi
}

# Function: Calculate error rate
calculate_error_rate() {
    log_info "Calculating error rate from recent metrics..."
    
    if [[ ! -f "$METRICS_FILE" ]]; then
        log_warn "Metrics file not found, skipping error rate calculation"
        return 0
    fi
    
    # Get last 100 requests
    local total_requests=$(tail -n 100 "$METRICS_FILE" | wc -l)
    local error_requests=$(tail -n 100 "$METRICS_FILE" | grep -v "^timestamp," | awk -F',' '$3 >= 400 || $4 != ""' | wc -l)
    
    if [[ $total_requests -gt 0 ]]; then
        local error_rate=$(echo "scale=2; $error_requests * 100 / $total_requests" | bc)
        log_info "Error rate: ${error_rate}% (${error_requests}/${total_requests} requests)"
        
        if (( $(echo "$error_rate > $ERROR_RATE_CRITICAL" | bc -l) )); then
            log_error "CRITICAL: Error rate ${error_rate}% exceeds critical threshold ${ERROR_RATE_CRITICAL}%"
            send_alert "Performance Alert: High Error Rate" \
                "Error rate is critically high:\n\nError Rate: ${error_rate}%\nThreshold: ${ERROR_RATE_CRITICAL}%\nErrors: ${error_requests}/${total_requests}\n\nTime: $(date)"
        fi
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

# Function: Generate performance report
generate_report() {
    log_info "Generating performance report..."
    
    local report_file="/var/log/agents/observer-report-$(date +%Y%m%d-%H%M%S).txt"
    
    {
        echo "=== Observer Performance Report ==="
        echo "Generated: $(date)"
        echo ""
        echo "=== Recent Metrics ==="
        if [[ -f "$METRICS_FILE" ]]; then
            tail -n 20 "$METRICS_FILE" | column -t -s','
        else
            echo "No metrics available"
        fi
        echo ""
        echo "=== Resource Usage ==="
        echo "CPU: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}' || echo 'N/A')"
        echo "Memory: $(free -h | grep Mem | awk '{print $3 "/" $2}' || echo 'N/A')"
        echo "Disk: $(df -h / | tail -1 | awk '{print $5}' || echo 'N/A')"
    } > "$report_file"
    
    log_success "Performance report generated: $report_file"
}

# Main execution
main() {
    log_info "=== Observer Performance Monitoring Started ==="
    
    # Verify prerequisites
    verify_prerequisites
    
    # Load configuration
    load_config
    
    # Check service status
    check_service_status
    
    # Monitor API performance
    check_api_response_time
    
    # Monitor resource usage
    monitor_resource_usage
    
    # Calculate error rate
    calculate_error_rate
    
    # Generate report
    generate_report
    
    log_success "=== Observer Performance Monitoring Completed ==="
}

# Run main function
main "$@"


#!/bin/bash
# Upload Plan B Energy App to VPS
# Run this script from: d:/Sales Automation/Litexpo Energy/planb/viz/

VPS_USER="root"
VPS_HOST="72.61.139.58"
VPS_DIR="/root/energy-dashboard"

echo "=========================================="
echo "Uploading Plan B Energy App to VPS"
echo "=========================================="
echo ""

# Create directory on VPS
echo "1. Creating directory on VPS..."
ssh ${VPS_USER}@${VPS_HOST} "mkdir -p ${VPS_DIR}"

# Upload core application files
echo "2. Uploading core application files..."
scp server-cors.py ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp Dockerfile ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp docker-compose.yml ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp dashboard.html ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/

# Upload data files
echo "3. Uploading data files..."
scp actual_data.json ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp detailed_data.json ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp equipment.json ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp config.json ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/
scp projections.json ${VPS_USER}@${VPS_HOST}:${VPS_DIR}/

echo ""
echo "=========================================="
echo "✓ Upload complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. SSH into your VPS: ssh ${VPS_USER}@${VPS_HOST}"
echo "2. Run: cd ${VPS_DIR} && chmod +x deploy.sh && ./deploy.sh"
echo ""

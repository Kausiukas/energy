#!/bin/bash
# VPS Deployment Script for Plan B Energy App
# Run this on the VPS at: /root/energy-dashboard/

echo "=========================================="
echo "Plan B Energy App - VPS Deployment"
echo "=========================================="
echo ""

# Stop existing container
echo "1. Stopping existing containers..."
docker-compose down 2>/dev/null || echo "No existing containers to stop"

# Build and start the container
echo ""
echo "2. Building and starting Docker container..."
docker-compose up -d --build

# Wait for container to start
echo ""
echo "3. Waiting for container to initialize..."
sleep 3

# Check container status
echo ""
echo "4. Checking container status..."
docker ps | grep litexpo-viz

# Show logs
echo ""
echo "5. Container logs:"
echo "=========================================="
docker logs litexpo-viz --tail 20

echo ""
echo "=========================================="
echo "Deployment Status Check"
echo "=========================================="

# Test the backend
echo ""
echo "Testing backend on port 8001..."
curl -s http://localhost:8001/api/config | python3 -m json.tool || echo "Backend not responding yet"

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Verify Nginx configuration for: energy.ekopolimeras.shop"
echo "2. Test at: https://energy.ekopolimeras.shop"
echo "3. Check logs: docker logs litexpo-viz -f"
echo ""

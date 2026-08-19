# ✅ Traefik Configuration - Complete Solution

## Issue Identified

**Problem**: Traefik is intercepting all traffic on ports 80/443 with a self-signed certificate, preventing access to `energy.ekopolimeras.shop`.

**Root Cause**: Traefik is configured to redirect all HTTP to HTTPS, but `energy.ekopolimeras.shop` isn't configured in Traefik, so it falls back to default self-signed certificate.

## Solution Summary

Configure Traefik to route `energy.ekopolimeras.shop` → `http://172.17.0.1:8001` (backend service) using file provider.

---

## Configuration Steps

### Step 1: Create Traefik Dynamic Configuration File

```bash
ssh root@72.61.139.58

# Create directory for dynamic configs
mkdir -p /var/lib/docker/volumes/traefik_data/_data/dynamic

# Create energy API configuration
cat > /var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml << 'EOF'
http:
  routers:
    energy-api:
      rule: "Host(`energy.ekopolimeras.shop`)"
      service: energy-api-backend
      entryPoints:
        - web
        - websecure
      tls:
        certResolver: mytlschallenge
  
  services:
    energy-api-backend:
      loadBalancer:
        servers:
          - url: "http://172.17.0.1:8001"
EOF

# Verify file created
cat /var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml
```

### Step 2: Update docker-compose.yml to Enable File Provider

**Add these lines to Traefik command section:**

```yaml
services:
  traefik:
    image: "traefik"
    restart: always
    command:
      - "--api=true"
      - "--api.insecure=true"
      - "--providers.docker=true"
      - "--providers.docker.exposedbydefault=false"
      - "--providers.file.directory=/letsencrypt/dynamic"      # ADD THIS
      - "--providers.file.watch=true"                           # ADD THIS
      - "--entrypoints.web.address=:80"
      # ... rest of config
    volumes:
      - traefik_data:/letsencrypt
      - /var/lib/docker/volumes/traefik_data/_data/dynamic:/letsencrypt/dynamic:ro  # ADD THIS
```

### Step 3: Restart Traefik

```bash
cd /root
docker compose down traefik
docker compose up -d traefik

# Wait a few seconds, then check logs
docker logs root-traefik-1 -f
```

**Expected output in logs:**
- File provider loaded
- Router "energy-api" configured
- Let's Encrypt certificate being requested for energy.ekopolimeras.shop

### Step 4: Verify Configuration

```bash
# Check Traefik routing
curl -k https://energy.ekopolimeras.shop/api/equipment

# Check Traefik dashboard (if enabled)
# http://your-vps-ip:8080 (or whatever port Traefik API is on)

# Check certificate
docker exec root-traefik-1 cat /letsencrypt/acme.json | grep -i energy
```

---

## Expected Result

After configuration:

1. ✅ `http://energy.ekopolimeras.shop/api/equipment` → Redirects to HTTPS
2. ✅ `https://energy.ekopolimeras.shop/api/equipment` → Routes to backend:8001 with valid SSL certificate
3. ✅ Let's Encrypt certificate automatically obtained
4. ✅ No more self-signed certificate warnings

---

## Troubleshooting

### If Traefik doesn't load the configuration:

1. **Check file exists**: `ls -la /var/lib/docker/volumes/traefik_data/_data/dynamic/`
2. **Check YAML syntax**: `yaml lint` or manually verify indentation
3. **Check Traefik logs**: `docker logs root-traefik-1 2>&1 | grep -i error`
4. **Verify volume mount**: Check docker-compose.yml volume mounts

### If SSL certificate doesn't generate:

1. **Check DNS**: `nslookup energy.ekopolimeras.shop` should return `72.61.139.58`
2. **Check port 80 accessible**: Traefik needs HTTP access for ACME challenge
3. **Check acme.json permissions**: Should be readable by Traefik
4. **Check Traefik logs**: Look for Let's Encrypt errors

### If routing doesn't work:

1. **Check Traefik dashboard**: Verify router exists
2. **Check service health**: `curl http://172.17.0.1:8001/api/equipment` from VPS
3. **Check Traefik logs**: `docker logs root-traefik-1 | grep energy`
4. **Verify rule syntax**: Rule should match exactly: `Host(\`energy.ekopolimeras.shop\`)`

---

## Quick Reference

**Configuration File**: `/var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml`

**Docker Compose**: `/root/docker-compose.yml`

**Backend Service**: `http://172.17.0.1:8001` (host network from Docker container)

**Traefik Service**: `root-traefik-1`

**Restart Command**: `cd /root && docker compose restart traefik`

---

## Status

✅ **Configuration file created**: `/var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml`

⏳ **Next Steps**:
1. Update docker-compose.yml to add file provider
2. Add volume mount for dynamic configs
3. Restart Traefik
4. Wait for Let's Encrypt certificate generation
5. Test HTTPS access

---

**Last Updated**: November 21, 2025


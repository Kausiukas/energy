# Solution: Configure Traefik for energy.ekopolimeras.shop

## Problem Summary

- **Traefik** is listening on ports 80 and 443
- **Traefik** is intercepting all traffic before nginx
- **Traefik** has a self-signed certificate causing SSL warnings
- **Backend** is running on port 8001 but not accessible through Traefik

## Solution: Add Traefik Route Configuration

Since Traefik is already configured with Let's Encrypt (acme.json exists), we need to add a route for `energy.ekopolimeras.shop` that points directly to the backend on port 8001.

### Step 1: Create Traefik Dynamic Configuration File

```bash
# SSH to VPS
ssh root@72.61.139.58

# Create dynamic configuration file for energy API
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
        certResolver: letsencrypt
  
  services:
    energy-api-backend:
      loadBalancer:
        servers:
          - url: "http://172.17.0.1:8001"
EOF

# Set proper permissions
chmod 644 /var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml
```

### Step 2: Update Traefik to Use File Provider

Check if Traefik is configured to use file provider. If not, add it:

**In docker-compose.yml or Traefik config, ensure file provider is enabled:**

```yaml
# Add to Traefik configuration
providers:
  file:
    directory: /data/dynamic
    watch: true
```

**Or add to Traefik command:**
```yaml
--providers.file.directory=/data/dynamic
--providers.file.watch=true
```

### Step 3: Restart Traefik

```bash
docker restart root-traefik-1
```

### Step 4: Verify

```bash
# Check Traefik logs
docker logs root-traefik-1 -f

# Should see energy-api router being loaded
# Should see Let's Encrypt certificate being requested for energy.ekopolimeras.shop
```

---

## Alternative: Add Service with Docker Labels

If Traefik is using Docker provider, we can add labels to configure routing:

### Option: Create a Docker Service for the Backend

Since the backend is running as a systemd service (not Docker), we have two options:

1. **Create a Docker container wrapper** (complex)
2. **Use Traefik's HTTP Service** with host network (simpler)
3. **Configure via file provider** (recommended - see Step 1)

---

## Quick Fix: Update Traefik Command to Use File Provider

If Traefik isn't configured for file provider yet:

```bash
# Check current Traefik command
docker inspect root-traefik-1 --format '{{.Config.Cmd}}'

# Update docker-compose.yml to include file provider
# Then restart Traefik
docker restart root-traefik-1
```

---

## Expected Result

After configuration:

1. ✅ `http://energy.ekopolimeras.shop/api/equipment` → Routes to backend:8001
2. ✅ `https://energy.ekopolimeras.shop/api/equipment` → Routes to backend:8001 with valid SSL certificate
3. ✅ No more self-signed certificate warnings
4. ✅ Let's Encrypt certificate automatically obtained for energy.ekopolimeras.shop

---

## Troubleshooting

### If Traefik doesn't load the configuration:

1. Check Traefik logs: `docker logs root-traefik-1`
2. Verify file exists: `ls -la /var/lib/docker/volumes/traefik_data/_data/dynamic/`
3. Check Traefik config for file provider: `docker inspect root-traefik-1`
4. Verify YAML syntax: `yaml lint` or check Traefik logs for errors

### If SSL certificate doesn't generate:

1. Check Let's Encrypt logs in Traefik
2. Verify DNS points to 72.61.139.58
3. Check port 80 is accessible (for HTTP challenge)
4. Verify acme.json has proper permissions

---

## Summary

**Action Required**: Configure Traefik to route `energy.ekopolimeras.shop` → `http://172.17.0.1:8001` using file provider or Docker labels, and let Traefik handle SSL with Let's Encrypt.

**Next Steps**:
1. Check Traefik docker-compose.yml configuration
2. Add file provider configuration if not present
3. Create dynamic configuration file for energy API
4. Restart Traefik
5. Verify SSL certificate is obtained automatically


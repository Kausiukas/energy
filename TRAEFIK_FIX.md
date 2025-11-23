# Traefik Configuration Fix for energy.ekopolimeras.shop

## Issue Identified

**Problem**: Port 443 is being handled by Traefik container (`root-traefik-1`), which is:
- Intercepting all HTTPS traffic
- Using a self-signed certificate
- Redirecting HTTP to HTTPS

**Current Setup**:
- Traefik: Listening on ports 80 and 443
- Nginx: Configured for energy.ekopolimeras.shop but not reachable (blocked by Traefik)
- Backend: Running on port 8001

## Solution Options

### Option 1: Configure Traefik Route (Recommended)

Add Traefik labels to route `energy.ekopolimeras.shop` to the backend:

**Steps**:
1. Configure Traefik to route `energy.ekopolimeras.shop` → `http://localhost:8001`
2. Configure Traefik to use Let's Encrypt for SSL certificate
3. Remove nginx from the path (or keep nginx but route through Traefik)

**Traefik Configuration**:
```yaml
# Add to Traefik dynamic configuration
http:
  routers:
    energy-api:
      rule: "Host(`energy.ekopolimeras.shop`)"
      service: energy-api-service
      entryPoints:
        - web
        - websecure
      tls:
        certResolver: letsencrypt
  
  services:
    energy-api-service:
      loadBalancer:
        servers:
          - url: "http://host.docker.internal:8001"
```

### Option 2: Route Through Nginx

Configure Traefik to route `energy.ekopolimeras.shop` → Nginx → Backend:

**Traefik Configuration**:
```yaml
http:
  routers:
    energy-api:
      rule: "Host(`energy.ekopolimeras.shop`)"
      service: nginx-service
      entryPoints:
        - web
        - websecure
      tls:
        certResolver: letsencrypt
  
  services:
    nginx-service:
      loadBalancer:
        servers:
          - url: "http://host.docker.internal"
            port: 8080  # Change nginx to listen on 8080
```

Then configure nginx to listen on port 8080 and proxy to port 8001.

### Option 3: Stop Traefik and Use Nginx Directly (Simplest)

If Traefik is not needed for other services:

1. Stop Traefik container
2. Configure nginx to listen on ports 80 and 443
3. Set up Let's Encrypt SSL certificate for nginx

**Commands**:
```bash
# Stop Traefik
docker stop root-traefik-1

# Update nginx to listen on 80 and 443
# Configure SSL certificate with certbot
certbot --nginx -d energy.ekopolimeras.shop
```

---

## Recommended Solution: Option 1 (Configure Traefik Route)

Since Traefik is already running and handling other services (like n8n), we should configure Traefik to properly handle `energy.ekopolimeras.shop`.

**Steps**:

1. **Check Traefik configuration location**:
   ```bash
   docker inspect root-traefik-1 | grep -i mount
   ```

2. **Create Traefik dynamic configuration file**:
   ```bash
   # Create config file for energy API
   cat > /path/to/traefik/dynamic/energy-api.yml << EOF
   http:
     routers:
       energy-api:
         rule: "Host(\`energy.ekopolimeras.shop\`)"
         service: energy-api-service
         entryPoints:
           - web
           - websecure
         tls:
           certResolver: letsencrypt
     
     services:
       energy-api-service:
         loadBalancer:
           servers:
             - url: "http://172.17.0.1:8001"  # Use docker host IP
   EOF
   ```

3. **Update Traefik to use Let's Encrypt**:
   ```yaml
   # In traefik.yml
   certificatesResolvers:
     letsencrypt:
       acme:
         email: admin@ekopolimeras.shop
         storage: /letsencrypt/acme.json
         httpChallenge:
           entryPoint: web
   ```

4. **Restart Traefik**:
   ```bash
   docker restart root-traefik-1
   ```

---

## Quick Fix: Configure Traefik to Route to Backend

**Simplest approach**: Add Traefik labels to a container or configure a file provider.

**File Provider Configuration**:
```yaml
# /path/to/traefik/dynamic/energy.yml
http:
  routers:
    energy:
      rule: "Host(`energy.ekopolimeras.shop`)"
      service: energy-backend
      entryPoints:
        - web
        - websecure
      tls:
        certResolver: letsencrypt
  
  services:
    energy-backend:
      loadBalancer:
        servers:
          - url: "http://172.17.0.1:8001"
```

---

## Alternative: Bypass Traefik for energy subdomain

If you want to use nginx directly without Traefik:

1. Change nginx to listen on a different port (e.g., 8080)
2. Configure Traefik to route `energy.ekopolimeras.shop` → `nginx:8080`
3. Keep nginx proxying to port 8001

Or stop Traefik entirely if not needed.

---

## Next Steps

1. Check Traefik configuration files location
2. Determine if Traefik should handle energy.ekopolimeras.shop or if nginx should
3. Configure routing accordingly
4. Set up proper SSL certificate (Let's Encrypt) in Traefik or nginx

**Immediate Action**: Check what Traefik configuration exists and how other domains are configured.


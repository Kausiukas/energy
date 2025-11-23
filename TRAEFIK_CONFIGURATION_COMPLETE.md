# ✅ Traefik Configuration - Complete Setup

## Configuration Summary

### Domains Configured

1. **Primary Domain** (Main Entry Point):
   - **Domain**: `energy.ekopolimeras.com`
   - **WWW**: `www.energy.ekopolimeras.com`
   - **IP Address**: `46.17.175.217`
   - **Priority**: 10 (Highest)

2. **Secondary Domain**:
   - **Domain**: `energy.ekopolimeras.shop`
   - **IP Address**: `72.61.139.58`
   - **Priority**: 5

### Backend Service

- **Service**: Both domains route to the same backend
- **URL**: `http://172.17.0.1:8001` (Backend service on VPS)
- **Service**: `energy-dashboard.service`
- **Port**: `8001`

---

## Configuration Files

### Traefik Dynamic Configuration

**File**: `/var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml`

```yaml
http:
  routers:
    energy-api-com:
      rule: "Host(`energy.ekopolimeras.com`) || Host(`www.energy.ekopolimeras.com`)"
      service: energy-api-backend
      entryPoints:
        - web
        - websecure
      tls:
        certResolver: mytlschallenge
      priority: 10
    
    energy-api-shop:
      rule: "Host(`energy.ekopolimeras.shop`)"
      service: energy-api-backend
      entryPoints:
        - web
        - websecure
      tls:
        certResolver: mytlschallenge
      priority: 5
  
  services:
    energy-api-backend:
      loadBalancer:
        servers:
          - url: "http://172.17.0.1:8001"
```

### Docker Compose Configuration

**File**: `/root/docker-compose.yml`

- File provider enabled
- Dynamic config directory: `/letsencrypt/dynamic`
- Volume mount: `/var/lib/docker/volumes/traefik_data/_data/dynamic:/letsencrypt/dynamic:ro`

---

## Website Information

### Svetainės informacija (Website Information)

**Pasiek savo svetainę adresu** (Access your website at address):
- ✅ `https://energy.ekopolimeras.com`

**Pasiek savo svetainę naudodamas www** (Access your website using www):
- ✅ `https://www.energy.ekopolimeras.com`

**Svetainės IP adresas** (Website IP address):
- `46.17.175.217`

---

## DNS Configuration Required

### For energy.ekopolimeras.com:

1. **A Record**:
   - Type: `A`
   - Name: `energy`
   - Points to: `46.17.175.217`
   - TTL: `300`

2. **CNAME Record** (for www):
   - Type: `CNAME`
   - Name: `www.energy`
   - Points to: `energy.ekopolimeras.com`
   - TTL: `300`

### For energy.ekopolimeras.shop:

- Already configured: `A energy → 72.61.139.58`

---

## API Endpoints

All endpoints available at:

1. **Primary Domain**:
   - `https://energy.ekopolimeras.com/api/equipment`
   - `https://www.energy.ekopolimeras.com/api/equipment`

2. **Secondary Domain**:
   - `https://energy.ekopolimeras.shop/api/equipment`

### Available Endpoints:

- `GET /api/equipment` - Get equipment data
- `POST /api/save_equipment` - Save equipment data
- `GET /api/config` - Get configuration
- `POST /api/save_config` - Save configuration
- `GET /api/projections` - Get projections
- `POST /api/save_projections` - Save projections

---

## SSL Certificates

- **Provider**: Let's Encrypt
- **Resolver**: `mytlschallenge`
- **Auto-renewal**: Enabled
- **Certificates will be automatically generated for**:
  - `energy.ekopolimeras.com`
  - `www.energy.ekopolimeras.com`
  - `energy.ekopolimeras.shop`

---

## Testing

### Test HTTPS Access:

```bash
# Test primary domain
curl https://energy.ekopolimeras.com/api/equipment

# Test www subdomain
curl https://www.energy.ekopolimeras.com/api/equipment

# Test secondary domain
curl https://energy.ekopolimeras.shop/api/equipment
```

### Test from PowerShell:

```powershell
Invoke-WebRequest -Uri "https://energy.ekopolimeras.com/api/equipment" -UseBasicParsing
Invoke-WebRequest -Uri "https://www.energy.ekopolimeras.com/api/equipment" -UseBasicParsing
Invoke-WebRequest -Uri "https://energy.ekopolimeras.shop/api/equipment" -UseBasicParsing
```

---

## Service Status

### Backend Service:
```bash
systemctl status energy-dashboard
```

### Traefik Service:
```bash
docker ps | grep traefik
docker logs root-traefik-1 -f
```

---

## Verification Checklist

- [x] Traefik configuration file created
- [x] Docker compose updated with file provider
- [x] Primary domain configured: `energy.ekopolimeras.com`
- [x] WWW subdomain configured: `www.energy.ekopolimeras.com`
- [x] Secondary domain configured: `energy.ekopolimeras.shop`
- [x] Backend service running on port 8001
- [ ] DNS records configured for energy.ekopolimeras.com
- [ ] SSL certificates generated automatically
- [ ] HTTPS access tested and working

---

## Next Steps

1. **Configure DNS Records** for `energy.ekopolimeras.com`:
   - Add A record: `energy` → `46.17.175.217`
   - Add CNAME record: `www.energy` → `energy.ekopolimeras.com`

2. **Wait for SSL Certificate Generation**:
   - Let's Encrypt will automatically generate certificates
   - This may take 1-5 minutes after DNS propagation

3. **Test Access**:
   - Test HTTPS access to all domains
   - Verify API endpoints work correctly
   - Check CORS headers for WordPress frontend

---

## Troubleshooting

### If domains don't work:

1. **Check DNS**: Verify DNS records are configured correctly
   ```bash
   nslookup energy.ekopolimeras.com
   nslookup www.energy.ekopolimeras.com
   ```

2. **Check Traefik logs**:
   ```bash
   docker logs root-traefik-1 | grep -i energy
   ```

3. **Check backend service**:
   ```bash
   systemctl status energy-dashboard
   curl http://localhost:8001/api/equipment
   ```

### If SSL certificate doesn't generate:

1. Check DNS points to correct IP
2. Verify port 80 is accessible (for ACME challenge)
3. Check Traefik logs for Let's Encrypt errors
4. Wait for DNS propagation (may take up to 48 hours)

---

## Quick Reference

**Main Entry Point**: `https://energy.ekopolimeras.com`

**Backend IP**: `72.61.139.58` (VPS where backend runs)

**Website IP**: `46.17.175.217` (DNS points here)

**Backend Service**: `http://172.17.0.1:8001` (from Docker container)

**Traefik Config**: `/var/lib/docker/volumes/traefik_data/_data/dynamic/energy-api.yml`

**Docker Compose**: `/root/docker-compose.yml`

---

**Last Updated**: November 21, 2025  
**Status**: ✅ Configuration Complete - Waiting for DNS and SSL



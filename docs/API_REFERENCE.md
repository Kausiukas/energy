# API Reference

This document provides detailed documentation for all backend API endpoints in the Litexpo Energy Dashboard.

## Base URL

```
Development: http://localhost:8001
Production: https://energy.ekopolimeras.shop
```

## Authentication

### POST `/api/login`

Authenticate a user and receive an authentication token.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response (Success - 200):**
```json
{
  "status": "success",
  "token": "mock-jwt-token-12345",
  "message": "Login successful"
}
```

**Response (Failure - 401):**
```json
{
  "status": "error",
  "message": "Invalid credentials"
}
```

**Example:**
```javascript
const response = await fetch('http://localhost:8001/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'Litexpo',
    password: 'YoungEnergyEurope2025'
  })
});
const data = await response.json();
console.log(data.token); // "mock-jwt-token-12345"
```

---

## Equipment Management

### GET `/api/equipment`

Retrieve all equipment data (current and potential).

**Headers:** None required

**Response (200):**
```json
{
  "present": [
    {
      "id": "uuid-string",
      "category": "Lighting",
      "location": "Office 1st Floor",
      "name": "Halogen Spots",
      "qty": 200,
      "watts": 40,
      "hours": 2500,
      "notes": "Original equipment",
      "price": 0
    }
  ],
  "potential": [
    {
      "id": "uuid-string",
      "category": "Lighting",
      "location": "Office 1st Floor",
      "name": "LED Spots",
      "qty": 200,
      "watts": 5,
      "hours": 2500,
      "notes": "Energy efficient replacement",
      "price": 15.50
    }
  ],
  "efficiency_gain": 34.0
}
```

**Equipment Item Fields:**

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| id | string | Unique identifier (UUID) | Yes |
| category | string | "Lighting", "HVAC", or "Other" | Yes |
| location | string | Physical location | Yes |
| name | string | Equipment name/description | Yes |
| qty | number | Quantity of units | Yes |
| watts | number | Power per unit (Watts) | Yes |
| hours | number | Annual operating hours | Yes |
| notes | string | Additional notes | No |
| price | number | Unit price in € (potential only) | No |

**Example:**
```javascript
const equipment = await fetch('http://localhost:8001/api/equipment')
  .then(res => res.json());
  
console.log(equipment.present.length); // Number of current equipment items
console.log(equipment.efficiency_gain); // 34.0
```

### POST `/api/save_equipment`

Save updated equipment data.

**Request Body:**
```json
{
  "present": [...],  // Array of equipment items
  "potential": [...], // Array of equipment items
  "efficiency_gain": 34.0
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Equipment data saved successfully"
}
```

**Response (Error - 500):**
```json
{
  "success": false,
  "message": "Error saving equipment data"
}
```

**Example:**
```javascript
const updatedData = {
  present: [...equipmentArray],
  potential: [...equipmentArray],
  efficiency_gain: 34.0
};

const response = await fetch('http://localhost:8001/api/save_equipment', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(updatedData)
});

const result = await response.json();
console.log(result.success); // true
```

---

## Historical Data

### GET `/api/actual_data`

Retrieve historical energy consumption data.

**Headers:** None required

**Response (200):**
```json
{
  "2023-01": 12500.5,
  "2023-02": 11800.3,
  "2023-03": 10900.7,
  ...
  "2024-12": 9500.2
}
```

**Format:**
- Keys: Date strings in "YYYY-MM" format
- Values: Energy consumption in kWh for that month

**Example:**
```javascript
const actualData = await fetch('http://localhost:8001/api/actual_data')
  .then(res => res.json());

Object.entries(actualData).forEach(([date, kwh]) => {
  console.log(`${date}: ${kwh} kWh`);
});
```

---

## Consumption Projections

### GET `/api/projections`

Retrieve future energy consumption projections.

**Headers:** None required

**Response (200):**
```json
{
  "2026-01": 11000,
  "2026-02": 10800,
  ...
  "2030-12": 8500
}
```

**Format:**
- Keys: Date strings in "YYYY-MM" format
- Values: Projected energy consumption in kWh

**Example:**
```javascript
const projections = await fetch('http://localhost:8001/api/projections')
  .then(res => res.json());

// Calculate total projected consumption for 2026
const total2026 = Object.entries(projections)
  .filter(([date]) => date.startsWith('2026'))
  .reduce((sum, [, kwh]) => sum + kwh, 0);
  
console.log(`Total 2026 projection: ${total2026} kWh`);
```

---

## Configuration

### GET `/api/config`

Retrieve application configuration settings.

**Headers:** None required

**Response (200):**
```json
{
  "energy_price": 0.13,
  "co2_factor": 0.141,
  "primary_energy_factor": 2.3,
  "country_coefficient": 1.0,
  "energy_carrier_mix": {
    "coal": 0.05,
    "gas": 0.10,
    "oil": 0.02,
    "nuclear": 0.65,
    "renewables": 0.18
  }
}
```

**Configuration Fields:**

| Field | Type | Description | Default (Lithuania) |
|-------|------|-------------|---------------------|
| energy_price | number | Cost per kWh (€/kWh) | 0.13 |
| co2_factor | number | CO2 emissions (tCO2/MWh) | 0.141 |
| primary_energy_factor | number | PEF for electricity | 2.3 |
| country_coefficient | number | Regional adjustment | 1.0 |
| energy_carrier_mix | object | Grid composition | See example |

**Example:**
```javascript
const config = await fetch('http://localhost:8001/api/config')
  .then(res => res.json());

console.log(`Energy price: €${config.energy_price}/kWh`);
console.log(`CO2 factor: ${config.co2_factor} tCO2/MWh`);
```

### POST `/api/save_config`

Update application configuration.

**Request Body:**
```json
{
  "energy_price": 0.15,
  "co2_factor": 0.141,
  "primary_energy_factor": 2.3,
  "country_coefficient": 1.0,
  "energy_carrier_mix": {
    "coal": 0.05,
    "gas": 0.10,
    "oil": 0.02,
    "nuclear": 0.65,
    "renewables": 0.18
  }
}
```

**Validation Rules:**
- `energy_carrier_mix` values must sum to 1.0 (100%)
- All numeric values must be positive
- `energy_price` must be > 0

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Configuration saved successfully"
}
```

**Response (Error - 500):**
```json
{
  "success": false,
  "message": "Error saving configuration"
}
```

**Example:**
```javascript
const newConfig = {
  ...currentConfig,
  energy_price: 0.20 // Update price
};

const response = await fetch('http://localhost:8001/api/save_config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(newConfig)
});

const result = await response.json();
if (result.success) {
  console.log('Config updated successfully');
}
```

---

## Error Handling

All endpoints follow consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Technical error details"
}
```

**Common HTTP Status Codes:**

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request format |
| 401 | Unauthorized | Authentication required/failed |
| 404 | Not Found | Endpoint doesn't exist |
| 500 | Server Error | Internal server error |

---

## CORS Configuration

The API is configured to accept requests from any origin in development:

```javascript
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
```

**Production Note:** Configure specific allowed origins for security.

---

## Rate Limiting

Currently: **No rate limiting** (development only)

**Production Recommendation:**
- Implement rate limiting (e.g., 100 requests/minute per IP)
- Use packages like `express-rate-limit`

---

## Data Persistence

All data is persisted to JSON files in `backend/data/`:

| File | Endpoint | Description |
|------|----------|-------------|
| `equipment.json` | /api/equipment | Equipment database |
| `actual_data.json` | /api/actual_data | Historical consumption |
| `projections.json` | /api/projections | Future projections |
| `config.json` | /api/config | App configuration |

**File Operations:**
- Read: Synchronous (`fs.readFileSync`)
- Write: Asynchronous (`fs.writeFile`)
- Encoding: UTF-8
- Format: Pretty-printed JSON (2-space indent)

---

## Example Integration

### Complete React Component Example

```javascript
import React, { useState, useEffect } from 'react';

function EquipmentDashboard() {
  const [equipment, setEquipment] = useState(null);
  const [config, setConfig] = useState(null);
  const API_URL = 'http://localhost:8001';

  useEffect(() => {
    // Load equipment and config
    Promise.all([
      fetch(`${API_URL}/api/equipment`).then(r => r.json()),
      fetch(`${API_URL}/api/config`).then(r => r.json())
    ]).then(([equipData, configData]) => {
      setEquipment(equipData);
      setConfig(configData);
    });
  }, []);

  const saveChanges = async () => {
    const response = await fetch(`${API_URL}/api/save_equipment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(equipment)
    });
    
    const result = await response.json();
    if (result.success) {
      alert('Saved successfully!');
    }
  };

  if (!equipment || !config) return <div>Loading...</div>;

  return (
    <div>
      <h1>Equipment Dashboard</h1>
      <p>Current items: {equipment.present.length}</p>
      <p>Energy price: €{config.energy_price}/kWh</p>
      <button onClick={saveChanges}>Save</button>
    </div>
  );
}
```

---

## Testing Endpoints

### Using cURL

**Login:**
```bash
curl -X POST http://localhost:8001/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"Litexpo","password":"YoungEnergyEurope2025"}'
```

**Get Equipment:**
```bash
curl http://localhost:8001/api/equipment
```

**Update Config:**
```bash
curl -X POST http://localhost:8001/api/save_config \
  -H "Content-Type: application/json" \
  -d '{"energy_price":0.15,"co2_factor":0.141,"primary_energy_factor":2.3,"country_coefficient":1.0,"energy_carrier_mix":{"coal":0.05,"gas":0.10,"oil":0.02,"nuclear":0.65,"renewables":0.18}}'
```

### Using Postman

Import this collection for quick testing:

1. Create new collection: "Litexpo Energy API"
2. Set base variable: `{{baseUrl}}` = `http://localhost:8001`
3. Add requests for each endpoint
4. Test authentication flow first

---

**Last Updated**: January 2025  
**API Version**: 2.0.0  
**Server**: Express.js

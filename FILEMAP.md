# File Map - Litexpo Energy Dashboard

This document provides a detailed overview of the project structure and the purpose of each file.

## 📁 Project Structure

```
viz/
├── README.md                  # Project documentation
├── FILEMAP.md                # This file - project structure guide
├── server.py                 # Backend HTTP server
├── dashboard.html            # Main dashboard UI
│
├── Data Files (JSON)
├── equipment.json            # Equipment data (present & potential)
├── config.json              # Configuration parameters
├── actual_data.json         # Historical consumption (monthly/yearly)
├── detailed_data.json       # Granular consumption (daily/hourly)
├── projections.json         # Future consumption projections
├── data.json               # Legacy data file (for migration)
│
└── docs/                    # Documentation directory
    ├── architecture.md       # System architecture
    ├── rules_and_formulas.md # Calculation logic
    ├── project_goals.md      # Project objectives
    └── reference_tables.md   # CO2 & energy factors
```

## 📋 File Descriptions

### Core Application Files

#### `dashboard.html` (790 lines)
**Purpose**: Main UI for the energy dashboard  
**Key Features**:
- Three-tab interface (Equipment Plan, Historical Data, Equipment Manager)
- Settings modal for configuration
- Equipment breakdown table with color-coded savings
- Chart.js visualization for historical data
- Responsive design using Tailwind CSS

**Major Sections**:
- Lines 1-125: HTML structure, metrics cards, table headers
- Lines 126-250: History view and equipment manager UI
- Lines 251-375: Modals (Projection, Settings)
- Lines 376-790: JavaScript logic (RulesEngine, data loading, chart rendering)

#### `server.py` (200 lines)
**Purpose**: Python HTTP server with custom API endpoints  
**Key Features**:
- Serves static files (HTML, JSON, CSS, JS)
- REST API endpoints for data management
- Data migration on first run
- JSON file persistence

**API Endpoints**:
- `/api/equipment` - GET/POST equipment data
- `/api/config` - GET/POST configuration
- `/api/projections` - GET/POST projection data
- `/api/save_equipment` - POST equipment updates
- `/api/save_config` - POST config updates
- `/api/save_projections` - POST projection updates

**Constants**:
- `PORT = 8001` - Server port
- `EQUIPMENT_FILE` - equipment.json path
- `CONFIG_FILE` - config.json path
- `PROJECTIONS_FILE` - projections.json path

### Data Files

#### `equipment.json`
**Purpose**: Stores current and proposed equipment data  
**Structure**:
```json
{
  "present": [
    {
      "id": "uuid",
      "category": "Lighting|HVAC|Other",
      "location": "string",
      "name": "string",
      "qty": number,
      "watts": number,
      "hours": number,
      "notes": "string"
    }
  ],
  "potential": [
    {
      // Same as present, plus:
      "price": number  // Unit price in €
    }
  ]
}
```

**Usage**: Populated through Equipment Manager tab, used for all upgrade calculations

#### `config.json`
**Purpose**: Stores configurable calculation parameters  
**Structure**:
```json
{
  "energy_price": 0.15,      // €/kWh
  "co2_factor": 0.141        // kgCO2/kWh (Lithuania default)
}
```

**Usage**: Editable via Settings modal, affects all cost and CO2 calculations

#### `actual_data.json`
**Purpose**: Historical energy consumption (monthly/yearly aggregates)  
**Structure**:
```json
{
  "years": [2022, 2023, 2024, 2025],
  "yearly_totals": {
    "2022": number,  // kWh
    "2023": number,
    ...
  },
  "monthly_data": {
    "2022": [jan, feb, mar, ...],  // 12 months
    "2023": [jan, feb, mar, ...],
    ...
  }
}
```

**Source**: Processed from Litexpo meter readings (counters 164, 165, 166)

#### `detailed_data.json`
**Purpose**: High-resolution consumption data  
**Structure**:
```json
{
  "daily": {
    "2024-01-01": number,  // kWh
    "2024-01-02": number,
    ...
  },
  "hourly": {
    "2024-01-01T00:00": number,  // kWh
    "2024-01-01T01:00": number,
    ...
  }
}
```

**Usage**: Powers Daily and Hourly chart views

#### `projections.json`
**Purpose**: User-entered future consumption estimates  
**Structure**:
```json
{
  "2025-12-31": number,  // kWh
  "2026-01-31": number,
  ...
}
```

**Usage**: Overlaid on charts when "Show Projections" is enabled

#### `data.json` (Legacy)
**Purpose**: Original static equipment data  
**Status**: Used for migration on first server start  
**Migration**: Automatically converts to `equipment.json` format with pricing

### Documentation Files

#### `docs/architecture.md`
**Contains**:
- System architecture overview
- Layer descriptions (Data, Backend API, Rules & Formulas, UI)
- Data flow diagrams
- Technology stack details

#### `docs/rules_and_formulas.md`
**Contains**:
- Detailed calculation formulas
- RulesEngine function reference
- Configuration parameters
- Example calculations
- CO2 methodology

#### `docs/project_goals.md`
**Contains**:
- 7 key quantification metrics
- Success criteria
- Data flow diagrams
- Future enhancements
- Metric definitions and formulas

#### `docs/reference_tables.md`
**Contains**:
- CO2 emission factors by country
- Primary Energy Factors by country
- Energy carrier emission factors
- Source: EN YEE Guide for Energy and CO2 Savings

## 🔄 Data Flow

```
User Action → Dashboard (dashboard.html)
              ↓
         JavaScript Event
              ↓
    API Call (fetch) → Server (server.py)
              ↓
         JSON File (Read/Write)
              ↓
    Response → Dashboard Update
              ↓
         UI Refresh
```

## 🎨 UI Components

### Dashboard Views
1. **Equipment Upgrade Plan** (`#view-plan`)
   - Metrics cards
   - Equipment breakdown table
   
2. **Historical Data** (`#view-history`)
   - Granularity selector
   - Chart.js visualization
   - Projection toggle
   
3. **Equipment Manager** (`#view-equipment`)
   - Present equipment list
   - Potential equipment list
   - Add/Edit/Delete controls

### Modals
1. **Settings Modal** (`#settings-modal`)
   - Energy price input
   - Country dropdown
   - CO2 coefficient input
   
2. **Projection Modal** (`#projection-modal`)
   - Date picker
   - Value input

## 🧮 Key JavaScript Functions

### Tab Management
- `switchTab(tabName)` - Switch between dashboard views

### Data Loading
- `initPlanDashboard()` - Load equipment and calculate metrics
- `initHistoryDashboard()` - Load historical data and render charts
- `loadEquipmentData()` - Fetch equipment from API
- `loadConfig()` - Fetch configuration from API

### Calculations (RulesEngine)
- `calculateConsumption(qty, watts, hours)` - kWh calculation
- `calculateSavings(currentKwh, newKwh)` - Savings calculation
- `calculateCostSavings(savingsKwh, energyPrice)` - € savings
- `calculateCO2Savings(savingsKwh, co2Factor)` - tCO2 savings
- `calculateInvestment(qty, price)` - Total investment
- `calculatePayback(investment, costSavings)` - ROI years

### UI Updates
- `renderEquipmentList(type)` - Render equipment cards
- `renderStats()` - Render yearly consumption cards
- `updateChart()` - Refresh Chart.js visualization

### Data Persistence
- `saveEquipment()` - POST equipment to API
- `saveConfig()` - POST config to API
- `saveProjection()` - POST projection to API

## 📊 Chart Configuration

**Library**: Chart.js  
**Chart Type**: Line chart  
**Features**:
- Responsive design
- Multiple datasets (Actuals + Projections)
- Interactive tooltips
- Zoom/pan disabled (static view)

**Datasets**:
- Actual Consumption (solid blue line, filled)
- Projections (dashed green line)

## 🎨 Styling

**Framework**: Tailwind CSS (CDN)  
**Custom Classes**:
- `.tab-active` - Active tab styling
- `.tab-inactive` - Inactive tab styling

**Color Scheme**:
- Blue: Primary actions, electricity metrics
- Green: Positive values (savings, cost benefits)
- Red: Negative values (losses, increased costs)
- Gray: Neutral/no data
- Teal: CO2 metrics
- Purple: Investment metrics
- Orange: Payback period

## 🔐 Port Configuration

**Default Port**: 8001  
**Change**: Edit `PORT` constant in `server.py` (line 7)

## 📝 Notes

- All monetary values in Euros (€)
- All energy values in kWh or MWh
- All CO2 values in tons (tCO2)
- Dates in ISO format (YYYY-MM-DD)
- Timestamps in ISO format (YYYY-MM-DDTHH:MM)

## 🚀 Deployment

**Production**: Simply run `python server.py` on the target machine  
**No Build Step**: Pure HTML/CSS/JS frontend  
**No Dependencies**: Python 3.x standard library only

---

**Document Version**: 1.0  
**Last Updated**: November 2025

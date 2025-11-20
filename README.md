# Litexpo Energy Dashboard

A comprehensive energy efficiency dashboard for analyzing equipment upgrades, tracking energy consumption, and calculating ROI for Litexpo facilities.

## 🎯 Project Goals

This dashboard quantifies the impact of equipment upgrades across 7 key metrics:

1. **Electricity Savings** (kWh/year)
2. **CO2 Savings** from electricity (tons CO2/year)
3. **Cost Savings** (€/year)
4. **Investment Costs** (€)
5. **Payback Period** (years)
6. **Resource Savings** (future: litre/tons/MWh per year)
7. **CO2 Savings** from resources (future)

## ✨ Features

### 📊 Equipment Upgrade Plan
- **5 Key Metrics** displayed prominently
- **Detailed Equipment Breakdown** table with:
  - Side-by-side comparison of Current vs Potential equipment
  - Color-coded savings indicators (Green=better, Red=worse, Gray=same)
  - Per-item calculations with kWh and € savings
- **Dynamic Calculations** using configurable parameters

### ⚙️ Settings & Configuration
- **Energy Price** adjustment (€/kWh)
- **Country-specific CO2 factors** with dropdown presets:
  - Lithuania (0.141 kgCO2/kWh) - Default
  - Estonia (0.712 kgCO2/kWh)
  - Latvia (0.206 kgCO2/kWh)
  - Poland (0.597 kgCO2/kWh)
  - Slovakia (0.167 kgCO2/kWh)
  - Croatia (0.159 kgCO2/kWh)
- **Custom CO2 coefficient** input

### 📈 Historical Data Visualization
- **Multi-granularity** views: Monthly, Daily, Hourly
- **Interactive charts** powered by Chart.js
- **Projection capability** for future consumption estimates
- **Actual meter data** from Litexpo counters (164, 165, 166)

### 🔧 Equipment Manager
- **Dynamic equipment management**
- **Add/Edit/Delete** equipment items
- **Separate tracking** for Present and Potential equipment
- **Pricing data** for investment calculations
- **Persistent storage** via JSON files

## 🏗️ Architecture

### Technology Stack
- **Frontend**: HTML, Tailwind CSS, Vanilla JavaScript
- **Charts**: Chart.js
- **Backend**: Python HTTP server (SimpleHTTPRequestHandler)
- **Data Storage**: JSON files

### File Structure

```
viz/
├── dashboard.html          # Main dashboard UI
├── server.py              # Python HTTP server with API endpoints
├── equipment.json         # Equipment data (present & potential)
├── config.json           # Configuration (energy price, CO2 factor)
├── actual_data.json      # Historical monthly/yearly consumption
├── detailed_data.json    # Daily/hourly granular data
├── projections.json      # Future consumption projections
└── docs/
    ├── architecture.md        # System architecture documentation
    ├── rules_and_formulas.md  # Calculation formulas & rules
    ├── project_goals.md       # Detailed project goals & metrics
    └── reference_tables.md    # CO2 & energy factors reference
```

## 🚀 Quick Start

### Prerequisites
- Python 3.x
- Modern web browser (Chrome, Firefox, Edge)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Kausiukas/energy.git
cd energy/viz
```

2. **Start the server**
```bash
python server.py
```

3. **Open the dashboard**
Navigate to: `http://localhost:8001/dashboard.html`

## 📖 Usage

### Viewing the Dashboard

**Equipment Upgrade Plan Tab**:
- View 5 key metrics at the top
- Scroll down to see detailed equipment breakdown
- Click the gear icon (⚙️) to adjust settings

**Settings**:
1. Click the gear icon in the top-right
2. Adjust Energy Price (€/kWh)
3. Select a country from the dropdown OR enter custom CO2 coefficient
4. Click "Save Settings"
5. Dashboard recalculates automatically

**Historical Data Tab**:
- Switch between Monthly/Daily/Hourly views
- Toggle "Show Projections" to overlay future estimates
- Click "+Add Projection" to add future data points

**Equipment Manager Tab**:
- Add new equipment items
- Edit existing equipment details
- Delete equipment items
- Click "Save Changes" to persist data

### Understanding the Table

**Column Descriptions**:
- **Category**: Equipment type (Lighting, HVAC, Other)
- **Location**: Physical location in facility
- **Current Item**: Present equipment name
- **Potential Item**: Proposed/upgraded equipment name
- **Qty**: Quantity of units
- **Current (kWh)**: Annual energy consumption of current equipment
- **New (kWh)**: Annual energy consumption of potential equipment
- **Savings (kWh)**: Difference (positive = savings, negative = increased consumption)
- **Savings (€)**: Annual cost savings/increase

**Color Coding**:
- 🟢 **Green (+)**: Potential equipment is better (positive savings)
- 🔴 **Red (-)**: Potential equipment is worse (negative savings)
- ⚪ **Gray**: No savings or no current item to compare

## 🧮 Calculation Formulas

### Energy Consumption
```
kWh = (Quantity × Watts × Hours per Year) / 1000
```

### Cost Savings
```
€/year = kWh Savings × Energy Price (€/kWh)
```

### CO2 Savings
```
tCO2/year = (kWh Savings × CO2 Factor) / 1000
```

### Investment Cost
```
€ = Quantity × Price per Unit
```

### Payback Period
```
Years = Investment Cost (€) / Annual Cost Savings (€/year)
```

## 🔌 API Endpoints

### GET `/api/equipment`
Returns current equipment data (present & potential lists)

### POST `/api/save_equipment`
Saves updated equipment data
- **Body**: JSON with `{present: [...], potential: [...]}`

### GET `/api/config`
Returns current configuration (energy_price, co2_factor)

### POST `/api/save_config`
Saves updated configuration
- **Body**: JSON with `{energy_price: number, co2_factor: number}`

### GET `/api/projections`
Returns saved projection data

### POST `/api/save_projections`
Saves projection data
- **Body**: JSON object with date keys and kWh values

## 📊 Data Sources

- **Actual Historical Data**: Hourly meter readings from Litexpo counters (164, 165, 166)
- **CO2 Emission Factors**: EN YEE Guide for the Determination of Energy and CO2 Savings
- **Equipment Pricing**: Litexpo Equipment Consolidated Datasheet

## 🔄 Data Migration

On first run, if `equipment.json` doesn't exist, the server automatically migrates data from `data.json` and applies pricing information from the research datasheet.

## 📝 Documentation

Detailed documentation available in the `docs/` directory:

- **[architecture.md](docs/architecture.md** - System architecture & design
- **[rules_and_formulas.md](docs/rules_and_formulas.md)** - Calculation logic & formulas
- **[project_goals.md](docs/project_goals.md)** - Project objectives & metrics
- **[reference_tables.md](docs/reference_tables.md)** - CO2 & energy factors

## 🛠️ Development

### Rules Engine

All calculations are centralized in the `RulesEngine` JavaScript object:

```javascript
RulesEngine.calculateConsumption(qty, watts, hours)
RulesEngine.calculateSavings(currentKwh, newKwh)
RulesEngine.calculateCostSavings(savingsKwh, energyPrice)
RulesEngine.calculateCO2Savings(savingsKwh, co2Factor)
RulesEngine.calculateInvestment(qty, price)
RulesEngine.calculatePayback(investment, costSavings)
```

### Configuration Management

Default configuration in `config.json`:
```json
{
  "energy_price": 0.15,
  "co2_factor": 0.141
}
```

## 📄 License

This project is proprietary to Litexpo.

## 👥 Contributors

- Energy audit data provided by Litexpo facilities team
- Dashboard developed for Litexpo Energy Efficiency Initiative

## 📞 Support

For issues or questions, please contact the Litexpo Energy Management team.

---

**Last Updated**: November 2025  
**Version**: 1.0.0

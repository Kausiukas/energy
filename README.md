# Litexpo Energy Dashboard

> Advanced Energy Management & CO2 Savings Analysis Platform

A modern, YEE Guide-compliant energy dashboard for analyzing equipment upgrades, projecting savings, and managing energy consumption data with real-time reactive calculations.

![Dashboard Preview](docs/screenshots/dashboard_overview.png)

## 🎯 Features

### 📊 Equipment Upgrade Planning
- **Current vs. Potential Equipment Comparison**: Side-by-side analysis of existing and upgraded equipment
- **ROI Calculations**: Automatic payback period and return on investment per item
- **YEE Guide Compliance**: Formulas based on EN YEE Guide for Energy and CO2 Savings
- **Real-time Metrics**: Cost savings, CO2 reduction, primary energy savings

### 💰 Potential Savings Projections
- **5-Year Forecasting**: Project equipment upgrade savings over time
- **Cumulative Tracking**: Monitor total savings accumulation
- **Primary Energy Factor**: Lithuania-specific factor (2.3×) for electricity
- **CO2 Emission Calculations**: Using 0.141 tCO2/MWh Lithuania grid factor

### 📈 Historical Data Analysis
- **Actual Consumption Tracking**: Monthly/yearly energy usage visualization
- **Potential Use Comparison**: See what consumption would be with modern equipment
- **Interactive Charts**: Built with Recharts for rich data visualization

### ⚙️ Equipment Management
- **Modern Card-Based Interface**: Intuitive collapsible equipment cards
- **Duplicate Function**: Clone equipment entries quickly
- **Category Management**: Lighting, HVAC, and custom categories
- **Bulk Operations**: Add, edit, delete equipment efficiently
- **Live Statistics**: Current consumption, upgraded consumption, savings percentage

### 🔧 Settings & Formulas
- **Complete Formula Map**: View all YEE Guide calculations in one place
- **Reactive Configuration**: Changes propagate instantly across all views
- **Energy Carrier Mix**: Configure grid composition percentages
- **Country-Specific Parameters**: Customizable for different regions

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Kausiukas/energy.git
cd energy
git checkout restructured

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Running the Application

**Development Mode:**

```bash
# Terminal 1 - Backend Server
node backend/server.js

# Terminal 2 - Frontend Development Server
cd frontend
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:8001

**Default Login:**
- Username: `Litexpo`
- Password: `YoungEnergyEurope2025`

## 📁 Project Structure

```
energy/
├── backend/
│   ├── server.js              # Express API server
│   ├── data/
│   │   ├── equipment.json     # Equipment database
│   │   ├── actual_data.json   # Historical consumption data
│   │   ├── projections.json   # Future consumption projections
│   │   └── config.json        # Application configuration
│   └── routes/                # API route handlers
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/          # Login components
│   │   │   └── Dashboard/     # All dashboard views
│   │   ├── context/
│   │   │   └── ConfigContext.jsx  # Reactive config provider
│   │   ├── RulesEngine.js     # Calculation engine
│   │   └── App.jsx            # Main application
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── PROJECT_MAP.md         # Detailed project documentation
│   ├── YEE_CALCULATIONS.md    # Formula reference
│   └── API_REFERENCE.md       # Backend API documentation
│
└── README.md                  # This file
```

## 🧮 YEE Guide Calculations (Lithuania)

All energy and CO2 savings calculations follow the **EN YEE Guide for the Determination of Energy and CO2 Savings** (April 2025 version).

### Key Formulas

**Energy Savings (no energy carrier change):**
```
Energy savings/a = Old consumption - New consumption
```

**CO2 Savings:**
```
CO2 savings/a = Energy savings/a × Emission factor × Country coefficient
```

**Primary Energy:**
```
Primary Energy = Final Energy × Primary Energy Factor (PEF)
```

### Lithuania-Specific Values

- **CO2 Emission Factor**: 0.141 tCO2/MWh (electricity grid)
- **Primary Energy Factor**: 2.3 for electricity
- **Country Coefficient**: 1.0

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/login` | User authentication |
| GET | `/api/equipment` | Get all equipment data |
| POST | `/api/save_equipment` | Save equipment changes |
| GET | `/api/actual_data` | Get historical consumption |
| GET | `/api/projections` | Get consumption projections |
| GET | `/api/config` | Get configuration settings |
| POST | `/api/save_config` | Update configuration |

See [API_REFERENCE.md](docs/API_REFERENCE.md) for detailed documentation.

## 🎨 Technology Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Context API** - State management

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **CORS** - Cross-origin support
- **JSON** - File-based database

## 🔄 Reactive Calculation System

The dashboard features a **real-time reactive calculation system**:

1. **ConfigContext Provider**: Centralized configuration state
2. **Automatic Propagation**: Changes in settings instantly update all calculations
3. **No Page Reload**: All updates happen in real-time via React hooks
4. **Consistent Results**: Same formulas used across all views

### Example Flow:
```
User changes energy price in Settings (€0.15 → €0.20)
    ↓
ConfigContext updates state
    ↓
All components using useConfig() re-calculate
    ↓
Equipment Plan, Savings, Projections all update instantly
```

## 📊 Data Models

### Equipment Item
```json
{
  "id": "uuid",
  "category": "Lighting|HVAC|Other",
  "location": "string",
  "name": "string",
  "qty": 100,
  "watts": 40,
  "hours": 2500,
  "notes": "string",
  "price": 15.50
}
```

### Configuration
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

## 🛠️ Development

### Building for Production

```bash
# Build frontend
cd frontend
npm run build

# The built files will be in frontend/dist/
```

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8001
```

## 🚢 Deployment

The application can be deployed to any Node.js hosting platform:

1. **Build the frontend**: `cd frontend && npm run build`
2. **Serve static files** from `frontend/dist/` 
3. **Run backend**: `node backend/server.js`
4. **Configure environment** variables for production API URL

See [DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for platform-specific instructions.

## 📝 Version History

### v2.0.0 - Current (January 2025)
- ✅ YEE Guide-compliant calculations for Lithuania
- ✅ Reactive configuration system
- ✅ Modern Equipment Management interface
- ✅ Settings & Formulas comprehensive view
- ✅ Fixed projection table calculations
- ✅ Enhanced UI/UX with card-based design
- ✅ 5-year equipment upgrade projections

### v1.0.0 - Legacy
- Basic equipment tracking
- Historical data visualization
- Simple calculations

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software developed for Litexpo Energy Management.

## 🆘 Support

For issues, questions, or feature requests:
- Create an issue in the GitHub repository
- Contact: [Your Contact Information]

## 🙏 Acknowledgments

- **YEE (Young Energy Europe)** for the energy calculation standards
- **Litexpo** for project sponsorship
- Built with modern web technologies and best practices

---

**Made with ⚡ for sustainable energy management**

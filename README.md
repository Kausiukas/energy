# Litexpo Energy Dashboard v2.5

A comprehensive energy management and optimization platform for tracking consumption, planning equipment upgrades, and visualizing savings.

🔗 **Live Demo**: [https://energy.ekopolimeras.com/](https://energy.ekopolimeras.com/)  
📧 **Login**: Username: `Litexpo` | Password: `YEE2025`

---

## 🚀 Features

### Core Functionality
- **📊 Historical Data Tracking**: View actual energy consumption from previous years
- **📈 Future Projections**: AI-powered consumption forecasting based on historical trends
- **🛠️ Equipment Manager**: Side-by-side comparison of current vs. upgraded equipment
- **💰 Savings Calculator**: Real-time ROI, CO2 reduction, and energy savings calculations
- **📋 Upgrade Planning**: Comprehensive equipment upgrade recommendations
- **⚙️ Dynamic Settings**: Configurable energy prices, CO2 factors, and calculation parameters

### Advanced Features (v2.5)
- **Export/Import**: CSV and JSON export for bulk equipment editing in Excel
- **Interactive Tutorial**: Guided onboarding for new users
- **Help Center**: FAQs and support resources
- **Responsive Design**: Optimized for desktop and tablet devices
- **Real-time Updates**: Instant recalculation on data changes

---

## 🏗️ Architecture

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: TailwindCSS
- **Charts**: Recharts
- **State Management**: React Context API

### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **Data Storage**: JSON file-based (equipment.json, config.json, projections.json)

### Deployment
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **SSL**: SSL enabled (production)
- **Monitoring**: Uptime Agent (systemd service)

---

## 📦 Installation

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development)
- Git

### Local Development

```bash
# Clone the repository
git clone https://github.com/Kausiukas/energy.git
cd energy

# Install dependencies
cd frontend && npm install
cd ../backend && npm install

# Run frontend (dev)
cd frontend && npm run dev

# Run backend (dev)
cd backend && node server.js
```

### Production Deployment

```bash
# Using Docker Compose
docker-compose -f docker-compose.v2.yml up -d

# Or use the deployment script
python deploy_docker.py
```

---

## 📂 Project Structure

```
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── Dashboard/ # Dashboard views
│   │   │   ├── Auth/      # Authentication
│   │   │   └── TutorialOverlay.jsx
│   │   ├── context/       # React Context providers
│   │   └── App.jsx
│   └── package.json
├── backend/               # Node.js backend API
│   ├── server.js          # Main server file
│   ├── equipment.json     # Equipment data
│   ├── config.json        # Configuration
│   └── projections.json   # Future projection data
├── deployment_package/    # Deployment scripts and configs
├── docs/                  # Documentation
└── docker-compose.v2.yml  # Production compose file
```

For detailed project map, see [FILEMAP.md](./FILEMAP.md).

---

## 🔧 Configuration

### Environment Variables

**Frontend** (`.env.production`):
```
VITE_API_BASE_URL=https://energy.ekopolimeras.com
```

**Backend**:
- Data directory: `__dirname` (backend root)
- Ports: Frontend (80), Backend (8001)

### Energy Calculation Parameters
Configurable via Settings UI:
- **Energy Price**: €/kWh (default: 0.15)
- **Primary Energy Factor**: Multiplier for primary energy (default: 2.5)
- **CO2 Emission Factor**: kg/kWh (default: 0.141)

---

## 📊 Data Flow

1. **Equipment Data**: Stored in `backend/equipment.json`
   - Current equipment (present array)
   - Potential upgrades (potential array)
   - Explicit ID-based pairing via `target_id`

2. **Savings Calculation**:
   - Baseline: Current equipment consumption
   - Comparison: Potential equipment consumption
   - Efficiency Gain % = (Current - Potential) / Current × 100
   - Applied to projected building consumption for future years

3. **Projections**: Monthly data in `backend/projections.json`
   - Business as usual scenario
   - With upgrades scenario
   - 5-year forecast (2026-2030)

---

## 🎓 User Guide

### Getting Started
1. **Login**: Use provided credentials
2. **Tutorial**: First-time users see guided tour
3. **Explore Data**: Navigate tabs (Historical, Projections, Equipment, etc.)

### Managing Equipment
1. Go to **Equipment Manager** tab
2. Click **Add Item** to add new equipment or **Add Category** for new types
3. Edit inline by clicking on any item
4. Export to CSV for bulk editing, import back after changes
5. Save changes

### Understanding Savings
- **Final Energy Savings**: Direct electricity reduction (kWh)
- **Primary Energy Savings**: Total energy saved (includes generation/transmission)
- **Cost Savings**: Annual monetary savings (€)
- **Savings %**: Percentage of building's total consumption saved
- **Payback Period**: Years to recoup investment

---

## 🚧 Known Issues & Limitations

- CSV import requires specific format (see exported CSV for template)
- Tutorial currently uses centered modal (spotlight effect placeholder)
- Best viewed on desktop/tablet (mobile responsive improvements pending)

---

## 🛠️ Development

### Available Scripts

**Frontend**:
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

**Backend**:
```bash
node server.js   # Start backend server
```

### API Endpoints

- `POST /api/login` - Authentication
- `GET /api/equipment` - Fetch equipment data (+ efficiency_gain)
- `POST /api/save_equipment` - Save equipment changes
- `GET /api/config` - Fetch configuration
- `POST /api/save_config` - Save configuration
- `GET /api/projections` - Fetch future projections
- `GET /api/actual_data` - Historical consumption data
- `GET /api/detailed_data` - Detailed historical data
- `GET /health` - Health check

---

## 📝 Version History

### v2.5 (Current)
- ✅ Equipment Export/Import (CSV/JSON)
- ✅ Interactive Tutorial System
- ✅ Help & Support Page
- ✅ Dynamic Savings Calculation (scaled to projected consumption)
- ✅ Add Item/Category functionality

### v2.0
- ✅ Equipment Manager redesign (side-by-side comparison)
- ✅ ID-based equipment pairing
- ✅ Inline editing with toggle (Current/Potential)
- ✅ Product URL field
- ✅ Uptime monitoring agent

### v1.0
- Initial release with basic dashboard functionality

---

## 🤝 Contributing

This is a private project for Litexpo Energy. For support or feature requests, contact the development team.

---

## 📄 License

Proprietary - All rights reserved © 2025 Litexpo Energy

---

## 🔗 Links

- **Documentation**: [./docs/](./docs/)
- **Deployment Guide**: [./docs/deployment_guide.md](./docs/deployment_guide.md)
- **API Reference**: [./docs/API_REFERENCE.md](./docs/API_REFERENCE.md)
- **Project Map**: [./FILEMAP.md](./FILEMAP.md)

---

**Built with ❤️ for sustainable energy management**

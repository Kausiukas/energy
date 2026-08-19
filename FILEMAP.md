# Litexpo Energy Dashboard - File Map

**Version**: 2.5  
**Last Updated**: 2025-11-23

This document provides a comprehensive overview of the project structure and key files.

---

## 📁 Root Directory

### Configuration Files
- **docker-compose.v2.yml** - Production Docker Compose configuration
- **docker-compose.yml** - Legacy Docker Compose (minimal)
- **.gitignore** - Git ignore rules
- **README.md** - Project documentation (this is the main entry point)

### Dockerfiles
- **Dockerfile** - Legacy Dockerfile
- **Dockerfile.frontend** - Frontend container build instructions
- **Dockerfile.backend** - Backend container build instructions

### Deployment Scripts
- **deploy_docker.py** - Main deployment script (uses Paramiko SSH)
- **auto_deploy.ps1** - PowerShell automated deployment
- **quick_deploy.ps1** - Quick deployment helper
- **deploy.ps1** - Alternative deployment script

### Data Files
- **equipment.json** - Equipment database (Current & Potential)
- **config.json** - System configuration (energy price, factors)
- **projections.json** - Future consumption projections (2026-2030)
- **actual_data.json** - Historical consumption data
- **detailed_data.json** - Detailed monthly/yearly consumption
- **data.json** - Original equipment data (legacy)

### Utility Scripts
- **debug_build.py** - Build debugging tool
- **test_apis.py** - API endpoint testing
- **reset_equipment.py** - Reset equipment data
- **update_and_generate.py** - Data update utility

---

## 📂 `/frontend` - React Frontend

### Key Files
- **src/App.jsx** - Main application component
- **src/index.css** - Global styles (Tailwind base)
- **src/main.jsx** - React entry point
- **package.json** - Frontend dependencies
- **vite.config.js** - Vite build configuration
- **.env.production** - Production environment variables

### `/src/components/Dashboard/`
Main dashboard views:
- **HistoryView.jsx** - Historical consumption charts
- **ProjectionsView.jsx** - Future projections visualization
- **EquipmentViewV2.jsx** - Equipment manager (side-by-side comparison)
- **SavingsView.jsx** - Potential savings calculations
- **PlanView.jsx** - Equipment upgrade plan
- **SettingsView.jsx** - System settings & formulas
- **HelpView.jsx** - Help center & FAQs *(NEW in v2.5)*

### `/src/components/Auth/`
- **LoginModal.jsx** - Authentication modal

### `/src/components/`
- **TutorialOverlay.jsx** - Interactive onboarding tour *(NEW in v2.5)*

### `/src/context/`
- **ConfigContext.jsx** - Global configuration state (energy price, factors)

---

## 📂 `/backend` - Node.js Backend

### Key Files
- **server.js** - Express.js API server (main entry point)
- **package.json** - Backend dependencies

### APIs Exposed:
- `POST /api/login` - Authentication
- `GET /api/equipment` - Equipment data + efficiency gain
- `POST /api/save_equipment` - Save equipment changes
- `GET /api/config` - System configuration
- `POST /api/save_config` - Update configuration
- `GET /api/projections` - Future projections
- `GET /api/actual_data` - Historical data
- `GET /api/detailed_data` - Detailed consumption
- `GET /health` - Health check

---

## 📂 `/deployment_package` - Deployment Assets

Scripts and configurations for VPS deployment:
- **deploy_agent.py** - Uptime Agent deployment
- **uptime_agent.py** - Monitoring service script
- **uptime_agent.service** - Systemd service file
- **vps_setup.sh** - Initial VPS setup
- Various nginx configuration files

---

## 📂 `/docs` - Documentation

### Key Documentation Files
- **architecture.md** - System architecture overview
- **deployment_guide.md** - Complete deployment instructions
- **API_REFERENCE.md** - API endpoint documentation
- **YEE_CALCULATIONS.md** - Energy efficiency formulas
- **PROJECT_MAP.md** - Project planning document
- **security.md** - Security guidelines
- **feature_roadmap.md** - Planned features

### `/docs/cursor-agents-reference/`
Reference materials for AI agent integration.

---

## 📂 `/agents` - Future AI Agents

Placeholder structure for autonomous agents (future implementation):
- **observer/** - Monitoring agent
- **guardian/** - Security/validation agent
- **README.md** - Agent system overview

---

## 🗂️ Project Structure Tree

```
energy-dashboard/
├── 📁 frontend/               # React application
│   ├── 📁 src/
│   │   ├── 📁 components/
│   │   │   ├── 📁 Dashboard/
│   │   │   │   ├── HistoryView.jsx
│   │   │   │   ├── ProjectionsView.jsx
│   │   │   │   ├── EquipmentViewV2.jsx
│   │   │   │   ├── SavingsView.jsx
│   │   │   │   ├── PlanView.jsx
│   │   │   │   ├── SettingsView.jsx
│   │   │   │   └── HelpView.jsx ⭐ NEW
│   │   │   ├── 📁 Auth/
│   │   │   │   └── LoginModal.jsx
│   │   │   └── TutorialOverlay.jsx ⭐ NEW
│   │   ├── 📁 context/
│   │   │   └── ConfigContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.production
│   ├── package.json
│   └── vite.config.js
├── 📁 backend/                # Node.js API
│   ├── server.js
│   ├── equipment.json
│   ├── config.json
│   ├── projections.json
│   └── package.json
├── 📁 deployment_package/     # Deployment scripts
│   ├── deploy_agent.py
│   ├── uptime_agent.py
│   └── ...
├── 📁 docs/                   # Documentation
│   ├── architecture.md
│   ├── API_REFERENCE.md
│   ├── deployment_guide.md
│   └── ...
├── docker-compose.v2.yml
├── Dockerfile.frontend
├── Dockerfile.backend
├── deploy_docker.py
├── README.md
└── FILEMAP.md (this file)
```

---

## 🔑 Key Features by File

### Equipment Management
- **EquipmentViewV2.jsx** - Full CRUD, side-by-side view, export/import
- **equipment.json** - Data storage with ID-based pairing
- **server.js** - Equipment API endpoints

### Savings Calculations
- **SavingsView.jsx** - Dynamic savings projections
- **ConfigContext.jsx** - Global energy parameters
- **projections.json** - Future consumption data

### User Experience
- **TutorialOverlay.jsx** - Interactive onboarding
- **HelpView.jsx** - Support center
- **App.jsx** - Navigation & state management

### Deployment & Monitoring
- **deploy_docker.py** - Automated deployment
- **uptime_agent.py** - Service monitoring
- **docker-compose.v2.yml** - Container orchestration

---

## 📌 Version 2.5 Changes

### New Files
- `frontend/src/components/TutorialOverlay.jsx`
- `frontend/src/components/Dashboard/HelpView.jsx`

### Modified Files
- `frontend/src/App.jsx` - Integrated tutorial & help
- `frontend/src/components/Dashboard/EquipmentViewV2.jsx` - Export/Import
- `frontend/src/components/Dashboard/SavingsView.jsx` - Dynamic scaling
- `backend/server.js` - ID-based pairing logic
- `README.md` - Complete rewrite for v2.5

---

## 🚀 Getting Started

1. Read **README.md** for project overview
2. Check **docs/deployment_guide.md** for setup instructions
3. Review **docs/API_REFERENCE.md** for API details
4. Use **deploy_docker.py** for production deployment

---

**For questions or contributions, contact the Litexpo Energy development team.**

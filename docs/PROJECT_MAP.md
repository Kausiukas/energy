# Project Map - Litexpo Energy Dashboard

This document provides a comprehensive technical map of the entire application architecture, data flow, and component relationships.

## 📐 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser (Client)                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              React Application (Vite)                   │ │
│  │  ┌──────────────────────────────────────────────────┐  │ │
│  │  │           ConfigContext Provider                 │  │ │
│  │  │  • Global state management                       │  │ │
│  │  │  • Reactive calculations                         │  │ │
│  │  │  • Formula helpers                               │  │ │
│  │  └──────────────────────────────────────────────────┘  │ │
│  │                                                          │ │
│  │  ┌──────────┬──────────┬──────────┬──────────┬────────┐│ │
│  │  │Equipment │ History  │ Savings  │Equipment │Settings││ │
│  │  │  Plan    │   View   │   View   │   View   │  View  ││ │
│  │  └──────────┴──────────┴──────────┴──────────┴────────┘│ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│               Express.js Backend (Node.js)                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  API Routes                                             │ │
│  │  • /api/login         • /api/equipment                 │ │
│  │  • /api/actual_data   • /api/projections               │ │
│  │  • /api/config        • /api/save_*                    │ │
│  └────────────────────────────────────────────────────────┘ │
│                              ↕                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  JSON File Storage                                     │ │
│  │  • equipment.json  • actual_data.json                  │ │
│  │  • projections.json  • config.json                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 🗂️ Complete File Structure

```
d:/Sales Automation/Litexpo Energy/planb/viz/
│
├── backend/
│   ├── server.js                      # Main Express server
│   └── data/
│       ├── equipment.json             # Equipment database
│       ├── actual_data.json           # Historical consumption
│       ├── projections.json           # Future projections
│       └── config.json                # Application config
│
├── frontend/
│   ├── public/                        # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   └── LoginModal.jsx     # Authentication UI
│   │   │   └── Dashboard/
│   │   │       ├── PlanView.jsx       # Equipment upgrade plan
│   │   │       ├── HistoryView.jsx    # Historical data viz
│   │   │       ├── SavingsView.jsx    # 5-year projections
│   │   │       ├── EquipmentView.jsx  # Equipment CRUD
│   │   │       └── SettingsView.jsx   # Config & formulas
│   │   │
│   │   ├── context/
│   │   │   └── ConfigContext.jsx      # Global state provider
│   │   │
│   │   ├── App.jsx                    # Main app component
│   │   ├── RulesEngine.js             # Calculation engine
│   │   ├── index.css                  # Global styles
│   │   └── main.jsx                   # React entry point
│   │
│   ├── index.html                     # HTML template
│   ├── package.json                   # Frontend dependencies
│   ├── vite.config.js                 # Vite configuration
│   ├── tailwind.config.js             # Tailwind CSS config
│   └── postcss.config.js              # PostCSS config
│
├── docs/
│   ├── PROJECT_MAP.md                 # This file
│   ├── YEE_CALCULATIONS.md            # Formula reference
│   └── API_REFERENCE.md               # Backend API docs
│
├── README.md                          # Main documentation
├── package.json                       # Backend dependencies
└── .gitignore                         # Git ignore rules
```

## 🔄 Data Flow

### 1. Equipment Upgrade Plan Flow

```
User opens PlanView
    ↓
Component mounts → useEffect()
    ↓
Fetch /api/equipment
    ↓
Get { present: [...], potential: [...], efficiency_gain: 0.34 }
    ↓
Get config from ConfigContext
    { energy_price, co2_factor, primary_energy_factor, ... }
    ↓
Calculate metrics using RulesEngine + Config helpers:
    • totalCurrent = Σ(present equipment consumption)
    • totalNew = Σ(potential equipment consumption)
    • electricitySavingsFinal = totalCurrent - totalNew
    • electricitySavingsPrimary = savings × PEF (2.3)
    • costSavings = savings × energy_price
    • co2Savings = savings × co2_factor / 1000
    • payback = investment / costSavings
    ↓
Render metrics cards + detailed table
    ↓
User changes config in Settings
    ↓
ConfigContext updates → All calculations re-run instantly
```

### 2. Savings Projection Flow

```
User opens SavingsView
    ↓
Fetch equipment + projections data
    ↓
Calculate annual savings (equipment-based):
    annualSavingsKwh = totalCurrent - totalNew
    annualSavingsEur = annualSavingsKwh × energy_price
    ↓
Generate 5-year projection array:
    For each year (2026-2030):
        savingsKwh = same annual savings
        savingsEur = same annual cost savings
        cumulativeSavings = annualSavingsEur × yearsElapsed
        co2Savings = annualSavingsKwh × co2_factor / 1000
    ↓
Render stat cards + projection table
```

### 3. Equipment Management Flow

```
User opens EquipmentView
    ↓
Fetch /api/equipment
    ↓
Display two columns:
    • Current Equipment (present array)
    • Upgraded Equipment (potential array)
    ↓
User actions:
    • Add item → Push to array with UUID
    • Edit item → Update state at index
    • Delete item → Splice from array with confirmation
    • Duplicate → Clone item with new UUID + "(Copy)"
    ↓
hasChanges flag = true → Show floating save bar
    ↓
User clicks "Save Now"
    ↓
POST /api/save_equipment with full equipment data
    ↓
Backend writes to equipment.json
    ↓
Success → hasChanges = false, hide save bar
```

### 4. Settings & Configuration Flow

```
User opens SettingsView
    ↓
Get config from useConfig() hook
    ↓
Display all parameters + formulas
    ↓
User edits values:
    • Energy price
    • Primary energy factor
    • CO2 factor
    • Energy carrier mix
    ↓
Local state updates (preview)
    ↓
User clicks "Save Configuration"
    ↓
POST /api/save_config
    ↓
Backend writes to config.json
    ↓
ConfigContext.updateConfig() → setState()
    ↓
All components using useConfig() re-render with new values
    ↓
All calculations across all tabs update instantly
```

## 🧩 Component Relationships

### ConfigContext Provider Hierarchy

```
<App>
  <ConfigProvider>                    ← Wraps entire app
    <LoginModal />
    
    {isAuthenticated && (
      <>
        <PlanView />                  ← useConfig()
        <HistoryView />               ← useConfig()
        <SavingsView />               ← useConfig()
        <EquipmentView />             ← useConfig()
        <SettingsView />              ← useConfig() + updateConfig()
      </>
    )}
  </ConfigProvider>
</App>
```

### Component Dependencies

**PlanView.jsx**
- Dependencies: `RulesEngine`, `ConfigContext`
- Imports: `useConfig()` hook
- Calculations: Equipment consumption, ROI, savings
- Renders: Metric cards, detailed equipment table

**SavingsView.jsx**
- Dependencies: `ConfigContext`
- Imports: `useConfig()` hook, calculation helpers
- Calculations: Annual savings, 5-year projections
- Renders: Stat cards, projection table

**EquipmentView.jsx**
- Dependencies: None (standalone)
- State: Equipment data, hasChanges flag, expandedItems
- Features: CRUD operations, duplicate, collapsible cards
- Renders: Two-column layout with stat cards

**SettingsView.jsx**
- Dependencies: `ConfigContext`
- Imports: `useConfig()`, `updateConfig()`
- Features: Live formula display, parameter editing
- Renders: Config inputs, formula examples, energy carrier mix

**HistoryView.jsx**
- Dependencies: `Recharts`
- Data: Actual consumption + equipment efficiency
- Calculations: Potential use with modern equipment
- Renders: Line chart with two series

## 📊 Data Models

### Equipment Item Schema

```typescript
interface EquipmentItem {
  id: string;              // UUID
  category: "Lighting" | "HVAC" | "Other";
  location: string;        // e.g., "Office 1st Floor"
  name: string;            // e.g., "High Bay Lighting"
  qty: number;             // Quantity of units
  watts: number;           // Power per unit (W)
  hours: number;           // Annual operating hours
  notes: string;           // Optional notes
  price?: number;          // Unit price (€) - only for potential
}

interface EquipmentData {
  present: EquipmentItem[];
  potential: EquipmentItem[];
  efficiency_gain: number;  // Percentage (0-100)
}
```

### Configuration Schema

```typescript
interface Config {
  energy_price: number;              // €/kWh
  co2_factor: number;                // tCO2/MWh
  primary_energy_factor: number;     // Lithuania: 2.3
  country_coefficient: number;       // Default: 1.0
  energy_carrier_mix: {
    coal: number;                    // 0-1 (percentage as decimal)
    gas: number;
    oil: number;
    nuclear: number;
    renewables: number;
  }; // Total must equal 1.0 (100%)
}
```

### Actual Data Schema

```typescript
interface ActualData {
  [date: string]: number;  // "2023-01": 12500.5 (kWh)
}
```

### Projections Schema

```typescript
interface Projections {
  [date: string]: number;  // "2026-01": 11000 (kWh)
}
```

## 🧮 Calculation Engine

### RulesEngine.js Functions

**Core Calculations:**
```javascript
calculateConsumption(qty, watts, hours)
  → (qty × watts × hours) / 1000  // kWh/yr

calculateInvestment(qty, price)
  → qty × price  // Total cost in €

calculateROI(savings, investment)
  → (savings / investment) × 100  // Percentage
```

### ConfigContext Helpers

**YEE Guide Formulas:**
```javascript
calculatePrimaryEnergy(finalEnergy)
  → finalEnergy × primary_energy_factor
  // Lithuania: × 2.3

calculateCO2Emissions(energyKwh)
  → energyKwh × co2_factor × country_coefficient
  // Lithuania: × 0.141 × 1.0

calculateEnergyCost(energyKwh)
  → energyKwh × energy_price
```

## 🎨 UI/UX Patterns

### Design System

**Colors:**
- Primary: Blue-600 to Indigo-600 gradient
- Success: Green-500/600
- Warning: Orange-500/600
- Neutral: Gray scale

**Components:**
- Stat Cards: Gradient backgrounds with icons
- Equipment Cards: Collapsible with hover effects
- Input Fields: Rounded, focus rings, consistent padding
- Tables: Striped, hover states, right-aligned numbers

**Animations:**
- Card expand/collapse: Smooth height transitions
- Tab switching: Fade transitions
- Floating save bar: Slide-up entrance
- Hover effects: Shadow elevation

### Responsive Breakpoints

```css
sm: 640px   // Small devices
md: 768px   // Tablets
lg: 1024px  // Laptops
xl: 1280px  // Desktops
```

## 🔐 Security

### Authentication
- Simple username/password (hardcoded for demo)
- Token stored in localStorage
- No encryption (development only)

### API Security
- CORS enabled for all origins (development)
- No rate limiting
- No input validation (production ready needed)

**Production Recommendations:**
- Implement proper authentication (JWT, OAuth)
- Add input validation
- Enable HTTPS
- Implement rate limiting
- Add request logging

## 🚀 Performance Considerations

### Frontend Optimizations
- React lazy loading for route-based code splitting
- Memoized calculations to prevent unnecessary re-renders
- Debounced input handlers
- Virtual scrolling for large equipment lists (todo)

### Backend Optimizations
- In-memory JSON file caching
- Async file operations
- Gzip compression
- Static file serving optimization

## 📱 Mobile Responsiveness

All views are responsive:
- Grid columns collapse on small screens
- Touch-friendly tap targets (min 48px)
- Scrollable tables with horizontal overflow
- Floating save bar adapts to mobile

## 🧪 Testing Strategy

**Manual Testing Checklist:**
- [ ] Login flow
- [ ] Equipment CRUD operations
- [ ] Calculation accuracy
- [ ] Config reactivity
- [ ] Data persistence
- [ ] Multi-tab synchronization

**Automated Testing (Todo):**
- Unit tests for calculations
- Integration tests for API
- E2E tests for user flows

## 📈 Future Enhancements

**Planned Features:**
- Export to Excel/PDF
- Chart customization
- Multi-user support
- Database integration (PostgreSQL)
- Advanced analytics
- Mobile app (React Native)
- Real-time collaboration

---

**Last Updated**: January 2025  
**Version**: 2.0.0

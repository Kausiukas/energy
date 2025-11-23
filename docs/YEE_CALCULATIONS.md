# YEE Guide Calculations Reference

This document provides detailed information about all energy and CO2 savings calculations used in the Litexpo Energy Dashboard, based on the **EN YEE Guide for the Determination of Energy and CO2 Savings** (April 2025 version).

## 📖 Overview

The Young Energy Europe (YEE) Guide provides standardized methods for calculating energy and CO2 savings from energy efficiency measures. This application implements these calculations specifically for **Lithuania**, using country-specific emission factors and primary energy coefficients.

## 🇱🇹 Lithuania-Specific Parameters

| Parameter | Value | Unit | Description |
|-----------|-------|------|-------------|
| **CO2 Emission Factor** | 0.141 | tCO2/MWh | Electricity grid emission factor |
| **Primary Energy Factor (PEF)** | 2.3 | - | Conversion factor for electricity |
| **Country Coefficient** | 1.0 | - | Regional adjustment factor |

## 🧮 Core Formulas

### 1. Energy Savings (No Energy Carrier Change)

When replacing equipment without changing the energy source (e.g., old lights → LED lights, both using electricity):

```
Energy savings (kWh/yr) = Old consumption - New consumption
```

**Example:**
- Old: 200 halogen spots × 40W × 2500h/yr = 20,000 kWh/yr
- New: 200 LED spots × 5W × 2500h/yr = 2,500 kWh/yr
- **Savings: 17,500 kWh/yr**

**Implementation:**
```javascript
const savings = totalCurrentConsumption - totalPotentialConsumption;
```

### 2. Primary Energy Savings

Primary energy accounts for the energy lost during production, transmission, and distribution:

```
Primary Energy (kWh) = Final Energy × Primary Energy Factor
```

For Lithuania electricity:
```
Primary Energy = Final Energy × 2.3
```

**Example:**
- Final energy savings: 17,500 kWh/yr
- **Primary energy savings: 40,250 kWh/yr** (17,500 × 2.3)

**Implementation:**
```javascript
const primaryEnergy = finalEnergy * config.primary_energy_factor; // 2.3
```

### 3. CO2 Emission Savings

Calculate the reduction in CO2 emissions:

```
CO2 savings (tCO2/yr) = Energy savings (MWh/yr) × Emission factor (tCO2/MWh) × Country coefficient
```

For Lithuania:
```
CO2 savings = Energy savings × 0.141 × 1.0
```

**Example:**
- Energy savings: 17,500 kWh/yr = 17.5 MWh/yr
- **CO2 savings: 2.47 tCO2/yr** (17.5 × 0.141 × 1.0)

**Implementation:**
```javascript
const co2Savings = (energySavingsKwh / 1000) * config.co2_factor * config.country_coefficient;
```

### 4. Cost Savings

Calculate annual financial savings:

```
Cost savings (€/yr) = Energy savings (kWh/yr) × Energy price (€/kWh)
```

**Example:**
- Energy savings: 17,500 kWh/yr
- Energy price: €0.15/kWh
- **Cost savings: €2,625/yr** (17,500 × 0.15)

**Implementation:**
```javascript
const costSavings = energySavingsKwh * config.energy_price;
```

### 5. Payback Period

Calculate how long it takes for savings to cover the investment:

```
Payback Period (years) = Total Investment (€) / Annual Cost Savings (€/yr)
```

**Example:**
- Investment: 200 LED spots × €15 = €3,000
- Annual savings: €2,625/yr
- **Payback: 1.14 years** (3,000 / 2,625)

**Implementation:**
```javascript
const payback = totalInvestment / annualCostSavings;
```

## 📊 Energy Consumption Calculations

### Equipment Energy Consumption

For each equipment item:

```
Annual Consumption (kWh/yr) = Quantity × Power (W) × Operating Hours (h/yr) / 1000
```

**Example:**
- 50 high-bay lights
- 200W each
- 4,000 hours/year operation
- **Consumption: 40,000 kWh/yr** (50 × 200 × 4,000 / 1000)

**Implementation:**
```javascript
const consumption = (qty * watts * hours) / 1000;
```

## 🔄 Reactive Calculation Flow

The application uses a reactive system where configuration changes automatically update all calculations:

```
User changes energy price (€0.15 → €0.20)
    ↓
ConfigContext.updateConfig()
    ↓
All components using useConfig() receive new values
    ↓
Cost savings recalculate: savings × new price
    ↓
Payback period updates: investment / new cost savings
    ↓
All tabs display updated values instantly
```

## 📈 5-Year Projections

### Equipment-Based Projections

The Savings View projects equipment upgrade savings over 5 years:

```javascript
// For each year (2026-2030)
const annual = {
  savingsKwh: totalCurrent - totalPotential,
  savingsPrimaryKwh: (totalCurrent - totalPotential) × PEF,
  savingsEur: (totalCurrent - totalPotential) × energy_price,
  co2Savings: ((totalCurrent - totalPotential) / 1000) × co2_factor,
  cumulativeSavings: annualSavingsEur × yearsElapsed
};
```

**Assumptions:**
- Annual equipment savings remain constant
- No degradation of efficiency over time
- Energy prices remain stable (uses current price)
- Equipment operates same hours each year

## 🌍 Energy Carrier Mix

The application tracks the composition of Lithuania's electricity grid:

```javascript
energy_carrier_mix: {
  coal: 0.05,       // 5%
  gas: 0.10,        // 10%
  oil: 0.02,        // 2%
  nuclear: 0.65,    // 65%
  renewables: 0.18  // 18%
}
// Total must equal 1.0 (100%)
```

**Future Use:**
This data can be used for more advanced CO2 calculations when changing energy carriers (e.g., switching from electricity to renewable sources).

## 📝 YEE Guide Compliance

All calculations in this application follow the YEE Guide methodology:

### Compliant Features ✅
- Energy savings formula (old - new)
- CO2 emissions using country-specific factors
- Primary energy factor application
- Cost-benefit analysis (payback period)
- Standardized units (kWh, tCO2, €)

### Additional Features
- Real-time reactive calculations
- 5-year projection modeling
- ROI per equipment item
- Energy carrier mix tracking

## 🔢 Example Complete Calculation

**Scenario: Replace 100 old lights with LED**

**Input Data:**
- Current: 100 × 60W halogen × 2,500h/yr
- Potential: 100 × 8W LED × 2,500h/yr
- LED price: €12/unit
- Energy price: €0.13/kWh

**Calculations:**

1. **Energy Consumption:**
   - Current: (100 × 60 × 2,500) / 1,000 = 15,000 kWh/yr
   - Potential: (100 × 8 × 2,500) / 1,000 = 2,000 kWh/yr

2. **Energy Savings:**
   - Savings: 15,000 - 2,000 = **13,000 kWh/yr**

3. **Primary Energy Savings:**
   - Primary: 13,000 × 2.3 = **29,900 kWh/yr**

4. **CO2 Savings:**
   - CO2: (13,000 / 1,000) × 0.141 × 1.0 = **1.83 tCO2/yr**

5. **Cost Savings:**
   - Cost: 13,000 × 0.13 = **€1,690/yr**

6. **Investment:**
   - Investment: 100 × 12 = **€1,200**

7. **Payback:**
   - Payback: 1,200 / 1,690 = **0.71 years** (8.5 months)

8. **5-Year Total:**
   - Total savings: €1,690 × 5 = **€8,450**
   - ROI: (8,450 / 1,200) × 100 = **704%**

## 📚 References

- **EN YEE Guide for the Determination of Energy and CO2 Savings** (April 2025)
- Lithuania National Energy Agency emission factors
- EU Primary Energy Factor database
- IEA World Energy Statistics

## ⚖️ Limitations & Assumptions

**Assumptions:**
- Equipment operates at rated power
- Operating hours are accurate
- Energy prices remain constant
- Equipment lifetime exceeds projection period
- No performance degradation

**Limitations:**
- Does not account for:
  - Seasonal variations
  - Part-load efficiency
  - Maintenance costs
  - Energy price inflation
  - Equipment disposal costs

**Disclaimer:**
These calculations provide estimates based on standardized methodologies. Actual savings may vary based on operating conditions, usage patterns, and external factors.

---

**Version**: 2.0.0  
**Based on**: EN YEE Guide (April 2025)  
**Country**: Lithuania

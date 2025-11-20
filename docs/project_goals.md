# Litexpo Energy Dashboard - Project Goals

## Objective
Create a comprehensive energy efficiency dashboard for Litexpo that quantifies the impact of equipment upgrades and energy optimization measures.

## Key Quantification Metrics

The dashboard must clearly display and calculate the following seven key metrics:

### 1. Electricity Savings
- **Unit**: MWh electricity per year (kWh/year)
- **Calculation**: `Current Consumption - New Consumption`
- **Formula**: `Σ(Present Equipment kWh) - Σ(Potential Equipment kWh)`
- **Display**: Primary metric card, shown prominently

### 2. CO2 Savings (Electricity)
- **Unit**: tons CO2 per year (tCO2/year)
- **Calculation**: `Electricity Savings × CO2 Emission Factor`
- **Formula**: `(Electricity Savings in kWh × CO2 Factor in kgCO2/kWh) / 1000`
- **Default CO2 Factor**: 0.141 kgCO2/kWh (Lithuania)
- **Configurable**: Yes, via Settings with country presets
- **Display**: Dedicated metric card

### 3. Resource Savings
- **Unit**: Variable (litre/tons/MWh per year, depending on resource type)
- **Calculation**: Resource-specific formulas
- **Current Implementation**: Not yet implemented (future enhancement)
- **Example Resources**:
  - Heating oil (litres)
  - Natural gas (m³)
  - District heating (MWh)

### 4. CO2 Savings (Resources)
- **Unit**: tons CO2 per year (tCO2/year)
- **Calculation**: `Resource Savings × Resource-specific CO2 Factor`
- **Current Implementation**: Not yet implemented (future enhancement)
- **Reference**: See [reference_tables.md](reference_tables.md) for emission factors

### 5. Cost Savings
- **Unit**: € per year
- **Calculation**: `Electricity Savings × Energy Price`
- **Formula**: `Electricity Savings (kWh) × Energy Price (€/kWh)`
- **Default Energy Price**: €0.15/kWh
- **Configurable**: Yes, via Settings
- **Display**: Primary metric card

### 6. Investment Costs
- **Unit**: € (one-time)
- **Calculation**: `Σ(Equipment Quantity × Unit Price)`
- **Formula**: `Σ(Potential Equipment: qty × price)`
- **Data Source**: Equipment Manager (pricing research)
- **Display**: Metric card

### 7. Payback Period
- **Unit**: Years
- **Calculation**: `Investment Cost / Annual Cost Savings`
- **Formula**: `Investment Costs (€) / Cost Savings (€/year)`
- **Special Case**: If Cost Savings = 0, display "n/a"
- **Display**: Metric card

## Data Flow

```mermaid
graph TD
    A[Equipment Manager] -->|Present Equipment| B[Current Consumption]
    A -->|Potential Equipment| C[New Consumption]
    A -->|Equipment Prices| D[Investment Costs]
    B --> E[Electricity Savings]
    C --> E
    E --> F[Cost Savings]
    E --> G[CO2 Savings]
    F --> H[Payback Period]
    D --> H
    I[Settings/Config] -->|Energy Price| F
    I -->|CO2 Factor| G
```

## Rules and Formulas Layer

All calculations are centralized in the `RulesEngine` JavaScript object:

- `calculateConsumption(qty, watts, hours)`: Returns kWh
- `calculateSavings(currentKwh, newKwh)`: Returns kWh saved
- `calculateCostSavings(savingsKwh, energyPrice)`: Returns € saved
- `calculateCO2Savings(savingsKwh, co2Factor)`: Returns tCO2 saved
- `calculateInvestment(qty, price)`: Returns total € investment
- `calculatePayback(investment, costSavings)`: Returns years

## Configurable Parameters

### Energy Price
- Default: €0.15/kWh
- User-editable via Settings modal
- Affects: Cost Savings, Payback Period

### CO2 Emission Factor
- Default: 0.141 kgCO2/kWh (Lithuania)
- User-editable via Settings modal
- Country Presets Available:
  - Lithuania: 0.141
  - Estonia: 0.712
  - Latvia: 0.206
  - Poland: 0.597
  - Slovakia: 0.167
  - Croatia: 0.159
- Affects: CO2 Savings

## Dashboard Views

### 1. Equipment Upgrade Plan
- **Purpose**: Show quantified impact of equipment upgrades
- **Components**:
  - 5 Metric Cards (Electricity, Cost, CO2, Investment, Payback)
  - Detailed Equipment Breakdown Table
  - Per-item calculations

### 2. Actual Historical Data
- **Purpose**: Visualize actual energy consumption
- **Components**:
  - Granularity selector (Monthly/Daily/Hourly)
  - Historical consumption chart
  - Projection capability

### 3. Equipment Manager
- **Purpose**: Manage present and potential equipment data
- **Components**:
  - Present Equipment List
  - Potential Equipment List
  - Add/Edit/Delete functionality
  - Price management

## Data Sources

### Equipment Data
- **File**: `equipment.json`
- **Structure**: `{ present: [...], potential: [...] }`
- **Fields**: id, category, location, name, qty, watts, hours, price (potential only), notes

### Configuration Data
- **File**: `config.json`
- **Structure**: `{ energy_price: number, co2_factor: number }`
- **Persistence**: Server-side via `/api/save_config`

### Reference Data
- **File**: `docs/reference_tables.md`
- **Contains**: CO2 emission factors, Primary Energy Factors by country
- **Purpose**: User reference for selecting appropriate coefficients

## Success Criteria

The dashboard successfully quantifies the project goals when:

1. ✅ All 7 metrics are calculated correctly
2. ✅ Metrics update dynamically when equipment or settings change
3. ✅ Values are displayed with appropriate units and precision
4. ✅ Calculations are transparent and verifiable
5. ✅ Configuration parameters are easily adjustable
6. ✅ Data persists across sessions

## Future Enhancements

- Resource savings calculations (heating oil, gas, etc.)
- CO2 savings from resource reductions
- Multi-currency support
- Automated reporting / PDF export
- Comparison scenarios
- More granular cost breakdowns

# Rules and Formulas Layer

## Overview
This layer centralizes the business logic for energy and financial calculations. It allows for dynamic configuration of key parameters, ensuring that the dashboard can adapt to changing energy prices and emission factors.

## Configurable Parameters
These values are stored in `config.json` and can be adjusted via the "Settings" UI.

| Parameter | Default Value | Unit | Description |
|-----------|---------------|------|-------------|
| **Energy Price** | 0.15 | €/kWh | The estimated cost of electricity per kilowatt-hour. |
| **CO2 Coefficient** | 0.4 | kgCO2/kWh | The amount of CO2 emitted per kWh of electricity consumed. (Default placeholder, to be updated based on YEE Guide) |

## Formulas

### 1. Annual Energy Consumption (kWh)
For each equipment item:
$$ Consumption_{item} = \frac{Qty \times Watts \times Hours}{1000} $$

Total Consumption:
$$ Consumption_{total} = \sum Consumption_{item} $$

### 2. Electricity Savings (kWh)
$$ Savings_{kWh} = Consumption_{current} - Consumption_{potential} $$

### 3. Cost Savings (€)
$$ Savings_{€} = Savings_{kWh} \times Price_{energy} $$

### 4. CO2 Savings (tCO2)
$$ Savings_{CO2} = \frac{Savings_{kWh} \times Coefficient_{CO2}}{1000} $$
*(Note: If coefficient is in kg/kWh, dividing by 1000 gives tonnes)*

### 5. Investment Cost (€)
$$ Investment = \sum (Qty_{potential} \times Price_{unit}) $$

### 6. Payback Period (Years)
$$ Payback = \frac{Investment}{Savings_{€}} $$
*(If Savings are 0 or negative, Payback is "n/a")*

## Data Flow
1. **Input**: Equipment Data (`equipment.json`) + Configuration (`config.json`)
2. **Process**: Rules Engine applies formulas.
3. **Output**: Calculated Metrics (Savings, Investment, Payback) sent to Presentation Layer.

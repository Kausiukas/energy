# Feature Roadmap - Litexpo Energy Dashboard

## Overview

This document outlines potential features and enhancements for the Litexpo Energy Dashboard, prioritized by impact and implementation complexity.

---

## 🎯 Priority 1: Enhanced Equipment Breakdown

### 1.1 Financial Columns Enhancement

**Features**:
- **Price per Unit (€)** column - editable input field
- **Total Investment (€)** column - calculated (Price × Quantity)
- **Line-Item ROI (years)** column - calculated (Total Investment / Annual Savings)

**Impact**: ⭐⭐⭐⭐⭐ **CRITICAL**
- Enables granular investment analysis
- Helps prioritize equipment upgrades
- Shows which items have best ROI
- Supports phased implementation planning

**Implementation**:

```javascript
// Add to table header
<th class="px-4 py-3 text-right">Price/Unit (€)</th>
<th class="px-4 py-3 text-right">Total Cost (€)</th>
<th class="px-4 py-3 text-right">ROI (years)</th>

// In table row rendering
const unitPrice = potItem.price || 0;
const totalCost = unitPrice * potItem.qty;
const annualSavings = itemSavingsEur; // Already calculated
const lineROI = annualSavings > 0 ? (totalCost / annualSavings) : null;

// Render cells
<td class="px-4 py-3 text-right">
  <input type="number" value="${unitPrice}" 
    onchange="updateLinePrice('${potItem.id}', this.value)"
    class="w-20 text-sm border rounded px-2 py-1" />
</td>
<td class="px-4 py-3 text-right text-purple-600 font-medium">
  €${totalCost.toLocaleString()}
</td>
<td class="px-4 py-3 text-right ${roiClass}">
  ${lineROI ? lineROI.toFixed(1) + ' yrs' : 'n/a'}
</td>
```

**ROI Color Coding**:
- Green: < 3 years (Excellent ROI)
- Blue: 3-5 years (Good ROI)
- Orange: 5-10 years (Fair ROI)
- Red: > 10 years (Poor ROI)

**Data Updates**:
- Add `onchange` handler to update `equipment.json`
- Recalculate totals when prices change
- Update main metrics automatically

**Complexity**: 🔧 **LOW** (2-3 hours)
- Extend existing table structure
- Add input handlers
- Update RulesEngine with line-item ROI function

---

### 1.2 Editable Quantity in Table

**Feature**: Make quantity column editable directly in breakdown table

**Impact**: ⭐⭐⭐⭐ **HIGH**
- Quick scenario analysis
- Test different quantities without leaving the view
- Immediate visual feedback on totals

**Implementation**:

```javascript
// Replace static quantity display
<td class="px-4 py-3 text-right">
  <input type="number" min="0" max="${potItem.qty}" 
    value="${potItem.qty}" 
    onchange="updateScenarioQty('${potItem.id}', this.value)"
    class="w-16 text-sm border rounded px-2 py-1 text-center" />
</td>

// Scenario tracking (non-persistent)
let scenarioQuantities = {}; // Temporary overrides

function updateScenarioQty(itemId, newQty) {
  scenarioQuantities[itemId] = parseInt(newQty);
  initPlanDashboard(); // Recalculate with new quantities
}
```

**Validation**:
- Quantity must be ≤ original potential quantity
- Must be ≥ 0
- Show warning if quantity exceeds available units

**Complexity**: 🔧🔧 **MEDIUM** (3-4 hours)
- Add validation logic
- Implement scenario state management
- Add "Reset Scenario" button

---

## 📊 Priority 2: Historical Data Projections

### 2.1 Projected Consumption Visualization

**Feature**: Overlay projected consumption with upgraded equipment on historical data

**Impact**: ⭐⭐⭐⭐⭐ **CRITICAL**
- Visual proof of savings
- Helps stakeholders understand impact
- Shows before/after comparison
- Supports business case presentations

**Implementation Strategy**:

#### Step 1: Calculate Reduction Percentage
```javascript
const RulesEngine = {
  // ... existing methods
  
  calculateReductionFactor: (currentTotal, newTotal) => {
    return currentTotal > 0 ? (newTotal / currentTotal) : 1;
  }
};

// In initPlanDashboard()
const reductionFactor = RulesEngine.calculateReductionFactor(
  totalCurrent, 
  totalNew
); // e.g., 0.65 = 35% reduction
```

#### Step 2: Apply to Historical Data
```javascript
function generateProjectedData(actualData, reductionFactor) {
  const projected = {
    years: actualData.years,
    yearly_totals: {},
    monthly_data: {}
  };
  
  actualData.years.forEach(year => {
    // Apply reduction factor to historical data
    projected.yearly_totals[year] = 
      actualData.yearly_totals[year] * reductionFactor;
    
    projected.monthly_data[year] = 
      actualData.monthly_data[year].map(val => val * reductionFactor);
  });
  
  return projected;
}
```

#### Step 3: Add to Chart
```javascript
// In updateChart() for monthly view
const projectedData = generateProjectedData(actualData, reductionFactor);

// Add projected dataset
datasets.push({
  label: 'Actual Consumption',
  data: actualData.monthly_data[year],
  borderColor: 'rgb(59, 130, 246)',
  backgroundColor: 'rgba(59, 130, 246, 0.1)',
  fill: true
});

datasets.push({
  label: 'Projected with Upgrades',
  data: projectedData.monthly_data[year],
  borderColor: 'rgb(34, 197, 94)',
  backgroundColor: 'rgba(34, 197, 94, 0.1)',
  borderDash: [5, 5],
  fill: true
});

// Add savings area (difference)
datasets.push({
  label: 'Savings',
  data: actualData.monthly_data[year].map((val, idx) => 
    val - projectedData.monthly_data[year][idx]
  ),
  backgroundColor: 'rgba(16, 185, 129, 0.3)',
  borderColor: 'rgb(16, 185, 129)',
  fill: true,
  type: 'bar'
});
```

#### Step 4: UI Controls
```html
<!-- Add toggle in History view -->
<label class="flex items-center cursor-pointer">
  <input type="checkbox" id="show-upgrade-projection" 
    class="form-checkbox h-5 w-5 text-green-600"
    onchange="toggleUpgradeProjection()">
  <span class="ml-2 text-sm text-gray-700">
    Show Projected Consumption with Upgrades
  </span>
</label>
```

**Visual Enhancements**:
- **Actual consumption**: Solid blue line/area
- **Projected with upgrades**: Dashed green line/area
- **Savings area**: Green bars showing the gap
- **Legend**: Clear labeling with savings percentage

**Complexity**: 🔧🔧🔧 **MEDIUM-HIGH** (5-6 hours)
- Calculate reduction factor from equipment data
- Generate projected datasets
- Update chart rendering logic
- Add UI controls and legend

---

### 2.2 Future Year Projections

**Feature**: Extend projections beyond current year with upgrade scenario

**Impact**: ⭐⭐⭐⭐ **HIGH**
- Long-term savings visualization
- Multi-year ROI analysis
- Budget planning support

**Implementation**:

```javascript
function generateFutureProjections(years = 3) {
  const currentYear = new Date().getFullYear();
  const lastHistoricalData = actualData.monthly_data[currentYear];
  const avgMonthly = lastHistoricalData.reduce((a, b) => a + b) / 12;
  
  const projections = {};
  
  for (let i = 1; i <= years; i++) {
    const year = currentYear + i;
    projections[year] = {
      actual: new Array(12).fill(avgMonthly), // Baseline
      withUpgrades: new Array(12).fill(avgMonthly * reductionFactor)
    };
  }
  
  return projections;
}
```

**Visualization**:
- Solid lines for historical data
- Dashed lines for future projections
- Different opacity for uncertainty
- Confidence intervals (±10% for simplicity)

**Complexity**: 🔧🔧 **MEDIUM** (3-4 hours)

---

### 2.3 Custom Fields per Equipment Class

**Feature**: Add custom metadata fields to equipment items dynamically

**Impact**: ⭐⭐⭐⭐ **HIGH**
- Flexible data modeling
- Track custom specifications (efficiency rating, manufacturer, warranty, etc.)
- Adapt to different equipment types
- Future-proof for new requirements

**User Flow**:
1. User viewing equipment item card
2. Clicks "+ Add Custom Field" button
3. Modal appears:
   - Field Name (e.g., "Efficiency Rating")
   - Unit Type dropdown (%, years, kg, liters, custom)
   - Value input
4. Custom field added to this item
5. **Auto-applies to all items of same category/class**

**Implementation**:

```javascript
// Enhanced equipment data structure
{
  "id": "led-1",
  "category": "LED",
  "name": "Office LED",
  "qty": 10,
  "watts": 15,
  "hours": 2500,
  "price": 20,
  "customFields": {
    "efficiency_rating": {
      "value": 95,
      "unit": "%",
      "label": "Efficiency Rating"
    },
    "warranty": {
      "value": 3,
      "unit": "years",
      "label": "Warranty Period"
    },
    "manufacturer": {
      "value": "Philips",
      "unit": "",
      "label": "Manufacturer"
    }
  }
}

// Custom field manager
class CustomFieldManager {
  constructor() {
    this.fieldDefinitions = {}; // Category -> field definitions
  }
  
  addFieldToCategory(category, fieldName, unitType) {
    if (!this.fieldDefinitions[category]) {
      this.fieldDefinitions[category] = [];
    }
    
    this.fieldDefinitions[category].push({
      name: fieldName,
      unit: unitType,
      label: this.formatLabel(fieldName)
    });
    
    // Apply to all items in this category
    this.applyToCategory(category, fieldName, unitType);
  }
  
  applyToCategory(category, fieldName, unitType) {
    const items = equipment.data.potential.filter(
      item => item.category === category
    );
    
    items.forEach(item => {
      if (!item.customFields) {
        item.customFields = {};
      }
      
      if (!item.customFields[fieldName]) {
        item.customFields[fieldName] = {
          value: null,
          unit: unitType,
          label: this.formatLabel(fieldName)
        };
      }
    });
    
    saveEquipment(); // Persist changes
  }
  
  formatLabel(fieldName) {
    return fieldName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

// UI: Custom field modal
function showCustomFieldModal(itemId) {
  const item = findEquipmentById(itemId);
  
  const modalHTML = `
    <div class="modal">
      <h3>Add Custom Field to ${item.category}</h3>
      <p class="text-sm text-gray-600">
        This field will be added to ALL ${item.category} items
      </p>
      
      <div class="form-group">
        <label>Field Name</label>
        <input type="text" id="field-name" 
          placeholder="e.g., Efficiency Rating" 
          class="w-full px-3 py-2 border rounded" />
      </div>
      
      <div class="form-group">
        <label>Unit Type</label>
        <select id="unit-type" class="w-full px-3 py-2 border rounded">
          <option value="%">Percentage (%)</option>
          <option value="years">Years</option>
          <option value="kg">Kilograms (kg)</option>
          <option value="liters">Liters (L)</option>
          <option value="watts">Watts (W)</option>
          <option value="lux">Lux (lux)</option>
          <option value="custom">Custom Unit</option>
          <option value="">None (text only)</option>
        </select>
      </div>
      
      <div id="custom-unit-input" class="form-group hidden">
        <label>Custom Unit</label>
        <input type="text" id="custom-unit" 
          placeholder="e.g., lumens" 
          class="w-full px-3 py-2 border rounded" />
      </div>
      
      <div class="form-group">
        <label>Value for this item</label>
        <input type="text" id="field-value" 
          placeholder="e.g., 95" 
          class="w-full px-3 py-2 border rounded" />
      </div>
      
      <div class="flex gap-2 justify-end mt-4">
        <button onclick="closeModal()" 
          class="px-4 py-2 border rounded">Cancel</button>
        <button onclick="saveCustomField('${itemId}')" 
          class="px-4 py-2 bg-blue-500 text-white rounded">
          Add Field
        </button>
      </div>
    </div>
  `;
  
  showModal(modalHTML);
}

// Save custom field
async function saveCustomField(itemId) {
  const fieldName = document.getElementById('field-name').value
    .toLowerCase()
    .replace(/\s+/g, '_');
  
  let unitType = document.getElementById('unit-type').value;
  
  if (unitType === 'custom') {
    unitType = document.getElementById('custom-unit').value;
  }
  
  const fieldValue = document.getElementById('field-value').value;
  
  const item = findEquipmentById(itemId);
  
  // Add field definition to category
  customFieldManager.addFieldToCategory(
    item.category, 
    fieldName, 
    unitType
  );
  
  // Set value for this specific item
  item.customFields[fieldName].value = fieldValue;
  
  // Save to backend
  await saveEquipment();
  
  // Refresh display
  initEquipmentManager();
  
  closeModal();
  
  showNotification(
    `Custom field "${fieldName}" added to all ${item.category} items`
  );
}

// Display custom fields in equipment card
function renderCustomFields(item) {
  if (!item.customFields) return '';
  
  return Object.entries(item.customFields).map(([key, field]) => {
    const unitDisplay = field.unit ? ` ${field.unit}` : '';
    const valueDisplay = field.value ?? '—';
    
    return `
      <div class="flex justify-between text-sm py-1 border-t">
        <span class="text-gray-600">${field.label}:</span>
        <input type="text" 
          value="${valueDisplay}" 
          onchange="updateCustomField('${item.id}', '${key}', this.value)"
          class="w-24 text-right border-b border-dashed px-1" />
        <span class="text-gray-500 text-xs ml-1">${field.unit}</span>
      </div>
    `;
  }).join('');
}

// Update custom field value
async function updateCustomField(itemId, fieldKey, newValue) {
  const item = findEquipmentById(itemId);
  item.customFields[fieldKey].value = newValue;
  await saveEquipment();
}
```

**UI Enhancements**:

```html
<!-- In equipment item card -->
<div class="equipment-card">
  <div class="card-header">
    <h4>Office LED</h4>
    <span class="category-badge">LED</span>
  </div>
  
  <!-- Standard fields -->
  <div class="standard-fields">
    <div>Quantity: 10</div>
    <div>Watts: 15 W</div>
    <div>Hours: 2500 hrs/yr</div>
  </div>
  
  <!-- Custom fields section -->
  <div class="custom-fields">
    <div class="flex justify-between text-sm py-1 border-t">
      <span class="text-gray-600">Efficiency Rating:</span>
      <input type="text" value="95" class="w-24 text-right" />
      <span class="text-gray-500">%</span>
    </div>
    <div class="flex justify-between text-sm py-1 border-t">
      <span class="text-gray-600">Warranty:</span>
      <input type="text" value="3" class="w-24 text-right" />
      <span class="text-gray-500">years</span>
    </div>
  </div>
  
  <!-- Add custom field button -->
  <button onclick="showCustomFieldModal('led-1')" 
    class="w-full mt-2 py-1 text-sm text-blue-600 border border-dashed border-blue-300 rounded hover:bg-blue-50">
    + Add Custom Field
  </button>
</div>
```

**Example Use Cases**:

1. **Lighting Equipment**:
   - Efficiency Rating (%)
   - Lumens output
   - Color Temperature (K)
   - CRI value
   - Warranty (years)

2. **HVAC Equipment**:
   - SEER rating
   - Cooling capacity (tons)
   - Noise level (dB)
   - Refrigerant type
   - Service interval (months)

3. **Custom Equipment**:
   - Any manufacturer-specific specs
   - Compliance certifications
   - Installation date
   - Maintenance schedule

**Benefits**:
- **Flexibility**: No code changes needed for new equipment types
- **Consistency**: Same fields across equipment category
- **Scalability**: Unlimited custom fields
- **Data integrity**: Structured with units and validation
- **User control**: Non-technical users can extend the datamodel

**Validation Rules**:
```javascript
function validateCustomField(fieldName, value, unit) {
  // Prevent duplicate field names
  if (item.customFields[fieldName]) {
    throw new Error('Field already exists');
  }
  
  // Validate value based on unit
  if (unit === '%' && (value < 0 || value > 100)) {
    throw new Error('Percentage must be between 0 and 100');
  }
  
  if (unit === 'years' && value < 0) {
    throw new Error('Years cannot be negative');
  }
  
  return true;
}
```

**API Endpoint Update**:
```python
# server.py - Custom fields already supported via JSON structure
# No backend changes needed - customFields stored as part of equipment.json
```

**Complexity**: 🔧🔧🔧 **MEDIUM-HIGH** (6-8 hours)
- Modal UI for field creation
- Category-wide field application logic
- Editable field values in equipment cards
- Data validation and persistence
- Field management (edit/delete)

---

## 🔍 Priority 3: Advanced Analytics

### 3.1 Savings Breakdown by Category

**Feature**: Pie chart showing savings distribution across categories (Lighting, HVAC, Other)

**Impact**: ⭐⭐⭐⭐ **HIGH**
- Identify biggest savings opportunities
- Help prioritize categories
- Support targeted investments

**Implementation**:

```javascript
function calculateCategorySavings(data) {
  const categories = {};
  
  data.potential.forEach(potItem => {
    const match = findMatchingPresent(potItem);
    if (!match) return;
    
    const savings = calculateItemSavings(match, potItem);
    
    if (!categories[potItem.category]) {
      categories[potItem.category] = {
        kwh: 0,
        euros: 0,
        investment: 0
      };
    }
    
    categories[potItem.category].kwh += savings.kwh;
    categories[potItem.category].euros += savings.euros;
    categories[potItem.category].investment += potItem.qty * potItem.price;
  });
  
  return categories;
}

// Render pie chart
const categoryChart = new Chart(ctx, {
  type: 'doughnut',
  data: {
    labels: Object.keys(categories),
    datasets: [{
      data: Object.values(categories).map(c => c.euros),
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b']
    }]
  }
});
```

**Complexity**: 🔧🔧 **MEDIUM** (4-5 hours)

---

### 3.2 Monthly Savings Timeline

**Feature**: Bar chart showing monthly cost savings over first year

**Impact**: ⭐⭐⭐ **MEDIUM**
- Shows cash flow impact
- Helps with budget planning
- Visualizes seasonal variations

**Implementation**:

```javascript
function calculateMonthlySavings() {
  const monthly = new Array(12).fill(0);
  const annualSavings = electricitySavings; // kWh
  
  // If we have detailed hourly/daily data, use actual patterns
  // Otherwise, distribute evenly
  if (detailedData && detailedData.monthly) {
    // Use historical consumption pattern to weight savings
    const totalHistorical = detailedData.monthly.reduce((a,b) => a + b);
    detailedData.monthly.forEach((val, idx) => {
      const monthlyFactor = val / totalHistorical;
      monthly[idx] = annualSavings * monthlyFactor * config.energy_price;
    });
  } else {
    monthly.fill(annualSavings * config.energy_price / 12);
  }
  
  return monthly;
}
```

**Complexity**: 🔧🔧 **MEDIUM** (3-4 hours)

---

## 🚀 Priority 4: User Experience Enhancements

### 4.1 Export to PDF/Excel

**Feature**: Export detailed breakdown and charts to PDF or Excel

**Impact**: ⭐⭐⭐⭐ **HIGH**
- Professional reporting
- Stakeholder presentations  
- Archive purposes

**Implementation**:

**PDF Export** (using jsPDF + html2canvas):
```javascript
async function exportToPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'a4');
  
  // Capture dashboard screenshot
  const canvas = await html2canvas(document.getElementById('view-plan'));
  const imgData = canvas.toDataURL('image/png');
  
  doc.addImage(imgData, 'PNG', 10, 10, 190, 0);
  doc.save('litexpo-energy-report.pdf');
}
```

**Excel Export** (using SheetJS):
```javascript
function exportToExcel() {
  const wb = XLSX.utils.book_new();
  
  // Equipment breakdown sheet
  const equipmentData = generateEquipmentArray();
  const ws1 = XLSX.utils.json_to_sheet(equipmentData);
  XLSX.utils.book_append_sheet(wb, ws1, "Equipment Breakdown");
  
  // Summary sheet
  const summary = {
    "Electricity Savings (kWh)": electricitySavings,
    "Cost Savings (€)": costSavings,
    "CO2 Savings (tCO2)": co2Savings,
    "Investment (€)": totalInvestment,
    "Payback (years)": paybackPeriod
  };
  const ws2 = XLSX.utils.json_to_sheet([summary]);
  XLSX.utils.book_append_sheet(wb, ws2, "Summary");
  
  XLSX.writeFile(wb, 'litexpo-energy-analysis.xlsx');
}
```

**Complexity**: 🔧🔧🔧 **MEDIUM-HIGH** (6-8 hours)
- Add library dependencies
- Format data for export
- Design PDF layout
- Add export buttons

---

### 4.2 Comparison Scenarios

**Feature**: Save and compare multiple equipment upgrade scenarios

**Impact**: ⭐⭐⭐⭐ **HIGH**
- What-if analysis
- Compare different upgrade strategies
- Optimize investment allocation

**Implementation**:

```javascript
class ScenarioManager {
  constructor() {
    this.scenarios = [];
    this.activeScenario = null;
  }
  
  saveScenario(name, equipmentData, config) {
    const scenario = {
      id: crypto.randomUUID(),
      name: name,
      timestamp: new Date().toISOString(),
      equipment: JSON.parse(JSON.stringify(equipmentData)),
      config: {...config},
      metrics: this.calculateMetrics(equipmentData, config)
    };
    
    this.scenarios.push(scenario);
    this.saveToStorage();
    return scenario.id;
  }
  
  compareScenarios(scenarioIds) {
    return scenarioIds.map(id => 
      this.scenarios.find(s => s.id === id)
    );
  }
  
  renderComparison(scenarios) {
    // Create comparison table or chart
    const comparisonData = {
      labels: scenarios.map(s => s.name),
      datasets: [{
        label: 'Cost Savings (€)',
        data: scenarios.map(s => s.metrics.costSavings)
      }, {
        label: 'Investment (€)',
        data: scenarios.map(s => s.metrics.investment)
      }]
    };
    
    // Render radar or bar chart
  }
}
```

**UI Elements**:
- "Save Scenario" button
- Scenario dropdown selector
- "Compare Scenarios" view
- Side-by-side metric comparison

**Complexity**: 🔧🔧🔧🔧 **HIGH** (10-12 hours)

---

### 4.3 Equipment Search & Filter

**Feature**: Search and filter equipment in breakdown table

**Impact**: ⭐⭐⭐ **MEDIUM**
- Easier to find specific items
- Filter by category, location, ROI range
- Sort by any column

**Implementation**:

```javascript
function filterEquipment(filters) {
  let filtered = equipmentData.potential;
  
  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(item => 
      item.name.toLowerCase().includes(search) ||
      item.location.toLowerCase().includes(search)
    );
  }
  
  if (filters.category !== 'all') {
    filtered = filtered.filter(item => 
      item.category === filters.category
    );
  }
  
  if (filters.minROI || filters.maxROI) {
    filtered = filtered.filter(item => {
      const roi = calculateLineROI(item);
      return roi >= (filters.minROI || 0) && 
             roi <= (filters.maxROI || Infinity);
    });
  }
  
  return filtered;
}
```

**UI Controls**:
```html
<div class="flex gap-4 mb-4">
  <input type="text" placeholder="Search equipment..." 
    class="flex-1 px-3 py-2 border rounded" 
    oninput="filterTable(this.value)" />
  
  <select class="px-3 py-2 border rounded" 
    onchange="filterByCategory(this.value)">
    <option value="all">All Categories</option>
    <option value="Lighting">Lighting</option>
    <option value="HVAC">HVAC</option>
    <option value="Other">Other</option>
  </select>
  
  <button onclick="sortTable('roi')" 
    class="px-3 py-2 bg-blue-500 text-white rounded">
    Sort by ROI
  </button>
</div>
```

**Complexity**: 🔧🔧 **MEDIUM** (4-5 hours)

---

## 🌟 Priority 5: Advanced Features

### 5.1 Carbon Payback Period

**Feature**: Calculate time to offset CO2 emissions from manufacturing

**Impact**: ⭐⭐⭐ **MEDIUM**
- Full lifecycle analysis
- Environmental impact assessment
- Sustainability reporting

**Implementation**:

```javascript
const RulesEngine = {
  // ... existing methods
  
  calculateCarbonPayback: (embodiedCO2, annualCO2Savings) => {
    // Embodied CO2: manufacturing emissions (kg CO2)
    // Annual CO2 Savings: operational savings (kg CO2/year)
    return embodiedCO2 / annualCO2Savings; // years
  }
};

// Equipment-specific embodied carbon data
const embodiedCarbonFactors = {
  'LED': 15, // kg CO2 per unit
  'High Bay': 50,
  'HVAC': 200,
  // ... more equipment types
};
```

**Data Requirements**:
- Add embodied carbon to equipment database
- Reference: LCA databases or manufacturer datasheets

**Complexity**: 🔧🔧🔧 **MEDIUM-HIGH** (6-7 hours)
- Requires external data sourcing
- Add to equipment schema
- Create new calculation logic

---

### 5.2 Real-Time Energy Monitoring Integration

**Feature**: Connect to live meter APIs for real-time data

**Impact**: ⭐⭐⭐⭐⭐ **CRITICAL** (Future)
- Live monitoring dashboard
- Automated data collection
- Immediate anomaly detection

**Implementation Outline**:

```javascript
class EnergyMonitor {
  constructor(meterAPIs) {
    this.meters = meterAPIs;
    this.updateInterval = 300000; // 5 minutes
  }
  
  async fetchLiveData() {
    const readings = await Promise.all(
      this.meters.map(meter => fetch(meter.endpoint))
    );
    
    return readings.map(r => r.json());
  }
  
  startMonitoring() {
    setInterval(() => {
      this.fetchLiveData().then(data => {
        this.updateDashboard(data);
        this.checkThresholds(data);
      });
    }, this.updateInterval);
  }
}
```

**Requirements**:
- Meter API documentation
- Authentication credentials
- WebSocket support for real-time updates
- Backend service for data aggregation

**Complexity**: 🔧🔧🔧🔧🔧 **VERY HIGH** (40+ hours)
- Major architectural change
- Requires backend service
- Database for time-series data
- Security considerations

---

### 5.3 Mobile-Responsive Design

**Feature**: Optimize for mobile/tablet viewing

**Impact**: ⭐⭐⭐⭐ **HIGH**
- Access from anywhere
- Field inspections
- Executive dashboards on tablets

**Implementation**:

```css
/* Mobile optimizations */
@media (max-width: 768px) {
  .container {
    padding: 1rem;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  table {
    font-size: 0.75rem;
  }
  
  .table-wrapper {
    overflow-x: scroll;
    -webkit-overflow-scrolling: touch;
  }
}

/* Touch-friendly inputs */
input, select, button {
  min-height: 44px; /* iOS recommendation */
  min-width: 44px;
}
```

**Progressive Web App (PWA)**:
```javascript
// service-worker.js
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('litexpo-v1').then((cache) => {
      return cache.addAll([
        '/dashboard.html',
        '/actual_data.json',
        '/equipment.json'
      ]);
    })
  );
});
```

**Complexity**: 🔧🔧🔧 **MEDIUM-HIGH** (8-10 hours)

---

## 📋 Implementation Priority Matrix

| Feature | Impact | Complexity | Priority | Effort |
|---------|--------|------------|----------|--------|
| **Financial Columns in Table** | ⭐⭐⭐⭐⭐ | 🔧 LOW | **P1** | 2-3h |
| **Projected Consumption Overlay** | ⭐⭐⭐⭐⭐ | 🔧🔧🔧 MEDIUM-HIGH | **P1** | 5-6h |
| **Editable Quantity** | ⭐⭐⭐⭐ | 🔧🔧 MEDIUM | **P2** | 3-4h |
| **Export to PDF/Excel** | ⭐⭐⭐⭐ | 🔧🔧🔧 MEDIUM-HIGH | **P2** | 6-8h |
| **Savings by Category** | ⭐⭐⭐⭐ | 🔧🔧 MEDIUM | **P2** | 4-5h |
| **Comparison Scenarios** | ⭐⭐⭐⭐ | 🔧🔧🔧🔧 HIGH | **P3** | 10-12h |
| **Search & Filter** | ⭐⭐⭐ | 🔧🔧 MEDIUM | **P3** | 4-5h |
| **Future Year Projections** | ⭐⭐⭐⭐ | 🔧🔧 MEDIUM | **P3** | 3-4h |
| **Monthly Savings Timeline** | ⭐⭐⭐ | 🔧🔧 MEDIUM | **P4** | 3-4h |
| **Carbon Payback Period** | ⭐⭐⭐ | 🔧🔧🔧 MEDIUM-HIGH | **P4** | 6-7h |
| **Mobile-Responsive Design** | ⭐⭐⭐⭐ | 🔧🔧🔧 MEDIUM-HIGH | **P4** | 8-10h |
| **Real-Time Monitoring** | ⭐⭐⭐⭐⭐ | 🔧🔧🔧🔧🔧 VERY HIGH | **P5** | 40+h |

---

## 🎯 Recommended Implementation Phases

### Phase 1: Enhanced Equipment Analysis (Sprint 1)
**Total Effort**: ~10-12 hours
1. Financial columns (Price/Unit, Total, ROI per line)
2. Editable quantity with scenario tracking
3. Search & filter functionality

**Deliverable**: Complete equipment breakdown with financial analysis

---

### Phase 2: Visual Impact & Projections (Sprint 2)
**Total Effort**: ~12-15 hours
1. Projected consumption overlay on historical charts
2. Savings breakdown by category (pie chart)
3. Future year projections (3-year outlook)

**Deliverable**: Compelling visual proof of savings

---

### Phase 3: Reporting & Comparison (Sprint 3)
**Total Effort**: ~18-20 hours
1. PDF/Excel export functionality
2. Scenario comparison system
3. Monthly savings timeline

**Deliverable**: Professional reporting capabilities

---

### Phase 4: Advanced Analytics (Sprint 4)
**Total Effort**: ~15-17 hours
1. Carbon payback period calculation
2. Mobile-responsive design
3. Performance optimizations

**Deliverable**: Comprehensive sustainability dashboard

---

### Phase 5: Real-Time Integration (Future)
**Total Effort**: 40+ hours (Separate project)
1. Meter API integration
2. Backend service development
3. Time-series database
4. Real-time monitoring dashboard

**Deliverable**: Live energy monitoring system

---

## 💡 Quick Wins (Can be done in 1-2 hours each)

1. **ROI Color Coding**: Add visual indicators for payback periods
2. **Percentage Savings Column**: Show % reduction per item
3. **Equipment Icons**: Add visual icons for categories
4. **Dark Mode**: Toggle for dark theme
5. **Print Stylesheet**: Optimized print layout
6. **Tooltips**: Hover explanations for metrics
7. **Keyboard Shortcuts**: Quick navigation (Ctrl+1/2/3 for tabs)

---

## 📊 Success Metrics

### Feature Adoption
- % of users using new financial columns
- Number of scenarios created per user
- Export downloads per month

### Business Impact
- Decision speed improvement
- Investment allocation optimization
- Stakeholder engagement increase

### Technical Performance
- Page load time < 2s
- Chart rendering < 500ms
- Export generation < 5s

---

## 🔄 Continuous Improvements

1. **User Feedback Loop**: Collect usage data and feature requests
2. **Performance Monitoring**: Track load times and optimize
3. **Data Quality**: Validate and clean historical data
4. **Documentation**: Keep docs updated with new features
5. **Testing**: Unit tests for RulesEngine calculations

---

**Document Version**: 1.0  
**Last Updated**: November 2025  
**Status**: 📋 **PLANNING**

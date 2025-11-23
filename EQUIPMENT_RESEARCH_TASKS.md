# Equipment Research Agent - Priority Tasks

## 🚀 Agent Status: ACTIVE AND READY

The Equipment Research Agent is **already working**! It's a Cursor AI agent that will respond when you ask equipment research questions.

---

## 📋 Priority Research Tasks

Based on your equipment database, here are the most important tasks the agent can do **right now**:

### 1. **Find Documentation Links** (High Priority)

Missing documentation for:

#### HVAC Equipment
- **LENOX MTP-KLM20** - Find datasheet PDF
- **LENOX MTP-KL31** - Find technical specifications
- **LENOX MTP-KLM12** - Find installation manual
- **LENOX KSCK 128D** - Find cooling unit datasheet
- **TECHNOCLIMA CF-GAS/P600** - Find integrated HVAC datasheet
- **TECHNOCLIMA CF-GAS/p500** - Find rooftop unit specifications
- **TECHNOCLIMA CF-GAS/p400** - Find conference hall unit specs

#### Lighting Equipment
- **Fagerhult Indulux Medium Beam** - Find official datasheet
- **Metal Halide 70W fixtures** - Find manufacturer specs
- **T5 54W Fluorescent** - Find lamp specifications

### 2. **Update equipment.json with Enhanced Data**

Current `equipment.json` has basic data but missing:
- Manufacturer names
- Model numbers
- Efficiency ratings (EER, COP, lumens/watt)
- Documentation links
- Operating parameters
- Installation dates

### 3. **Validate Consumption Calculations**

Compare equipment estimates with actual grid consumption:
- Hall 3: 340,912 - 391,803 kWh/year (actual)
- Hall 4: 252,615 - 286,198 kWh/year (actual)
- Hall 5.3: 129,560 - 148,160 kWh/year (actual)

### 4. **Research Pricing & Suppliers**

Update pricing information:
- Current equipment replacement costs
- Supplier contacts in Lithuania
- Lead times and availability

---

## 🎯 Quick Start - Try These Now

Simply ask in Cursor chat:

### Example 1: Find Documentation
```
"Research the LENOX MTP-KLM20 ventilation unit and find its technical datasheet. 
Update the equipment database with the documentation link."
```

### Example 2: Enhance Equipment Data
```
"Update the Fagerhult Indulux equipment entry in equipment.json with:
- Manufacturer website link
- Official datasheet URL
- Detailed specifications (lumens/watt, CRI, lamp life)
- Installation year if available"
```

### Example 3: Validate Consumption
```
"Compare Hall 3 equipment consumption estimates with actual grid consumption 
data from the CSV files. Adjust operating hours and load factors if needed 
and update the reconciliation documentation."
```

### Example 4: Research All HVAC Documentation
```
"Find technical datasheets for all HVAC equipment:
- LENOX MTP-KLM20, KL31, KLM12
- LENOX KSCK 128D cooling units
- TECHNOCLIMA CF-GAS series (P400, P500, P600)

Update Litexpo_Equipment_Database.md with all documentation links."
```

### Example 5: Update Complete Equipment Entry
```
"Research the TECHNOCLIMA CF-GAS/P600 unit and update equipment.json with:
- Full model name and specifications
- Power consumption (kW)
- Cooling capacity (kW)
- EER rating
- Manufacturer datasheet link
- Installation location (Cafe/Restaurant)"
```

---

## 🔍 What the Agent Will Do

When you ask a research question, the agent will:

1. **Search for Equipment**
   - Manufacturer websites
   - Technical datasheets (PDFs preferred)
   - Installation manuals
   - Product catalogs

2. **Extract Specifications**
   - Power consumption (kW)
   - Energy efficiency ratings (EER, COP, lumens/watt)
   - Operating parameters
   - Physical specifications

3. **Update Database**
   - `equipment.json` (primary database)
   - `Litexpo_Equipment_Database.md` (documentation)
   - Related files for consistency

4. **Link Documentation**
   - Official manufacturer datasheets
   - Installation manuals
   - Product pages
   - Technical specifications

5. **Validate Calculations**
   - Compare estimates with actual consumption
   - Adjust operating assumptions
   - Update reconciliation reports

---

## 📊 Equipment Database Enhancement

The agent can enhance your `equipment.json` from basic format:

```json
{
  "id": "...",
  "category": "HVAC",
  "location": "Hall 3",
  "name": "Lenox KL31 (120kW)",
  "qty": 4,
  "watts": 25700,
  "hours": 2500,
  "notes": ""
}
```

To enhanced format with research data:

```json
{
  "id": "...",
  "category": "HVAC",
  "location": "Hall 3",
  "name": "LENOX MTP-KL31 with KSCK 128D Cooling",
  "manufacturer": "LENOX",
  "model": "MTP-KL31",
  "cooling_model": "KSCK 128D",
  "qty": 4,
  "specifications": {
    "rated_power_kw": 25.7,
    "cooling_capacity_kw": 120,
    "eer": 2.8,
    "heat_recovery_efficiency": 75,
    "air_flow_m3h": 12000
  },
  "energy_consumption": {
    "annual_kwh_estimate": 800000,
    "annual_kwh_validated": 340912,
    "operating_hours_per_year": 8760,
    "load_factor_percent": 25
  },
  "documentation": {
    "datasheet_url": "https://...",
    "manufacturer_url": "https://...",
    "manual_url": "https://...",
    "last_updated": "2024-..."
  },
  "pricing": {
    "price_eur": 35000,
    "price_date": "2024-...",
    "supplier": "...",
    "source": "..."
  }
}
```

---

## ✅ Verification Checklist

After the agent completes a research task, verify:

- [ ] Documentation links work (test URLs)
- [ ] Specifications match manufacturer data
- [ ] Energy calculations use correct formulas
- [ ] `equipment.json` updated
- [ ] `Litexpo_Equipment_Database.md` updated
- [ ] All related files consistent
- [ ] Actual consumption data validated (if available)

---

## 🚀 Start Using Now

The agent is **already active** - just ask!

**Try it now:**
1. Open Cursor chat
2. Ask: *"Research LENOX MTP-KLM20 specifications and find its datasheet"*
3. Watch the agent work!

---

**Status**: ✅ Ready to Use  
**Location**: `.cursor/rules/agents/equipment-research-agent.mdc`  
**Type**: Cursor AI Agent (always active)


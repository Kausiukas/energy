# ✅ Equipment Research Agent - READY TO USE

## Status: ACTIVE NOW

The Equipment Research Agent has been created and is **immediately available** in Cursor! It's not a server-side agent - it's a Cursor AI agent that works in your development environment.

---

## 🚀 How to Use It Right Now

The agent is automatically loaded because it has `alwaysApply: true`. Simply:

1. **Ask questions about equipment research**:
   - "Research the specifications for LENOX MTP-KLM20 unit"
   - "Find the datasheet for Fagerhult Indulux lighting"
   - "Update equipment database with pricing information"
   - "Validate equipment consumption against actual grid data"

2. **Request equipment database updates**:
   - "Add new equipment to the database"
   - "Update equipment specifications in equipment.json"
   - "Research upgrade options for existing equipment"
   - "Find documentation links for all HVAC equipment"

3. **Ask for research tasks**:
   - "Research energy efficiency ratings for metal halide fixtures"
   - "Find supplier pricing for TECHNOCLIMA units"
   - "Compare equipment options for Hall 3"

---

## 📋 What the Agent Does

### Core Functions

1. **Equipment Research**
   - Searches manufacturer websites for specifications
   - Finds technical datasheets (PDFs preferred)
   - Extracts power consumption, efficiency ratings
   - Links official documentation

2. **Database Updates**
   - Updates `equipment.json` with accurate data
   - Maintains `Litexpo_Equipment_Database.md`
   - Keeps all files consistent

3. **Energy Calculations**
   - Calculates annual consumption (kWh/year)
   - Applies operating hours and load factors
   - Validates against actual grid consumption
   - Uses formulas from `docs/rules_and_formulas.md`

4. **Documentation Management**
   - Finds and links manufacturer datasheets
   - Updates documentation files
   - Maintains consistency across files

5. **Validation & Reconciliation**
   - Compares estimates with actual consumption
   - Adjusts assumptions based on real data
   - Updates reconciliation documentation

---

## 📁 Files the Agent Works With

### Primary Database
- `equipment.json` - Main equipment data
- `Litexpo_Equipment_Database.md` - Comprehensive documentation
- `Litexpo_Equipment_Summary.md` - Quick reference

### Research Files
- `Litexpo_Supplier_and_Price_List.md` - Pricing information
- `Litexpo_Equipment_Consolidated_Datasheet.md` - Consolidated data
- `Litexpo_Equipment_Reconciliation.md` - Validation data

### Reference Files
- `docs/rules_and_formulas.md` - Calculation formulas
- `docs/project_goals.md` - Project objectives
- `docs/reference_tables.md` - Reference tables

---

## 🎯 Common Tasks

### Research New Equipment
```
"Research specifications for [Equipment Name] [Model Number]"
```

The agent will:
1. Search manufacturer website
2. Find technical datasheet
3. Extract specifications (power, efficiency)
4. Calculate energy consumption
5. Update equipment database
6. Link documentation

### Update Existing Equipment
```
"Update [Equipment Name] with actual consumption data from grid"
```

The agent will:
1. Load equipment from database
2. Load actual consumption data
3. Reconcile differences
4. Update operating assumptions
5. Update database with validated values

### Find Documentation
```
"Find datasheet for [Equipment Name]"
```

The agent will:
1. Search manufacturer website
2. Locate PDF datasheet
3. Update equipment database with link
4. Verify documentation is current

### Research Pricing
```
"Research pricing for [Equipment Name] and update supplier list"
```

The agent will:
1. Search supplier websites
2. Find pricing information
3. Update `Litexpo_Supplier_and_Price_List.md`
4. Note currency and date

---

## ✅ Verification Checklist

The agent automatically verifies:
- ✅ Manufacturer website verified
- ✅ Technical datasheet found and linked
- ✅ Specifications extracted (power, efficiency)
- ✅ Energy calculations performed
- ✅ Actual consumption validated (if available)
- ✅ `equipment.json` updated
- ✅ `Litexpo_Equipment_Database.md` updated
- ✅ Related files updated for consistency
- ✅ Documentation links verified
- ✅ Calculations verified against formulas

---

## 🔧 Agent Location

**File**: `.cursor/rules/agents/equipment-research-agent.mdc`

This is a Cursor agent rule file, which means:
- ✅ Automatically loaded in Cursor (has `alwaysApply: true`)
- ✅ Available immediately - no deployment needed
- ✅ Works with your existing codebase
- ✅ Follows zero-trust verification principles
- ✅ Maintains data integrity and consistency

---

## 🚀 Quick Start Examples

### Example 1: Research Equipment
**You**: "Research the LENOX MTP-KLM20 ventilation unit specifications"

**Agent will**:
1. Search Lenox manufacturer website
2. Find model specifications
3. Extract power consumption, efficiency ratings
4. Find and link technical datasheet
5. Calculate annual energy consumption
6. Update equipment database

### Example 2: Validate Consumption
**You**: "Compare Hall 3 equipment estimates with actual grid consumption and adjust if needed"

**Agent will**:
1. Load Hall 3 equipment from database
2. Load actual consumption from CSV files
3. Compare estimates vs actual
4. Adjust operating hours/load factors
5. Update database with validated values
6. Update reconciliation documentation

### Example 3: Find Documentation
**You**: "Find all Fagerhult Indulux documentation links and update the database"

**Agent will**:
1. Search Fagerhult website for Indulux series
2. Find technical datasheets
3. Locate installation manuals
4. Update equipment database with all links
5. Verify links are working

---

## 📊 Equipment Types Supported

### HVAC Equipment
- LENOX MTP Series (ventilation units)
- LENOX KSCK (cooling units)
- TECHNOCLIMA CF-GAS Series (integrated HVAC)

### Lighting Equipment
- Fagerhult Indulux (industrial lighting)
- Fluorescent fixtures (54W, 58W, 32W, 24W)
- Metal Halide fixtures (70W)

### Data Points Tracked
- Power consumption (kW/W)
- Energy efficiency ratings (EER, COP, lumens/watt)
- Annual consumption (kWh/year)
- Operating hours and load factors
- Documentation links
- Pricing information
- Supplier contacts

---

## 🎯 Next Steps

The agent is ready to use **right now**! Simply:

1. **Start using it** - Ask any equipment research question
2. **Verify it works** - Test with a simple research task
3. **Check results** - Review database updates
4. **Continue using** - The agent is always available

---

**Status**: ✅ ACTIVE AND READY  
**Location**: `.cursor/rules/agents/equipment-research-agent.mdc`  
**Type**: Cursor AI Agent (always applied)  
**Last Updated**: 2024


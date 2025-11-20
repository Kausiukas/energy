# System Architecture

## Overview
The Litexpo Energy Dashboard follows a layered architecture to separate concerns between data management, business logic, and user interface.

## Layers

### 1. Data Layer
Responsible for storage and persistence of application state.
- **Files**:
    - `equipment.json`: Stores the list of Present and Potential equipment.
    - `config.json` (Planned): Stores configurable parameters (Energy Price, CO2 Coefficients).
    - `data.json` (Legacy): Original source data, now migrated to `equipment.json`.
- **Server**:
    - `server.py`: A lightweight Python HTTP server that handles API requests (`GET`, `POST`) to read/write JSON files.

### 2. Rules & Formulas Layer (Logic)
Responsible for all calculations and business rules.
- **Location**: Currently embedded in `dashboard.html` JavaScript, being refactored into a dedicated logical module.
- **Responsibilities**:
    - Calculating energy consumption based on equipment attributes.
    - Computing financial metrics (Investment, Savings, Payback).
    - Applying configurable parameters (Energy Price, CO2 Factors).

### 3. Presentation Layer (UI)
Responsible for rendering the user interface and handling user interactions.
- **Files**: `dashboard.html`
- **Technologies**: HTML5, Tailwind CSS, Chart.js, Vanilla JavaScript.
- **Components**:
    - **Navigation**: Tab-based switching between views.
    - **Equipment Manager**: Interactive lists for adding/editing equipment.
    - **Upgrade Plan**: Visualization of optimization metrics and detailed savings table.
    - **Historical Data**: Charts and stats for actual consumption.

## Data Flow
1. **Load**: Frontend fetches `equipment.json` and `config.json` from Server.
2. **Calculate**: Rules Layer processes data to generate metrics.
3. **Render**: Presentation Layer displays lists and metrics.
4. **Update**: User modifies data/settings -> Rules Layer recalculates -> UI updates.
5. **Save**: Frontend sends updated data back to Server for persistence.

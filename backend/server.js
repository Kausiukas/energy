const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8001;

app.use(cors());
app.use(bodyParser.json());

const DATA_DIR = __dirname;
const EQUIPMENT_FILE = path.join(DATA_DIR, 'equipment.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const PROJECTIONS_FILE = path.join(DATA_DIR, 'projections.json');
const ORIGINAL_DATA_FILE = path.join(DATA_DIR, 'data.json');

const readJSON = (filepath, defaultValue = {}) => {
    try {
        if (fs.existsSync(filepath)) {
            const data = fs.readFileSync(filepath, 'utf-8');
            return JSON.parse(data);
        }
    } catch (err) {
        console.error(`Error reading ${filepath}:`, err);
    }
    return defaultValue;
};

const writeJSON = (filepath, data) => {
    try {
        fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
        return true;
    } catch (err) {
        console.error(`Error writing ${filepath}:`, err);
        return false;
    }
};

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'Litexpo' && password === 'YEE2025') {
        res.json({ status: 'success', token: 'valid-session-token-node' });
    } else {
        res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }
});

app.get('/api/equipment', (req, res) => {
    let equipmentData = readJSON(EQUIPMENT_FILE, null);

    if (!equipmentData && fs.existsSync(ORIGINAL_DATA_FILE)) {
        const oldData = readJSON(ORIGINAL_DATA_FILE, []);
        const pricingMap = {
            'High Bay (Main)': 180,
            'High Bay (Medium)': 150,
            'Linear (2x58W)': 75,
            'Recessed (2x32W)': 45,
            'Linear (T5 54W)': 40,
            'Spot (MH 70W)': 50,
            'Lenox KL31 (120kW)': 12000,
            'Lenox KLM (72kW)': 9500,
            'Technoclima (117kW)': 14500,
            'Technoclima (65kW)': 8500
        };
        const newEquipment = { present: [], potential: [] };

        oldData.forEach((item, index) => {
            const baseId = item.id || `eq_${index}`;
            newEquipment.present.push({
                id: baseId,
                category: item.category || 'Lighting',
                location: item.location || '',
                name: item.name || '',
                qty: item.qty || 0,
                watts: item.current_watts || 0,
                hours: item.hours || 2500,
                notes: item.notes || ''
            });
            newEquipment.potential.push({
                id: `${baseId}_pot`,
                target_id: baseId,
                category: item.category || 'Lighting',
                location: item.location || '',
                name: item.name || '',
                qty: item.qty || 0,
                watts: item.new_watts || 0,
                hours: item.hours || 2500,
                price: pricingMap[item.name] || 0,
                url: '',
                notes: item.notes || ''
            });
        });

        writeJSON(EQUIPMENT_FILE, newEquipment);
        equipmentData = newEquipment;
    }

    const calculateConsumption = (qty, watts, hours) => (qty * watts * hours) / 1000;
    let totalCurrent = 0, totalNew = 0;

    if (equipmentData) {
        equipmentData.present.forEach(item => { totalCurrent += calculateConsumption(item.qty, item.watts, item.hours); });
        equipmentData.potential.forEach(item => { totalNew += calculateConsumption(item.qty, item.watts, item.hours); });
    }

    const efficiencyGain = totalCurrent > 0 ? ((totalCurrent - totalNew) / totalCurrent) * 100 : 0;
    const response = equipmentData || { present: [], potential: [] };
    response.efficiency_gain = efficiencyGain;

    res.json(response);
});

app.post('/api/save_equipment', (req, res) => {
    const success = writeJSON(EQUIPMENT_FILE, req.body);
    res.json({ success });
});

app.get('/api/config', (req, res) => {
    const config = readJSON(CONFIG_FILE, { energy_price: 0.15, co2_factor: 0.141 });
    if (!fs.existsSync(CONFIG_FILE)) writeJSON(CONFIG_FILE, config);
    res.json(config);
});

app.post('/api/save_config', (req, res) => {
    const success = writeJSON(CONFIG_FILE, req.body);
    res.json({ success });
});

app.get('/api/projections', (req, res) => {
    const projections = readJSON(PROJECTIONS_FILE, {});
    res.json(projections);
});

app.post('/api/save_projections', (req, res) => {
    const success = writeJSON(PROJECTIONS_FILE, req.body);
    res.json({ success });
});

app.use(express.static(DATA_DIR));

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/actual_data', (req, res) => {
    const filePath = path.join(DATA_DIR, 'actual_data.json');
    if (fs.existsSync(filePath)) {
        res.json(readJSON(filePath, {}));
    } else {
        res.status(404).json({ error: 'Actual data not found' });
    }
});

app.get('/api/detailed_data', (req, res) => {
    const filePath = path.join(DATA_DIR, 'detailed_data.json');
    if (fs.existsSync(filePath)) {
        res.json(readJSON(filePath, {}));
    } else {
        res.status(404).json({ error: 'Detailed data not found' });
    }
});

app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║     Litexpo Energy Dashboard - Node.js Backend               ║
╠═══════════════════════════════════════════════════════════════╣
║  Status: Running                                              ║
║  Port: ${PORT}                                                    ║
║  CORS: Enabled (All Origins)                                  ║
║                                                               ║
║  API Endpoints:                                               ║
║    POST /api/login                                            ║
║    GET  /api/equipment (+ efficiency_gain)                    ║
║    POST /api/save_equipment                                   ║
║    GET  /api/config                                           ║
║    POST /api/save_config                                      ║
║    GET  /api/projections                                      ║
║    POST /api/save_projections                                 ║
║    GET  /health                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

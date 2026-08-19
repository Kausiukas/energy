import React, { useState, useEffect, useRef } from 'react';

// Helper Components
const InputField = ({ label, value, onChange, colSpan = "1", placeholder = "" }) => (
    <div className={`col-span-${colSpan}`}>
        <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        />
    </div>
);

const NumberField = ({ label, value, onChange, min = "0", max, step = "1" }) => (
    <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
        <input
            type="number"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            min={min}
            max={max}
            step={step}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        />
    </div>
);

const SelectField = ({ label, value, onChange, options }) => (
    <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        >
            {options.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
        </select>
    </div>
);

const StatCard = ({ icon, label, value, subtext, color }) => {
    const colors = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        orange: 'from-orange-500 to-orange-600'
    };

    return (
        <div className={`bg-gradient-to-br ${colors[color]} text-white rounded-xl p-4 shadow-lg`}>
            <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{icon}</span>
                <span className="text-sm font-medium opacity-90">{label}</span>
            </div>
            <div className="text-2xl font-bold">{value}</div>
            {subtext && <div className="text-xs opacity-75 mt-1">{subtext}</div>}
        </div>
    );
};

const EquipmentViewV2 = () => {
    const [equipmentData, setEquipmentData] = useState({ present: [], potential: [] });
    const [hasChanges, setHasChanges] = useState(false);
    const [expandedItems, setExpandedItems] = useState({});
    const [editMode, setEditMode] = useState({}); // Track which item type to edit (current/potential)
    const fileInputRef = useRef(null);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8001';

    useEffect(() => {
        loadEquipmentData();
    }, []);

    const loadEquipmentData = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/equipment`);
            const contentType = response.headers.get("content-type");
            if (response.ok && contentType && contentType.includes("application/json")) {
                const data = await response.json();
                setEquipmentData(data);
                setHasChanges(false);
            } else {
                console.error('Failed to load equipment data: Invalid response format');
            }
        } catch (err) {
            console.error('Error loading equipment:', err);
        }
    };

    const updateItem = (type, index, field, value) => {
        const newData = { ...equipmentData };
        if (['qty', 'watts', 'hours', 'price'].includes(field)) {
            value = parseFloat(value) || 0;
        }
        newData[type][index][field] = value;
        setEquipmentData(newData);
        setHasChanges(true);
    };

    const saveChanges = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/save_equipment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(equipmentData)
            });

            if (response.ok) {
                setHasChanges(false);
                alert('Changes saved successfully!');
            } else {
                alert('Failed to save changes.');
            }
        } catch (err) {
            alert('Error saving: ' + err.message);
        }
    };

    const toggleExpand = (id) => {
        setExpandedItems({ ...expandedItems, [id]: !expandedItems[id] });
    };

    const calculateEnergy = (item) => {
        if (!item) return "0.0";
        return ((item.qty * item.watts * item.hours) / 1000).toFixed(1);
    };

    const getPairedEquipment = () => {
        const grouped = {};

        if (!equipmentData.potential) return grouped;

        equipmentData.potential.forEach(potItem => {
            const category = potItem.category;
            if (!grouped[category]) grouped[category] = [];

            let currentItem = null;
            if (potItem.target_id && equipmentData.present) {
                currentItem = equipmentData.present.find(p => p.id === potItem.target_id);
            } else if (equipmentData.present) {
                currentItem = equipmentData.present.find(p => {
                    const cleanPotName = potItem.name.startsWith("New ") ? potItem.name.substring(4) : potItem.name;
                    return p.name === cleanPotName && p.location === potItem.location;
                });
            }

            grouped[category].push({ current: currentItem || null, potential: potItem });
        });

        return grouped;
    };

    // --- New Features: Add Item/Category, Export/Import ---

    const generateId = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const addCategory = () => {
        const name = prompt("Enter new category name:");
        if (name) {
            // Just adding a category logically happens when we add an item to it.
            // But to show it immediately, we might need a dummy item or just let the user add an item to it.
            // For now, let's just trigger the Add Item flow with this new category pre-selected.
            addItem(name);
        }
    };

    const addItem = (category = 'Lighting') => {
        const baseId = generateId('eq');
        const newCurrent = {
            id: baseId,
            category: category,
            location: 'New Location',
            name: 'New Equipment',
            qty: 1,
            watts: 0,
            hours: 2500,
            notes: ''
        };
        const newPotential = {
            id: `${baseId}_pot`,
            target_id: baseId,
            category: category,
            location: 'New Location',
            name: 'New Upgrade',
            qty: 1,
            watts: 0,
            hours: 2500,
            price: 0,
            url: '',
            notes: ''
        };

        setEquipmentData(prev => ({
            present: [...prev.present, newCurrent],
            potential: [...prev.potential, newPotential]
        }));
        setHasChanges(true);
        setExpandedItems(prev => ({ ...prev, [`${baseId}_pot`]: true }));
    };

    const exportJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(equipmentData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "equipment_data.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const exportCSV = () => {
        // Flatten data: Category, ID, Type, Name, Location, Qty, Watts, Hours, Price, URL, Notes, Target_ID
        const headers = ["Category", "ID", "Type", "Name", "Location", "Qty", "Watts", "Hours", "Price", "URL", "Notes", "Target_ID"];
        const rows = [];

        equipmentData.present.forEach(item => {
            rows.push([item.category, item.id, "Current", item.name, item.location, item.qty, item.watts, item.hours, "", "", item.notes, ""]);
        });
        equipmentData.potential.forEach(item => {
            rows.push([item.category, item.id, "Potential", item.name, item.location, item.qty, item.watts, item.hours, item.price, item.url, item.notes, item.target_id]);
        });

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "equipment_data.csv");
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            if (file.name.endsWith('.json')) {
                try {
                    const json = JSON.parse(content);
                    if (json.present && json.potential) {
                        setEquipmentData(json);
                        setHasChanges(true);
                        alert("JSON imported successfully!");
                    } else {
                        alert("Invalid JSON format: Missing 'present' or 'potential' arrays.");
                    }
                } catch (err) {
                    alert("Error parsing JSON: " + err.message);
                }
            } else if (file.name.endsWith('.csv')) {
                parseCSV(content);
            } else {
                alert("Unsupported file type. Please upload JSON or CSV.");
            }
        };
        reader.readAsText(file);
        // Reset input so same file can be selected again
        event.target.value = '';
    };

    const parseCSV = (csvText) => {
        const lines = csvText.split('\n').filter(l => l.trim());
        if (lines.length < 2) return;

        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const present = [];
        const potential = [];

        // Helper to parse CSV line respecting quotes
        const parseLine = (line) => {
            const result = [];
            let current = '';
            let inQuotes = false;
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                if (char === '"') {
                    if (inQuotes && line[i + 1] === '"') {
                        current += '"';
                        i++;
                    } else {
                        inQuotes = !inQuotes;
                    }
                } else if (char === ',' && !inQuotes) {
                    result.push(current);
                    current = '';
                } else {
                    current += char;
                }
            }
            result.push(current);
            return result.map(c => c.trim()); // Trim whitespace
        };

        for (let i = 1; i < lines.length; i++) {
            const values = parseLine(lines[i]);
            const row = {};
            headers.forEach((h, idx) => row[h] = values[idx]);

            const item = {
                id: row.ID,
                category: row.Category,
                name: row.Name,
                location: row.Location,
                qty: parseFloat(row.Qty) || 0,
                watts: parseFloat(row.Watts) || 0,
                hours: parseFloat(row.Hours) || 0,
                notes: row.Notes
            };

            if (row.Type === 'Current') {
                present.push(item);
            } else if (row.Type === 'Potential') {
                item.price = parseFloat(row.Price) || 0;
                item.url = row.URL;
                item.target_id = row.Target_ID;
                potential.push(item);
            }
        }

        setEquipmentData({ present, potential });
        setHasChanges(true);
        alert(`CSV imported successfully! Loaded ${present.length} current and ${potential.length} potential items.`);
    };

    // -------------------------------------------------------

    const totalPresent = equipmentData.present ? equipmentData.present.reduce((sum, item) => sum + parseFloat(calculateEnergy(item)), 0) : 0;
    const totalPotential = equipmentData.potential ? equipmentData.potential.reduce((sum, item) => sum + parseFloat(calculateEnergy(item)), 0) : 0;
    const savingsPercentage = totalPresent > 0 ? ((totalPresent - totalPotential) / totalPresent * 100).toFixed(1) : 0;

    return (
        <div>
            {/* Header with Stats */}
            <div className="mb-8">
                <div className="flex justify-between items-start mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Equipment Management</h2>

                    {/* Toolbar */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => addCategory()}
                            className="bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2"
                        >
                            <span>➕</span> Add Category
                        </button>
                        <button
                            onClick={exportJSON}
                            className="bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2"
                        >
                            <span>⬇️</span> JSON
                        </button>
                        <button
                            onClick={exportCSV}
                            className="bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2"
                        >
                            <span>📊</span> CSV
                        </button>
                        <button
                            onClick={() => fileInputRef.current.click()}
                            className="bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 flex items-center gap-2"
                        >
                            <span>⬆️</span> Import
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            accept=".json,.csv"
                            className="hidden"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <StatCard
                        icon="📊"
                        label="Current Consumption"
                        value={`${totalPresent.toLocaleString()} kWh/yr`}
                        color="blue"
                    />
                    <StatCard
                        icon="🎯"
                        label="With Upgrades"
                        value={`${totalPotential.toLocaleString()} kWh/yr`}
                        color="green"
                    />
                    <StatCard
                        icon="⚡"
                        label="Potential Savings"
                        value={`${savingsPercentage}%`}
                        subtext={`${(totalPresent - totalPotential).toLocaleString()} kWh/yr`}
                        color="orange"
                    />
                </div>
            </div>

            {/* Save Bar */}
            {hasChanges && (
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4">
                        <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span className="font-medium">You have unsaved changes</span>
                        <button
                            onClick={saveChanges}
                            className="bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-blue-50 transition-colors"
                        >
                            Save Now
                        </button>
                    </div>
                </div>
            )}

            {/* Equipment Paired Comparisons */}
            <div className="space-y-8">
                {Object.entries(getPairedEquipment()).map(([category, pairs]) => (
                    <div key={category} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">
                                    {category === 'Lighting' ? '💡' : category === 'HVAC' ? '❄️' : '⚙️'}
                                </span>
                                <h3 className="text-lg font-semibold text-gray-900">{category}</h3>
                                <span className="text-sm text-gray-500">({pairs.length} upgrades)</span>
                            </div>
                            <button
                                onClick={() => addItem(category)}
                                className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                            >
                                <span>➕</span> Add Item
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {pairs.map((pair) => {
                                const potIndex = equipmentData.potential.findIndex(p => p.id === pair.potential.id);
                                const isExpanded = expandedItems[pair.potential.id];

                                return (
                                    <div key={pair.potential.id} className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors">
                                        <div
                                            className="p-4 cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                                            onClick={() => toggleExpand(pair.potential.id)}
                                        >
                                            <div className="grid grid-cols-5 gap-4 items-center">
                                                {/* Current Item */}
                                                <div className="col-span-2">
                                                    <div className="text-xs font-medium text-gray-500 uppercase mb-1">Current</div>
                                                    {pair.current ? (
                                                        <div>
                                                            <div className="font-semibold text-gray-900">{pair.current.name}</div>
                                                            <div className="text-sm text-gray-600 mt-1">
                                                                {pair.current.qty}× {pair.current.watts}W = {calculateEnergy(pair.current)} kWh/yr
                                                            </div>
                                                            <div className="text-xs text-gray-500">📍 {pair.current.location}</div>
                                                        </div>
                                                    ) : (
                                                        <div className="text-gray-400 italic">No current item</div>
                                                    )}
                                                </div>

                                                {/* Arrow Indicator */}
                                                <div className="flex justify-center items-center">
                                                    <div className="text-gray-400 text-sm font-light">→</div>
                                                </div>

                                                {/* Potential Item */}
                                                <div className="col-span-2">
                                                    <div className="text-xs font-medium text-green-600 uppercase mb-1">Upgraded</div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900">{pair.potential.name}</div>
                                                        <div className="text-sm text-green-700 font-medium mt-1">
                                                            {pair.potential.qty}× {pair.potential.watts}W = {calculateEnergy(pair.potential)} kWh/yr
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <div className="text-xs text-gray-500">💰 €{(pair.potential.qty * (pair.potential.price || 0)).toLocaleString()}</div>
                                                            {pair.potential.url && (
                                                                <a
                                                                    href={pair.potential.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className="text-blue-600 hover:text-blue-800"
                                                                    title="View product"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                                    </svg>
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {pair.current && (
                                                <div className="mt-2 pt-2 border-t border-gray-200 flex items-center gap-4 text-sm">
                                                    <div className="text-green-600 font-semibold">
                                                        ⚡ Saves {(parseFloat(calculateEnergy(pair.current)) - parseFloat(calculateEnergy(pair.potential))).toFixed(1)} kWh/yr
                                                    </div>
                                                    <div className="text-gray-600">
                                                        ({((1 - parseFloat(calculateEnergy(pair.potential)) / parseFloat(calculateEnergy(pair.current))) * 100).toFixed(1)}% reduction)
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Expanded Edit Form */}
                                        {isExpanded && (
                                            <div className="px-4 pb-4 border-t border-gray-200 bg-white">
                                                {/* Edit Mode Toggle */}
                                                {pair.current && (
                                                    <div className="flex justify-center mb-4 mt-4">
                                                        <div className="inline-flex rounded-lg border border-gray-300 p-1 bg-gray-50">
                                                            <button
                                                                onClick={() => setEditMode({ ...editMode, [pair.potential.id]: 'current' })}
                                                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${(editMode[pair.potential.id] || 'potential') === 'current'
                                                                    ? 'bg-blue-600 text-white shadow-sm'
                                                                    : 'text-gray-600 hover:text-gray-900'
                                                                    }`}
                                                            >
                                                                Edit Current
                                                            </button>
                                                            <button
                                                                onClick={() => setEditMode({ ...editMode, [pair.potential.id]: 'potential' })}
                                                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${(editMode[pair.potential.id] || 'potential') === 'potential'
                                                                    ? 'bg-green-600 text-white shadow-sm'
                                                                    : 'text-gray-600 hover:text-gray-900'
                                                                    }`}
                                                            >
                                                                Edit Potential
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {(() => {
                                                    const activeMode = editMode[pair.potential.id] || 'potential';
                                                    const isEditingCurrent = activeMode === 'current' && pair.current;
                                                    const editingItem = isEditingCurrent ? pair.current : pair.potential;
                                                    const editingType = isEditingCurrent ? 'present' : 'potential';
                                                    const editingIndex = isEditingCurrent
                                                        ? equipmentData.present.findIndex(p => p.id === pair.current.id)
                                                        : potIndex;

                                                    return (
                                                        <>
                                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                                                <InputField
                                                                    label="Equipment Name"
                                                                    value={editingItem.name}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'name', val)}
                                                                    colSpan="2"
                                                                />
                                                                <InputField
                                                                    label="Location"
                                                                    value={editingItem.location}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'location', val)}
                                                                />
                                                                <SelectField
                                                                    label="Category"
                                                                    value={editingItem.category}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'category', val)}
                                                                    options={[
                                                                        { value: 'Lighting', label: '💡 Lighting' },
                                                                        { value: 'HVAC', label: '❄️ HVAC' },
                                                                        { value: 'Other', label: '⚙️ Other' }
                                                                    ]}
                                                                />
                                                            </div>

                                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                                                <NumberField
                                                                    label="Quantity"
                                                                    value={editingItem.qty}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'qty', val)}
                                                                    min="1"
                                                                />
                                                                <NumberField
                                                                    label="Power (Watts)"
                                                                    value={editingItem.watts}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'watts', val)}
                                                                    min="0"
                                                                />
                                                                <NumberField
                                                                    label="Hours/Year"
                                                                    value={editingItem.hours}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'hours', val)}
                                                                    min="0"
                                                                    max="8760"
                                                                />
                                                                {!isEditingCurrent && (
                                                                    <NumberField
                                                                        label="Price per Unit (€)"
                                                                        value={editingItem.price || 0}
                                                                        onChange={(val) => updateItem(editingType, editingIndex, 'price', val)}
                                                                        min="0"
                                                                        step="0.01"
                                                                    />
                                                                )}
                                                            </div>

                                                            {!isEditingCurrent && (
                                                                <div className="mt-4">
                                                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                                                        Product URL
                                                                    </label>
                                                                    <div className="relative">
                                                                        <input
                                                                            type="url"
                                                                            value={editingItem.url || ''}
                                                                            onChange={(e) => updateItem(editingType, editingIndex, 'url', e.target.value)}
                                                                            placeholder="https://example.com/product"
                                                                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm pr-10"
                                                                        />
                                                                        {editingItem.url && (
                                                                            <a
                                                                                href={editingItem.url}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-blue-600 hover:text-blue-800"
                                                                            >
                                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                                                </svg>
                                                                            </a>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            <div className="mt-4">
                                                                <InputField
                                                                    label="Notes"
                                                                    value={editingItem.notes || ''}
                                                                    onChange={(val) => updateItem(editingType, editingIndex, 'notes', val)}
                                                                    placeholder="Additional information..."
                                                                />
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EquipmentViewV2;

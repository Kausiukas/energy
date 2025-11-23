import React, { useState, useEffect } from 'react';

const EquipmentView = () => {
    const [equipmentData, setEquipmentData] = useState({ present: [], potential: [] });
    const [hasChanges, setHasChanges] = useState(false);
    const [expandedItems, setExpandedItems] = useState({});

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';

    useEffect(() => {
        loadEquipmentData();
    }, []);

    const loadEquipmentData = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/equipment`);
            if (response.ok) {
                const data = await response.json();
                setEquipmentData(data);
                setHasChanges(false);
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

    const addItem = (type) => {
        const newItem = {
            id: crypto.randomUUID(),
            category: 'Lighting',
            location: 'New Location',
            name: type === 'potential' ? 'New Efficient Equipment' : 'New Equipment',
            qty: 1,
            watts: 0,
            hours: 2500,
            notes: '',
            price: 0
        };
        const newData = { ...equipmentData };
        newData[type].push(newItem);
        setEquipmentData(newData);
        setHasChanges(true);
        setExpandedItems({ ...expandedItems, [`${type}-${newData[type].length - 1}`]: true });
    };

    const deleteItem = (type, index) => {
        if (confirm('Are you sure you want to delete this item?')) {
            const newData = { ...equipmentData };
            newData[type].splice(index, 1);
            setEquipmentData(newData);
            setHasChanges(true);
        }
    };

    const duplicateItem = (type, index) => {
        const newData = { ...equipmentData };
        const itemToDuplicate = { ...newData[type][index] };
        itemToDuplicate.id = crypto.randomUUID();
        itemToDuplicate.name = itemToDuplicate.name + ' (Copy)';
        newData[type].push(itemToDuplicate);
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
            } else {
                alert('Failed to save changes.');
            }
        } catch (err) {
            alert('Error saving: ' + err.message);
        }
    };

    const toggleExpand = (type, index) => {
        const key = `${type}-${index}`;
        setExpandedItems({ ...expandedItems, [key]: !expandedItems[key] });
    };

    const calculateEnergy = (item) => {
        return ((item.qty * item.watts * item.hours) / 1000).toFixed(1);
    };

    const renderEquipmentCard = (item, index, type) => {
        const key = `${type}-${index}`;
        const isExpanded = expandedItems[key];
        const energy = calculateEnergy(item);
        const isPresent = type === 'present';

        return (
            <div key={item.id || index} className="group relative bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all duration-200">
                {/* Card Header - Always Visible */}
                <div className="p-4 cursor-pointer" onClick={() => toggleExpand(type, index)}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isPresent ? 'bg-blue-100' : 'bg-green-100'
                                }`}>
                                <svg className={`w-6 h-6 ${isPresent ? 'text-blue-600' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${item.category === 'Lighting' ? 'bg-yellow-100 text-yellow-800' :
                                            item.category === 'HVAC' ? 'bg-blue-100 text-blue-800' :
                                                'bg-gray-100 text-gray-800'
                                        }`}>
                                        {item.category}
                                    </span>
                                    <span className="text-xs text-gray-500">📍 {item.location}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <div className="text-sm font-semibold text-gray-900">{energy} kWh/yr</div>
                                <div className="text-xs text-gray-500">{item.qty}× {item.watts}W</div>
                            </div>
                            <svg className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-100 bg-gray-50">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                            <InputField
                                label="Equipment Name"
                                value={item.name}
                                onChange={(val) => updateItem(type, index, 'name', val)}
                                colSpan="2"
                            />
                            <SelectField
                                label="Category"
                                value={item.category}
                                onChange={(val) => updateItem(type, index, 'category', val)}
                                options={[
                                    { value: 'Lighting', label: '💡 Lighting' },
                                    { value: 'HVAC', label: '❄️ HVAC' },
                                    { value: 'Other', label: '⚙️ Other' }
                                ]}
                            />
                            <InputField
                                label="Location"
                                value={item.location}
                                onChange={(val) => updateItem(type, index, 'location', val)}
                                placeholder="e.g., Office 1st Floor"
                            />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                            <NumberField
                                label="Quantity"
                                value={item.qty}
                                onChange={(val) => updateItem(type, index, 'qty', val)}
                                min="1"
                            />
                            <NumberField
                                label="Power (Watts)"
                                value={item.watts}
                                onChange={(val) => updateItem(type, index, 'watts', val)}
                                min="0"
                            />
                            <NumberField
                                label="Hours/Year"
                                value={item.hours}
                                onChange={(val) => updateItem(type, index, 'hours', val)}
                                min="0"
                                max="8760"
                            />
                            {!isPresent && (
                                <NumberField
                                    label="Price per Unit (€)"
                                    value={item.price || 0}
                                    onChange={(val) => updateItem(type, index, 'price', val)}
                                    min="0"
                                    step="0.01"
                                />
                            )}
                        </div>

                        <div className="mt-4">
                            <InputField
                                label="Notes"
                                value={item.notes || ''}
                                onChange={(val) => updateItem(type, index, 'notes', val)}
                                placeholder="Additional information..."
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-between items-center mt-4">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => duplicateItem(type, index)}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                    Duplicate
                                </button>
                            </div>
                            <button
                                onClick={() => deleteItem(type, index)}
                                className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const totalPresent = equipmentData.present.reduce((sum, item) => sum + parseFloat(calculateEnergy(item)), 0);
    const totalPotential = equipmentData.potential.reduce((sum, item) => sum + parseFloat(calculateEnergy(item)), 0);
    const savingsPercentage = totalPresent > 0 ? ((totalPresent - totalPotential) / totalPresent * 100).toFixed(1) : 0;

    return (
        <div>
            {/* Header with Stats */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Equipment Management</h2>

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
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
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

            {/* Equipment Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Current Equipment */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Current Equipment</h3>
                            <p className="text-sm text-gray-600">{equipmentData.present.length} items</p>
                        </div>
                        <button
                            onClick={() => addItem('present')}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Item
                        </button>
                    </div>
                    <div className="space-y-3 max-h-[700px] overflow-y-auto pr-2">
                        {equipmentData.present.length === 0 ? (
                            <EmptyState message="No current equipment added yet" />
                        ) : (
                            equipmentData.present.map((item, index) => renderEquipmentCard(item, index, 'present'))
                        )}
                    </div>
                </div>

                {/* Potential Equipment */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Upgraded Equipment</h3>
                            <p className="text-sm text-gray-600">{equipmentData.potential.length} items</p>
                        </div>
                        <button
                            onClick={() => addItem('potential')}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Item
                        </button>
                    </div>
                    <div className="space-y-3 max-h-[700px] overflow-y-auto pr-2">
                        {equipmentData.potential.length === 0 ? (
                            <EmptyState message="No upgraded equipment added yet" />
                        ) : (
                            equipmentData.potential.map((item, index) => renderEquipmentCard(item, index, 'potential'))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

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

const EmptyState = ({ message }) => (
    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        <p className="text-sm">{message}</p>
    </div>
);

export default EquipmentView;

import React, { useState, useEffect } from 'react';
import { useConfig } from '../../context/ConfigContext';

const SettingsView = () => {
    const { config, updateConfig, calculatePrimaryEnergy, calculateCO2Emissions, calculateEnergyCost } = useConfig();
    const [equipmentData, setEquipmentData] = useState({ present: [], potential: [] });
    const [localConfig, setLocalConfig] = useState(config);
    const [saving, setSaving] = useState(false);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';

    useEffect(() => {
        setLocalConfig(config);
    }, [config]);

    useEffect(() => {
        loadEquipment();
    }, []);

    const loadEquipment = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/equipment`);
            const data = await res.json();
            setEquipmentData(data);
        } catch (err) {
            console.error('Error loading equipment:', err);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        await updateConfig(localConfig);
        setSaving(false);
    };

    const updateCarrierMix = (carrier, value) => {
        setLocalConfig(prev => ({
            ...prev,
            energy_carrier_mix: {
                ...prev.energy_carrier_mix,
                [carrier]: parseFloat(value) / 100
            }
        }));
    };

    // Calculate example values
    const exampleEnergy = 100000; // 100 MWh
    const examplePrimary = calculatePrimaryEnergy(exampleEnergy);
    const exampleCO2 = calculateCO2Emissions(exampleEnergy) / 1000;
    const exampleCost = calculateEnergyCost(exampleEnergy);

    let totalCurrent = 0;
    let totalNew = 0;
    equipmentData.present.forEach(item => {
        totalCurrent += (item.qty * item.watts * item.hours) / 1000;
    });
    equipmentData.potential.forEach(item => {
        totalNew += (item.qty * item.watts * item.hours) / 1000;
    });
    const actualSavings = totalCurrent - totalNew;

    const carrierMix = localConfig.energy_carrier_mix || {};
    const totalMix = Object.values(carrierMix).reduce((sum, val) => sum + val, 0) * 100;

    return (
        <div className="space-y-6">
            {/* YEE Guide Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
                <h2 className="text-2xl font-bold mb-2">YEE Guide Energy Calculation Settings</h2>
                <p className="text-blue-100">Complete formula map and configuration for Lithuania energy calculations</p>
            </div>

            {/* Configuration Parameters */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Configuration Parameters</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Energy Price (€/kWh)
                        </label>
                        <input
                            type="number"
                            step="0.001"
                            value={localConfig.energy_price}
                            onChange={(e) => setLocalConfig({ ...localConfig, energy_price: parseFloat(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Cost per kilowatt-hour</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Primary Energy Factor
                        </label>
                        <input
                            type="number"
                            step="0.1"
                            value={localConfig.primary_energy_factor}
                            onChange={(e) => setLocalConfig({ ...localConfig, primary_energy_factor: parseFloat(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Lithuania: 2.3 (electricity)</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            CO2 Factor (tCO2/MWh)
                        </label>
                        <input
                            type="number"
                            step="0.001"
                            value={localConfig.co2_factor}
                            onChange={(e) => setLocalConfig({ ...localConfig, co2_factor: parseFloat(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Lithuania: 0.141 tCO2/MWh</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Country Coefficient
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            value={localConfig.country_coefficient}
                            onChange={(e) => setLocalConfig({ ...localConfig, country_coefficient: parseFloat(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Default: 1.0</p>
                    </div>
                </div>

                <div className="mt-6">
                    <button
                        onClick={handleSave}
                        disabled={saving || Math.abs(totalMix - 100) >= 0.1}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </div>

            {/* YEE Formulas */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">YEE Guide Formulas (Lithuania)</h3>

                <div className="space-y-6">
                    {/* Energy Savings Formula */}
                    <div className="border-l-4 border-green-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-2">1. Energy Savings (Final Energy)</h4>
                        <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                            <p className="text-gray-700">Energy savings (kWh/yr) = Old consumption - New consumption</p>
                            <p className="text-blue-600 mt-2">= {totalCurrent.toLocaleString()} kWh/yr - {totalNew.toLocaleString()} kWh/yr</p>
                            <p className="text-green-600 font-bold">= {actualSavings.toLocaleString()} kWh/yr</p>
                        </div>
                    </div>

                    {/* Primary Energy Formula */}
                    <div className="border-l-4 border-indigo-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-2">2. Primary Energy Savings</h4>
                        <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                            <p className="text-gray-700">Primary Energy = Final Energy × PEF</p>
                            <p className="text-gray-700">where PEF = <span className="text-blue-600 font-bold">{localConfig.primary_energy_factor}</span> (Lithuania, electricity)</p>
                            <p className="text-blue-600 mt-2">= {actualSavings.toLocaleString()} kWh/yr × {localConfig.primary_energy_factor}</p>
                            <p className="text-green-600 font-bold">= {(actualSavings * localConfig.primary_energy_factor).toLocaleString()} kWh/yr</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Example: 100,000 kWh × {localConfig.primary_energy_factor} = {examplePrimary.toLocaleString()} kWh</p>
                    </div>

                    {/* CO2 Savings Formula */}
                    <div className="border-l-4 border-teal-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-2">3. CO2 Emission Savings</h4>
                        <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                            <p className="text-gray-700">CO2 savings (tCO2/yr) = Energy savings × Emission factor × Country coefficient</p>
                            <p className="text-gray-700">where Emission factor = <span className="text-blue-600 font-bold">{localConfig.co2_factor}</span> tCO2/MWh (Lithuania grid)</p>
                            <p className="text-gray-700">where Country coefficient = <span className="text-blue-600 font-bold">{localConfig.country_coefficient}</span></p>
                            <p className="text-blue-600 mt-2">= {actualSavings.toLocaleString()} kWh × {localConfig.co2_factor} × {localConfig.country_coefficient} / 1000</p>
                            <p className="text-green-600 font-bold">= {(actualSavings * localConfig.co2_factor * localConfig.country_coefficient / 1000).toFixed(2)} tCO2/yr</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Example: 100,000 kWh × {localConfig.co2_factor} × {localConfig.country_coefficient} / 1000 = {exampleCO2.toFixed(2)} tCO2</p>
                    </div>

                    {/* Cost Savings Formula */}
                    <div className="border-l-4 border-orange-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-2">4. Cost Savings</h4>
                        <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                            <p className="text-gray-700">Cost savings (€/yr) = Energy savings × Energy price</p>
                            <p className="text-gray-700">where Energy price = <span className="text-blue-600 font-bold">€{localConfig.energy_price}</span>/kWh</p>
                            <p className="text-blue-600 mt-2">= {actualSavings.toLocaleString()} kWh/yr × €{localConfig.energy_price}/kWh</p>
                            <p className="text-green-600 font-bold">= €{(actualSavings * localConfig.energy_price).toLocaleString()} /yr</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Example: 100,000 kWh × €{localConfig.energy_price} = €{exampleCost.toLocaleString()}</p>
                    </div>

                    {/* Payback Period Formula */}
                    <div className="border-l-4 border-purple-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-2">5. Payback Period</h4>
                        <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                            <p className="text-gray-700">Payback Period (years) = Total Investment / Annual Cost Savings</p>
                            <p className="text-gray-500 mt-2 text-xs">Calculated in Equipment Upgrade Plan based on equipment prices</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Energy Carrier Mix */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Energy Carrier Mix (%)</h3>
                <p className="text-sm text-gray-600 mb-4">Lithuania electricity grid composition</p>

                <div className="space-y-4">
                    {Object.entries(carrierMix).map(([carrier, value]) => (
                        <div key={carrier} className="flex items-center gap-4">
                            <label className="w-32 text-sm font-medium text-gray-700 capitalize">{carrier}</label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={value * 100}
                                onChange={(e) => updateCarrierMix(carrier, e.target.value)}
                                className="flex-1"
                            />
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.1"
                                value={(value * 100).toFixed(1)}
                                onChange={(e) => updateCarrierMix(carrier, e.target.value)}
                                className="w-24 px-3 py-2 border border-gray-300 rounded text-sm"
                            />
                            <span className="text-sm text-gray-600 w-8">%</span>
                            <div className="w-full max-w-xs">
                                <div className="bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-blue-600 h-2 rounded-full transition-all"
                                        style={{ width: `${value * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className={`mt-4 p-3 rounded-lg ${Math.abs(totalMix - 100) < 0.1 ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    <p className="font-semibold">Total: {totalMix.toFixed(1)}%</p>
                    {Math.abs(totalMix - 100) >= 0.1 && (
                        <p className="text-sm mt-1">⚠️ Total must equal 100% to save configuration</p>
                    )}
                </div>
            </div>

            {/* Cross-Tab Calculations */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Cross-Tab Calculation Dependencies</h3>

                <div className="space-y-4">
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-48 font-medium text-gray-700">Equipment Upgrade Plan →</div>
                        <div className="flex-1 text-sm text-gray-600">
                            <p>• Uses <code className="bg-gray-100 px-1 py-0.5 rounded">energy_price</code> for cost calculations</p>
                            <p>• Uses <code className="bg-gray-100 px-1 py-0.5 rounded">co2_factor</code> for emission calculations</p>
                            <p>• Uses <code className="bg-gray-100 px-1 py-0.5 rounded">primary_energy_factor</code> for primary energy</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-48 font-medium text-gray-700">Savings Projections →</div>
                        <div className="flex-1 text-sm text-gray-600">
                            <p>• Fetches projections data from <code className="bg-gray-100 px-1 py-0.5 rounded">projections.json</code></p>
                            <p>• Multiplies by <code className="bg-gray-100 px-1 py-0.5 rounded">energy_price</code> for € projections</p>
                            <p>• Applies <code className="bg-gray-100 px-1 py-0.5 rounded">efficiency_gain</code> from equipment data</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-48 font-medium text-gray-700">Historical Data →</div>
                        <div className="flex-1 text-sm text-gray-600">
                            <p>• Shows actual consumption from <code className="bg-gray-100 px-1 py-0.5 rounded">actual_data.json</code></p>
                            <p>• Potential use line applies <code className="bg-gray-100 px-1 py-0.5 rounded">efficiency_gain</code> percentage</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Live Update Notice */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 p-6 rounded-r-xl">
                <div className="flex items-start gap-3">
                    <svg className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <h4 className="font-semibold text-green-900 mb-2">Realtime Reactive Calculations</h4>
                        <p className="text-sm text-green-800">All changes to configuration values instantly update calculations across all tabs without page reload. The ConfigContext provider propagates changes to all components using the <code className="bg-green-100 px-1 py-0.5 rounded">useConfig()</code> hook.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsView;

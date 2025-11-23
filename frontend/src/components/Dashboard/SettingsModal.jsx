import React, { useState, useEffect } from 'react';
import { useConfig } from '../../context/ConfigContext';

const SettingsModal = ({ isOpen, onClose }) => {
    const { config: globalConfig, updateConfig } = useConfig();
    const [config, setConfig] = useState(globalConfig);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setConfig(globalConfig);
        }
    }, [isOpen, globalConfig]);

    const handleSave = async () => {
        setSaving(true);
        const success = await updateConfig(config);
        setSaving(false);
        if (success) {
            onClose();
        }
    };

    const updateCarrierMix = (carrier, value) => {
        setConfig(prev => ({
            ...prev,
            energy_carrier_mix: {
                ...prev.energy_carrier_mix,
                [carrier]: parseFloat(value) / 100
            }
        }));
    };

    if (!isOpen) return null;

    const carrierMix = config.energy_carrier_mix || {};
    const totalMix = Object.values(carrierMix).reduce((sum, val) => sum + val, 0) * 100;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Energy Calculation Settings</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* YEE Guide Information */}
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mb-6">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-semibold text-blue-800">YEE Guide Compliant Calculations</h3>
                            <div className="mt-2 text-sm text-blue-700 space-y-1">
                                <p><strong>Formula:</strong> Energy savings = Old consumption - New consumption (no energy carrier change)</p>
                                <p><strong>CO2 savings:</strong> Energy savings × {config.co2_factor} tCO2/MWh (Lithuania grid factor)</p>
                                <p><strong>Primary energy:</strong> Final energy × {config.primary_energy_factor} (Lithuania PEF for electricity)</p>
                                <p className="mt-2 text-xs">All values update in realtime when you change settings. Based on YEE Guide for Lithuania.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Energy Price (€/kWh)
                            </label>
                            <input
                                type="number"
                                step="0.001"
                                value={config.energy_price}
                                onChange={(e) => setConfig({ ...config, energy_price: parseFloat(e.target.value) })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Current electricity cost per kWh</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Primary Energy Factor (Lithuania)
                            </label>
                            <input
                                type="number"
                                step="0.1"
                                value={config.primary_energy_factor}
                                onChange={(e) => setConfig({ ...config, primary_energy_factor: parseFloat(e.target.value) })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Default: 2.3 for electricity (YEE Guide)</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CO2 Emission Factor (tCO2/MWh)
                            </label>
                            <input
                                type="number"
                                step="0.001"
                                value={config.co2_factor}
                                onChange={(e) => setConfig({ ...config, co2_factor: parseFloat(e.target.value) })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Default: 0.141 for Lithuania (YEE Guide)</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Country Coefficient
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                value={config.country_coefficient}
                                onChange={(e) => setConfig({ ...config, country_coefficient: parseFloat(e.target.value) })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Country-specific adjustment factor</p>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">Energy Carrier Mix (%)</h3>
                        <div className="space-y-3">
                            {Object.entries(carrierMix).map(([carrier, value]) => (
                                <div key={carrier} className="flex items-center gap-3">
                                    <label className="w-24 text-sm font-medium text-gray-700 capitalize">{carrier}</label>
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
                                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                                    />
                                    <span className="text-sm text-gray-600">%</span>
                                </div>
                            ))}
                        </div>
                        <p className={`text-xs mt-2 ${Math.abs(totalMix - 100) < 0.1 ? 'text-green-600' : 'text-red-600'}`}>
                            Total: {totalMix.toFixed(1)}% {Math.abs(totalMix - 100) >= 0.1 && '(should equal 100%)'}
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving || Math.abs(totalMix - 100) >= 0.1}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;

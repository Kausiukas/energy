import React, { useState, useEffect } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { RulesEngine } from '../../utils/rulesEngine';

const PlanView = () => {
    const [equipmentData, setEquipmentData] = useState({ present: [], potential: [] });
    const { config, calculateEnergyCost, calculateCO2Emissions, calculatePrimaryEnergy } = useConfig();
    const [metrics, setMetrics] = useState({
        electricitySavingsFinal: 0,
        electricitySavingsPrimary: 0,
        costSavings: 0,
        co2Savings: 0,
        investment: 0,
        payback: 0
    });

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (equipmentData.present.length > 0 || equipmentData.potential.length > 0) {
            calculateMetrics();
        }
    }, [equipmentData, config]);

    const loadData = async () => {
        try {
            const equipmentRes = await fetch(`${API_BASE_URL}/api/equipment`);
            const equipment = await equipmentRes.json();
            setEquipmentData(equipment);
        } catch (err) {
            console.error('Error loading data:', err);
        }
    };

    const calculateMetrics = () => {
        let totalCurrent = 0;
        let totalNew = 0;
        let totalInvestment = 0;

        equipmentData.present.forEach(item => {
            totalCurrent += RulesEngine.calculateConsumption(item.qty, item.watts, item.hours);
        });

        equipmentData.potential.forEach(item => {
            totalNew += RulesEngine.calculateConsumption(item.qty, item.watts, item.hours);
            totalInvestment += RulesEngine.calculateInvestment(item.qty, item.price || 0);
        });

        // YEE Guide Formula: Energy savings = Old consumption - New consumption (same energy carrier)
        const electricitySavingsFinal = totalCurrent - totalNew;
        const electricitySavingsPrimary = calculatePrimaryEnergy(electricitySavingsFinal);
        const costSavings = calculateEnergyCost(electricitySavingsFinal);
        const co2Savings = calculateCO2Emissions(electricitySavingsFinal) / 1000; // Convert kg to tonnes
        const payback = totalInvestment > 0 && costSavings > 0 ? totalInvestment / costSavings : 0;

        setMetrics({
            electricitySavingsFinal,
            electricitySavingsPrimary,
            costSavings,
            co2Savings,
            investment: totalInvestment,
            payback
        });
    };

    const getPairedEquipment = () => {
        const pairs = [];
        equipmentData.potential.forEach(potItem => {
            let currentItem = null;
            if (potItem.target_id) {
                currentItem = equipmentData.present.find(p => p.id === potItem.target_id);
            } else {
                currentItem = equipmentData.present.find(p => {
                    const cleanPotName = potItem.name.startsWith("New ") ? potItem.name.substring(4) : potItem.name;
                    return p.name === cleanPotName && p.location === potItem.location;
                });
            }
            pairs.push({ current: currentItem || null, potential: potItem });
        });
        return pairs;
    };

    return (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Final Energy Savings</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        {metrics.electricitySavingsFinal.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh/yr
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Electricity consumption reduction</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-indigo-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Primary Energy Savings</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        {metrics.electricitySavingsPrimary.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh/yr
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PEF {config.primary_energy_factor}× (Lithuania)</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Cost Savings</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        €{metrics.costSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })} /yr
                    </p>
                    <p className="text-xs text-gray-500 mt-1">@€{config.energy_price}/kWh</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-teal-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">CO2 Reduction</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        {metrics.co2Savings.toLocaleString(undefined, { maximumFractionDigits: 2 })} tCO2/yr
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{config.co2_factor} tCO2/MWh (LT)</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Payback Period</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        {metrics.payback > 0 ? metrics.payback.toFixed(1) : 'n/a'} Years
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Investment: €{metrics.investment.toLocaleString()}</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800">Detailed Equipment Breakdown</h3>
                    <p className="text-xs text-gray-500 mt-1">Calculations follow YEE Guide standards for Lithuania</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-4 py-3">Category</th>
                                <th className="px-4 py-3">Location</th>
                                <th className="px-4 py-3">Current Item</th>
                                <th className="px-4 py-3">Potential Item</th>
                                <th className="px-4 py-3 text-right">Qty</th>
                                <th className="px-4 py-3 text-right">Price (€)</th>
                                <th className="px-4 py-3 text-right">Current (kWh/yr)</th>
                                <th className="px-4 py-3 text-right">New (kWh/yr)</th>
                                <th className="px-4 py-3 text-right">Savings (kWh/yr)</th>
                                <th className="px-4 py-3 text-right">Efficiency (%)</th>
                                <th className="px-4 py-3 text-right">Savings (€/yr)</th>
                                <th className="px-4 py-3 text-right">ROI (%)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {getPairedEquipment().map((pair, idx) => {
                                const { current: match, potential: potItem } = pair;

                                const newKwh = RulesEngine.calculateConsumption(
                                    parseFloat(potItem.qty),
                                    parseFloat(potItem.watts),
                                    parseFloat(potItem.hours)
                                );
                                const currentKwh = match ? RulesEngine.calculateConsumption(
                                    parseFloat(match.qty),
                                    parseFloat(match.watts),
                                    parseFloat(match.hours)
                                ) : 0;

                                const itemSavingsKwh = match ? (currentKwh - newKwh) : 0;
                                const itemSavingsEur = calculateEnergyCost(itemSavingsKwh);
                                const efficiencyGain = match && currentKwh > 0 ? ((currentKwh - newKwh) / currentKwh) * 100 : 0;
                                const totalPrice = parseFloat(potItem.qty) * (parseFloat(potItem.price) || 0);
                                const roi = totalPrice > 0 && itemSavingsEur > 0 ? (itemSavingsEur / totalPrice) * 100 : 0;

                                let savingsClass = 'text-gray-500';
                                if (itemSavingsKwh > 0) savingsClass = 'text-green-600 font-bold';
                                else if (itemSavingsKwh < 0) savingsClass = 'text-red-600 font-bold';

                                let efficiencyClass = 'text-gray-500';
                                if (efficiencyGain > 0) efficiencyClass = 'text-green-600 font-bold';
                                else if (efficiencyGain < 0) efficiencyClass = 'text-red-600 font-bold';

                                let roiClass = 'text-gray-500';
                                if (roi > 0) roiClass = 'text-green-600 font-bold';

                                return (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-gray-900">{potItem.category}</td>
                                        <td className="px-4 py-3 text-gray-600">{potItem.location}</td>
                                        <td className="px-4 py-3 text-gray-700">{match ? match.name : '-'}</td>
                                        <td className="px-4 py-3 text-gray-700">{potItem.name}</td>
                                        <td className="px-4 py-3 text-right text-gray-600">{potItem.qty}</td>
                                        <td className="px-4 py-3 text-right text-gray-700 font-medium">
                                            €{totalPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                        </td>
                                        <td className="px-4 py-3 text-right text-gray-700 font-medium">
                                            {match ? currentKwh.toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                                        </td>
                                        <td className="px-4 py-3 text-right text-gray-700 font-medium">
                                            {newKwh.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                        </td>
                                        <td className={`px-4 py-3 text-right ${savingsClass}`}>
                                            {match ? (itemSavingsKwh > 0 ? '+' : '') + itemSavingsKwh.toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                                        </td>
                                        <td className={`px-4 py-3 text-right ${efficiencyClass}`}>
                                            {match && currentKwh > 0 ? (efficiencyGain > 0 ? '+' : '') + efficiencyGain.toFixed(1) + '%' : '-'}
                                        </td>
                                        <td className={`px-4 py-3 text-right ${savingsClass}`}>
                                            {match ? (itemSavingsEur !== 0 ? (itemSavingsEur > 0 ? '€' : '-€') + Math.abs(itemSavingsEur).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '€0') : '-'}
                                        </td>
                                        <td className={`px-4 py-3 text-right ${roiClass}`}>
                                            {totalPrice > 0 && itemSavingsEur > 0 ? roi.toFixed(1) + '%' : '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mt-6">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-blue-800">YEE Guide Compliant Calculations</h3>
                        <div className="mt-2 text-sm text-blue-700">
                            <p><strong>Formula:</strong> Energy savings = Old consumption - New consumption (no energy carrier change)</p>
                            <p className="mt-1"><strong>CO2 savings:</strong> Energy savings × {config.co2_factor} tCO2/MWh (Lithuania grid factor)</p>
                            <p className="mt-1"><strong>Primary energy:</strong> Final energy × {config.primary_energy_factor} (Lithuania PEF for electricity)</p>
                            <p className="mt-2 text-xs">All values update in realtime when you change settings. Based on YEE Guide for Lithuania.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlanView;

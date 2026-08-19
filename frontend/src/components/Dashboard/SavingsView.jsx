import React, { useState, useEffect } from 'react';
import { useConfig } from '../../context/ConfigContext';

const SavingsView = () => {
    const [equipmentData, setEquipmentData] = useState({ present: [], potential: [], efficiency_gain: 0 });
    const [projections, setProjections] = useState({});
    const { config, calculateEnergyCost, calculateCO2Emissions, calculatePrimaryEnergy } = useConfig();

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8001';

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [equipmentRes, projectionsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/equipment`),
                fetch(`${API_BASE_URL}/api/projections`)
            ]);

            const equipment = await equipmentRes.json();
            const proj = projectionsRes.ok ? await projectionsRes.json() : {};

            setEquipmentData(equipment);
            setProjections(proj);
        } catch (err) {
            console.error('Error loading savings data:', err);
        }
    };

    const calculateConsumption = (qty, watts, hours) => (qty * watts * hours) / 1000;

    let totalCurrentAnnual = 0;
    let totalNewAnnual = 0;
    let totalInvestment = 0;

    equipmentData.present.forEach(item => {
        totalCurrentAnnual += calculateConsumption(item.qty, item.watts, item.hours);
    });

    equipmentData.potential.forEach(item => {
        totalNewAnnual += calculateConsumption(item.qty, item.watts, item.hours);
        totalInvestment += item.qty * (item.price || 0);
    });

    const annualSavingsKwh = totalCurrentAnnual - totalNewAnnual;
    const annualSavingsEur = calculateEnergyCost(annualSavingsKwh);
    const annualCO2Savings = calculateCO2Emissions(annualSavingsKwh) / 1000;
    const annualPrimarySavings = calculatePrimaryEnergy(annualSavingsKwh);
    const paybackYears = totalInvestment > 0 ? totalInvestment / annualSavingsEur : 0;

    // Generate 5-year projection of equipment upgrade savings (2026-2030)
    const currentYear = new Date().getFullYear();
    const startYear = currentYear + 1;

    const getProjectedAnnualConsumption = (year) => {
        if (!projections) return 0;
        let total = 0;
        for (let month = 1; month <= 12; month++) {
            const monthStr = month.toString().padStart(2, '0');
            const key = `${year}-${monthStr}`;
            total += (projections[key] || 0);
        }
        return total;
    };

    // Get baseline projection (first year) to calculate scaling factor
    const baseProjection = getProjectedAnnualConsumption(startYear);

    const savingsProjections = Array.from({ length: 5 }, (_, index) => {
        const year = startYear + index;
        const yearsElapsed = index + 1;
        const projectedConsumption = getProjectedAnnualConsumption(year);

        // Scale the Annual Savings based on the trend of the Total Building Projection
        // If building consumption drops, we assume equipment usage drops proportionally.
        // Savings(Year) = AuditSavings * (Proj(Year) / Proj(BaseYear))
        const scalingFactor = baseProjection > 0 ? (projectedConsumption / baseProjection) : 1;

        const projectedSavingsKwh = annualSavingsKwh * scalingFactor;
        const projectedSavingsEur = calculateEnergyCost(projectedSavingsKwh);
        const projectedPrimarySavings = calculatePrimaryEnergy(projectedSavingsKwh);
        const projectedCO2Savings = calculateCO2Emissions(projectedSavingsKwh) / 1000;

        // This results in a constant % of the total building consumption being saved
        const savingsPercent = projectedConsumption > 0
            ? (projectedSavingsKwh / projectedConsumption * 100)
            : 0;

        return {
            year,
            projectedConsumption,
            savingsKwh: Math.round(projectedSavingsKwh),
            savingsPercent: savingsPercent.toFixed(1),
            savingsPrimaryKwh: Math.round(projectedPrimarySavings),
            savingsEur: Math.round(projectedSavingsEur),
            cumulativeSavings: Math.round(projectedSavingsEur * yearsElapsed), // Note: This is a simplified cumulative calc
            co2Savings: projectedCO2Savings.toFixed(2)
        };
    });

    // Recalculate true cumulative savings
    let runningCumulative = 0;
    savingsProjections.forEach(p => {
        runningCumulative += p.savingsEur;
        p.cumulativeSavings = runningCumulative;
    });

    const totalCumulative = runningCumulative;

    return (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Annual Final Energy Savings</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">{annualSavingsKwh.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-indigo-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Annual Primary Energy Savings</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">{annualPrimarySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh</p>
                    <p className="text-xs text-gray-500 mt-1">Factor: {config.primary_energy_factor}×</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Annual Cost Savings</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">€{annualSavingsEur.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                    <p className="text-xs text-gray-500 mt-1">@€{config.energy_price}/kWh</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-teal-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Annual CO2 Reduction</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">{annualCO2Savings.toFixed(1)} tCO2</p>
                    <p className="text-xs text-gray-500 mt-1">Factor: {config.co2_factor} kg/kWh</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
                    <p className="text-xs text-gray-500 font-medium uppercase">Payback Period</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">{paybackYears > 0 ? paybackYears.toFixed(1) : 'n/a'} Years</p>
                    <p className="text-xs text-gray-500 mt-1">Investment: €{totalInvestment.toLocaleString()}</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800">Equipment Upgrade Savings Projections (5 Years)</h3>
                    <p className="text-sm text-gray-600 mt-1">
                        Annual savings from equipment upgrades projected forward • Total 5-year cumulative: €{totalCumulative.toLocaleString()}
                    </p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-4 py-3">Year</th>
                                <th className="px-4 py-3 text-right">Final Energy Savings</th>
                                <th className="px-4 py-3 text-right">Savings %</th>
                                <th className="px-4 py-3 text-right">Primary Energy Savings</th>
                                <th className="px-4 py-3 text-right">Annual Cost Savings</th>
                                <th className="px-4 py-3 text-right">Cumulative Savings</th>
                                <th className="px-4 py-3 text-right">CO2 Reduction</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {savingsProjections.map((row, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3 font-medium text-gray-900">{row.year}</td>
                                    <td className="px-4 py-3 text-right text-blue-600 font-semibold">{row.savingsKwh.toLocaleString()} kWh</td>
                                    <td className="px-4 py-3 text-right text-purple-600 font-bold">{row.savingsPercent}%</td>
                                    <td className="px-4 py-3 text-right text-indigo-600 font-semibold">{row.savingsPrimaryKwh.toLocaleString()} kWh</td>
                                    <td className="px-4 py-3 text-right text-green-600 font-bold">€{row.savingsEur.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-right text-blue-600 font-bold">€{row.cumulativeSavings.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-right text-teal-600 font-medium">{row.co2Savings} tCO2</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-blue-800">Equipment Upgrade Projections</h3>
                        <div className="mt-2 text-sm text-blue-700">
                            <p>Annual savings are calculated from the difference between Current Equipment and Upgraded Equipment, projected over 5 years.</p>
                            <p className="mt-2">All calculations update in realtime when you change energy price (€{config.energy_price}/kWh), primary energy factor ({config.primary_energy_factor}×), or CO2 factor ({config.co2_factor} kg/kWh) in Settings.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SavingsView;

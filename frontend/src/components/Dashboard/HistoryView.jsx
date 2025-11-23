import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const HistoryView = () => {
    const [granularity, setGranularity] = useState('monthly');
    const [actualData, setActualData] = useState(null);
    const [detailedData, setDetailedData] = useState(null);
    const [projections, setProjections] = useState({});
    const [showProjections, setShowProjections] = useState(false);
    const [showPotentialUse, setShowPotentialUse] = useState(false);
    const [efficiencyGain, setEfficiencyGain] = useState(0);
    const [chartData, setChartData] = useState(null);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8001';

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (actualData && detailedData) {
            updateChart();
        }
    }, [granularity, showProjections, showPotentialUse, actualData, detailedData, projections, efficiencyGain]);

    const loadData = async () => {
        try {
            const [actualRes, detailedRes, projectionsRes, equipmentRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/actual_data`),
                fetch(`${API_BASE_URL}/api/detailed_data`),
                fetch(`${API_BASE_URL}/api/projections`),
                fetch(`${API_BASE_URL}/api/equipment`)
            ]);

            const actual = await actualRes.json();
            const detailed = await detailedRes.json();
            const proj = projectionsRes.ok ? await projectionsRes.json() : {};
            const equipment = equipmentRes.ok ? await equipmentRes.json() : { efficiency_gain: 0 };

            setActualData(actual);
            setDetailedData(detailed);
            setProjections(proj);
            setEfficiencyGain(equipment.efficiency_gain || 0);
        } catch (err) {
            console.error('Error loading history data:', err);
        }
    };

    const updateChart = () => {
        if (!actualData || !detailedData) return;

        let labels = [];
        let datasets = [];

        if (granularity === 'monthly') {
            const allMonths = [];
            actualData.years.forEach(year => {
                actualData.monthly_data[year].forEach((val, idx) => {
                    allMonths.push({ date: `${year}-${String(idx + 1).padStart(2, '0')}`, value: val });
                });
            });

            while (allMonths.length > 0 && allMonths[allMonths.length - 1].value === 0) {
                allMonths.pop();
            }

            labels = allMonths.map(d => d.date);
            const dataValues = allMonths.map(d => d.value);

            datasets.push({
                label: 'Actual Consumption (kWh)',
                data: dataValues,
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.3,
                fill: true
            });

            if (showProjections && Object.keys(projections).length > 0) {
                const projData = new Array(labels.length).fill(null);
                Object.keys(projections).sort().forEach(date => {
                    const monthKey = date.substring(0, 7);
                    if (!labels.includes(monthKey)) {
                        labels.push(monthKey);
                        dataValues.push(null);
                        projData.push(null);
                    }
                    const idx = labels.indexOf(monthKey);
                    if (idx !== -1) {
                        projData[idx] = projections[date];
                    }
                });

                datasets.push({
                    label: 'Projections (kWh)',
                    data: projData,
                    borderColor: 'rgb(34, 197, 94)',
                    borderDash: [5, 5],
                    tension: 0.3
                });
            }

            if (showPotentialUse && efficiencyGain > 0) {
                const potentialValues = [];
                const projDataset = datasets.find(d => d.label === 'Projections (kWh)');

                for (let i = 0; i < labels.length; i++) {
                    const actualVal = dataValues[i];
                    const projVal = projDataset ? projDataset.data[i] : null;
                    const baseValue = projVal !== null ? projVal : actualVal;
                    potentialValues.push(baseValue > 0 ? baseValue * (1 - efficiencyGain / 100) : null);
                }

                datasets.push({
                    label: 'Potential Use - Modern Equipment (kWh)',
                    data: potentialValues,
                    borderColor: 'rgb(168, 85, 247)',
                    borderDash: [10, 5],
                    tension: 0.3,
                    fill: false
                });
            }
        } else if (granularity === 'daily') {
            const sortedDates = Object.keys(detailedData.daily).sort();
            labels = sortedDates;
            const values = sortedDates.map(d => detailedData.daily[d]);

            datasets.push({
                label: 'Daily Actuals (kWh)',
                data: values,
                borderColor: 'rgb(168, 85, 247)',
                borderWidth: 1,
                pointRadius: 1
            });

            if (showProjections && Object.keys(projections).length > 0) {
                const projValues = new Array(labels.length).fill(null);
                Object.keys(projections).sort().forEach(date => {
                    if (date.length === 10) {
                        if (!labels.includes(date)) {
                            labels.push(date);
                            datasets[0].data.push(null);
                            projValues.push(null);
                        }
                        const idx = labels.indexOf(date);
                        projValues[idx] = projections[date];
                    }
                });

                if (projValues.some(v => v !== null)) {
                    datasets.push({
                        label: 'Projections (kWh)',
                        data: projValues,
                        borderColor: 'rgb(34, 197, 94)',
                        borderDash: [5, 5],
                        pointRadius: 3
                    });
                }
            }
        } else if (granularity === 'hourly') {
            const sortedTimestamps = Object.keys(detailedData.hourly).sort();
            const recentTimestamps = sortedTimestamps.slice(-168);
            labels = recentTimestamps.map(t => t.replace('T', ' ').substring(5, 16));
            const values = recentTimestamps.map(t => detailedData.hourly[t]);

            datasets.push({
                label: 'Hourly Actuals (kWh)',
                data: values,
                borderColor: 'rgb(249, 115, 22)',
                borderWidth: 1,
                pointRadius: 0,
                tension: 0.1
            });
        }

        setChartData({ labels, datasets });
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
            tooltip: {
                callbacks: {
                    label: function (context) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += context.parsed.y.toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' kWh';
                        }
                        return label;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function (value) {
                        return value.toLocaleString() + ' kWh';
                    }
                }
            }
        }
    };

    return (
        <div>
            <div className="flex flex-wrap justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm">
                <div className="flex space-x-2">
                    <span className="text-sm font-medium text-gray-600 mr-2 self-center">Granularity:</span>
                    <button onClick={() => setGranularity('monthly')} className={`px-3 py-1 text-sm rounded ${granularity === 'monthly' ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-100 text-gray-600'}`}>Monthly</button>
                    <button onClick={() => setGranularity('daily')} className={`px-3 py-1 text-sm rounded ${granularity === 'daily' ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-100 text-gray-600'}`}>Daily</button>
                    <button onClick={() => setGranularity('hourly')} className={`px-3 py-1 text-sm rounded ${granularity === 'hourly' ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-100 text-gray-600'}`}>Hourly</button>
                </div>
                <div className="flex items-center space-x-4 mt-4 md:mt-0">
                    <label className="flex items-center cursor-pointer">
                        <input type="checkbox" checked={showProjections} onChange={(e) => setShowProjections(e.target.checked)} className="form-checkbox h-5 w-5 text-blue-600" />
                        <span className="ml-2 text-sm text-gray-700">Show Projections</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                        <input type="checkbox" checked={showPotentialUse} onChange={(e) => setShowPotentialUse(e.target.checked)} className="form-checkbox h-5 w-5 text-purple-600" />
                        <span className="ml-2 text-sm text-gray-700">Show Potential Use (Modern Equipment)</span>
                    </label>
                </div>
            </div>

            {showPotentialUse && (
                <div className="bg-purple-50 border-l-4 border-purple-500 p-4 mb-6 rounded-r-lg">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-purple-800">Potential Energy Use with Modern Equipment</h3>
                            <div className="mt-2 text-sm text-purple-700">
                                <p>This visualization shows estimated energy consumption if Litexpo operated with the proposed modern equipment. The calculation is based on an average <strong>efficiency gain of {efficiencyGain.toFixed(1)}%</strong> from the Equipment Upgrade Plan.</p>
                                <p className="mt-2"><strong>How to use:</strong> Compare the purple dashed line (potential use) with actual/projected consumption to see savings from upgrading to modern equipment.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {actualData && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {actualData.years.map((year, index) => {
                        const total = actualData.yearly_totals[year];
                        const colors = ['blue', 'green', 'purple', 'orange'];
                        const color = colors[index % colors.length];
                        return (
                            <div key={year} className={`bg-white rounded-xl shadow-md p-6 border-l-4 border-${color}-500`}>
                                <h3 className="text-gray-500 text-sm font-medium uppercase">{year} Total Consumption</h3>
                                <p className="text-3xl font-bold text-gray-800 mt-2">{total.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh</p>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    {granularity === 'monthly' && 'Monthly Energy Consumption'}
                    {granularity === 'daily' && 'Daily Energy Consumption'}
                    {granularity === 'hourly' && 'Hourly Energy Consumption (Last 7 Days)'}
                </h3>
                <div className="h-96">
                    {chartData ? <Line data={chartData} options={chartOptions} /> : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500">Loading chart...</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 mt-8 flex items-center justify-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Data Source</h3>
                    <p className="text-gray-600">Actual hourly meter readings from Litexpo counters (164, 165, 166).</p>
                    <p className="text-sm text-gray-500 mt-2">Processed from corrected CSV files.</p>
                </div>
            </div>
        </div>
    );
};

export default HistoryView;

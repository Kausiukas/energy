import { createContext, useContext, useState, useEffect } from 'react';

const ConfigContext = createContext();

export const useConfig = () => {
    const context = useContext(ConfigContext);
    if (!context) {
        throw new Error('useConfig must be used within ConfigProvider');
    }
    return context;
};

export const ConfigProvider = ({ children }) => {
    const [config, setConfig] = useState({
        energy_price: 0.15,
        co2_factor: 0.141,  // Lithuania: 0.141 t CO2eq/MWh from YEE Guide
        primary_energy_factor: 2.3,  // Lithuania: 2.3 for electricity from YEE Guide
        country_coefficient: 1.0,
        energy_carrier_mix: {
            coal: 0.05,
            gas: 0.10,
            oil: 0.02,
            nuclear: 0.65,
            renewables: 0.18
        }
    });

    const [loading, setLoading] = useState(true);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8001';

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/config`);
            const data = await res.json();
            setConfig(prev => ({ ...prev, ...data }));
        } catch (err) {
            console.error('Error loading config:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateConfig = async (newConfig) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/save_config`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newConfig)
            });
            const result = await res.json();
            if (result.success) {
                setConfig(newConfig);
                return true;
            }
            return false;
        } catch (err) {
            console.error('Error saving config:', err);
            return false;
        }
    };

    const calculatePrimaryEnergy = (finalEnergy) => {
        return finalEnergy * config.primary_energy_factor;
    };

    const calculateCO2Emissions = (energyKwh) => {
        return energyKwh * config.co2_factor * config.country_coefficient;
    };

    const calculateEnergyCost = (energyKwh) => {
        return energyKwh * config.energy_price;
    };

    const value = {
        config,
        loading,
        updateConfig,
        calculatePrimaryEnergy,
        calculateCO2Emissions,
        calculateEnergyCost
    };

    return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
};

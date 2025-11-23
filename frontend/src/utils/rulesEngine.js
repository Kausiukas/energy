// Calculation Rules Engine
export const RulesEngine = {
    calculateConsumption: (qty, watts, hours) => {
        return (qty * watts * hours) / 1000; // kWh
    },
    calculateSavings: (currentKwh, newKwh) => {
        return currentKwh - newKwh;
    },
    calculateCostSavings: (savingsKwh, energyPrice) => {
        return savingsKwh * energyPrice;
    },
    calculateCO2Savings: (savingsKwh, co2Factor) => {
        return (savingsKwh * co2Factor) / 1000; // tCO2
    },
    calculateInvestment: (qty, price) => {
        return qty * price;
    },
    calculatePayback: (investment, costSavings) => {
        return costSavings > 0 ? (investment / costSavings) : 0;
    }
};

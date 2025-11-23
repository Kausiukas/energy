/**
 * Projection Engine for Energy Consumption
 * 
 * Calculates future energy consumption projections based on:
 * 1. Historical year-to-year trends
 * 2. Target reduction: 165.74 MWh (165,740 kWh) from 2023-2030
 */

/**
 * Calculate linear regression trend from historical data
 */
function calculateTrend(yearlyTotals) {
    const years = Object.keys(yearlyTotals).map(Number).sort();
    const values = years.map(y => yearlyTotals[y]);

    const n = years.length;
    const sumX = years.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = years.reduce((sum, year, i) => sum + year * values[i], 0);
    const sumX2 = years.reduce((sum, year) => sum + year * year, 0);

    // y = mx + b (slope and intercept)
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept, years, values };
}

/**
 * Generate monthly projections extending to target year
 * Incorporates the 165,740 kWh reduction target over 2023-2030
 */
function generateProjections(actualData, targetYear = 2030) {
    const { yearly_totals, monthly_data } = actualData;

    // Calculate historical trend
    const trend = calculateTrend(yearly_totals);
    const lastYear = Math.max(...trend.years);
    const lastYearTotal = yearly_totals[lastYear];

    // Target reduction parameters
    const REDUCTION_START_YEAR = 2023;
    const REDUCTION_END_YEAR = 2030;
    const TOTAL_REDUCTION_KWH = 165740; // 0.16574 GWh
    const reductionYears = REDUCTION_END_YEAR - REDUCTION_START_YEAR;
    const annualReductionTarget = TOTAL_REDUCTION_KWH / reductionYears;

    // Calculate average monthly distribution from last complete year
    const lastYearMonthly = monthly_data[lastYear];
    const totalLastYear = lastYearMonthly.reduce((a, b) => a + b, 0);
    const monthlyDistribution = lastYearMonthly.map(m => m / totalLastYear);

    const projections = {};

    // Start projecting from the year after the last historical year
    for (let year = lastYear + 1; year <= targetYear; year++) {
        // Calculate projected annual total
        let yearTotal;

        if (year >= REDUCTION_START_YEAR && year <= REDUCTION_END_YEAR) {
            // Apply reduction target
            const yearsIntoReduction = year - REDUCTION_START_YEAR;
            const cumulativeReduction = annualReductionTarget * yearsIntoReduction;
            const baseline2023 = yearly_totals[REDUCTION_START_YEAR] || lastYearTotal;
            yearTotal = baseline2023 - cumulativeReduction;
        } else if (year > REDUCTION_END_YEAR) {
            // Maintain the final reduced level
            const baseline2023 = yearly_totals[REDUCTION_START_YEAR] || lastYearTotal;
            yearTotal = baseline2023 - TOTAL_REDUCTION_KWH;
        } else {
            // Use linear trend for years before reduction period
            yearTotal = trend.slope * year + trend.intercept;
        }

        // Ensure non-negative
        yearTotal = Math.max(0, yearTotal);

        // Distribute to months based on historical pattern
        for (let month = 1; month <= 12; month++) {
            const monthValue = yearTotal * monthlyDistribution[month - 1];
            const dateKey = `${year}-${String(month).padStart(2, '0')}`;
            projections[dateKey] = Math.round(monthValue);
        }
    }

    return projections;
}

/**
 * Get projection summary by year
 */
function getProjectionSummary(projections) {
    const summary = {};

    Object.keys(projections).forEach(dateKey => {
        const year = dateKey.split('-')[0];
        if (!summary[year]) {
            summary[year] = 0;
        }
        summary[year] += projections[dateKey];
    });

    return summary;
}

module.exports = {
    calculateTrend,
    generateProjections,
    getProjectionSummary
};

const fs = require('fs');
const path = require('path');

const actualDataPath = path.join(__dirname, '..', 'actual_data.json');
const actualData = JSON.parse(fs.readFileSync(actualDataPath, 'utf-8'));

function calculateTrend(yearlyTotals) {
    const years = Object.keys(yearlyTotals).map(Number).sort();
    const values = years.map(y => yearlyTotals[y]);
    const n = years.length;
    const sumX = years.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = years.reduce((sum, year, i) => sum + year * values[i], 0);
    const sumX2 = years.reduce((sum, year) => sum + year * year, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    return { slope, intercept, years, values };
}

function generateProjections(actualData, targetYear = 2030) {
    const { yearly_totals, monthly_data } = actualData;
    const trend = calculateTrend(yearly_totals);
    const lastYear = Math.max(...trend.years);
    const lastYearTotal = yearly_totals[lastYear];

    const REDUCTION_START_YEAR = 2023;
    const REDUCTION_END_YEAR = 2030;
    const TOTAL_REDUCTION_KWH = 165740;
    const reductionYears = REDUCTION_END_YEAR - REDUCTION_START_YEAR;
    const annualReductionTarget = TOTAL_REDUCTION_KWH / reductionYears;

    const distributionYear = 2024;
    const distributionMonthly = monthly_data[distributionYear];
    const totalDistributionYear = distributionMonthly.reduce((a, b) => a + b, 0);
    const monthlyDistribution = distributionMonthly.map(m => m / totalDistributionYear);

    const projections = {};

    for (let year = lastYear + 1; year <= targetYear; year++) {
        let yearTotal;

        if (year >= REDUCTION_START_YEAR && year <= REDUCTION_END_YEAR) {
            const yearsIntoReduction = year - REDUCTION_START_YEAR;
            const cumulativeReduction = annualReductionTarget * yearsIntoReduction;
            const baseline2023 = yearly_totals[REDUCTION_START_YEAR] || lastYearTotal;
            yearTotal = baseline2023 - cumulativeReduction;
        } else if (year > REDUCTION_END_YEAR) {
            const baseline2023 = yearly_totals[REDUCTION_START_YEAR] || lastYearTotal;
            yearTotal = baseline2023 - TOTAL_REDUCTION_KWH;
        } else {
            yearTotal = trend.slope * year + trend.intercept;
        }

        yearTotal = Math.max(0, yearTotal);

        for (let month = 1; month <= 12; month++) {
            const monthValue = yearTotal * monthlyDistribution[month - 1];
            const dateKey = `${year}-${String(month).padStart(2, '0')}`;
            projections[dateKey] = Math.round(monthValue);
        }
    }

    return projections;
}

const projections = generateProjections(actualData, 2030);
const outputPath = path.join(__dirname, '..', 'projections.json');
fs.writeFileSync(outputPath, JSON.stringify(projections, null, 2), 'utf-8');

console.log(`✅ Projections generated: ${outputPath}`);
console.log(`📊 Total entries: ${Object.keys(projections).length}`);
console.log(`📅 Range: ${Object.keys(projections).sort()[0]} to ${Object.keys(projections).sort().pop()}`);

const yearSummary = {};
Object.keys(projections).forEach(dateKey => {
    const year = dateKey.split('-')[0];
    if (!yearSummary[year]) yearSummary[year] = 0;
    yearSummary[year] += projections[dateKey];
});

console.log('\n📈 Projected Annual Totals:');
Object.keys(yearSummary).sort().forEach(year => {
    console.log(`  ${year}: ${Math.round(yearSummary[year]).toLocaleString()} kWh`);
});

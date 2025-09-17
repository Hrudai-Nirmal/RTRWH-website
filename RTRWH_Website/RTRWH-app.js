// RTRWH Feasibility Calculator JavaScript

(function() {
    'use strict';

    // Application state
    const appState = {
        isCalculating: false,
        results: null,
        charts: {
            waterBalance: null,
            costAnalysis: null
        }
    };

    // RTRWH Calculator Class
    class RTRWHCalculator {
        constructor(inputs) {
            this.inputs = inputs;
            this.results = {};
        }

        calculateAll() {
            // Basic calculations
            this.calculateCatchmentArea();
            this.calculateRunoffCoefficient();
            this.calculateWaterDemand();
            this.calculateRainwaterYield();
            this.calculateTankSize();
            this.calculateWaterSavings();
            this.calculateEconomics();
            this.calculateFeasibilityScore();
            this.generateRecommendations();
            this.generateTechnicalSpecs();

            return this.results;
        }

        calculateCatchmentArea() {
            this.results.catchmentArea = this.inputs.buildingLength * this.inputs.buildingWidth;
        }

        calculateRunoffCoefficient() {
            this.results.runoffCoefficient = this.inputs.roofType * this.inputs.roofCondition;
        }

        calculateWaterDemand() {
            this.results.dailyWaterDemand = this.inputs.occupants * this.inputs.dailyWater;
            this.results.annualWaterDemand = this.results.dailyWaterDemand * 365;
        }

        calculateRainwaterYield() {
            // Annual rainwater yield calculation
            // Yield = Catchment Area (m²) × Runoff Coefficient × Annual Rainfall (mm) × Filter Efficiency
            const yieldBeforeFilter = this.results.catchmentArea * 
                                    this.results.runoffCoefficient * 
                                    (this.inputs.annualRainfall / 1000); // Convert mm to meters
            
            this.results.annualRainwaterYield = yieldBeforeFilter * 1000 * (this.inputs.filterEfficiency / 100); // Convert to liters
            this.results.effectiveYield = Math.max(0, this.results.annualRainwaterYield - this.inputs.firstFlush * this.inputs.rainyDays);
        }

        calculateTankSize() {
            // Recommended tank size: minimum of 5% of annual yield, 5% of annual demand, or max feasible capacity
            const fivePercentYield = this.results.effectiveYield * 0.05;
            const fivePercentDemand = this.results.annualWaterDemand * 0.05;
            
            this.results.recommendedTankSize = Math.min(
                fivePercentYield,
                fivePercentDemand,
                this.inputs.maxTankCapacity
            );

            // Storage efficiency based on tank size and demand pattern
            const drySeasonDemand = this.results.dailyWaterDemand * this.inputs.drySeasonDays;
            this.results.storageEfficiency = Math.min(100, (this.results.recommendedTankSize / drySeasonDemand) * 100);
        }

        calculateWaterSavings() {
            // Annual water savings = minimum of (annual yield, annual demand, tank capacity × turnover rate)
            const turnoverRate = 4; // Assuming tank turns over 4 times per year
            const tankCapacityAnnual = this.results.recommendedTankSize * turnoverRate;
            
            this.results.annualWaterSavings = Math.min(
                this.results.effectiveYield,
                this.results.annualWaterDemand,
                tankCapacityAnnual
            );

            // Water self-sufficiency percentage
            this.results.selfSufficiency = Math.min(100, (this.results.annualWaterSavings / this.results.annualWaterDemand) * 100);
        }

        calculateEconomics() {
            // Annual cost savings
            this.results.annualCostSavings = this.results.annualWaterSavings * this.inputs.waterCost;
            
            // Net annual savings (after maintenance)
            this.results.netAnnualSavings = Math.max(0, this.results.annualCostSavings - this.inputs.maintenanceCost);
            
            // Payback period
            if (this.results.netAnnualSavings > 0) {
                this.results.paybackPeriod = this.inputs.systemCost / this.results.netAnnualSavings;
            } else {
                this.results.paybackPeriod = Infinity;
            }

            // Total savings over system life
            this.results.totalLifetimeSavings = (this.results.annualCostSavings * this.inputs.systemLife) - 
                                              (this.inputs.maintenanceCost * this.inputs.systemLife);
            
            // Net present value (simple calculation with 8% discount rate)
            const discountRate = 0.08;
            this.results.npv = -this.inputs.systemCost;
            for (let year = 1; year <= this.inputs.systemLife; year++) {
                this.results.npv += this.results.netAnnualSavings / Math.pow(1 + discountRate, year);
            }
        }

        calculateFeasibilityScore() {
            let score = 0;
            let maxScore = 100;

            // Payback period scoring (30 points max)
            if (this.results.paybackPeriod <= 5) score += 30;
            else if (this.results.paybackPeriod <= 8) score += 25;
            else if (this.results.paybackPeriod <= 12) score += 20;
            else if (this.results.paybackPeriod <= 15) score += 10;

            // Water availability scoring (25 points max)
            const yieldToDemandRatio = this.results.effectiveYield / this.results.annualWaterDemand;
            if (yieldToDemandRatio >= 0.8) score += 25;
            else if (yieldToDemandRatio >= 0.6) score += 20;
            else if (yieldToDemandRatio >= 0.4) score += 15;
            else if (yieldToDemandRatio >= 0.2) score += 10;

            // Storage efficiency scoring (20 points max)
            if (this.results.storageEfficiency >= 80) score += 20;
            else if (this.results.storageEfficiency >= 60) score += 15;
            else if (this.results.storageEfficiency >= 40) score += 10;
            else if (this.results.storageEfficiency >= 20) score += 5;

            // Site conditions scoring (15 points max)
            const soilFactor = this.inputs.soilType;
            if (soilFactor >= 0.8) score += 15;
            else if (soilFactor >= 0.6) score += 12;
            else if (soilFactor >= 0.4) score += 8;
            else score += 4;

            // Economic viability scoring (10 points max)
            if (this.results.npv > 0) score += 10;
            else if (this.results.npv > -this.inputs.systemCost * 0.2) score += 5;

            this.results.feasibilityScore = score;

            // Determine feasibility status
            if (score >= 80) {
                this.results.feasibilityStatus = 'Highly Feasible';
                this.results.feasibilityClass = 'status--highly-feasible';
            } else if (score >= 60) {
                this.results.feasibilityStatus = 'Feasible';
                this.results.feasibilityClass = 'status--feasible';
            } else {
                this.results.feasibilityStatus = 'Not Feasible';
                this.results.feasibilityClass = 'status--not-feasible';
            }
        }

        generateRecommendations() {
            this.results.recommendations = [];

            if (this.results.paybackPeriod > 10) {
                this.results.recommendations.push({
                    icon: '💰',
                    text: 'Consider reducing system cost or exploring government subsidies to improve payback period.'
                });
            }

            if (this.results.selfSufficiency < 50) {
                this.results.recommendations.push({
                    icon: '🏠',
                    text: 'Increase catchment area or improve roof efficiency to enhance water collection.'
                });
            }

            if (this.results.storageEfficiency < 60) {
                this.results.recommendations.push({
                    icon: '🪣',
                    text: 'Consider increasing tank capacity for better water security during dry periods.'
                });
            }

            if (this.inputs.soilType < 0.6) {
                this.results.recommendations.push({
                    icon: '🌱',
                    text: 'Implement soil improvement measures or consider alternative recharge methods for better percolation.'
                });
            }

            if (this.inputs.filterEfficiency < 90) {
                this.results.recommendations.push({
                    icon: '🔧',
                    text: 'Upgrade filtration system to improve water quality and system efficiency.'
                });
            }

            if (this.results.recommendations.length === 0) {
                this.results.recommendations.push({
                    icon: '✅',
                    text: 'Your RTRWH system design parameters are well-optimized for your requirements.'
                });
            }
        }

        generateTechnicalSpecs() {
            this.results.technicalSpecs = [
                {
                    label: 'Catchment Area',
                    value: `${this.results.catchmentArea.toFixed(1)} m²`
                },
                {
                    label: 'Runoff Coefficient',
                    value: this.results.runoffCoefficient.toFixed(3)
                },
                {
                    label: 'Recommended Tank Size',
                    value: `${Math.round(this.results.recommendedTankSize).toLocaleString()} L`
                },
                {
                    label: 'First Flush Diverter',
                    value: `${this.inputs.firstFlush} L per downpipe`
                },
                {
                    label: 'Filter Type Required',
                    value: `${this.inputs.filterEfficiency}% efficiency`
                },
                {
                    label: 'Pipe Diameter (Recommended)',
                    value: this.results.catchmentArea > 200 ? '150mm' : '100mm'
                },
                {
                    label: 'Pump Capacity (if needed)',
                    value: `${Math.ceil(this.results.dailyWaterDemand / 4)} L/hr`
                },
                {
                    label: 'Overflow Management',
                    value: 'Required for excess water'
                }
            ];
        }
    }

    // Form validation
    function validateForm(formData) {
        const errors = [];

        if (!formData.location?.trim()) {
            errors.push('Location is required');
        }

        if (!formData.occupants || formData.occupants < 1) {
            errors.push('Number of occupants must be at least 1');
        }

        if (!formData.annualRainfall || formData.annualRainfall < 100) {
            errors.push('Annual rainfall must be at least 100mm');
        }

        if (!formData.buildingLength || formData.buildingLength < 5) {
            errors.push('Building length must be at least 5 meters');
        }

        if (!formData.buildingWidth || formData.buildingWidth < 5) {
            errors.push('Building width must be at least 5 meters');
        }

        if (!formData.maxTankCapacity || formData.maxTankCapacity < 1000) {
            errors.push('Tank capacity must be at least 1000 liters');
        }

        if (!formData.systemCost || formData.systemCost < 10000) {
            errors.push('System cost must be at least ₹10,000');
        }

        return errors;
    }

    // Display results
    function displayResults(results) {
        const resultsSection = document.getElementById('resultsSection');
        
        // Show results section
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth' });

        // Update key metrics
        document.getElementById('feasibilityStatus').textContent = results.feasibilityStatus;
        document.getElementById('feasibilityStatus').className = `metric-card__value ${results.feasibilityClass}`;
        
        document.getElementById('paybackPeriod').textContent = 
            results.paybackPeriod === Infinity ? 'Not viable' : `${results.paybackPeriod.toFixed(1)} years`;
        
        document.getElementById('annualSavings').textContent = `₹${results.annualCostSavings.toFixed(0).toLocaleString()}`;
        document.getElementById('selfSufficiency').textContent = `${results.selfSufficiency.toFixed(1)}%`;

        // Update detailed results table
        updateResultsTable(results);

        // Generate charts
        generateCharts(results);

        // Update recommendations
        updateRecommendations(results.recommendations);

        // Update technical specifications
        updateTechnicalSpecs(results.technicalSpecs);
    }

    function updateResultsTable(results) {
        const tableBody = document.getElementById('resultsTableBody');
        
        const tableData = [
            { label: 'Catchment Area', value: `${results.catchmentArea.toFixed(1)} m²` },
            { label: 'Effective Runoff Coefficient', value: results.runoffCoefficient.toFixed(3) },
            { label: 'Annual Rainwater Yield', value: `${Math.round(results.annualRainwaterYield).toLocaleString()} L` },
            { label: 'Effective Yield (after first flush)', value: `${Math.round(results.effectiveYield).toLocaleString()} L` },
            { label: 'Annual Water Demand', value: `${Math.round(results.annualWaterDemand).toLocaleString()} L` },
            { label: 'Recommended Tank Size', value: `${Math.round(results.recommendedTankSize).toLocaleString()} L` },
            { label: 'Annual Water Savings', value: `${Math.round(results.annualWaterSavings).toLocaleString()} L` },
            { label: 'Annual Cost Savings', value: `₹${results.annualCostSavings.toFixed(0).toLocaleString()}` },
            { label: 'Net Annual Savings', value: `₹${results.netAnnualSavings.toFixed(0).toLocaleString()}` },
            { label: 'Total Lifetime Savings', value: `₹${results.totalLifetimeSavings.toFixed(0).toLocaleString()}` },
            { label: 'Net Present Value', value: `₹${results.npv.toFixed(0).toLocaleString()}` },
            { label: 'Storage Efficiency', value: `${results.storageEfficiency.toFixed(1)}%` },
            { label: 'Feasibility Score', value: `${results.feasibilityScore}/100` }
        ];

        tableBody.innerHTML = tableData.map(row => `
            <tr>
                <td class="label-cell">${row.label}</td>
                <td class="value-cell">${row.value}</td>
            </tr>
        `).join('');
    }

    function generateCharts(results) {
        // Destroy existing charts
        if (appState.charts.waterBalance) {
            appState.charts.waterBalance.destroy();
        }
        if (appState.charts.costAnalysis) {
            appState.charts.costAnalysis.destroy();
        }

        // Water Balance Chart
        const waterBalanceCtx = document.getElementById('waterBalanceChart');
        appState.charts.waterBalance = new Chart(waterBalanceCtx, {
            type: 'doughnut',
            data: {
                labels: ['Water Savings', 'Remaining Demand', 'Excess Yield'],
                datasets: [{
                    data: [
                        results.annualWaterSavings,
                        Math.max(0, results.annualWaterDemand - results.annualWaterSavings),
                        Math.max(0, results.effectiveYield - results.annualWaterSavings)
                    ],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.parsed;
                                return `${context.label}: ${Math.round(value).toLocaleString()} L`;
                            }
                        }
                    }
                }
            }
        });

        // Cost Analysis Chart
        const costAnalysisCtx = document.getElementById('costAnalysisChart');
        const years = Array.from({length: Math.min(15, Math.ceil(results.paybackPeriod) + 2)}, (_, i) => i);
        const cumulativeSavings = years.map(year => {
            if (year === 0) return -results.inputs?.systemCost || 0;
            return -results.inputs?.systemCost + (results.netAnnualSavings * year);
        });

        appState.charts.costAnalysis = new Chart(costAnalysisCtx, {
            type: 'line',
            data: {
                labels: years,
                datasets: [{
                    label: 'Cumulative Savings (₹)',
                    data: cumulativeSavings,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#1FB8CD',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Years'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Amount (₹)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Year ${context.label}: ₹${context.parsed.y.toLocaleString()}`;
                            }
                        }
                    }
                }
            }
        });
    }

    function updateRecommendations(recommendations) {
        const recommendationsList = document.getElementById('recommendationsList');
        
        recommendationsList.innerHTML = recommendations.map(rec => `
            <div class="recommendation-item">
                <div class="recommendation-icon">${rec.icon}</div>
                <div class="recommendation-text">${rec.text}</div>
            </div>
        `).join('');
    }

    function updateTechnicalSpecs(specs) {
        const specsContainer = document.getElementById('technicalSpecs');
        
        specsContainer.innerHTML = specs.map(spec => `
            <div class="spec-item">
                <div class="spec-label">${spec.label}</div>
                <div class="spec-value">${spec.value}</div>
            </div>
        `).join('');
    }

    // Event handlers
    function handleFormSubmit(event) {
        event.preventDefault();
        
        if (appState.isCalculating) return;

        const formData = new FormData(event.target);
        const inputs = {
            location: formData.get('location'),
            occupants: parseInt(formData.get('occupants')),
            dailyWater: parseFloat(formData.get('dailyWater')),
            annualRainfall: parseFloat(formData.get('annualRainfall')),
            rainfallIntensity: parseFloat(formData.get('rainfallIntensity')),
            drySeasonDays: parseInt(formData.get('drySeasonDays')),
            rainyDays: parseInt(formData.get('rainyDays')),
            buildingLength: parseFloat(formData.get('buildingLength')),
            buildingWidth: parseFloat(formData.get('buildingWidth')),
            roofType: parseFloat(formData.get('roofType')),
            roofCondition: parseFloat(formData.get('roofCondition')),
            filterEfficiency: parseFloat(formData.get('filterEfficiency')),
            firstFlush: parseFloat(formData.get('firstFlush')),
            tankType: formData.get('tankType'),
            maxTankCapacity: parseFloat(formData.get('maxTankCapacity')),
            waterCost: parseFloat(formData.get('waterCost')),
            systemCost: parseFloat(formData.get('systemCost')),
            maintenanceCost: parseFloat(formData.get('maintenanceCost')),
            systemLife: parseInt(formData.get('systemLife')),
            borewellDistance: parseFloat(formData.get('borewellDistance')) || 0,
            groundwaterLevel: parseFloat(formData.get('groundwaterLevel')) || 0,
            soilType: parseFloat(formData.get('soilType'))
        };

        // Validate form
        const errors = validateForm(inputs);
        if (errors.length > 0) {
            alert('Please correct the following errors:\n\n' + errors.join('\n'));
            return;
        }

        // Show loading state
        showLoading(true);

        // Simulate processing time
        setTimeout(() => {
            try {
                const calculator = new RTRWHCalculator(inputs);
                const results = calculator.calculateAll();
                results.inputs = inputs; // Store inputs for reference
                
                appState.results = results;
                displayResults(results);
                
                showLoading(false);
            } catch (error) {
                console.error('Calculation error:', error);
                alert('An error occurred during calculation. Please check your inputs and try again.');
                showLoading(false);
            }
        }, 1500);
    }

    function showLoading(show) {
        appState.isCalculating = show;
        const btn = document.getElementById('calculateBtn');
        const spinner = btn.querySelector('.loading-spinner');
        const text = btn.querySelector('.btn-text');
        
        if (show) {
            btn.disabled = true;
            spinner.classList.remove('hidden');
            text.textContent = 'Calculating...';
        } else {
            btn.disabled = false;
            spinner.classList.add('hidden');
            text.textContent = 'Calculate Feasibility';
        }
    }

    function handleRecalculate() {
        document.getElementById('resultsSection').classList.add('hidden');
        document.getElementById('rtrwhForm').scrollIntoView({ behavior: 'smooth' });
    }

    // Initialize application
    function initializeApp() {
        console.log('Initializing RTRWH Feasibility Calculator...');
        
        // Set up form submission
        const form = document.getElementById('rtrwhForm');
        form.addEventListener('submit', handleFormSubmit);
        
        // Set up recalculate button
        const recalculateBtn = document.getElementById('recalculateBtn');
        recalculateBtn.addEventListener('click', handleRecalculate);
        
        console.log('RTRWH Calculator initialized successfully');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
    } else {
        initializeApp();
    }

    // Export for testing
    window.RTRWHApp = {
        appState,
        RTRWHCalculator,
        validateForm,
        displayResults
    };

})();
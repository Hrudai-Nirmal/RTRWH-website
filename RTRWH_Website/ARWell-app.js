// AR Well Setup Request Application

(function() {
    'use strict';

    // Application data from provided JSON
    const appData = {
        soilTypes: [
            {name: "Sandy Soil", value: "sandy", suitability: "Excellent for recharge"},
            {name: "Clay Soil", value: "clay", suitability: "Good with proper design"},
            {name: "Rocky Soil", value: "rocky", suitability: "Moderate, may need blasting"},
            {name: "Mixed Soil", value: "mixed", suitability: "Good overall"},
            {name: "Unknown", value: "unknown", suitability: "Site assessment needed"}
        ],
        rechargeCapacity: [
            {label: "Small (<1000L/day)", value: "small", costRange: "₹50,000-₹1,00,000"},
            {label: "Medium (1000-5000L/day)", value: "medium", costRange: "₹1,00,000-₹2,50,000"},
            {label: "Large (5000-10000L/day)", value: "large", costRange: "₹2,50,000-₹5,00,000"},
            {label: "Extra Large (>10000L/day)", value: "xlarge", costRange: "₹5,00,000+"}
        ],
        operators: [
            {name: "Podar Borewell Services", phone: "+91-9448570684", location: "Ahmedabad & Gujarat", services: "Site Assessment, Drilling, Maintenance"},
            {name: "Groundwater Solutions", phone: "+91-9341222251", location: "Bangalore & Karnataka", services: "Design, Construction, Permits"},
            {name: "Aquifer Recharge Specialists", phone: "+91-9986922193", location: "Delhi NCR", services: "Feasibility Study, Installation, Monitoring"},
            {name: "Water Recharge India", phone: "+91-9742423145", location: "Mumbai & Maharashtra", services: "Consultation, Implementation, Training"}
        ],
        budgetRanges: [
            {label: "Budget (<₹50,000)", value: "budget"},
            {label: "Standard (₹50,000-₹1,00,000)", value: "standard"},
            {label: "Premium (₹1,00,000-₹2,00,000)", value: "premium"},
            {label: "Large Scale (₹2,00,000-₹5,00,000)", value: "large"},
            {label: "Industrial (>₹5,00,000)", value: "industrial"}
        ]
    };

    // AR Well Site Suitability Calculator
    class ARWellSuitabilityCalculator {
        constructor(formData) {
            this.formData = formData;
        }

        calculateSuitability() {
            const results = {
                soilSuitability: this.getSoilSuitability(),
                costEstimate: this.getCostEstimate(),
                regulatoryStatus: this.getRegulatoryStatus()
            };
            return results;
        }

        getSoilSuitability() {
            const soilType = this.formData.soilType;
            const soilData = appData.soilTypes.find(s => s.value === soilType);
            return soilData ? soilData.suitability : 'Site assessment needed';
        }

        getCostEstimate() {
            const capacity = this.formData.rechargeCapacity;
            const capacityData = appData.rechargeCapacity.find(c => c.value === capacity);
            return capacityData ? capacityData.costRange : 'Assessment required';
        }

        getRegulatoryStatus() {
            const permissions = this.formData.permissions || [];
            const nocRequired = permissions.includes('noc_required');
            const envClearance = permissions.includes('env_clearance');
            
            if (nocRequired && envClearance) {
                return 'Multiple approvals required';
            } else if (nocRequired || envClearance) {
                return 'Regulatory approval needed';
            } else {
                return 'Standard permissions only';
            }
        }
    }

    // Form Validation Class
    class FormValidator {
        constructor() {
            this.requiredFields = [
                'ownerName', 'contactNumber', 'emailAddress', 'propertyAddress', 
                'plotSize', 'currentWaterSource', 'soilType', 'topography',
                'rechargeCapacity', 'wellDepthRange', 'rechargeWaterSource',
                'waterQuality', 'constructionMethod', 'wellDiameter', 
                'filterMedia', 'budgetRange', 'fundingSource', 'timeline'
            ];
        }

        validateForm() {
            const errors = [];

            this.requiredFields.forEach(fieldName => {
                const field = document.getElementById(fieldName);
                if (!field || !field.value.trim()) {
                    const label = document.querySelector(`label[for="${fieldName}"]`)?.textContent || fieldName;
                    errors.push(`${label} is required`);
                }
            });

            // Email validation
            const email = document.getElementById('emailAddress')?.value;
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errors.push('Please enter a valid email address');
            }

            // Phone validation
            const phone = document.getElementById('contactNumber')?.value;
            if (phone && !/^(\+91[-\s]?)?[0-9]{10}$/.test(phone.replace(/[-\s]/g, ''))) {
                errors.push('Please enter a valid phone number');
            }

            // Plot size validation
            const plotSize = parseInt(document.getElementById('plotSize')?.value);
            if (plotSize && plotSize < 100) {
                errors.push('Plot size should be at least 100 square meters');
            }

            // Septic distance validation
            const septicDistance = parseInt(document.getElementById('septicDistance')?.value);
            if (septicDistance && septicDistance < 10) {
                errors.push('Distance to septic system should be at least 10 meters for safety');
            }

            return errors;
        }
    }

    // Initialize application
    function initializeApp() {
        console.log('Initializing AR Well Setup Application...');
        
        // Setup back button
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const confirmed = confirm('Are you sure you want to go back to the dashboard? Any unsaved changes will be lost.');
                if (confirmed) {
                    // In a real app: window.location.href = 'index.html';
                    alert('Navigating back to dashboard...\n\n(In a real application, this would redirect to index.html)');
                }
            });
        }

        // Setup operator modal
        const callOperatorBtn = document.getElementById('callOperatorBtn');
        const operatorModal = document.getElementById('operatorModal');
        const operatorModalClose = document.getElementById('operatorModalClose');
        
        if (callOperatorBtn && operatorModal) {
            callOperatorBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Call operator button clicked');
                populateOperatorsList();
                operatorModal.classList.remove('hidden');
                operatorModal.style.display = 'flex';
            });
        }

        if (operatorModalClose) {
            operatorModalClose.addEventListener('click', function(e) {
                e.preventDefault();
                closeOperatorModal();
            });
        }

        // Close modal when clicking backdrop
        if (operatorModal) {
            const backdrop = operatorModal.querySelector('.modal-backdrop');
            if (backdrop) {
                backdrop.addEventListener('click', function(e) {
                    if (e.target === backdrop) {
                        closeOperatorModal();
                    }
                });
            }
        }

        // Setup calculate suitability button
        const calculateBtn = document.getElementById('calculateSuitabilityBtn');
        if (calculateBtn) {
            calculateBtn.addEventListener('click', function(e) {
                e.preventDefault();
                calculateSiteSuitability();
            });
        }

        // Setup form submission
        const form = document.getElementById('arWellForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                handleFormSubmission();
            });
        }

        // Close modal with Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && operatorModal && !operatorModal.classList.contains('hidden')) {
                closeOperatorModal();
            }
        });

        console.log('AR Well Application initialized successfully');
    }

    function closeOperatorModal() {
        const operatorModal = document.getElementById('operatorModal');
        if (operatorModal) {
            operatorModal.classList.add('hidden');
            operatorModal.style.display = 'none';
        }
    }

    function populateOperatorsList() {
        const operatorsList = document.getElementById('operatorsList');
        if (!operatorsList) return;

        operatorsList.innerHTML = appData.operators.map(operator => `
            <div class="operator-card">
                <div class="operator-header">
                    <div>
                        <h4 class="operator-name">${operator.name}</h4>
                        <p class="operator-location">📍 ${operator.location}</p>
                    </div>
                    <div class="operator-contact">
                        <a href="tel:${operator.phone}" class="contact-btn contact-btn--phone">📞 Call</a>
                        <a href="https://wa.me/${operator.phone.replace(/[^0-9]/g, '')}" target="_blank" class="contact-btn contact-btn--whatsapp">💬 WhatsApp</a>
                    </div>
                </div>
                <div class="operator-services">
                    <div class="services-title">Services Offered:</div>
                    <div class="services-list">
                        ${operator.services.split(', ').map(service => `<span class="service-tag">${service}</span>`).join('')}
                    </div>
                </div>
            </div>
        `).join('');
    }

    function calculateSiteSuitability() {
        console.log('Calculating site suitability');
        
        const form = document.getElementById('arWellForm');
        if (!form) return;

        const formData = getFormData(form);
        
        // Check if basic required fields are filled
        if (!formData.soilType || !formData.rechargeCapacity) {
            alert('Please fill in at least the Soil Type and Recharge Capacity fields to calculate site suitability.');
            return;
        }

        // Calculate suitability
        const calculator = new ARWellSuitabilityCalculator(formData);
        const results = calculator.calculateSuitability();

        console.log('Suitability results:', results);

        // Display results
        displayPreliminaryResults(results);
    }

    function displayPreliminaryResults(results) {
        console.log('Displaying preliminary results');
        const preliminaryResults = document.getElementById('preliminaryResults');
        const soilSuitability = document.getElementById('soilSuitability');
        const costEstimate = document.getElementById('costEstimate');
        const regulatoryStatus = document.getElementById('regulatoryStatus');

        if (preliminaryResults) {
            preliminaryResults.classList.remove('hidden');
            // Smooth scroll to results
            setTimeout(() => {
                preliminaryResults.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }, 100);
        }

        if (soilSuitability) {
            soilSuitability.textContent = results.soilSuitability;
            soilSuitability.className = `assessment-value ${getStatusClass(results.soilSuitability)}`;
        }

        if (costEstimate) {
            costEstimate.textContent = results.costEstimate;
        }

        if (regulatoryStatus) {
            regulatoryStatus.textContent = results.regulatoryStatus;
        }
    }

    function getStatusClass(suitability) {
        if (suitability.includes('Excellent')) return 'status--highly-feasible';
        if (suitability.includes('Good')) return 'status--feasible';
        if (suitability.includes('Moderate')) return 'status--warning';
        return 'status--not-feasible';
    }

    function getFormData(form) {
        const formData = new FormData(form);
        const formObj = {};
        
        // Convert FormData to object
        for (let [key, value] of formData.entries()) {
            if (formObj[key]) {
                if (Array.isArray(formObj[key])) {
                    formObj[key].push(value);
                } else {
                    formObj[key] = [formObj[key], value];
                }
            } else {
                formObj[key] = value;
            }
        }

        // Get checkbox values
        formObj.permissions = Array.from(document.querySelectorAll('input[name="permissions"]:checked')).map(cb => cb.value);
        formObj.existingStructures = Array.from(document.querySelectorAll('input[name="existingStructures"]:checked')).map(cb => cb.value);
        formObj.monitoringEquipment = Array.from(document.querySelectorAll('input[name="monitoringEquipment"]:checked')).map(cb => cb.value);

        return formObj;
    }

    function handleFormSubmission() {
        console.log('Form submitted');
        
        const form = document.getElementById('arWellForm');
        if (!form) return;

        // Validate form
        const validator = new FormValidator();
        const errors = validator.validateForm();
        
        if (errors.length > 0) {
            showValidationErrors(errors);
            return;
        }

        // Get form data
        const formData = getFormData(form);

        // Show success message with detailed confirmation
        showSuccessMessage(formData);
        
        // Reset form
        resetForm(form);
    }

    function showValidationErrors(errors) {
        const errorMessage = 'Please correct the following errors:\n\n' + errors.join('\n');
        alert(errorMessage);
        
        // Focus on first error field - simplified
        const firstField = document.querySelector('.form-control:invalid, .form-control[required]:not([value])');
        if (firstField) {
            firstField.focus();
            firstField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    function showSuccessMessage(formData) {
        const capacityLabel = getCapacityLabel(formData.rechargeCapacity);
        const budgetLabel = getBudgetLabel(formData.budgetRange);
        const timelineLabel = getTimelineLabel(formData.timeline);
        const soilTypeLabel = getSoilTypeLabel(formData.soilType);

        const message = `Thank you, ${formData.ownerName}!

Your AR Well setup request has been submitted successfully.

Request Summary:
• Location: ${formData.propertyAddress}
• Capacity: ${capacityLabel}
• Budget: ${budgetLabel}
• Timeline: ${timelineLabel}
• Soil Type: ${soilTypeLabel}

Next Steps:
1. Our technical team will contact you within 24-48 hours
2. Site assessment will be scheduled at your convenience  
3. Detailed feasibility report will be provided
4. Installation timeline will be finalized

For immediate assistance, please use the "Call Local Operator" button above.

Reference ID: AR${Date.now().toString().slice(-6)}`;

        alert(message);
    }

    function getCapacityLabel(value) {
        const capacity = appData.rechargeCapacity.find(c => c.value === value);
        return capacity ? capacity.label : value;
    }

    function getBudgetLabel(value) {
        const budget = appData.budgetRanges.find(b => b.value === value);
        return budget ? budget.label : value;
    }

    function getTimelineLabel(value) {
        const timelineMap = {
            '1_month': '1 month',
            '2_3_months': '2-3 months', 
            '3_6_months': '3-6 months',
            '6_plus_months': 'More than 6 months'
        };
        return timelineMap[value] || value;
    }

    function getSoilTypeLabel(value) {
        const soilType = appData.soilTypes.find(s => s.value === value);
        return soilType ? soilType.name : value;
    }

    function resetForm(form) {
        if (form) {
            form.reset();
            
            // Hide preliminary results
            const preliminaryResults = document.getElementById('preliminaryResults');
            if (preliminaryResults) {
                preliminaryResults.classList.add('hidden');
            }
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Focus on first field
            const firstField = form.querySelector('input, select, textarea');
            if (firstField) {
                setTimeout(() => firstField.focus(), 500);
            }
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
    } else {
        initializeApp();
    }

    // Export for testing (if needed)
    window.ARWellApp = {
        ARWellSuitabilityCalculator,
        FormValidator,
        appData,
        initializeApp
    };

})();
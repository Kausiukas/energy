import React, { useState, useEffect } from 'react';

const TutorialOverlay = ({ isActive, onComplete, onDismiss }) => {
    const [currentStep, setCurrentStep] = useState(0);

    if (!isActive) return null;

    const steps = [
        {
            title: "Welcome to Litexpo Energy! ⚡",
            content: "This dashboard helps you track energy consumption, plan equipment upgrades, and visualize savings. Let's take a quick tour!",
            target: null, // Center screen
            position: "center"
        },
        {
            title: "Historical Data 📊",
            content: "Here you can see your actual energy consumption from previous years. Use this to understand your baseline usage.",
            target: "nav-history", // ID to target
            position: "bottom"
        },
        {
            title: "Future Projections 📈",
            content: "We project your future consumption based on historical trends. Dotted lines show what happens if you do nothing vs. if you upgrade.",
            target: "nav-projections",
            position: "bottom"
        },
        {
            title: "Equipment Manager 🛠️",
            content: "This is where the magic happens! Add your current equipment and define potential upgrades to see instant impact.",
            target: "nav-equipment",
            position: "bottom"
        },
        {
            title: "Potential Savings 💰",
            content: "See the financial and environmental impact of your upgrades here. We calculate ROI, CO2 reduction, and energy savings.",
            target: "nav-savings",
            position: "bottom"
        },
        {
            title: "Need Help? ❓",
            content: "Visit the new Help section anytime to find FAQs or restart this tutorial.",
            target: "nav-help",
            position: "bottom"
        }
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onComplete();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const step = steps[currentStep];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300">
            {/* Spotlight Effect (Simplified for now as a centered modal, can be enhanced to real spotlight later) */}
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative animate-fade-in-up mx-4">
                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg border-4 border-white">
                    {currentStep + 1}
                </div>

                <h3 className="text-xl font-bold text-gray-900 mt-4 mb-2 text-center">{step.title}</h3>
                <p className="text-gray-600 text-center mb-8 leading-relaxed">
                    {step.content}
                </p>

                <div className="flex justify-between items-center">
                    <button
                        onClick={onDismiss}
                        className="text-gray-400 hover:text-gray-600 text-sm font-medium"
                    >
                        Skip Tour
                    </button>

                    <div className="flex gap-3">
                        {currentStep > 0 && (
                            <button
                                onClick={handleBack}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
                            >
                                Back
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-md transition-transform transform hover:scale-105"
                        >
                            {currentStep === steps.length - 1 ? "Get Started 🚀" : "Next →"}
                        </button>
                    </div>
                </div>

                {/* Progress Dots */}
                <div className="flex justify-center gap-2 mt-6">
                    {steps.map((_, idx) => (
                        <div
                            key={idx}
                            className={`w-2 h-2 rounded-full transition-colors ${idx === currentStep ? 'bg-blue-600' : 'bg-gray-200'}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TutorialOverlay;

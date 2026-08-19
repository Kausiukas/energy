import React from 'react';

const HelpView = ({ onRestartTutorial }) => {
    const faqs = [
        {
            q: "How are savings calculated?",
            a: "Savings are calculated by comparing the energy consumption of your current equipment vs. the proposed upgrades. We then apply this efficiency gain (%) to your projected building consumption to estimate future savings."
        },
        {
            q: "Where does the historical data come from?",
            a: "Historical data is loaded from your actual energy meter readings (actual_data.json). This serves as the baseline for all our projections."
        },
        {
            q: "Can I export my equipment list?",
            a: "Yes! Go to the Equipment Management tab and click the 'CSV' or 'JSON' buttons to download your data. You can edit the CSV in Excel and import it back."
        },
        {
            q: "What do the dotted lines in the chart mean?",
            a: "Dotted lines represent future projections. The red line shows expected consumption if no changes are made (Business as Usual), while the green line shows consumption with your planned upgrades."
        }
    ];

    return (
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900">Help & Support</h2>
                <p className="text-gray-600 mt-2">Find answers to common questions or get in touch.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                {/* FAQs */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <span>📚</span> Frequently Asked Questions
                        </h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="p-6 hover:bg-gray-50 transition-colors">
                                <h4 className="font-medium text-gray-900 mb-2">{faq.q}</h4>
                                <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions & Support */}
                <div className="space-y-6">
                    {/* Tutorial Reset */}
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
                        <h3 className="text-xl font-bold mb-2">New to the Dashboard?</h3>
                        <p className="opacity-90 mb-6 text-sm">Restart the interactive tour to learn about all the features.</p>
                        <button
                            onClick={onRestartTutorial}
                            className="w-full bg-white text-blue-600 font-semibold py-3 rounded-lg hover:bg-blue-50 transition-colors shadow-sm"
                        >
                            Restart Tutorial 🚀
                        </button>
                    </div>

                    {/* Contact Support Placeholder */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <span>💬</span> Ask a Question
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Have a specific question about your energy data? Our support team is here to help.
                        </p>
                        <textarea
                            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                            rows="3"
                            placeholder="Type your question here..."
                        ></textarea>
                        <button className="w-full bg-gray-900 text-white font-medium py-2.5 rounded-lg hover:bg-gray-800 transition-colors">
                            Send Message
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpView;

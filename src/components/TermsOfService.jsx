import React from 'react';

const TermsOfService = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl max-w-2xl w-full p-8 relative shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">Terms of Service</h2>
        
        <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
          <p>Last updated: April 23, 2026</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">1. Acceptance of Terms</h3>
          <p>By using Spool Finder, you agree to follow and be bound by these Terms of Service.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">2. Use of the Service</h3>
          <p>You agree to use the service only for lawful purposes. You are responsible for all data you process through our tool.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">3. Disclaimer</h3>
          <p>Spool Finder is provided "as is" without any warranties of any kind. We do not guarantee the accuracy of data processed by the tool.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">4. Limitation of Liability</h3>
          <p>Spool Finder shall not be liable for any damages arising out of the use or inability to use the service.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">5. Governing Law</h3>
          <p>These terms shall be governed by and construed in accordance with the laws of the jurisdiction in which we operate.</p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;

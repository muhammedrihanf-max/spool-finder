import React from 'react';

const PrivacyPolicy = ({ onClose }) => {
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
        
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">Privacy Policy</h2>
        
        <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
          <p>Last updated: April 23, 2026</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">1. Information We Collect</h3>
          <p>We do not collect any personal information. Our tool operates entirely in your browser. Any data you upload (like Excel files) is processed locally and never sent to our servers.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">2. Cookies and Tracking</h3>
          <p>We use Google AdSense to serve ads. Google may use cookies to serve ads based on your prior visits to this or other websites. You can opt out of personalized advertising by visiting Ads Settings.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">3. Third Party Services</h3>
          <p>This site contains links to other sites. We are not responsible for the privacy practices or the content of such Web sites.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">4. Changes to This Policy</h3>
          <p>We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">5. Contact Us</h3>
          <p>If you have any questions about this Privacy Policy, please contact us at support@spoolfinder.example.com.</p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

import React from 'react';

const AboutUs = ({ onClose }) => {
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
        
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">About Spool Finder</h2>
        
        <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
          <p>Spool Finder is a specialized tool designed for the 3D printing community to help manage and locate filament spools with ease.</p>
          <p>Our mission is to simplify the 3D printing workflow by providing high-quality, lightweight tools that solve real-world problems for makers.</p>
          <p>Built with modern web technologies, Spool Finder offers a fast, secure, and privacy-focused experience where your data stays on your machine.</p>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Contact Us</h3>
          <p>Have suggestions or feedback? Reach out to us at contact@spoolfinder.example.com.</p>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;

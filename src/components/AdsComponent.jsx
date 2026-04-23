import React, { useEffect } from 'react';

const AdsComponent = ({ slot, style = { display: 'block' } }) => {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error('AdSense error:', e);
    }
  }, []);

  return (
    <div className="ad-container my-8 flex justify-center overflow-hidden">
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client="ca-pub-8174751864694478"
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      ></ins>
    </div>
  );
};

export default AdsComponent;

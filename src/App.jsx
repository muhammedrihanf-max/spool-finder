import React, { useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, ChevronRight, Download, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import AboutUs from './components/AboutUs';
import AdsComponent from './components/AdsComponent';

const App = () => {
  const [masterFile, setMasterFile] = useState(null);
  const [secondaryFile, setSecondaryFile] = useState(null);
  const [prnLogFile, setPrnLogFile] = useState(null);
  const [results, setResults] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [activeModal, setActiveModal] = useState(null);

  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (type === 'master') setMasterFile(file);
      else if (type === 'secondary') setSecondaryFile(file);
      else if (type === 'prn') setPrnLogFile(file);
    }
  };

  const parseExcel = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const allData = {};
          workbook.SheetNames.forEach(name => {
            const worksheet = workbook.Sheets[name];
            allData[name] = XLSX.utils.sheet_to_json(worksheet);
          });
          resolve(allData);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const SPOOL_REGEX = /^\d{4}-SP-.*-SP\d{2}$/i;

  const getSpoolNo = (row) => {
    const keys = Object.keys(row);
    for (const key of keys) {
      const val = String(row[key]).trim();
      if (SPOOL_REGEX.test(val)) return val;
    }
    const priorityKey = keys.find(k => k.toLowerCase().includes('client spool')) ||
                        keys.find(k => k.toLowerCase().includes('spool'));
    return priorityKey ? String(row[priorityKey]).trim() : null;
  };

  const compareFiles = async () => {
    if (!masterFile || !secondaryFile || !prnLogFile) return;
    setIsComparing(true);
    
    try {
      const masterSheets = await parseExcel(masterFile);
      const secondarySheets = await parseExcel(secondaryFile);
      const prnSheets = await parseExcel(prnLogFile);

      // Collect all spools from all master sheets
      const masterSpools = new Set();
      Object.values(masterSheets).forEach(rows => {
        rows.forEach(row => {
          const val = getSpoolNo(row);
          if (val) masterSpools.add(val.toLowerCase());
        });
      });

      // Collect all spools from all PRN LOG sheets (Store as Map to keep row data)
      const prnDataMap = new Map();
      Object.values(prnSheets).forEach(rows => {
        rows.forEach(row => {
          const val = getSpoolNo(row);
          if (val) prnDataMap.set(val.toLowerCase(), row);
        });
      });
      
      // Process secondary file (Focus on sheets starting with 'Att-1')
      const allSecondaryRows = [];
      const secSheetNames = Object.keys(secondarySheets);
      const targetTabs = secSheetNames.filter(n => n.trim().startsWith('Att-1'));
      const sheetsToProcess = targetTabs.length > 0 ? targetTabs : secSheetNames;

      sheetsToProcess.forEach(name => {
        secondarySheets[name].forEach(row => {
          const spoolNo = getSpoolNo(row);
          if (spoolNo) {
            const inMaster = masterSpools.has(spoolNo.toLowerCase());
            const prnRow = prnDataMap.get(spoolNo.toLowerCase());
            
            allSecondaryRows.push({
              ...row,
              originalSpoolNo: spoolNo,
              prnDetails: prnRow || null,
              status: !inMaster ? 'MISSING_MASTER' : (!prnRow ? 'MISSING_PRN' : 'VERIFIED')
            });
          }
        });
      });

      setResults({
        total: allSecondaryRows.length,
        verified: allSecondaryRows.filter(r => r.status === 'VERIFIED'),
        missingMaster: allSecondaryRows.filter(r => r.status === 'MISSING_MASTER'),
        missingPrn: allSecondaryRows.filter(r => r.status === 'MISSING_PRN')
      });
    } catch (error) {
      console.error(error);
      alert("Error parsing files. Please ensure they are valid Excel files.");
    } finally {
      setIsComparing(false);
    }
  };

  const downloadCategory = (category, data) => {
    if (!data || data.length === 0) return;
    const wsData = [
      ['Spool Number', 'Status'],
      ...data.map(r => [r.originalSpoolNo, category])
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Filtered Results");
    XLSX.writeFile(wb, `Spool_Report_${category.replace(/\s+/g, '_')}.xlsx`);
  };

  const downloadResults = () => {
    const wsData = [
      ['Spool Number', 'Validation Status', 'PRN Details'],
      ...results.verified.map(r => [
        r.originalSpoolNo, 
        'Fully Verified (Master & PRN)', 
        r.prnDetails ? Object.entries(r.prnDetails)
          .filter(([k]) => !k.toLowerCase().includes('spool'))
          .map(([k, v]) => `${k}: ${v}`).join(' | ') : ''
      ]),
      ...results.missingPrn.map(r => [r.originalSpoolNo, 'Found in Master, Missing from PRN LOG', '']),
      ...results.missingMaster.map(r => [r.originalSpoolNo, 'Missing from Master Reference', ''])
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "3-Way Validation Results");
    XLSX.writeFile(wb, "Spool_3Way_Validation_Report.xlsx");
  };

  return (
    <div className="container animate-fade-in">
      <header style={{ textAlign: 'center', marginBottom: '60px' }}>
        <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '20px', marginBottom: '20px' }}>
          <BrainCircuit size={40} color="#6366f1" />
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '10px' }}>Spool Finder Pro</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem' }}>Intelligent Spool Validation System</p>
      </header>

      {/* Top Ad Unit */}
      <AdsComponent slot="1234567890" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px' }}>
        {/* Master File Upload */}
        <section className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
          <Upload size={40} color={masterFile ? '#10b981' : '#6366f1'} style={{ marginBottom: '15px', opacity: 0.8 }} />
          <h3>Master Reference</h3>
          <p style={{ color: 'var(--text-dim)', margin: '5px 0 15px', fontSize: '0.9rem' }}>Source of Truth</p>
          <label className="btn-primary" style={{ display: 'inline-flex', cursor: 'pointer', padding: '10px 15px', fontSize: '0.9rem' }}>
            <FileSpreadsheet size={16} />
            {masterFile ? masterFile.name : 'Choose Master'}
            <input type="file" accept=".xlsx,.xls" onChange={(e) => handleFileUpload(e, 'master')} hidden />
          </label>
        </section>

        {/* Secondary File Upload */}
        <section className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
          <Upload size={40} color={secondaryFile ? '#10b981' : '#6366f1'} style={{ marginBottom: '15px', opacity: 0.8 }} />
          <h3>Secondary Sheet</h3>
          <p style={{ color: 'var(--text-dim)', margin: '5px 0 15px', fontSize: '0.9rem' }}>File to Validate</p>
          <label className="btn-primary" style={{ display: 'inline-flex', cursor: 'pointer', padding: '10px 15px', fontSize: '0.9rem' }}>
            <FileSpreadsheet size={16} />
            {secondaryFile ? secondaryFile.name : 'Choose Secondary'}
            <input type="file" accept=".xlsx,.xls" onChange={(e) => handleFileUpload(e, 'secondary')} hidden />
          </label>
        </section>

        {/* PRN LOG File Upload */}
        <section className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
          <Upload size={40} color={prnLogFile ? '#10b981' : '#6366f1'} style={{ marginBottom: '15px', opacity: 0.8 }} />
          <h3>PRN LOG Reference</h3>
          <p style={{ color: 'var(--text-dim)', margin: '5px 0 15px', fontSize: '0.9rem' }}>Final Validation Sheet</p>
          <label className="btn-primary" style={{ display: 'inline-flex', cursor: 'pointer', padding: '10px 15px', fontSize: '0.9rem' }}>
            <FileSpreadsheet size={16} />
            {prnLogFile ? prnLogFile.name : 'Choose PRN LOG'}
            <input type="file" accept=".xlsx,.xls" onChange={(e) => handleFileUpload(e, 'prn')} hidden />
          </label>
        </section>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
        <button 
          className="btn-primary" 
          style={{ padding: '16px 40px', fontSize: '1.1rem' }}
          onClick={compareFiles}
          disabled={!masterFile || !secondaryFile || !prnLogFile || isComparing}
        >
          {isComparing ? 'Analyzing...' : (results ? 'Analysis Complete ✓' : 'Run 3-Way Comparison')}
          <ChevronRight size={20} />
        </button>
        
        {results && (
          <button 
            className="btn-primary" 
            onClick={downloadResults}
            style={{ padding: '12px 30px', background: 'var(--success)', fontSize: '1rem', animation: 'fadeIn 0.5s ease-out' }}
          >
            <Download size={20} /> Download Final Report
          </button>
        )}
      </div>

      {/* Middle Ad Unit */}
      <AdsComponent slot="0987654321" />

      <AnimatePresence>
        {results && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel" 
            style={{ padding: '40px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h2>Validation Report</h2>
              <button className="btn-primary" onClick={downloadResults} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)' }}>
                <Download size={20} /> Export Detailed Report
              </button>
            </div>

            {/* Summary Statistics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', marginBottom: '40px' }}>
              <button 
                className="glass-panel" 
                onClick={() => downloadCategory('Total Spools', results.verified.concat(results.missingMaster, results.missingPrn))}
                style={{ cursor: 'pointer', textAlign: 'left', padding: '15px', background: 'rgba(99, 102, 241, 0.05)', transition: 'var(--transition-smooth)' }}
              >
                <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Total Spools</p>
                <h3 style={{ fontSize: '1.5rem' }}>{results.total}</h3>
                <span style={{ fontSize: '0.6rem', color: 'var(--primary)', opacity: 0.7 }}>Click to Download All</span>
              </button>

              <button 
                className="glass-panel" 
                onClick={() => downloadCategory('Available in Master', results.verified.concat(results.missingPrn))}
                style={{ cursor: 'pointer', textAlign: 'left', padding: '15px', background: 'rgba(16, 185, 129, 0.05)', transition: 'var(--transition-smooth)' }}
              >
                <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Available in Master</p>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--success)' }}>{results.verified.length + results.missingPrn.length}</h3>
                <span style={{ fontSize: '0.6rem', color: 'var(--success)', opacity: 0.7 }}>Click to Download Matched</span>
              </button>

              <button 
                className="glass-panel" 
                onClick={() => downloadCategory('Not in Master', results.missingMaster)}
                style={{ cursor: 'pointer', textAlign: 'left', padding: '15px', background: 'rgba(239, 68, 68, 0.05)', transition: 'var(--transition-smooth)' }}
              >
                <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Not in Master</p>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--error)' }}>{results.missingMaster.length}</h3>
                <span style={{ fontSize: '0.6rem', color: 'var(--error)', opacity: 0.7 }}>Click to Download Missing</span>
              </button>

              <button 
                className="glass-panel" 
                onClick={() => downloadCategory('Missing in PRN', results.missingPrn)}
                style={{ cursor: 'pointer', textAlign: 'left', padding: '15px', background: 'rgba(245, 158, 11, 0.05)', transition: 'var(--transition-smooth)' }}
              >
                <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>1st Level Matched (Not in PRN)</p>
                <h3 style={{ fontSize: '1.5rem', color: '#f59e0b' }}>{results.missingPrn.length}</h3>
                <span style={{ fontSize: '0.6rem', color: '#f59e0b', opacity: 0.7 }}>Click to Download PRN Missing</span>
              </button>

              <button 
                className="glass-panel" 
                onClick={() => downloadCategory('Verified', results.verified)}
                style={{ cursor: 'pointer', textAlign: 'left', padding: '15px', background: 'rgba(16, 185, 129, 0.05)', transition: 'var(--transition-smooth)' }}
              >
                <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Fully Available in PRN</p>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--success)' }}>{results.verified.length}</h3>
                <span style={{ fontSize: '0.6rem', color: 'var(--success)', opacity: 0.7 }}>Click to Download Verified</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              {/* Verified Section */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', color: 'var(--success)' }}>
                  <CheckCircle2 size={20} />
                  <h4 style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>Fully Verified</h4>
                </div>
                <div style={{ maxHeight: '350px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px' }}>
                  {results.verified.map((item, idx) => (
                    <div key={idx} style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>{item.originalSpoolNo}</div>
                      {item.prnDetails && Object.keys(item.prnDetails).length > 1 && (
                        <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', background: 'rgba(255,255,255,0.03)', padding: '5px', borderRadius: '4px' }}>
                          {Object.entries(item.prnDetails)
                            .filter(([k]) => !k.toLowerCase().includes('spool')) // Hide the spool ID itself
                            .slice(0, 3) // Show first 3 extra columns
                            .map(([k, v]) => `${k}: ${v}`).join(' | ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing PRN Section */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', color: '#f59e0b' }}>
                  <BrainCircuit size={20} />
                  <h4 style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>Missing from PRN</h4>
                </div>
                <div style={{ maxHeight: '350px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px' }}>
                  {results.missingPrn.map((item, idx) => (
                    <div key={idx} style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem', color: '#f59e0b' }}>
                      {item.originalSpoolNo}
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing Master Section */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', color: 'var(--error)' }}>
                  <XCircle size={20} />
                  <h4 style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>Missing from Master</h4>
                </div>
                <div style={{ maxHeight: '350px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px' }}>
                  {results.missingMaster.map((item, idx) => (
                    <div key={idx} style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--error)' }}>
                      {item.originalSpoolNo}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Ad Unit */}
      <AdsComponent slot="1122334455" />

      <footer style={{ marginTop: 'auto', padding: '60px 0 40px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <button onClick={() => setActiveModal('about')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}>About Us</button>
          <button onClick={() => setActiveModal('privacy')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}>Privacy Policy</button>
          <button onClick={() => setActiveModal('terms')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}>Terms of Service</button>
        </div>
        <p>Powered by Antigravity AI Engine &bull; Secure Local Processing</p>
        <p style={{ marginTop: '10px', opacity: 0.5 }}>&copy; 2026 Spool Finder. All rights reserved.</p>
      </footer>

      {/* Modals */}
      {activeModal === 'privacy' && <PrivacyPolicy onClose={() => setActiveModal(null)} />}
      {activeModal === 'terms' && <TermsOfService onClose={() => setActiveModal(null)} />}
      {activeModal === 'about' && <AboutUs onClose={() => setActiveModal(null)} />}
    </div>
  );
};

export default App;

import React, { useState, useCallback } from 'react';
import DropZone from './components/DropZone';
import ProcessingView from './components/ProcessingView';
import ComparisonView from './components/ComparisonView';
import { fixBiDiText, simulateFileProcessing } from './services/textProcessor';
import { AppState, CorrectionOptions, ProcessedFile, ProcessingLog } from './types';

const INITIAL_DEMO_TEXT = `این یک متن نمونه است که دارای کلمات انگلیسی مانند Hello World و اعداد 2024 در میان جملات فارسی است.
مشکل اصلی این است که (Parentheses) و [Brackets] اغلب برعکس نمایش داده می‌شوند.
لیست‌های مختلط:
1. مورد اول: Item One
2. مورد دوم: Item Two (Important)`;

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [logs, setLogs] = useState<ProcessingLog[]>([]);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ProcessedFile | null>(null);
  
  // Demo Mode State
  const [inputText, setInputText] = useState(INITIAL_DEMO_TEXT);
  const [demoFixedText, setDemoFixedText] = useState('');
  
  const [options, setOptions] = useState<CorrectionOptions>({
    normalizeDigits: true,
    forceDirection: 'AUTO',
    fixPunctuation: true
  });

  const addLog = (message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setLogs(prev => [...prev, { timestamp: Date.now(), message, type }]);
  };

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setAppState(AppState.PROCESSING);
    setLogs([]);
    setProgress(0);
    setResult(null);

    addLog(`Uploaded file: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`);
    
    // Start progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + 5;
      });
    }, 100);

    try {
      const processedResult = await simulateFileProcessing(selectedFile, options, (log) => {
        addLog(log.message, log.type);
      });

      clearInterval(progressInterval);
      setProgress(100);
      addLog('Analysis complete.', 'success');
      
      setTimeout(() => {
        setResult(processedResult);
        setAppState(AppState.COMPLETE);
      }, 500);

    } catch (error) {
      clearInterval(progressInterval);
      setAppState(AppState.ERROR);
      addLog('Error processing file. Please try again.', 'warning');
    }
  };

  const handleDownload = () => {
    if (!result || !result.content) {
        alert("No text content available to download.");
        return;
    }

    // Since we are client-side only in this demo, we output a Text file.
    // In a full production env, we would reconstruct the DOCX.
    const contentToDownload = result.content;
    const blob = new Blob([contentToDownload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    // Append _fixed.txt to original name
    const originalName = result.name.substring(0, result.name.lastIndexOf('.')) || result.name;
    link.download = `${originalName}_fixed.txt`; 
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDemoFix = () => {
    const { fixedText, fixCount } = fixBiDiText(inputText, options);
    setDemoFixedText(fixedText);
    return fixCount;
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setFile(null);
    setResult(null);
    setLogs([]);
    setProgress(0);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              B
            </div>
            <h1 className="text-xl font-bold text-slate-800">BiDi<span className="text-brand-600">Fixer</span></h1>
          </div>
          <nav className="hidden md:flex space-x-6 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-brand-600">Features</a>
            <a href="#" className="hover:text-brand-600">Pricing</a>
            <a href="#" className="hover:text-brand-600">Docs</a>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 py-12 w-full">
        
        {/* Hero Section */}
        {appState === AppState.IDLE && (
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
              Fix Broken Bilingual Documents Instantly
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Automatically correct reversed English text, misplaced numbers, and broken layout in mixed Persian/English Word files.
            </p>
          </div>
        )}

        {/* Main Interface */}
        <div className="space-y-8">
          
          {/* 1. File Upload Area */}
          {(appState === AppState.IDLE || appState === AppState.PROCESSING) && (
            <div className={`transition-all duration-500 ${appState === AppState.PROCESSING ? 'opacity-50 pointer-events-none scale-95' : 'opacity-100'}`}>
              <DropZone onFileSelected={handleFileSelect} disabled={appState === AppState.PROCESSING} />
              
              <div className="mt-6 flex justify-center gap-4 text-sm text-slate-500">
                <span className="flex items-center"><span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>Secure Local Processing</span>
                <span className="flex items-center"><span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>Supports .docx and .txt</span>
              </div>
            </div>
          )}

          {/* 2. Processing State */}
          {appState === AppState.PROCESSING && (
            <div className="animate-fadeInUp">
              <ProcessingView logs={logs} progress={progress} />
            </div>
          )}

          {/* 3. Results State */}
          {appState === AppState.COMPLETE && result && (
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-fadeInUp">
              <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800 flex items-center">
                    <span className="text-emerald-500 mr-2 text-xl">✓</span>
                    Processing Complete
                  </h3>
                  <p className="text-slate-500 mt-1">
                    Corrected <strong className="text-slate-800">{result.stats.fixedSegments}</strong> mixed-direction segments.
                  </p>
                </div>
                <div className="mt-4 md:mt-0 flex space-x-3">
                  <button onClick={reset} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">
                    Process Another
                  </button>
                  <button 
                    onClick={handleDownload}
                    className={`px-6 py-2 font-semibold rounded-lg shadow-lg transition-all flex items-center
                      ${result.content ? 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-brand-500/25' : 'bg-slate-300 text-slate-500 cursor-not-allowed'}`}
                    disabled={!result.content}
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Download Corrected Text
                  </button>
                </div>
              </div>

              {/* Preview Logic */}
              <div className="p-8 bg-slate-50">
                <ComparisonView 
                  original={result.originalContent || ""} 
                  fixed={result.content || ""} 
                />
                {!result.originalContent && (
                  <p className="text-xs text-red-400 mt-4 text-center">
                    * Could not extract text preview from this file format in browser mode.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 4. Live Text Demo Playground (Always visible if idle) */}
          {appState === AppState.IDLE && (
            <div className="mt-16 pt-12 border-t border-slate-200">
               <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">Try the BiDi Algorithm Live</h3>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex flex-col space-y-4">
                     <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium text-slate-600">Paste mixed Persian/English text here:</label>
                        <div className="flex space-x-4 text-xs">
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={options.normalizeDigits}
                              onChange={e => setOptions({...options, normalizeDigits: e.target.checked})}
                              className="rounded text-brand-600 focus:ring-brand-500" 
                            />
                            <span>Normalize Digits</span>
                          </label>
                        </div>
                     </div>
                     
                     <div className="grid md:grid-cols-2 gap-4">
                        <textarea
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          className="w-full h-40 p-4 rounded-lg border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 font-persian text-right text-base"
                          dir="rtl"
                          placeholder="متن خود را اینجا وارد کنید..."
                        />
                        <div className="relative w-full h-40 p-4 rounded-lg border border-brand-200 bg-brand-50/30 font-persian text-right text-base overflow-auto">
                           {demoFixedText ? (
                             <span className="whitespace-pre-wrap">{demoFixedText}</span>
                           ) : (
                             <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                               Click "Run Correction Algorithm" to see the result
                             </div>
                           )}
                        </div>
                     </div>

                     <div className="flex justify-center pt-2">
                        <button 
                          onClick={handleDemoFix}
                          className="bg-slate-900 text-white px-8 py-2.5 rounded-full font-medium hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10"
                        >
                          Run Correction Algorithm
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© 2025 BiDiFixer Pro. Runs entirely in your browser.</p>
          <p className="mt-2 text-xs text-slate-400">
            Powered by Unicode 15.0 BiDi Algorithm Implementation (UAX #9)
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
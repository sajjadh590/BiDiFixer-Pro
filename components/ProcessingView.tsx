import React, { useEffect, useRef } from 'react';
import { ProcessingLog } from '../types';

interface ProcessingViewProps {
  logs: ProcessingLog[];
  progress: number;
}

const ProcessingView: React.FC<ProcessingViewProps> = ({ logs, progress }) => {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Progress Bar Header */}
      <div className="p-6 border-b border-slate-100 bg-slate-50">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-slate-700">Processing Document...</span>
          <span className="text-sm font-bold text-brand-600">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
          <div 
            className="bg-brand-500 h-2.5 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Log Console */}
      <div className="bg-slate-900 p-6 h-64 overflow-y-auto font-mono text-sm">
        {logs.map((log, index) => (
          <div key={index} className="mb-2 last:mb-0 animate-fadeIn">
            <span className="text-slate-500 mr-3">
              [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]
            </span>
            <span className={`
              ${log.type === 'info' ? 'text-slate-300' : ''}
              ${log.type === 'success' ? 'text-emerald-400' : ''}
              ${log.type === 'warning' ? 'text-amber-400' : ''}
            `}>
              {log.type === 'success' && '✓ '}
              {log.type === 'warning' && '⚠ '}
              {log.message}
            </span>
          </div>
        ))}
        <div ref={logEndRef} />
      </div>
    </div>
  );
};

export default ProcessingView;
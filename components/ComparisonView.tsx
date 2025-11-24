import React from 'react';

interface ComparisonViewProps {
  original: string;
  fixed: string;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ original, fixed }) => {
  const isContentEmpty = !original && !fixed;

  return (
    <div className="grid md:grid-cols-2 gap-6 mt-8">
      {/* Original */}
      <div className="flex flex-col">
        <h4 className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wider">Original Extracted Text</h4>
        <div className={`
          flex-1 border rounded-lg p-4 font-persian text-right leading-8 whitespace-pre-wrap min-h-[200px]
          ${isContentEmpty ? 'bg-slate-50 border-slate-200 text-slate-400 flex items-center justify-center' : 'bg-red-50 border-red-100 text-slate-700'}
        `}>
          {original ? original : (
             <span className="text-center italic">
               Text extraction preview not available for this file type.<br/>
               (Only .docx and .txt support browser preview)
             </span>
          )}
        </div>
      </div>

      {/* Fixed */}
      <div className="flex flex-col">
        <h4 className="text-sm font-semibold text-brand-600 mb-2 uppercase tracking-wider flex items-center">
          <span className="w-2 h-2 rounded-full bg-brand-500 mr-2"></span>
          Fixed Text Result
        </h4>
        <div className={`
          flex-1 border rounded-lg p-4 font-persian text-right leading-8 whitespace-pre-wrap shadow-sm min-h-[200px]
          ${isContentEmpty ? 'bg-slate-50 border-slate-200 text-slate-400 flex items-center justify-center' : 'bg-white border-brand-200 text-slate-800'}
        `}>
          {fixed ? fixed : (
            <span className="text-center italic">
              Correction data unavailable.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;
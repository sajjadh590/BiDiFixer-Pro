import React, { useCallback, useState } from 'react';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileSelected, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onFileSelected(files[0]);
    }
  }, [disabled, onFileSelected]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelected(e.target.files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer
        rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center p-12 text-center
        ${disabled ? 'opacity-50 cursor-not-allowed border-slate-200 bg-slate-50' : ''}
        ${isDragging 
          ? 'border-brand-500 bg-brand-50 scale-[1.01] shadow-xl' 
          : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'
        }
      `}
    >
      <input
        type="file"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        onChange={handleFileInput}
        disabled={disabled}
        accept=".docx,.pdf,.pptx,.txt"
      />
      
      {/* Icon Placeholder */}
      <div className={`
        w-16 h-16 mb-4 rounded-full flex items-center justify-center
        transition-colors duration-300
        ${isDragging ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-500'}
      `}>
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
          <polyline points="14 2 14 8 20 8"/>
          <path d="M12 18v-6"/>
          <path d="m9 15 3 3 3-3"/>
        </svg>
      </div>

      <h3 className="text-xl font-semibold text-slate-700 mb-2">
        Upload your document
      </h3>
      <p className="text-slate-500 max-w-sm">
        Drag & Drop or click to select <br/>
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400 mt-1 block">
          .docx, .pdf, .pptx, .txt
        </span>
      </p>
    </div>
  );
};

export default DropZone;
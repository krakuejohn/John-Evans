import React, { useState, useCallback } from 'react';
import { UploadIcon, AnalyzeIcon, ResetIcon } from './Icons';
import type { TradingContext } from '../App';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imageUrl: string | null;
  onAnalyze: () => void;
  onReset: () => void;
  isLoading: boolean;
  tradingContext: TradingContext;
  setTradingContext: (context: TradingContext) => void;
  ohlcData: string;
  setOhlcData: (data: string) => void;
}

const contextOptions: { id: TradingContext; label: string; description: string }[] = [
    { id: 'swing', label: 'Swing Trading', description: 'Higher timeframe analysis for multi-day holds.' },
    { id: 'day', label: 'Day Trading', description: 'Intraday analysis for single-session trades.' },
    { id: 'prop', label: 'Prop Firm', description: 'High R:R setups with strict risk management.' },
];

const TradingContextSelector: React.FC<{
    selected: TradingContext;
    onChange: (context: TradingContext) => void;
    disabled: boolean;
}> = ({ selected, onChange, disabled }) => (
    <div className="mb-6">
        <h3 className="text-lg font-bold text-white mb-3">1. Select Context</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {contextOptions.map(({ id, label }) => (
                <button
                    key={id}
                    onClick={() => onChange(id)}
                    disabled={disabled}
                    className={`p-3 rounded-lg text-left transition-all duration-200 border-2 ${
                        selected === id 
                        ? 'bg-accent/20 border-accent text-white' 
                        : 'bg-base-200 border-transparent hover:border-accent/50 text-base-content'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    <p className="font-semibold">{label}</p>
                </button>
            ))}
        </div>
    </div>
);


const ImageUploader: React.FC<ImageUploaderProps> = ({ 
    onImageUpload, imageUrl, onAnalyze, onReset, isLoading, tradingContext, setTradingContext, ohlcData, setOhlcData
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleDragEvents = useCallback((e: React.DragEvent<HTMLDivElement>, dragging: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(dragging);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  }, [handleDragEvents, onImageUpload]);

  return (
    <div className="bg-base-100 rounded-2xl shadow-2xl p-6 flex flex-col">
      <TradingContextSelector 
        selected={tradingContext}
        onChange={setTradingContext}
        disabled={!!imageUrl || isLoading}
      />

      <h2 className="text-2xl font-bold mb-4 text-white mt-2">2. Upload Chart</h2>
      
      {!imageUrl && (
        <div 
          onDragEnter={(e) => handleDragEvents(e, true)}
          onDragLeave={(e) => handleDragEvents(e, false)}
          onDragOver={(e) => handleDragEvents(e, true)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-colors duration-300 ${isDragging ? 'border-accent bg-accent/10' : 'border-base-content/30'}`}
        >
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
            id="file-upload"
          />
          <label htmlFor="file-upload" className="flex flex-col items-center justify-center cursor-pointer">
            <UploadIcon className="w-12 h-12 mb-4 text-base-content/60"/>
            <p className="text-lg font-medium">Drag & drop your chart here</p>
            <p className="text-sm text-base-content/60">or click to browse</p>
          </label>
        </div>
      )}
      
      {imageUrl && (
        <div className="mt-4 space-y-4">
          <div className="relative group overflow-hidden rounded-lg">
             <img src={imageUrl} alt="Chart preview" className="w-full h-auto object-contain rounded-lg max-h-96" />
             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <p className="text-white text-lg font-bold">Chart Preview</p>
             </div>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-bold text-white mb-3">3. (Optional) Add Live OHLC Data</h3>
            <textarea
                className="textarea textarea-bordered w-full h-24 bg-base-200 text-base-content font-mono text-xs"
                placeholder="Paste recent OHLC data here for higher accuracy...&#10;e.g., EURUSD M15&#10;O: 1.07350 H: 1.07400 L: 1.07320 C: 1.07380&#10;O: 1.07380 H: 1.07410 L: 1.07360 C: 1.07405"
                value={ohlcData}
                onChange={(e) => setOhlcData(e.target.value)}
                disabled={isLoading}
            ></textarea>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button 
              onClick={onAnalyze} 
              disabled={isLoading}
              className="flex-grow btn btn-accent text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-transform duration-200 hover:scale-105 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100"
            >
              <AnalyzeIcon className="w-5 h-5"/>
              {isLoading ? 'Analyzing...' : 'Analyze Chart'}
            </button>
            <button 
              onClick={onReset}
              disabled={isLoading}
              className="btn btn-ghost text-base-content font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2"
            >
              <ResetIcon className="w-5 h-5"/>
              Upload New
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
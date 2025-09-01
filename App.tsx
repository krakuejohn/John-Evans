import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import Loader from './components/Loader';
import { analyzeChart } from './services/geminiService';
import type { Analysis, CorrelationAlert } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { ChartIcon, ErrorIcon } from './components/Icons';

export type TradingContext = 'swing' | 'day' | 'prop';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tradingContext, setTradingContext] = useState<TradingContext>('swing');
  const [ohlcData, setOhlcData] = useState<string>('');
  const [isLiveDataUsed, setIsLiveDataUsed] = useState<boolean>(false);
  const [activeAlert, setActiveAlert] = useState<CorrelationAlert | null>(null);

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setAnalysis(null);
    setError(null);
    setActiveAlert(null);
  };
  
  const handleAnalyzeClick = useCallback(async () => {
    if (!imageFile) {
      setError("Please upload a chart image first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setActiveAlert(null);
    setIsLiveDataUsed(!!ohlcData);

    try {
      const base64Image = await fileToBase64(imageFile);
      const result = await analyzeChart(base64Image, imageFile.type, tradingContext, ohlcData);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze the chart. The AI model might be unavailable or the request failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, tradingContext, ohlcData]);

  const handleReset = () => {
    setImageFile(null);
    setImageUrl(null);
    setAnalysis(null);
    setError(null);
    setIsLoading(false);
    setOhlcData('');
    setIsLiveDataUsed(false);
    setActiveAlert(null);
  };

  const handleSetAlert = (alertDetails: CorrelationAlert) => {
    setActiveAlert(alertDetails);
  };

  const handleCancelAlert = () => {
    setActiveAlert(null);
  };


  return (
    <div className="min-h-screen bg-base-300 text-base-content font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6">
             <ImageUploader 
                onImageUpload={handleImageUpload} 
                imageUrl={imageUrl} 
                onAnalyze={handleAnalyzeClick}
                onReset={handleReset}
                isLoading={isLoading}
                tradingContext={tradingContext}
                setTradingContext={setTradingContext}
                ohlcData={ohlcData}
                setOhlcData={setOhlcData}
             />
          </div>
          
          <div className="bg-base-100 rounded-2xl shadow-2xl p-6 flex flex-col min-h-[500px] lg:min-h-0">
            <h2 className="text-2xl font-bold mb-4 text-white flex items-center">
              <ChartIcon className="w-6 h-6 mr-3 text-accent" />
              AI Analysis
            </h2>
            {isLoading && (
              <div className="flex-grow flex flex-col items-center justify-center">
                <Loader />
                <p className="mt-4 text-lg">Analyzing market structure...</p>
              </div>
            )}
            {error && (
              <div className="flex-grow flex flex-col items-center justify-center text-center text-error p-4 bg-error/10 rounded-lg">
                <ErrorIcon className="w-12 h-12 mb-4" />
                <p className="text-lg font-semibold">An Error Occurred</p>
                <p>{error}</p>
              </div>
            )}
            {analysis && !isLoading && (
              <AnalysisDisplay 
                analysis={analysis} 
                tradingContext={tradingContext}
                isLiveDataUsed={isLiveDataUsed}
                activeAlert={activeAlert}
                onSetAlert={handleSetAlert}
                onCancelAlert={handleCancelAlert}
              />
            )}
            {!analysis && !isLoading && !error && (
               <div className="flex-grow flex flex-col items-center justify-center text-center text-base-content/60 p-4">
                  <ChartIcon className="w-16 h-16 mb-4" />
                  <p className="text-lg font-medium">Your chart analysis will appear here.</p>
                  <p>Upload a chart and click "Analyze" to begin.</p>
               </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
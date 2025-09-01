import React, { useState } from 'react';
import type { Analysis, CorrelationAlert } from '../types';
import type { TradingContext } from '../App';
import { BullishIcon, BearishIcon, TargetIcon, StructureIcon, LiquidityIcon, BlockIcon, BacktestIcon, ForwardtestIcon, RatioIcon, RiskIcon, PauseIcon, SweepIcon, SessionIcon, JournalIcon, LiveIcon, MarketContextIcon, AlertIcon } from './Icons';

interface AnalysisDisplayProps {
  analysis: Analysis;
  tradingContext: TradingContext;
  isLiveDataUsed: boolean;
  activeAlert: CorrelationAlert | null;
  onSetAlert: (alert: CorrelationAlert) => void;
  onCancelAlert: () => void;
}

const contextLabels: Record<TradingContext, string> = {
    swing: 'Swing Trading',
    day: 'Day Trading',
    prop: 'Prop Firm'
};

const ConfidenceMeter: React.FC<{ score: number; rate: string; rationale: string; }> = ({ score, rate, rationale }) => {
    const percentage = score * 10;
    let colorClass = 'text-warning';
    if (score > 4) colorClass = 'text-info';
    if (score > 7) colorClass = 'text-success';

    return (
        <div className="flex flex-col items-center text-center">
            <div className="relative w-24 h-24">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path
                        className="text-base-300"
                        d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                    />
                    <path
                        className={colorClass}
                        strokeDasharray={`${percentage}, 100`}
                        d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div>
                        <span className={`text-2xl font-bold ${colorClass}`}>{score}</span>
                        <span className={`text-sm ${colorClass}/70`}>/10</span>
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider ${colorClass}`}>{rate}</span>
                </div>
            </div>
            <p className="mt-2 text-sm font-semibold text-base-content">Confidence</p>
            <p className="text-xs text-base-content/70 mt-1 max-w-[150px]">{rationale}</p>
        </div>
    );
};

const AnalysisCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; action?: React.ReactNode }> = ({ title, icon, children, action }) => (
    <div className="bg-base-200/50 p-4 rounded-lg">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold text-accent flex items-center gap-2">
                {icon}
                {title}
            </h3>
            {action}
        </div>
        <div className="text-base-content/90 space-y-2 text-sm">{children}</div>
    </div>
);

const AlertCard: React.FC<{ 
    alert: CorrelationAlert; 
    isActive: boolean;
    onSet: () => void;
    onCancel: () => void;
}> = ({ alert, isActive, onSet, onCancel }) => {
    return (
        <div className={`p-4 rounded-lg ${isActive ? 'bg-success/10 border-l-4 border-success' : 'bg-base-200/50'}`}>
            <h3 className="text-lg font-bold text-accent flex items-center gap-2 mb-2">
                <AlertIcon className="w-5 h-5" />
                Correlation Alert
            </h3>
            {isActive ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                        <p className="font-bold text-success">ALERT IS ACTIVE</p>
                        <p className="text-sm text-base-content/90">{alert.triggerDescription}</p>
                    </div>
                    <button onClick={onCancel} className="btn btn-error btn-sm btn-outline">Cancel</button>
                </div>
            ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                        <p className="font-bold text-white">Monitor: <span className="font-mono bg-base-300 px-1.5 py-0.5 rounded">{alert.asset}</span></p>
                        <p className="text-sm text-base-content/90">{alert.triggerDescription}</p>
                    </div>
                    <button onClick={onSet} className="btn btn-accent btn-sm">Activate Alert</button>
                </div>
            )}
        </div>
    );
};


const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, tradingContext, isLiveDataUsed, activeAlert, onSetAlert, onCancelAlert }) => {
  const { marketStructure, liquidity, orderBlocks, tradeSetup, confidenceScore, confidenceRate, confidenceRationale, backtest, forwardtest, journalingNotes, marketContext, correlationAlert } = analysis;
  const isNeutral = tradeSetup.direction === 'Neutral';
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(journalingNotes.summary.replace(/- /g, '\n- '));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto pr-2">
        <div className="bg-base-200 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-grow">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-xs font-semibold uppercase text-accent bg-accent/10 px-2 py-1 rounded-full">{contextLabels[tradingContext]}</span>
                    {tradeSetup.sessionTiming !== "N/A" && (
                        <span className="text-xs font-semibold uppercase text-info bg-info/10 px-2 py-1 rounded-full flex items-center gap-1">
                            <SessionIcon className="w-3 h-3" />
                            {tradeSetup.sessionTiming}
                        </span>
                    )}
                    {isLiveDataUsed && (
                         <span className="text-xs font-semibold uppercase text-success bg-success/10 px-2 py-1 rounded-full flex items-center gap-1">
                            <LiveIcon className="w-3 h-3" />
                            Live Analysis
                        </span>
                    )}
                </div>
                <h3 className="text-xl font-bold text-white flex items-center mt-1">
                    {isNeutral ? 'Analysis Result:' : 'Trade Setup:'}
                    <span className={`ml-2 px-3 py-1 text-sm rounded-full flex items-center gap-1.5 ${
                        isNeutral ? 'bg-info/20 text-info' :
                        tradeSetup.direction === 'Long' ? 'bg-success/20 text-success' : 'bg-error/20 text-error'
                    }`}>
                        {isNeutral ? <PauseIcon className="w-4 h-4" /> :
                         tradeSetup.direction === 'Long' ? <BullishIcon className="w-4 h-4" /> : <BearishIcon className="w-4 h-4" />}
                        {isNeutral ? 'Neutral / No Trade' : tradeSetup.direction}
                    </span>
                </h3>
                <p className="text-sm text-base-content/80 mt-1">{tradeSetup.rationale}</p>
                
                {tradeSetup.riskNotes && (
                    <div className="mt-4 bg-base-300/50 p-3 rounded-lg border-l-4 border-warning">
                        <h4 className="font-semibold text-warning flex items-center gap-2 mb-1">
                            <RiskIcon className="w-5 h-5" />
                            Risk Management Notes
                        </h4>
                        <p className="text-xs text-base-content/80">{tradeSetup.riskNotes}</p>
                    </div>
                )}
            </div>
            <ConfidenceMeter score={confidenceScore} rate={confidenceRate} rationale={confidenceRationale} />
        </div>

        {!isNeutral && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-sm">
                <div className="bg-success/10 p-3 rounded-lg">
                    <p className="font-bold text-success">Entry</p>
                    <p className="font-mono text-white text-xs sm:text-sm">{tradeSetup.entry}</p>
                </div>
                <div className="bg-error/10 p-3 rounded-lg">
                    <p className="font-bold text-error">Stop Loss</p>
                    <p className="font-mono text-white text-xs sm:text-sm">{tradeSetup.stopLoss}</p>
                </div>
                <div className="bg-info/10 p-3 rounded-lg col-span-2 md:col-span-1">
                    <p className="font-bold text-info flex items-center justify-center gap-1"><TargetIcon className="w-4 h-4" /> Take Profit</p>
                     <div className="flex justify-around items-center mt-1">
                        <div>
                            <p className="text-xs text-info/80">TP1</p>
                            <p className="font-mono text-white text-xs sm:text-sm">{tradeSetup.takeProfit.tp1}</p>
                        </div>
                        <div>
                            <p className="text-xs text-info/80">TP2</p>
                            <p className="font-mono text-white text-xs sm:text-sm">{tradeSetup.takeProfit.tp2}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-primary/10 p-3 rounded-lg">
                    <p className="font-bold text-primary flex items-center justify-center gap-1"><RatioIcon className="w-4 h-4" /> R:R Ratio</p>
                    <p className="font-mono text-white text-xs sm:text-sm">{tradeSetup.riskRewardRatio}</p>
                </div>
            </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnalysisCard title="Market Structure" icon={<StructureIcon/>}>
                <p><span className="font-semibold text-white">Trend:</span> {marketStructure.trend}</p>
                <p><span className="font-semibold text-white">BOS:</span> {marketStructure.bos}</p>
                <p><span className="font-semibold text-white">CHoCH:</span> {marketStructure.choch}</p>
            </AnalysisCard>
            
            <AnalysisCard title="Liquidity" icon={<LiquidityIcon/>}>
                <p><span className="font-semibold text-white">External:</span> {liquidity.external}</p>
                <p><span className="font-semibold text-white">Internal:</span> {liquidity.internal}</p>
                {liquidity.recentSweep !== "None observed" && (
                    <div className="mt-2 pt-2 border-t border-base-content/10">
                        <p className="font-semibold text-white flex items-center gap-1.5"><SweepIcon className="w-4 h-4" /> Confluence Sweep:</p>
                        <p className="text-xs pl-1">{liquidity.recentSweep}</p>
                    </div>
                 )}
            </AnalysisCard>
        </div>

        <AnalysisCard title="Point of Interest" icon={<BlockIcon/>}>
            <p>{orderBlocks}</p>
        </AnalysisCard>

        <AnalysisCard title="Macro Context" icon={<MarketContextIcon className="w-5 h-5"/>}>
            <p><span className="font-semibold text-white">Correlations:</span> {marketContext.crossAssetCorrelation}</p>
            <p><span className="font-semibold text-white">Volatility:</span> {marketContext.volatilityAnalysis}</p>
        </AnalysisCard>

        {!isNeutral && (
             <AlertCard 
                alert={correlationAlert}
                isActive={!!activeAlert}
                onSet={() => onSetAlert(correlationAlert)}
                onCancel={onCancelAlert}
             />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnalysisCard title="Backtest Simulation" icon={<BacktestIcon className="w-5 h-5"/>}>
                <p><span className="font-semibold text-white">Outcome:</span> {backtest.outcome}</p>
                <p><span className="font-semibold text-white">Rationale:</span> {backtest.rationale}</p>
            </AnalysisCard>
            
            <AnalysisCard title="Forwardtest Plan" icon={<ForwardtestIcon className="w-5 h-5"/>}>
                <p><span className="font-semibold text-white">Monitoring:</span> {forwardtest.monitoringPlan}</p>
                <p><span className="font-semibold text-white">Invalidation:</span> {forwardtest.invalidationConditions}</p>
            </AnalysisCard>
        </div>

        <AnalysisCard 
            title="Journaling Summary" 
            icon={<JournalIcon className="w-5 h-5"/>}
            action={
                <button onClick={handleCopy} className="btn btn-ghost btn-xs">
                    {isCopied ? 'Copied!' : 'Copy'}
                </button>
            }
        >
            <div className="whitespace-pre-wrap text-xs">
                {journalingNotes.summary}
            </div>
        </AnalysisCard>
    </div>
  );
};

export default AnalysisDisplay;
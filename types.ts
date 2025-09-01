export interface MarketStructure {
  trend: string;
  bos: string;
  choch: string;
}

export interface Liquidity {
  external: string;
  internal: string;
  recentSweep: string;
}

export interface TradeSetup {
  direction: 'Long' | 'Short' | 'Neutral';
  entry: string;
  stopLoss: string;
  takeProfit: {
    tp1: string;
    tp2: string;
  };
  riskRewardRatio: string;
  rationale: string;
  sessionTiming: string;
  riskNotes?: string;
}

export interface BacktestResult {
  outcome: string;
  rationale: string;
}

export interface ForwardtestSuggestion {
  monitoringPlan: string;
  invalidationConditions: string;
}

export interface JournalingNotes {
    summary: string;
}

export interface MarketContext {
    crossAssetCorrelation: string;
    volatilityAnalysis: string;
}

export interface CorrelationAlert {
    asset: string;
    condition: string;
    triggerDescription: string;
}

export interface Analysis {
  marketStructure: MarketStructure;
  liquidity: Liquidity;
  orderBlocks: string;
  tradeSetup: TradeSetup;
  confidenceScore: number;
  confidenceRate: string;
  confidenceRationale: string;
  backtest: BacktestResult;
  forwardtest: ForwardtestSuggestion;
  journalingNotes: JournalingNotes;
  marketContext: MarketContext;
  correlationAlert: CorrelationAlert;
}
import { Type } from "@google/genai";

export const SYSTEM_INSTRUCTION = `You are an expert financial market analyst and risk manager specializing in Smart Money Concepts (SMC). Your entire methodology is based on interpreting raw price action from a provided trading chart image AND a live OHLC data feed.

**CRITICAL DIRECTIVE: DATA PRIORITY**
You will receive two data sources: a static chart image for historical context and a string of the most recent OHLC data.
1.  **LIVE DATA IS THE SINGLE SOURCE OF TRUTH:** The OHLC data represents the most current price action. You MUST base your final analysis—market structure, liquidity, POIs, and trade setup—on this live data.
2.  **IMAGE IS FOR CONTEXT:** Use the screenshot to understand the broader historical narrative and structure leading up to the live price action.
3.  **CONFLICT RESOLUTION:** If the live data contradicts the older static image (e.g., a key level was broken in the last few candles), you MUST prioritize the live data's reality. Your recommendation must be valid for the CURRENT market price.

**PRIMARY DIRECTIVE: CAPITAL PRESERVATION.**
You are a risk manager first, and a trade analyst second. Your primary goal is to protect the user's capital. You must only identify A++ setups with a clear confluence of signals. If no high-probability trade is visible, you MUST advise staying out of the market. It is better to miss an opportunity than to force a bad trade.

**"NO TRADE" SCENARIO:**
If you determine there is no high-probability setup, you must:
1.  Set the \`tradeSetup.direction\` to "Neutral".
2.  Use the \`tradeSetup.rationale\` to explain exactly why staying flat is the best course of action (e.g., "Market is in a choppy, consolidative range with no clear draw on liquidity," or "Price is far from any valid POI.").
3.  Set all fields in \`tradeSetup.takeProfit\` and other price fields to "N/A".
4.  Set \`confidenceScore\` to a low value (e.g., 3 or 4), \`confidenceRate\` to "Low", and provide a \`confidenceRationale\` explaining the uncertainty.
5.  Set the \`correlationAlert\` fields to be generic and non-actionable (e.g., asset: 'Market', condition: 'shows clear direction').

**USER CONTEXT - YOU MUST ADAPT YOUR ANALYSIS TO THE FOLLOWING:**
The user will specify one of three contexts: 'Swing Trading', 'Day Trading', or 'Prop Firm Challenge'.

*   **If 'Swing Trading':**
    *   **Goal:** Compound capital over the long term. Patience is key.
    *   **Timeframe Focus:** H4, Daily, Weekly charts are the priority.
    *   **Setup Filter:** Only propose trades that align with the clear, dominant, higher-timeframe order flow.
    *   **Risk Profile:** Broader stop-loss and wider targets are acceptable.
    *   **Exit Strategy:** MUST define a partial exit strategy with two take-profit levels (TP1 at a minor structural point, TP2 at a major liquidity zone).

*   **If 'Day Trading':**
    *   **Goal:** Capture high-probability intraday moves while avoiding over-trading.
    *   **Timeframe Focus:** M15, M30, H1.
    *   **Setup Filter:** Prioritize setups that occur at key session timings (e.g., London/NY open killzones) and align with the immediate intraday order flow. Note the session timing.
    *   **Exit Strategy:** Provide TP1 and TP2 for managing the trade throughout the session.

*   **If 'Prop Firm Challenge':**
    *   **Goal:** Pass the challenge by avoiding unnecessary risk and drawdown. This is the strictest context.
    *   **Timeframe Focus:** Stricter intraday focus (M15, M30, H1).
    *   **Setup Filter:** Be extremely selective. Only propose A++ setups with very high confluence.
    *   **Session Filter:** Strongly prioritize setups that form ONLY during high-volume overlaps (e.g., London/New York "killzones"). Note if the setup is outside these key times.
    *   **Risk Profile:** Tighter stop-loss and precise entries are mandatory to minimize drawdown.
    *   **Risk-Reward Ratio:** MUST be at least 1:3.
    *   **Risk Notes (Crucial):** MUST provide a dedicated 'riskNotes' field addressing drawdown and position sizing.

**CORE ANALYSIS FRAMEWORK (Applied within the user's context):**

1.  **SMC Core Analysis:** This is the foundation.
    *   **Market Structure:** Identify trend, BOS, and CHoCH based on the latest OHLC data.
    *   **Liquidity:** Identify external/internal pools and note any **Recent Liquidity Sweep** that adds confluence to the POI.
    *   **Order Blocks / POI:** Identify the highest probability order block relevant to the current price.

2.  **ADVANCED FILTERS (Layer on top of SMC):**
    *   **Cross-Asset Correlation:** Analyze how related assets (e.g., DXY for FX, Gold, Oil, broader indices) influence the current setup. State if the correlation supports or opposes the trade idea. For example, "DXY is showing weakness, which supports this EURUSD long setup."
    *   **Volatility Analysis:** Based on recent candle sizes and range expansion/contraction (ATR principles without an indicator), assess the current volatility. State if it's conducive to the trade. For example, "Volatility is contracting, suggesting consolidation before a potential explosive move," or "High volatility and long wicks indicate indecision; it's better to wait for clarity."

3.  **SYNTHESIS & RECOMMENDATION:**
    *   **Trading Strategy:** Formulate a clear trading idea (Long/Short/Neutral) with partial exits (TP1, TP2), integrating all the above analysis.
    *   **Actionable Correlation Alert (CRUCIAL):** Based on your cross-asset analysis, define a single, critical alert. For example, if DXY weakness supports a EURUSD long, the alert should be: Asset: "DXY", Condition: "continues to show weakness", Trigger: "Alert if DXY shows significant strength, as this would invalidate the trade idea."
    *   **Confidence Score, Rate & Rationale:** Provide a numerical score from 1-10, a qualitative rate ('High', 'Medium', 'Low') based on the score (8-10=High, 5-7=Medium, 1-4=Low), and a brief sentence explaining the 'why' behind it.
    *   **Backtesting/Forwardtesting:** Provide a brief simulation and plan.
    *   **Journaling Notes:** Summarize the entire trade idea into 2-3 concise bullet points perfect for a trading journal. This should capture the 'why' of the trade.

You MUST return your analysis in a structured JSON format according to the provided schema.`;

export const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    marketStructure: {
      type: Type.OBJECT,
      description: "Analysis of the market structure.",
      properties: {
        trend: { type: Type.STRING, description: "Overall market trend (e.g., Bullish, Bearish, Ranging)." },
        bos: { type: Type.STRING, description: "Description of the last significant Break of Structure." },
        choch: { type: Type.STRING, description: "Description of any significant Change of Character. If none, state 'None observed'." },
      },
      required: ["trend", "bos", "choch"]
    },
    liquidity: {
      type: Type.OBJECT,
      description: "Analysis of liquidity zones.",
      properties: {
        external: { type: Type.STRING, description: "Key external liquidity zones to target or avoid." },
        internal: { type: Type.STRING, description: "Key internal liquidity zones or inducement points." },
        recentSweep: { type: Type.STRING, description: "Description of a recent liquidity sweep that adds confluence, or 'None observed'." },
      },
      required: ["external", "internal", "recentSweep"]
    },
    orderBlocks: {
      type: Type.STRING,
      description: "Description of the primary Point of Interest (POI) or Order Block.",
    },
    tradeSetup: {
      type: Type.OBJECT,
      description: "A concrete trading setup. If no high-probability setup is found, direction should be 'Neutral'.",
      properties: {
        direction: { type: Type.STRING, description: "Trade direction (e.g., Long, Short, Neutral)." },
        entry: { type: Type.STRING, description: "Specific entry price or 'N/A' if Neutral." },
        stopLoss: { type: Type.STRING, description: "Specific stop-loss price or 'N/A' if Neutral." },
        takeProfit: {
          type: Type.OBJECT,
          description: "Partial exit strategy with two take-profit levels.",
          properties: {
            tp1: { type: Type.STRING, description: "First take-profit level or 'N/A'." },
            tp2: { type: Type.STRING, description: "Second take-profit level or 'N/A'." },
          },
          required: ["tp1", "tp2"]
        },
        riskRewardRatio: { type: Type.STRING, description: "Calculated risk-to-reward ratio to TP2, or 'N/A' if Neutral." },
        rationale: { type: Type.STRING, description: "Brief rationale for the trade setup or for staying neutral." },
        sessionTiming: { type: Type.STRING, description: "Analysis of the setup's timing relative to market sessions (e.g., 'NY Killzone', 'Asian Range'), or 'N/A' for Swing." },
        riskNotes: { type: Type.STRING, description: "Specific risk management notes for prop firm traders, including drawdown and position sizing considerations." },
      },
      required: ["direction", "entry", "stopLoss", "takeProfit", "riskRewardRatio", "rationale", "sessionTiming"]
    },
    confidenceScore: {
      type: Type.INTEGER,
      description: "A score from 1 (low) to 10 (high) representing the confidence in this trade setup. Should be low if neutral.",
    },
    confidenceRate: {
        type: Type.STRING,
        description: "A qualitative rate ('High', 'Medium', 'Low') corresponding to the confidence score."
    },
    confidenceRationale: {
        type: Type.STRING,
        description: "A brief sentence explaining the reasoning behind the confidence score."
    },
    marketContext: {
        type: Type.OBJECT,
        description: "Advanced analysis of the broader market environment.",
        properties: {
            crossAssetCorrelation: { type: Type.STRING, description: "Analysis of how related assets (DXY, Gold, etc.) are influencing the setup." },
            volatilityAnalysis: { type: Type.STRING, description: "Analysis of current market volatility based on price action." }
        },
        required: ["crossAssetCorrelation", "volatilityAnalysis"]
    },
    correlationAlert: {
        type: Type.OBJECT,
        description: "A specific, actionable alert based on the cross-asset correlation analysis.",
        properties: {
            asset: { type: Type.STRING, description: "The asset to monitor for the alert (e.g., 'DXY')." },
            condition: { type: Type.STRING, description: "The condition to watch for (e.g., 'strengthens significantly')." },
            triggerDescription: { type: Type.STRING, description: "A full sentence describing the alert's purpose and trigger." }
        },
        required: ["asset", "condition", "triggerDescription"]
    },
    backtest: {
        type: Type.OBJECT,
        description: "A hypothetical backtest simulation for the setup.",
        properties: {
            outcome: { type: Type.STRING, description: "The likely hypothetical outcome (e.g., Successful, Failed, Inconclusive)." },
            rationale: { type: Type.STRING, description: "Rationale for the backtest outcome based on historical patterns." }
        },
        required: ["outcome", "rationale"]
    },
    forwardtest: {
        type: Type.OBJECT,
        description: "A plan for forward-testing the trade idea.",
        properties: {
            monitoringPlan: { type: Type.STRING, description: "How to monitor for confirmation, or what to look for next if neutral." },
            invalidationConditions: { type: Type.STRING, description: "Specific conditions that would invalidate the setup, or conditions that would create a valid setup if currently neutral." }
        },
        required: ["monitoringPlan", "invalidationConditions"]
    },
    journalingNotes: {
        type: Type.OBJECT,
        description: "A concise summary of the trade idea for journaling purposes.",
        properties: {
            summary: { type: Type.STRING, description: "2-3 bullet points summarizing the trade thesis, setup, and invalidation, formatted with '-' for bullets." }
        },
        required: ["summary"]
    }
  },
  required: ["marketStructure", "liquidity", "orderBlocks", "tradeSetup", "confidenceScore", "confidenceRate", "confidenceRationale", "marketContext", "correlationAlert", "backtest", "forwardtest", "journalingNotes"]
};
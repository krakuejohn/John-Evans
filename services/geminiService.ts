import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION, ANALYSIS_RESPONSE_SCHEMA } from '../constants';
import type { Analysis } from '../types';
import type { TradingContext } from "../App";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeChart(base64Image: string, mimeType: string, context: TradingContext, ohlcData: string): Promise<Analysis> {
    try {
        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType: mimeType,
            },
        };

        const contextTextMap: Record<TradingContext, string> = {
          swing: "Analyze this chart for a Swing Trading setup.",
          day: "Analyze this chart for a Day Trading setup.",
          prop: "Analyze this chart for a Prop Firm Challenge setup, prioritizing high R:R and strict risk management."
        };

        let promptText = contextTextMap[context];
        if (ohlcData) {
            promptText += `\n\nCRITICAL: Prioritize the following live OHLC data for your analysis over the static image. The image provides historical context only.\n\nLIVE DATA:\n${ohlcData}`;
        }


        const textPart = {
            text: promptText,
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [imagePart, textPart] },
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: ANALYSIS_RESPONSE_SCHEMA,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        // Validation to ensure the parsed object fits the Analysis type
        if (
            !parsedJson.marketStructure ||
            !parsedJson.liquidity ||
            !parsedJson.liquidity.recentSweep ||
            !parsedJson.orderBlocks ||
            !parsedJson.tradeSetup ||
            !parsedJson.tradeSetup.takeProfit ||
            !parsedJson.tradeSetup.takeProfit.tp1 ||
            !parsedJson.tradeSetup.takeProfit.tp2 ||
            !parsedJson.tradeSetup.sessionTiming ||
            !parsedJson.tradeSetup.riskRewardRatio ||
            typeof parsedJson.confidenceScore === 'undefined' ||
            !parsedJson.confidenceRate ||
            !parsedJson.confidenceRationale ||
            !parsedJson.marketContext ||
            !parsedJson.marketContext.crossAssetCorrelation ||
            !parsedJson.marketContext.volatilityAnalysis ||
            !parsedJson.correlationAlert ||
            !parsedJson.backtest ||
            !parsedJson.forwardtest ||
            !parsedJson.journalingNotes
        ) {
            throw new Error("Invalid JSON structure received from API.");
        }

        return parsedJson as Analysis;

    } catch (error) {
        console.error("Error analyzing chart with Gemini API:", error);
        throw new Error("Failed to get a valid analysis from the AI model.");
    }
}
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GroundingChunk, HubLocation } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Simple heuristic for token estimation (approx 4 chars per token)
const estimateTokens = (text: string): number => Math.ceil(text.length / 4);
const getByteSize = (str: string): number => new TextEncoder().encode(str).length;

/**
 * Calculates the potential value of a data niche using Google Search Grounding.
 * Uses gemini-2.5-flash for speed and search capabilities.
 */
export const calculateDataValue = async (niche: string): Promise<AnalysisResult> => {
  const prompt = `Research the current market demand for high-quality human-written content regarding "${niche}". 
      Estimate a CPM (Cost Per Mille) or licensing fee for AI training data in this sector.
      Explain why this data is valuable for Large Language Models.
      Keep the tone professional and financial.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster search response
      },
    });

    const text = response.text || "Could not generate valuation.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Map raw chunks to our interface
    const sources: GroundingChunk[] = chunks.map((c: any) => ({
      web: c.web,
    })).filter((c: any) => c.web);

    const inputTokens = estimateTokens(prompt);
    const outputTokens = estimateTokens(text);
    const byteSize = getByteSize(prompt) + getByteSize(text);

    return { text, sources, tokenCost: inputTokens + outputTokens, byteSize };
  } catch (error) {
    console.error("Valuation Error:", error);
    return { text: "Error calculating value. Please try again.", sources: [], tokenCost: 0, byteSize: 0 };
  }
};

/**
 * Identifies the niche or topic from an uploaded image to assist in valuation.
 */
export const identifyNicheFromImage = async (base64Image: string): Promise<string> => {
  const prompt = "Identify the specific professional market niche, topic, or subject represented in this image. Return ONLY the niche name (e.g. 'Landscape Photography', 'Sourdough Baking', 'Digital Art', 'Street Fashion').";
  try {
     const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
           parts: [
              { inlineData: { mimeType: "image/jpeg", data: base64Image } },
              { text: prompt }
           ]
        }
     });
     return response.text?.trim() || "";
  } catch (e) {
     console.error("Image Identification Error:", e);
     return "";
  }
};

/**
 * Analyzes an image to determine its human creativity and potential training value.
 * Uses gemini-3-pro-preview as requested for complex multimodal tasks.
 */
export const analyzeContentQuality = async (base64Image: string, promptText: string): Promise<AnalysisResult> => {
  const textPrompt = `Analyze this image for its "humanity" and creative value. 
            Does it contain unique elements, handwriting, or physical art that is hard for bots to replicate?
            Specific Question: ${promptText}
            Provide a rating from 1-10 on its value as premium training data.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          {
            text: textPrompt
          }
        ]
      },
      config: {
        tools: [{ googleSearch: {} }], // Enable search to check for plagiarism or context
      }
    });

    const text = response.text || "Analysis failed.";
    
    // Extract sources if available
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingChunk[] = chunks.map((c: any) => ({
      web: c.web,
    })).filter((c: any) => c.web);

    // Rough estimate for image tokens (images are often 258 tokens or similar depending on resolution, using 258 fixed + text)
    const inputTokens = 258 + estimateTokens(textPrompt);
    const outputTokens = estimateTokens(text);

    // Calculate approx bytes: Image (base64 ~ 1.33x binary) + Prompt Text + Response Text
    const imageBytes = Math.ceil((base64Image.length * 3) / 4);
    const byteSize = imageBytes + getByteSize(textPrompt) + getByteSize(text);

    return { text, sources, tokenCost: inputTokens + outputTokens, byteSize };
  } catch (error) {
    console.error("Image Analysis Error:", error);
    return { text: "Error analyzing content. Please ensure the image is valid.", sources: [], tokenCost: 0, byteSize: 0 };
  }
};

/**
 * Finds local AI research hubs or data centers.
 * Uses gemini-2.5-flash with Google Maps Grounding.
 */
export const findLocalDataHubs = async (lat: number, lng: number): Promise<AnalysisResult> => {
  const prompt = `Find up to 10 major AI research labs, data centers, or technology innovation hubs near latitude ${lat}, longitude ${lng}.
      
      CRITICAL: After finding the places, output a VALID JSON object at the end of your response. 
      The JSON must follow this structure:
      {
        "locations": [
          {
            "name": "Place Name",
            "lat": 0.0,
            "lng": 0.0,
            "description": "Short description"
          }
        ]
      }
      If exact coordinates are not available, estimate them based on the city/area.
      Do not include markdown formatting like \`\`\`json in the final block if possible, or I will strip it.`;

  try {
    // We cannot use responseSchema with googleMaps tool, so we prompt for JSON string.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      }
    });

    const fullText = response.text || "";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingChunk[] = chunks.map((c: any) => ({
      maps: c.maps,
    })).filter((c: any) => c.maps);

    // Attempt to extract JSON
    let locations: HubLocation[] = [];
    try {
      // simpler regex to find JSON object at end
      const jsonMatch = fullText.match(/\{[\s\S]*"locations"[\s\S]*\}/);
      if (jsonMatch) {
        const jsonStr = jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        if (parsed.locations) {
          locations = parsed.locations;
        }
      }
    } catch (e) {
      console.warn("Failed to parse locations JSON", e);
    }

    const displayText = fullText.replace(/\{[\s\S]*"locations"[\s\S]*\}/, '');
    const inputTokens = estimateTokens(prompt);
    const outputTokens = estimateTokens(fullText);
    const byteSize = getByteSize(prompt) + getByteSize(fullText);

    return { text: displayText, sources, locations, tokenCost: inputTokens + outputTokens, byteSize };
  } catch (error) {
    console.error("Maps Error:", error);
    return { text: "Could not locate data hubs.", sources: [], tokenCost: 0, byteSize: 0 };
  }
};
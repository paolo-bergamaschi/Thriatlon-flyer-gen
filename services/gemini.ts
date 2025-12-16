import { GoogleGenAI } from "@google/genai";
import { FlyerConfig } from "../types";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // remove data:image/png;base64, prefix
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

export const generateFlyerImage = async (config: FlyerConfig): Promise<string> => {
  // We must re-instantiate this on every call to ensure we capture the latest selected API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const parts: any[] = [];

  // Add the logo if provided
  if (config.logo) {
    const imagePart = await fileToGenerativePart(config.logo);
    parts.push(imagePart);
    parts.push({ text: "Please incorporate the attached logo into the flyer design naturally. " });
  }

  // Construct a strong prompt for the flyer
  const fullPrompt = `
    Create a high-quality, festive, and clean social media flyer for a Triathlon Team's Christmas training event.
    
    VISUAL STYLE:
    - Christmas theme mixed with Triathlon/Sports elements.
    - Festive colors (Red, Green, Gold, White) but keep it clean and professional.
    - Sporty aesthetic.
    
    TEXT CONTENT (MUST BE INCLUDED EXACTLY AND LEGIBLY):
    "${config.promptText}"
    
    Ensure the text is legible and has high contrast against the background.
    If a logo is provided, place it prominently (e.g., top center or bottom corner).
  `;

  parts.push({ text: fullPrompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          imageSize: config.imageSize,
          aspectRatio: config.aspectRatio,
        },
      },
    });

    // Extract image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            const base64EncodeString: string = part.inlineData.data;
            return `data:image/png;base64,${base64EncodeString}`;
        }
    }
    
    throw new Error("No image generated in the response.");

  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};
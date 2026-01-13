
import { Injectable } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  async analyzeProduct(base64Image: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          parts: [
            { text: "Analyze this product image in extreme detail for pixel-perfect recreation. Describe the product's exact shape, colors, branding, text, and texture. Your description must ensure that when recreated, the product looks identical to this original image with no modifications. Focus on absolute identity preservation for the 'MockinBit' consistency engine." },
            { inlineData: { mimeType: 'image/png', data: base64Image.split(',')[1] } }
          ]
        }
      ]
    });
    return response.text;
  }

  async generateMockup(productDescription: string, medium: 'mug' | 'tshirt' | 'billboard' | 'phone' | 'laptop', editPrompt?: string): Promise<string> {
    let prompt = "";
    const consistencySlogan = "Maintaining 100% product identity fidelity using MockinBit Nano Banana technology. Do not modify the original product design.";
    
    if (medium === 'mug') {
      prompt = `A professional commercial product photograph of a clean, premium white ceramic coffee mug sitting on a modern minimalist marble kitchen counter. On the mug, the following original product is printed with total accuracy: ${productDescription}. Natural bright morning sunlight, 8k resolution, photorealistic. ${consistencySlogan}`;
    } else if (medium === 'tshirt') {
      prompt = `A high-end fashion studio shot of a stylish model wearing a plain premium white cotton t-shirt. The t-shirt features this exact product design centered on the chest: ${productDescription}. Soft professional lighting, clean background, sharp focus. ${consistencySlogan}`;
    } else if (medium === 'billboard') {
      prompt = `A cinematic wide shot of a massive highway billboard at dusk in a modern city like Tokyo. The billboard prominently displays an advertisement for this exact product: ${productDescription}. Vibrant neon city lights, dramatic sky, urban atmosphere. ${consistencySlogan}`;
    } else if (medium === 'phone') {
      prompt = `A close-up shot of a high-end modern smartphone being held by a hand. The phone screen displays a vibrant, professional mobile app UI featuring the original product: ${productDescription}. Soft bokeh background of a trendy cafe. ${consistencySlogan}`;
    } else if (medium === 'laptop') {
      prompt = `A wide shot of a premium silver laptop open on a clean wooden desk. The screen shows a sophisticated website landing page for the exact product: ${productDescription}. Indoor office lighting, professional and clean aesthetic. ${consistencySlogan}`;
    }

    if (editPrompt) {
      prompt += ` Apply the following modification to the ENVIRONMENT ONLY: ${editPrompt}. Do NOT modify the core product identity or appearance.`;
    }

    let aspectRatio: '1:1' | '16:9' | '9:16' = '1:1';
    if (medium === 'billboard' || medium === 'laptop') {
      aspectRatio = '16:9';
    } else if (medium === 'phone') {
      aspectRatio = '9:16';
    }

    const response = await this.ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: aspectRatio
      }
    });

    return `data:image/png;base64,${response.generatedImages[0].image.imageBytes}`;
  }

  async generateVideo(productDescription: string, base64Image: string, medium: string): Promise<string> {
    const prompt = `A cinematic 3D promotional advertisement video. The camera smoothly pans and zooms around the ${medium}, showcasing the exact, unmodified product: ${productDescription} in high detail. Professional lighting, 4k resolution, smooth 24fps motion, commercial quality. Ensuring MockinBit consistency.`;
    
    let operation = await this.ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: prompt,
      image: {
        imageBytes: base64Image.split(',')[1],
        mimeType: 'image/png',
      },
      config: {
        numberOfVideos: 1
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await this.ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("No video URI returned from operation");
    
    // Safety check for appending API key
    const url = downloadLink.includes('?') 
      ? `${downloadLink}&key=${process.env.API_KEY}` 
      : `${downloadLink}?key=${process.env.API_KEY}`;
      
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Video fetch failed: ${response.statusText}`);
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
}

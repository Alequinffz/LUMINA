import { GoogleGenAI } from "@google/genai";

// Robust environment variable retrieval for Vite/Vercel
const getApiKey = () => {
    let key = '';
    
    // 1. Try Vite standard (import.meta.env) - Primary for Vite
    // @ts-ignore
    if (import.meta && import.meta.env && import.meta.env.VITE_API_KEY) {
        // @ts-ignore
        key = import.meta.env.VITE_API_KEY;
    }
    // 2. Try process.env.VITE_API_KEY (Sometimes injected by Vercel build process differently)
    else if (typeof process !== 'undefined' && process.env && process.env.VITE_API_KEY) {
        key = process.env.VITE_API_KEY;
    }
    // 3. Try standard process.env.API_KEY fallback
    else if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
        key = process.env.API_KEY;
    }

    // Remove any accidental whitespace
    key = (key || '').trim();

    // Debug log (masked) to help user verify in Console
    if (key) {
        console.log(`[Lumina AI] API Key detected successfully: ${key.substring(0, 4)}...`);
    } else {
        console.warn("[Lumina AI] CRITICAL: No API Key found in environment variables. Did you Redeploy after adding VITE_API_KEY?");
    }

    return key;
};

// Lazy initialization
let aiInstance: GoogleGenAI | null = null;

const getAi = () => {
    if (!aiInstance) {
        const apiKey = getApiKey();
        // Warn if using placeholder/empty to help debugging
        if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
            console.error("CRITICAL: API Key is missing or default.");
            throw new Error("API Key não encontrada. Se você adicionou no Vercel, faça um REDEPLOY.");
        }
        aiInstance = new GoogleGenAI({ apiKey });
    }
    return aiInstance;
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result as string;
        // Handle both data URL and raw base64 cases safely
        const base64Data = base64String.includes(',') ? base64String.split(',')[1] : base64String;
        resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Helper to resize image to a safe dimension for API usage (prevents Quota/Payload errors)
// Updated with quality parameter and lower defaults for aggressive optimization
const optimizeImageForApi = (base64Str: string, maxDimension = 800, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Str.startsWith('data:') ? base64Str : `data:image/png;base64,${base64Str}`;
        
        img.onload = () => {
            let width = img.width;
            let height = img.height;
            
            // Calculate new dimensions keeping aspect ratio
            if (width > maxDimension || height > maxDimension) {
                const ratio = width / height;
                if (width > height) {
                    width = maxDimension;
                    height = Math.round(maxDimension / ratio);
                } else {
                    height = maxDimension;
                    width = Math.round(maxDimension * ratio);
                }
            }
            
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            
            if (ctx) {
                // High quality scaling
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, width, height);
                
                // Export as JPEG with controlled quality
                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(dataUrl.split(',')[1]);
            } else {
                // Fallback if context fails
                resolve(base64Str.startsWith('data:') ? base64Str.split(',')[1] : base64Str);
            }
        };
        
        // Fallback on error
        img.onerror = () => {
            console.warn("Image optimization failed, sending original.");
            resolve(base64Str.startsWith('data:') ? base64Str.split(',')[1] : base64Str);
        };
    });
};

const handleGeminiError = (error: any): string => {
    console.error("Gemini API Error Detail:", error);
    
    const msg = error.toString().toLowerCase();
    
    if (msg.includes('403') || msg.includes('api key')) {
        return "Erro de Autenticação: Verifique se sua VITE_API_KEY está correta.";
    }
    if (msg.includes('429') || msg.includes('quota') || msg.includes('resource exhausted')) {
        return "Limite da API do Google Atingido: O plano gratuito tem limites de requisições por minuto. Aguarde 30s e tente novamente.";
    }
    if (msg.includes('safety') || msg.includes('blocked')) {
        return "Bloqueio de Segurança: A IA recusou gerar esta imagem por motivos de segurança.";
    }
    if (msg.includes('500') || msg.includes('503') || msg.includes('overloaded')) {
        return "Servidores Google Instáveis: Tente novamente em alguns instantes.";
    }
    
    return error.message || "Erro desconhecido na geração.";
};

// Retry utility for 429 errors
async function retryOperation<T>(operation: () => Promise<T>, retries = 2, delay = 2000): Promise<T> {
    try {
        return await operation();
    } catch (error: any) {
        const msg = error.toString().toLowerCase();
        if (retries > 0 && (msg.includes('429') || msg.includes('503') || msg.includes('overloaded'))) {
            console.warn(`[Lumina AI] Retrying operation due to ${msg.includes('429') ? 'quota' : 'server error'}. Attempts left: ${retries}`);
            await new Promise(resolve => setTimeout(resolve, delay));
            return retryOperation(operation, retries - 1, delay * 2);
        }
        throw error;
    }
}

// 1. Text Prompt / Search
export const askAi = async (prompt: string, useSearch: boolean = false): Promise<string> => {
    try {
        const ai = getAi();
        const modelName = 'gemini-3-flash-preview'; 
        const config: any = {};
        
        if (useSearch) {
            config.tools = [{ googleSearch: {} }];
        }

        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: config
        });
        
        let text = response.text || "Nenhuma resposta gerada.";
        
        if (useSearch && response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
            const chunks = response.candidates[0].groundingMetadata.groundingChunks;
            const links = chunks
                .map((chunk: any) => chunk.web?.uri)
                .filter((uri: string) => !!uri)
                .map((uri: string) => `\n- [Fonte](${uri})`)
                .join('');
            
            if (links) {
                text += `\n\nFontes:${links}`;
            }
        }
        
        return text;
    } catch (error: any) {
        return `Erro: ${handleGeminiError(error)}`;
    }
};

// 2. Image Analysis
export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
    try {
        const ai = getAi();
        // Aggressive optimization for analysis to save bandwidth
        const optimizedImage = await optimizeImageForApi(base64Image, 768, 0.6);
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview', // Switch to flash for efficiency
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: 'image/jpeg',
                            data: optimizedImage
                        }
                    },
                    { text: prompt }
                ]
            }
        });
        return response.text || "Não foi possível analisar a imagem.";
    } catch (error: any) {
        return `Erro: ${handleGeminiError(error)}`;
    }
};

// 3. Image Editing
export const editImage = async (base64Image: string, prompt: string): Promise<string | null> => {
    try {
        const ai = getAi();
        
        // CRITICAL: Aggressive optimization for free tier quotas
        // 768px max dimension and 60% quality drastically reduces payload size
        const optimizedImage = await optimizeImageForApi(base64Image, 768, 0.6);
        
        // Wrap in retry logic
        const response = await retryOperation(async () => {
            return await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [
                        {
                            inlineData: {
                                mimeType: 'image/jpeg',
                                data: optimizedImage
                            }
                        },
                        { text: prompt }
                    ]
                }
            });
        });

        // Robust parsing for image parts
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData && part.inlineData.data) {
                    return part.inlineData.data;
                }
            }
        }
        
        if (response.text) {
             console.warn("Model returned text instead of image:", response.text);
             throw new Error(`A IA não gerou uma imagem. Resposta: ${response.text}`);
        }

        return null;
    } catch (error: any) {
        throw new Error(handleGeminiError(error));
    }
};
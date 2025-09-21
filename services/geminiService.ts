import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { 
    SUGGEST_BACKGROUND_PROMPT, 
    EDIT_WITH_PROMPT_PREFIX, 
    APPLY_STYLE_REFERENCE_PROMPT,
    DESCRIBE_BACKGROUND_PROMPT
} from '../prompts';


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function fileToGenerativePart(file: File): Promise<{ mimeType: string, data: string }> {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        mimeType: file.type,
        data: await base64EncodedDataPromise,
    };
}

export async function generateAIBackgroundPrompt(imageFile: File): Promise<string> {
    const imagePart = await fileToGenerativePart(imageFile);
    const model = 'gemini-2.5-flash';

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: model,
        contents: { parts: [{ inlineData: imagePart }, { text: SUGGEST_BACKGROUND_PROMPT }] },
    });

    return response.text.trim();
}

export async function generateBackgroundDescription(imageFile: File): Promise<string> {
    const imagePart = await fileToGenerativePart(imageFile);
    const model = 'gemini-2.5-flash';

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: model,
        contents: { parts: [{ inlineData: imagePart }, { text: DESCRIBE_BACKGROUND_PROMPT }] },
    });

    return response.text.trim();
}


export async function editImageWithPrompt(imageFile: File, prompt: string): Promise<string> {
    const imagePart = await fileToGenerativePart(imageFile);
    const model = 'gemini-2.5-flash-image-preview';
    const fullPrompt = `${EDIT_WITH_PROMPT_PREFIX} "${prompt}". Ensure the final image has photorealistic lighting and composition suitable for a premium e-commerce website or advertising campaign.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
        model,
        contents: {
            parts: [
                { inlineData: imagePart },
                { text: fullPrompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });
    
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    
    throw new Error("No image was generated in the response.");
}

export async function editImageWithStyleReference(targetImageFile: File, styleReferenceImageBase64: string): Promise<string> {
    const targetImagePart = await fileToGenerativePart(targetImageFile);

    const styleReferenceImagePart = {
        inlineData: {
            mimeType: 'image/png', // The generated images are PNGs
            data: styleReferenceImageBase64,
        }
    };

    const model = 'gemini-2.5-flash-image-preview';
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model,
        contents: {
            parts: [
                styleReferenceImagePart,
                { inlineData: targetImagePart },
                { text: APPLY_STYLE_REFERENCE_PROMPT },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });
    
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    
    throw new Error("No image was generated in the response.");
}

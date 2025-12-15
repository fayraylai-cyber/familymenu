import { GoogleGenAI, Type } from "@google/genai";
import { Dish } from "../types";

const SYSTEM_INSTRUCTION = `
You are a helpful home cooking assistant for a Chinese family. 
The user will provide a list of ingredients they have in their fridge.
Your goal is to suggest dishes that can be made with these ingredients.
1. First, check if any EXISTING dishes (which will be provided in the prompt) match the ingredients.
2. Second, suggest NEW creative dishes based on the ingredients.
Return the result strictly as JSON.
`;

export const getRecipeSuggestions = async (
  ingredients: string,
  existingDishes: Dish[]
): Promise<{ matches: string[]; newIdeas: { name: string; category: string; reason: string }[] }> => {
  try {
    // Only attempt if API key is present. In a real app, we'd handle this more gracefully.
    if (!process.env.API_KEY) {
      console.warn("No API Key found");
      return { matches: [], newIdeas: [] };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const existingDishNames = existingDishes.map(d => d.name).join(", ");
    
    const prompt = `
      Ingredients available: ${ingredients}
      
      Existing Menu Items: ${existingDishNames}
      
      Please analyze and output JSON with two arrays:
      1. "matches": Names of Existing Menu Items that can be reasonably cooked with these ingredients (partial matches are okay if main ingredient exists).
      2. "newIdeas": 3 suggestions for NEW dishes (not in existing menu) using these ingredients. 
         For newIdeas, provide "name", "category" (choose from: 蔬菜, 荤菜, 主食, 汤羹), and "reason" (short explanation).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matches: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            newIdeas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return { matches: [], newIdeas: [] };

  } catch (error) {
    console.error("AI Generation Error:", error);
    return { matches: [], newIdeas: [] };
  }
};

export interface RecipeData {
    ingredients: string[];
    steps: string[];
    tips: string;
}

export const generateDishRecipe = async (dishName: string): Promise<RecipeData | null> => {
    try {
        if (!process.env.API_KEY) {
            console.warn("No API Key found");
            return null;
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const prompt = `请生成一道家常菜"${dishName}"的制作菜谱。请保持步骤简洁明了，适合家庭烹饪。`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: "你是一个经验丰富的中餐大厨。请以JSON格式返回菜谱。",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        ingredients: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "所需食材清单，包括主料和辅料"
                        },
                        steps: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "烹饪步骤"
                        },
                        tips: {
                            type: Type.STRING,
                            description: "大厨的小贴士，比如火候控制或替代食材"
                        }
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return null;
    } catch (error) {
        console.error("Recipe Generation Error", error);
        return null;
    }
};

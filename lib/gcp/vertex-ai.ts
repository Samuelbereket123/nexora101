import { VertexAI, GenerativeModel } from '@google-cloud/vertexai';

// Initialize Vertex AI
const project = process.env.GOOGLE_CLOUD_PROJECT_ID;
const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';

let vertexAI: VertexAI | null = null;
let model: GenerativeModel | null = null;

try {
  if (project) {
    vertexAI = new VertexAI({ project: project, location: location });
    model = vertexAI.getGenerativeModel({ model: 'gemini-1.5-flash-001' });
  }
} catch (e) {
  console.error("Failed to initialize Vertex AI client:", e);
}

export async function generateRewardRecommendation(customerData: any): Promise<any> {
  const useMock = process.env.USE_MOCK_AI === 'true' || !model;

  if (useMock) {
    console.log("Using Mock AI for Reward Generation");
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate latency
    
    // Simple deterministic mock based on spending
    if (customerData.totalSpent > 500) {
        return {
            type: "Discount",
            value: "25% OFF",
            description: "Thanks for being a VIP customer! Enjoy 25% off your next purchase."
        };
    } else if (customerData.totalSpent > 100) {
        return {
            type: "Discount",
            value: "10% OFF",
            description: "Here is a little treat for your loyalty."
        };
    } else {
        return {
            type: "Coupon",
            value: "$5 Credit",
            description: "Come back and shop with us again!"
        };
    }
  }

  const prompt = `
    Analyze this customer data and generate a personalized loyalty reward.
    Customer Data: ${JSON.stringify(customerData)}
    
    Determine the optimal reward type (Discount, Credit, FreeItem), value (e.g., "15% OFF", "$10"), and a short description.
    Focus on retaining the customer or encouraging higher spending.
    
    Return ONLY a JSON object with keys: type, value, description.
  `;

  try {
    const result = await model!.generateContent(prompt);
    const response = await result.response;
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
    
    // Clean up markdown code blocks if present
    const jsonStr = (text || '')?.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr || '{}');
  } catch (error) {
    console.error("Vertex AI Generation Error:", error);
    throw error;
  }
}

export async function generateMarketingPrompt(demandData: any): Promise<string> {
    const useMock = process.env.USE_MOCK_AI === 'true' || !model;
    
    if (useMock) {
        return "A modern, minimalist promotional poster for shoes featuring a discount, high quality 4k render";
    }

    const prompt = `
        Based on the following sales demand data, write a detailed image generation prompt for a marketing poster.
        Demand Data: ${JSON.stringify(demandData)}
        
        The prompt should describe an attractive, high-quality image suitable for social media.
        Include details about style, lighting, and subject.
    `;

    const result = await model!.generateContent(prompt);
    const response = await result.response;
    return response.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

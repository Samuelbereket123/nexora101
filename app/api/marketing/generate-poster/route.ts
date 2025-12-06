import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateMarketingPrompt } from "@/lib/gcp/vertex-ai"; 
// Note: We might merge imagen into vertex-ai or import from imagen.ts. 
import { generateMarketingImage as genImage } from "@/lib/gcp/imagen";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Fetch demand data (mocked aggregation for now, or real if we had it populated)
    const { data: transactions } = await supabase
        .from("transactions")
        .select("item_details")
        .limit(50);
    
    // Simple aggregation of items
    const itemCounts: Record<string, number> = {};
    transactions?.forEach(t => {
        const items = ((t as any).item_details as any)?.items || [];
        items.forEach((item: string) => {
            itemCounts[item] = (itemCounts[item] || 0) + 1;
        });
    });
    
    // Call Vertex AI to get a prompt
    const prompt = await generateMarketingPrompt({ topItems: itemCounts });
    
    // Call Imagen (or Mock) to get Image
    const imageUrl = await genImage(prompt);
    
    // Save to Supabase
    const { data, error } = await supabase
        .from("marketing_assets")
        .insert({
            title: `Campaign ${new Date().toLocaleDateString()}`,
            prompt_used: prompt,
            image_url: imageUrl
        } as any)
        .select()
        .single();

    if (error) throw error;

    return NextResponse.json({ success: true, asset: data });
  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

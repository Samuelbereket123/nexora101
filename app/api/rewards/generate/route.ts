import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateRewardRecommendation } from "@/lib/gcp/vertex-ai";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(); // Await the promise!

    // Get profiles and recent transactions to analyze
    // In a real system, we might loop through all customers. 
    // Here, we'll pick the most active customer or all customers with recent activity.
    const { data: customers, error: profileError } = await supabase
        .from("profiles")
        .select("id, email, first_purchase_date")
        .eq("role", "customer");

    if (profileError) throw profileError;

    const results = [];

    for (const customer of (customers as any[] || [])) {
        // Fetch recent transactions
        const { data: transactions } = await supabase
            .from("transactions")
            .select("amount, created_at")
            .eq("user_id", customer.id);
            
        const totalSpent = (transactions as any[])?.reduce((sum, t) => sum + t.amount, 0) || 0;
        
        // Skip if no spending
        if (totalSpent === 0) continue;

        // Call Vertex AI
        const recommendation = await generateRewardRecommendation({
            customerId: customer.id,
            totalSpent,
            transactionCount: transactions?.length || 0,
            accountAge: customer.first_purchase_date ? new Date().getTime() - new Date(customer.first_purchase_date).getTime() : 0
        });

        // Save Reward to Supabase
        // Calculate expiration (e.g., 30 days from now)
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + 30);

        const { error: insertError } = await supabase
            .from("rewards")
            .insert({
                user_id: customer.id,
                reward_type: recommendation.type,
                value: recommendation.value,
                description: recommendation.description,
                expiration_date: expirationDate.toISOString(),
                is_redeemed: false
            } as any);

        if (!insertError) {
            results.push({ customer: customer.email, reward: recommendation });
            
            // Trigger SMS Notification (Fire and forget)
            fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/notifications/sms`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: customer.id, 
                    message: `You earned a new reward! ${recommendation.value}: ${recommendation.description}` 
                })
            }).catch(e => console.error("Failed to trigger SMS", e));
        }
    }

    return NextResponse.json({ success: true, generated: results.length, details: results });
  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

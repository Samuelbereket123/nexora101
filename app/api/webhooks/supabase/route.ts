import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    // Verify Webhook Secret (Recommended for production)
    // const signature = req.headers.get("x-supabase-signature");
    // ... verification logic ...

    const payload = await req.json();
    console.log("Webhook received:", JSON.stringify(payload, null, 2));

    const { type, table, record } = payload;

    // Handle New Transaction Insert
    if (type === "INSERT" && table === "transactions") {
      // Logic: When a new transaction happens, we could check if user qualifies for a reward immediately
      // For this system, we'll just log it. Or we could call the generate-reward endpoint for that specific user.
      
      console.log(`New transaction for user ${record.user_id}: $${record.amount}`);
      
      // Optional: Trigger reward check for this user
      // await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/rewards/generate?userId=${record.user_id}`, ...);
    }

    // Handle New Reward Insert
    if (type === "INSERT" && table === "rewards") {
      // Logic: Send SMS when a reward is created
      console.log(`New reward for user ${record.user_id}: ${record.value}`);
      
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/notifications/sms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: record.user_id,
            message: `You earned a reward! ${record.value} ${record.reward_type}: ${record.description}. Login to redeem.`
        })
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

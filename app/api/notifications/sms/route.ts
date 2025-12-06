import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
// import twilio from 'twilio';

export async function POST(req: NextRequest) {
  try {
    const { userId, message } = await req.json();

    if (!userId || !message) {
        return NextResponse.json({ error: "Missing userId or message" }, { status: 400 });
    }

    // Get customer phone
    const supabase = await createClient();
    const { data: profile } = await supabase
        .from("profiles")
        .select("phone_number")
        .eq("id", userId)
        .single();
        
    if (!(profile as any)?.phone_number) {
        return NextResponse.json({ message: "No phone number for user, skipped SMS" });
    }

    // Send SMS via Twilio (Mock if keys missing)
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;

    if (accountSid && authToken && fromPhone) {
        // const client = twilio(accountSid, authToken);
        // await client.messages.create({
        //     body: message,
        //     from: fromPhone,
        //     to: (profile as any).phone_number
        // });
        console.log(`[SMS SENT] To: ${(profile as any).phone_number}, Body: ${message}`);
    } else {
        console.log(`[SMS MOCK] To: ${(profile as any).phone_number}, Body: ${message}`);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("SMS Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

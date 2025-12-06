"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Loader2, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function PortalLoginPage() {
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        
        // In a real app, send OTP.
        // For demo, we just check if the phone number exists in profiles
        
        try {
            const { data, error } = await supabase
                .from("profiles")
                .select("id")
                .eq("phone_number", phone)
                .single();
                
            if (error || !data) {
                alert("Phone number not found. Please ask the business to register you.");
                setLoading(false);
                return;
            }
            
            // Redirect to their portal page
            // In real app we would set a session cookie here via OTP verification
            router.push(`/portal/${(data as any).id}`);
            
        } catch (error) {
            alert("Error checking phone number");
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
            <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-lg dark:bg-zinc-900">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                        Customer Portal
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Enter your phone number to check your rewards
                    </p>
                </div>
                
                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                    <Input
                        label="Phone Number"
                        type="tel"
                        required
                        placeholder="+1234567890"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                    
                    <Button type="submit" className="w-full" isLoading={loading}>
                        Access Rewards <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
}

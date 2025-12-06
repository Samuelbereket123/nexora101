"use client";

import { useEffect, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Gift, Clock, History } from "lucide-react";
import { Loader2 } from "lucide-react";

type Reward = {
    id: string;
    reward_type: string;
    value: string;
    description: string;
    expiration_date: string;
    is_redeemed: boolean;
};

type Transaction = {
    id: string;
    amount: number;
    created_at: string;
};

export default function CustomerDashboardPage({ params }: { params: Promise<{ customerId: string }> }) {
    // Correctly unwrap params using React.use()
    const { customerId } = use(params);
    
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        if (!customerId) return;
        
        const fetchData = async () => {
            const [rewardsRes, transRes] = await Promise.all([
                supabase.from("rewards").select("*").eq("user_id", customerId).eq("is_redeemed", false),
                supabase.from("transactions").select("*").eq("user_id", customerId).order("created_at", { ascending: false })
            ]);
            
            if (rewardsRes.data) setRewards(rewardsRes.data as Reward[]);
            if (transRes.data) setTransactions(transRes.data as Transaction[]);
            setLoading(false);
        };
        
        fetchData();
    }, [customerId]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black p-4 md:p-8">
            <div className="mx-auto max-w-4xl space-y-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">myLoyalty Rewards</h1>
                    <p className="text-gray-500 dark:text-gray-400">Welcome back!</p>
                </header>
                
                <section>
                    <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                        <Gift className="mr-2 h-5 w-5 text-indigo-500" /> Your Active Rewards
                    </h2>
                    
                    {rewards.length === 0 ? (
                        <Card className="bg-white dark:bg-zinc-900">
                            <CardContent className="p-8 text-center text-gray-500">
                                No active rewards at the moment. Keep shopping to earn!
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {rewards.map((reward) => (
                                <div key={reward.id} className="relative overflow-hidden rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg">
                                    <div className="relative z-10">
                                        <div className="text-3xl font-bold">{reward.value}</div>
                                        <div className="text-lg font-medium opacity-90">{reward.reward_type}</div>
                                        <p className="mt-2 text-sm opacity-80">{reward.description}</p>
                                        <div className="mt-4 flex items-center text-xs opacity-75">
                                            <Clock className="mr-1 h-3 w-3" /> Expires: {new Date(reward.expiration_date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white opacity-10" />
                                    <div className="absolute -top-4 -left-4 h-16 w-16 rounded-full bg-white opacity-10" />
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                
                <section>
                    <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                        <History className="mr-2 h-5 w-5 text-gray-500" /> Purchase History
                    </h2>
                    <Card>
                        <CardContent className="p-0">
                            {transactions.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No purchase history found.</div>
                            ) : (
                                <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                                    {transactions.map((tx) => (
                                        <div key={tx.id} className="flex items-center justify-between p-4">
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {new Date(tx.created_at).toLocaleDateString()}
                                            </div>
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                ${tx.amount.toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>
            </div>
        </div>
    );
}

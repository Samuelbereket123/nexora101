"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Loader2, Gift, Sparkles } from "lucide-react";

type Reward = {
  id: string;
  user_id: string;
  reward_type: string;
  value: string;
  description: string;
  expiration_date: string;
  is_redeemed: boolean;
  created_at: string;
};

export default function RewardsPage() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    const { data, error } = await supabase
      .from("rewards")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setRewards(data as Reward[]);
    }
    setLoading(false);
  };

  const handleGenerateRewards = async () => {
    setGenerating(true);
    try {
        // In a real flow, this might be triggered automatically via webhook.
        // For the hackathon/demo, we allow manual triggering to see it in action.
        const response = await fetch("/api/rewards/generate", {
            method: "POST",
        });
        
        if (!response.ok) {
            throw new Error("Failed to generate rewards");
        }
        
        await fetchRewards();
        alert("AI Rewards generated successfully!");
    } catch (error: any) {
        alert("Error: " + error.message);
    } finally {
        setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          AI Rewards
        </h2>
        <Button onClick={handleGenerateRewards} isLoading={generating} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Generate Rewards
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Rewards</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : rewards.length === 0 ? (
            <div className="text-center p-8 text-gray-500">
              No rewards generated yet. Record some transactions and click Generate!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rewards.map((reward) => (
                <div
                  key={reward.id}
                  className="rounded-lg border border-gray-200 p-4 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
                      <Gift className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    {reward.is_redeemed ? (
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                            Redeemed
                        </span>
                    ) : (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            Active
                        </span>
                    )}
                  </div>
                  <div className="mt-4">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      {reward.value} {reward.reward_type}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {reward.description}
                    </p>
                    <p className="mt-4 text-xs text-gray-400">
                      Expires: {new Date(reward.expiration_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

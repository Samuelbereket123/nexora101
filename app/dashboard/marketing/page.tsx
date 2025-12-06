"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Loader2, ImageIcon, Wand2, Download } from "lucide-react";
import Image from "next/image";

type MarketingAsset = {
  id: string;
  title: string;
  image_url: string;
  prompt_used: string;
  generated_at: string;
};

export default function MarketingPage() {
  const [assets, setAssets] = useState<MarketingAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    const { data, error } = await supabase
      .from("marketing_assets")
      .select("*")
      .order("generated_at", { ascending: false });

    if (data) {
      setAssets(data as MarketingAsset[]);
    }
    setLoading(false);
  };

  const handleGeneratePoster = async () => {
    setGenerating(true);
    try {
        const response = await fetch("/api/marketing/generate-poster", {
            method: "POST",
        });
        
        if (!response.ok) {
            throw new Error("Failed to generate poster");
        }
        
        await fetchAssets();
        alert("Marketing poster generated successfully!");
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
          Marketing Assets
        </h2>
        <Button onClick={handleGeneratePoster} isLoading={generating} className="gap-2">
            <Wand2 className="h-4 w-4" />
            Generate Poster
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generated Posters</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : assets.length === 0 ? (
            <div className="text-center p-8 text-gray-500">
              No marketing assets generated yet. Click 'Generate Poster' to create one!
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="relative aspect-3/4 w-full bg-gray-100 dark:bg-zinc-800">
                    <Image
                      src={asset.image_url}
                      alt={asset.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                      {asset.title}
                    </h3>
                    <p className="text-xs text-gray-500 mb-3 line-clamp-2" title={asset.prompt_used}>
                      Prompt: {asset.prompt_used}
                    </p>
                    <a 
                        href={asset.image_url} 
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-zinc-800 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-700"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                    </a>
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

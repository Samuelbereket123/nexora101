"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Loader2, Plus, History } from "lucide-react";

type Customer = {
  id: string;
  email: string;
};

type Transaction = {
  id: string;
  amount: number;
  created_at: string;
  user_id: string;
};

export default function TransactionsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [items, setItems] = useState("");
  
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [custRes, transRes] = await Promise.all([
      supabase.from("profiles").select("id, email").eq("role", "customer"),
      supabase.from("transactions").select("*").order("created_at", { ascending: false }).limit(10)
    ]);

    if (custRes.data) setCustomers(custRes.data);
    if (transRes.data) setTransactions(transRes.data);
    setLoading(false);
  };

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
        alert("Please select a customer");
        return;
    }
    setSubmitting(true);

    try {
      const { error } = await supabase.from("transactions").insert({
        user_id: selectedCustomer,
        amount: parseFloat(amount),
        item_details: { items: items.split(",").map(i => i.trim()) }, 
      } as any);

      if (error) throw error;
      
      setAmount("");
      setItems("");
      fetchData(); // Refresh list
    } catch (error: any) {
      alert("Error recording transaction: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Transactions
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Record Transaction Form */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Record Purchase</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleTransaction} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-gray-200">Customer</label>
                <select
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    value={selectedCustomer}
                    onChange={(e) => setSelectedCustomer(e.target.value)}
                    required
                >
                    <option value="">Select a customer</option>
                    {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.email}</option>
                    ))}
                </select>
              </div>

              <Input
                label="Amount ($)"
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
              
              <Input
                label="Items (comma filtered)"
                type="text"
                value={items}
                onChange={(e) => setItems(e.target.value)}
                placeholder="Shoes, Belt, Socks"
              />

              <Button type="submit" className="w-full" isLoading={submitting}>
                <Plus className="mr-2 h-4 w-4" />
                Record Transaction
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Transactions List */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center p-8 text-gray-500">
                No transactions recorded yet.
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-4 dark:border-zinc-800"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center dark:bg-green-900/30">
                        <History className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          Purchase
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(tx.created_at).toLocaleString()}
                        </p>
                      </div>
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
      </div>
    </div>
  );
}

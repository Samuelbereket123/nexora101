"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Loader2, UserPlus, Phone, Mail } from "lucide-react";

type Customer = {
  id: string;
  email: string;
  phone_number: string | null;
  first_purchase_date: string | null;
  created_at: string;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ email: "", phone_number: "" });
  const supabase = createClient();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    // In a real app, you might want to paginate this or filter
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "customer")
      .order("created_at", { ascending: false });

    if (data) {
      setCustomers(data as Customer[]);
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);

    try {
      // 1. Create auth user (server-side usually, but using client for hackathon speed/simplicity if RLS allows or using a "Invite" flow)
      // Actually, standard Supabase client-side signUp creates a user. 
      // For a business registering a customer, we might just want to create a profile entry, 
      // but 'profiles' references 'auth.users'. 
      // So we must create an auth user. 
      // We'll use a dummy password for now or send an invite.
      // For this demo, we'll assume the business creates the account with a default password.
      
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newCustomer.email,
        password: "tempPassword123!", // In production: send invite email
        options: {
          data: {
            role: "customer", // metadata
          }
        }
      });
      
      if (authError) throw authError;

      if (authData.user) {
        // Update profile with phone number (if triggers didn't handle it fully or we want to be explicit)
        const { error: profileError } = await (supabase
            .from("profiles") as any)
            .update({ 
                phone_number: newCustomer.phone_number,
                role: 'customer'
            })
            .eq("id", authData.user.id);
            
         if (profileError) throw profileError;
      }
      
      setNewCustomer({ email: "", phone_number: "" });
      fetchCustomers();
      
    } catch (error: any) {
      alert("Error registering customer: " + error.message);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Customers
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Registration Form */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Register New Customer</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <Input
                label="Email"
                type="email"
                required
                value={newCustomer.email}
                onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                placeholder="customer@example.com"
              />
              <Input
                label="Phone Number"
                type="tel"
                value={newCustomer.phone_number}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone_number: e.target.value })}
                placeholder="+1 234 567 8900"
              />
              <Button type="submit" className="w-full" isLoading={isRegistering}>
                <UserPlus className="mr-2 h-4 w-4" />
                Register Customer
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Customer List */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Customers</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : customers.length === 0 ? (
              <div className="text-center p-8 text-gray-500">
                No customers found. Register one to get started.
              </div>
            ) : (
              <div className="space-y-4">
                {customers.map((customer) => (
                  <div
                    key={customer.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-4 dark:border-zinc-800"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center dark:bg-zinc-800">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                          {customer.email.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {customer.email}
                        </p>
                        <div className="flex items-center text-xs text-gray-500">
                           {customer.phone_number && (
                               <span className="flex items-center mr-3">
                                   <Phone className="mr-1 h-3 w-3" /> {customer.phone_number}
                               </span>
                           )}
                           <span className="flex items-center">
                               <Mail className="mr-1 h-3 w-3" /> {new Date(customer.created_at).toLocaleDateString()}
                           </span>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      View Profile
                    </Button>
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

import { Users, CreditCard, Gift, TrendingUp } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Overview
        </h2>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Customers"
          value="2,345"
          icon={Users}
          trend="+180"
          description="from last month"
        />
        <StatsCard
          title="Total Revenue"
          value="$45,231.89"
          icon={CreditCard}
          trend="+20.1%"
          description="from last month"
        />
        <StatsCard
          title="Active Rewards"
          value="573"
          icon={Gift}
          trend="+201"
          description="since last week"
        />
        <StatsCard
          title="Campaign ROI"
          value="24.5%"
          icon={TrendingUp}
          trend="+4%"
          description="from last campaign"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Transactions</h3>
          </div>
          <div className="flex items-center justify-center p-8 text-sm text-gray-500 dark:text-gray-400">
            Chart Placeholder
          </div>
        </div>
        <div className="col-span-3 rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center">
                <div className="h-9 w-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                  <CreditCard className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none text-gray-900 dark:text-white">
                    New purchase recorded
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    2 minutes ago
                  </p>
                </div>
                <div className="ml-auto font-medium text-sm text-gray-900 dark:text-white">
                  +$250.00
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

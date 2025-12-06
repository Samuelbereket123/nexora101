import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowRight, CheckCircle, Smartphone, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-black">
      <header className="flex h-16 items-center justify-between border-b border-gray-100 bg-white/80 px-6 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400">
          <Zap className="h-5 w-5 fill-current" />
          <span>Loyalty AI</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="sm">Get Started</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden pt-24 pb-32">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
              <span className="block">Next-Gen Loyalty</span>
              <span className="block text-indigo-600 dark:text-indigo-400">
                Powered by AI
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-500 dark:text-gray-400">
              Transform customer retention with personalized AI rewards and generated marketing assets. 
              Seamlessly integrated with Supabase and Google Cloud.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="px-8">
                  Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/portal">
                <Button variant="outline" size="lg">
                  Customer Portal
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-gray-50 py-24 dark:bg-zinc-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 md:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/30">
                  <Zap className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-gray-900 dark:text-white">AI Rewards</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">
                  Automatically generate personalized rewards based on customer spending habits using Vertex AI.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
                  <Smartphone className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-gray-900 dark:text-white">Smart Marketing</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">
                  Create stunning social media posters in seconds with our integrated generative AI tools.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-gray-900 dark:text-white">Seamless Sync</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">
                  Real-time data synchronization with Supabase and instant SMS notifications via Twilio.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white py-12 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-7xl px-4 text-center text-gray-500 dark:text-gray-400">
          <p>&copy; 2024 Loyalty AI System. Built with Next.js, Supabase & Google Cloud.</p>
        </div>
      </footer>
    </div>
  );
}

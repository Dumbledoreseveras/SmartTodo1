import { Link, useLocation } from "wouter";
import { Brain, Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                <Brain className="inline-block w-6 h-6 text-secondary mr-2" />
                Smart Todo AI
              </h1>
            </div>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <Link href="/">
                  <Button
                    variant={location === "/" ? "default" : "ghost"}
                    size="sm"
                    className={location === "/" ? "bg-primary/10 text-primary" : ""}
                  >
                    Dashboard
                  </Button>
                </Link>
                <Link href="/context">
                  <Button
                    variant={location === "/context" ? "default" : "ghost"}
                    size="sm"
                    className={location === "/context" ? "bg-primary/10 text-primary" : ""}
                  >
                    Context
                  </Button>
                </Link>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm">
              <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            </Button>
            <div className="relative">
              <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                <User className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

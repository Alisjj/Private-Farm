import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { AuthProvider } from "@/hooks/use-auth";
import Sidebar from "@/components/sidebar";
import AuthPage from "@/pages/auth-page";
import Home from "@/pages/home";
import Production from "@/pages/production";
import Sales from "@/pages/sales";
import Customers from "@/pages/customers";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-farm-green/5 to-farm-blue/5">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-farm-green"></div>
          <p className="mt-4 text-gray-600">Loading EggPro...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!user ? (
        <Route path="/" component={AuthPage} />
      ) : (
        <div className="flex h-screen bg-gray-50">
          <Sidebar user={user} />
          <main className="flex-1 overflow-auto">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/production" component={Production} />
              <Route path="/sales" component={Sales} />
              <Route path="/customers" component={Customers} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

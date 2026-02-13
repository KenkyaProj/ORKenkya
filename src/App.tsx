import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { SubscriptionGuard } from "@/components/SubscriptionGuard";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import Onboarding from "@/components/Onboarding";
import Landing from "./pages/Landing";
import Index from "./pages/Index";
import Services from "./pages/Services";
import NewQuote from "./pages/NewQuote";
import QuoteHistory from "./pages/QuoteHistory";
import QuoteView from "./pages/QuoteView";
import Admin from "./pages/Admin";
import Plans from "./pages/Plans";
import Faq from "./pages/Faq";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  const checkOnboarding = useCallback(async () => {
    if (!user) { setOnboardingChecked(true); return; }
    const { data } = await supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', user.id)
      .single();
    if (data && !(data as any).onboarding_completed) {
      setShowOnboarding(true);
    }
    setOnboardingChecked(true);
  }, [user]);

  useEffect(() => { checkOnboarding(); }, [checkOnboarding]);

  if (loading || (!user && onboardingChecked)) {
    return null; // Let the main App handle unauthenticated state
  }

  if (loading || !onboardingChecked) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />;
  }

  return (
    <AppLayout onRedoOnboarding={() => setShowOnboarding(true)}>
      <SubscriptionGuard>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/services" element={<Services />} />
          <Route path="/quotes/new" element={<NewQuote />} />
          <Route path="/quotes/:id" element={<QuoteView />} />
          <Route path="/quotes" element={<QuoteHistory />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SubscriptionGuard>
    </AppLayout>
  );
}

function AuthRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <Auth />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AuthWrapper />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

function AuthWrapper() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );

  return (
    <Routes>
      <Route path="/auth" element={<AuthRoute />} />
      {!user ? (
        <>
          <Route path="/" element={<Landing />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        <Route path="/*" element={<ProtectedRoutes />} />
      )}
    </Routes>
  );
}

export default App;

import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { I18nProvider } from "@/context/I18nContext";
import { Layout } from "@/components/layout/Layout";

import NotFound from "@/pages/not-found";
import SplashPage from "@/pages/splash";
import AuthPage from "@/pages/auth";
import OnboardingPage from "@/pages/onboarding";
import HomePage from "@/pages/home";
import ListingsPage from "@/pages/listings";
import ListingDetailPage from "@/pages/listing-detail";
import SellPage from "@/pages/sell";
import SellerDashboard from "@/pages/seller-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import BookingsPage from "@/pages/bookings";
import ProfilePage from "@/pages/profile";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/splash" component={SplashPage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/">
        <Layout>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/listings" component={ListingsPage} />
            <Route path="/listings/:id" component={ListingDetailPage} />
            <Route path="/sell" component={SellPage} />
            <Route path="/dashboard/seller" component={SellerDashboard} />
            <Route path="/dashboard/admin" component={AdminDashboard} />
            <Route path="/bookings" component={BookingsPage} />
            <Route path="/profile" component={ProfilePage} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <I18nProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </I18nProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
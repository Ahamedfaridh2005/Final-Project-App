import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import SplashScreen from "./components/SplashScreen";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ReportIssue from "./pages/ReportIssue";
import TestClassification from "./pages/TestClassification";
import TestAdvancedFeatures from "./pages/TestAdvancedFeatures";
import TestDuplicateDetection from "./pages/TestDuplicateDetection";
import TestAdvancedDuplicateDetection from "./pages/TestAdvancedDuplicateDetection";
import TestExactDuplicateScenario from "./pages/TestExactDuplicateScenario";
import TestPreSaveDuplicateDetection from "./pages/TestPreSaveDuplicateDetection";
import NotFound from "./pages/NotFound";
import { ReportsProvider } from "@/hooks/useReports";

const queryClient = new QueryClient();

const App = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Check if splash has been shown in this session
    const splashShown = sessionStorage.getItem('splashShown');
    if (splashShown) {
      setShowSplash(false);
    }
  }, []);

  const handleSplashComplete = () => {
    sessionStorage.setItem('splashShown', 'true');
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ReportsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/report" element={<ReportIssue />} />
              <Route path="/test-classification" element={<TestClassification />} />
              <Route path="/test-advanced" element={<TestAdvancedFeatures />} />
              <Route path="/test-duplicates" element={<TestDuplicateDetection />} />
              <Route path="/test-advanced-duplicates" element={<TestAdvancedDuplicateDetection />} />
              <Route path="/test-exact-duplicate" element={<TestExactDuplicateScenario />} />
              <Route path="/test-presave-duplicates" element={<TestPreSaveDuplicateDetection />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ReportsProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

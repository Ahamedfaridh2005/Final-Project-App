import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { Home, LogOut, Bell } from "lucide-react";
import DashboardOverview from "@/components/admin/DashboardOverview";
import ReportsSection from "@/components/admin/ReportsSection";
import DepartmentsSection from "@/components/admin/DepartmentsSection";
import CommunityMetrics from "@/components/admin/CommunityMetrics";
import InteractiveMap from "@/components/admin/InteractiveMap";
import { useReports } from "@/hooks/useReports";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { reports } = useReports();
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-background page-transition">
      {/* Header */}
      <header className="border-b bg-white animate-slide-up">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-civic-blue rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">C</span>
                </div>
                <span className="text-lg font-semibold text-foreground">CivicFix</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                onClick={() => navigate('/')}
              >
                <Home className="h-4 w-4" />
                Home
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                📊 Dashboard
              </Button>
              <Button className="bg-civic-blue hover:bg-civic-blue-dark text-white px-4 py-2 text-sm">
                Admin
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Municipal Admin Portal</h1>
          <p className="text-muted-foreground">Manage civic issue reports, assign tasks, and track departmental performance.</p>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-muted/30">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-white">
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-white">
              Reports
            </TabsTrigger>
            <TabsTrigger value="departments" className="data-[state=active]:bg-white">
              Departments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <div className="space-y-8">
              <DashboardOverview />
              <CommunityMetrics />
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Live Issue Map</CardTitle>
                </CardHeader>
                <CardContent>
                  <InteractiveMap reports={reports} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <ReportsSection />
          </TabsContent>

          <TabsContent value="departments">
            <DepartmentsSection />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-civic-blue rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">C</span>
                </div>
                <span className="font-semibold">CivicFix</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Empowering communities to report, track, and resolve civic issues efficiently. Making cities better, together.
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>📧 support@civicfix.com</p>
                <p>📞 1-800-CIVIC-FIX</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-4">Platform</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>How It Works</p>
                <p>Report Issue</p>
                <p>Dashboard</p>
                <p>Admin Portal</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-4">Support</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Help Center</p>
                <p>Contact Us</p>
                <p>API Documentation</p>
                <p>Status Page</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-4">Legal</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Privacy Policy</p>
                <p>Terms of Service</p>
                <p>Cookie Policy</p>
                <p>Accessibility</p>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              © 2024 CivicFix. All rights reserved. Built for better communities.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">💜</span>
              <span className="text-sm text-muted-foreground">📘</span>
              <span className="text-sm text-muted-foreground">📧</span>
              <span className="text-sm text-muted-foreground">📱</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdminDashboard;
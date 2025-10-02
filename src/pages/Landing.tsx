import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { MapPin, Users, CheckCircle, Clock, Building2, MessageCircle } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";

const Landing = () => {
  const navigate = useNavigate();
  
  const issuesReported = useCountUp({ end: 500, duration: 2500 });
  const issuesResolved = useCountUp({ end: 350, duration: 2500 });
  const activeCitizens = useCountUp({ end: 1200, duration: 2500 });
  const avgResponseTime = useCountUp({ end: 24, duration: 2500 });

  return (
    <div className="min-h-screen bg-background page-transition">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 lg:py-32 animate-gradient-flow">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-4xl font-bold text-white lg:text-6xl animate-slide-up">
              Report Civic Issues & Make a Difference
            </h1>
            <p className="mb-8 text-xl text-white/90 lg:text-2xl animate-fade-in">
              Help us improve your community by reporting issues you encounter. 
              Track your reports and see the impact you're making.
            </p>
            <Button 
              size="lg" 
              className="bg-white text-civic-blue hover:bg-white/90 font-semibold px-8 py-3 text-lg shadow-civic hover-lift animate-scale-in"
              onClick={() => navigate('/auth')}
            >
              Get Started
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground lg:text-4xl">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple steps to report issues and track their resolution
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-3">
            <Card className="text-center shadow-card hover-lift animate-stagger">
              <CardContent className="p-8">
                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-civic-blue/10 animate-float">
                  <MessageCircle className="h-8 w-8 text-civic-blue" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Report Issues</h3>
                <p className="text-muted-foreground">
                  Easily report civic issues with photos, location, and detailed descriptions
                </p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-card hover-lift animate-stagger">
              <CardContent className="p-8">
                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-status-progress/10 animate-float" style={{ animationDelay: '0.5s' }}>
                  <Clock className="h-8 w-8 text-status-progress" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Track Progress</h3>
                <p className="text-muted-foreground">
                  Monitor the status of your reports and receive updates on resolution
                </p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-card hover-lift animate-stagger">
              <CardContent className="p-8">
                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-status-resolved/10 animate-float" style={{ animationDelay: '1s' }}>
                  <CheckCircle className="h-8 w-8 text-status-resolved" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">See Results</h3>
                <p className="text-muted-foreground">
                  Watch as your community improves through collaborative civic engagement
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-civic-gray py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-4 text-center">
            <div>
              <div className="mb-2 text-3xl font-bold text-civic-blue lg:text-4xl tabular-nums">{issuesReported}+</div>
              <div className="text-muted-foreground">Issues Reported</div>
            </div>
            <div>
              <div className="mb-2 text-3xl font-bold text-status-resolved lg:text-4xl tabular-nums">{issuesResolved}+</div>
              <div className="text-muted-foreground">Issues Resolved</div>
            </div>
            <div>
              <div className="mb-2 text-3xl font-bold text-civic-blue lg:text-4xl tabular-nums">{activeCitizens}+</div>
              <div className="text-muted-foreground">Active Citizens</div>
            </div>
            <div>
              <div className="mb-2 text-3xl font-bold text-status-progress lg:text-4xl tabular-nums">{avgResponseTime}hrs</div>
              <div className="text-muted-foreground">Avg Response Time</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground lg:text-4xl">
              Ready to Make a Difference?
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Join thousands of citizens working together to improve our community
            </p>
            <Button 
              size="lg"
              className="bg-civic-blue hover:bg-civic-blue-dark font-semibold px-8 py-3 text-lg shadow-civic"
              onClick={() => navigate('/auth')}
            >
              Start Reporting Issues
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-civic-blue" />
              <span className="text-lg font-semibold">Civic Report</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Civic Report. Making communities better together.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
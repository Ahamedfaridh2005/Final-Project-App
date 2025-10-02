import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import InteractiveMap from "./InteractiveMap";
import { useCountUp } from "@/hooks/useCountUp";
import { mockReports } from "@/data/mockReports";

const CommunityMetrics = () => {
  const reportsMonth = useCountUp({ end: 167, duration: 2500 });
  const resolutionRate = useCountUp({ end: 89, duration: 2500 });
  const avgResponseTime = useCountUp({ end: 2.1, duration: 2500, decimals: 1 });
  const urgentIssues = useCountUp({ end: 12, duration: 2500 });

  const metrics = [
    { label: "Reports This Month", value: reportsMonth, suffix: "", color: "text-civic-blue" },
    { label: "Resolution Rate", value: resolutionRate, suffix: "%", color: "text-status-resolved" },
    { label: "Avg Response Time", value: avgResponseTime, suffix: "d", color: "text-civic-orange" },
    { label: "Urgent Issues", value: urgentIssues, suffix: "", color: "text-red-600" }
  ];

  const testimonials = [
    {
      text: "CivicFix transformed how our neighborhood handles local issues. The response time has improved by 40% since we started using it.",
      author: "Sarah Chen",
      role: "Community Advocate",
      location: "Downtown District"
    },
    {
      text: "The analytics dashboard helps us allocate resources more efficiently. We can now see patterns and prevent issues before they become major problems.",
      author: "Mike Rodriguez", 
      role: "Public Works Director",
      location: "City Hall"
    },
    {
      text: "I love getting updates on my reports. Finally, a way to know that my voice is being heard and issues are being addressed.",
      author: "Emily Thompson",
      role: "Local Resident",
      location: "Riverside Community"
    }
  ];

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Community Performance Metrics</CardTitle>
          <p className="text-muted-foreground text-sm">
            Real-time insights into civic issue resolution and community engagement.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {metrics.map((metric, index) => (
              <div key={index} className="text-center">
                <p className={`text-2xl font-bold ${metric.color} tabular-nums`}>
                  {metric.value}{metric.suffix}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{metric.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Issue Map */}
      <Card>
        <CardHeader>
          <CardTitle>Live Issue Map</CardTitle>
          <p className="text-muted-foreground text-sm">
            Explore reported civic issues in your area. Click on any marker to view detailed information about the issue.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-orange-600">🔶 Interactive Issue Tracker</span>
            </div>
            <InteractiveMap reports={mockReports} />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  Urgent
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  High Priority
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Medium Priority
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Low Priority
                </span>
              </div>
              <span>📊 Leaflet | © OpenStreetMap</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Community Testimonials */}
      <Card>
        <CardHeader>
          <CardTitle>What Our Community Says</CardTitle>
          <p className="text-muted-foreground text-sm">
            Real feedback from citizens and municipal staff using CivicFix to improve their communities.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="space-y-4">
                <div className="flex items-center gap-1 text-orange-400">
                  {[...Array(5)].map((_, i) => (
                    <span key={i}>⭐</span>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground italic">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-civic-blue rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {testimonial.author.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{testimonial.author}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunityMetrics;
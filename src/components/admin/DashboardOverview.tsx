import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";
import { useReports } from "@/hooks/useReports";

const DashboardOverview = () => {
  const activeReports = useCountUp({ end: 41, duration: 2000 });
  const resolvedToday = useCountUp({ end: 8, duration: 2000 });
  const avgResponse = useCountUp({ end: 2.3, duration: 2000, decimals: 1 });
  const satisfaction = useCountUp({ end: 94, duration: 2000 });

  const stats = [
    { label: "Active Reports", value: activeReports, suffix: "", subtext: "↑ 12% from last week", color: "text-civic-orange" },
    { label: "Resolved Today", value: resolvedToday, suffix: "", subtext: "On track yesterday", color: "text-status-resolved" },
    { label: "Avg Response", value: avgResponse, suffix: "d", subtext: "↓ 15% improvement", color: "text-civic-orange" },
    { label: "Satisfaction", value: satisfaction, suffix: "%", subtext: "↑ 2% from last month", color: "text-civic-blue" }
  ];

  const { reports } = useReports();
  const recentReports = reports.slice(0, 3);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-status-resolved';
      case 'In Progress':
        return 'bg-civic-blue';
      case 'Acknowledged':
        return 'bg-civic-orange';
      default:
        return 'bg-muted';
    }
  };

  const getPriorityIndicator = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return '🔴';
      case 'High':
        return '🟠';
      case 'Medium':
        return '🟡';
      case 'Low':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const departmentPerformance = [
    { name: "Public Works", active: "12", resolved: "45", avgTime: "3.2d" },
    { name: "Parks & Recreation", active: "8", resolved: "32", avgTime: "2.8d" },
    { name: "Sanitation", active: "15", resolved: "67", avgTime: "1.9d" },
    { name: "Traffic Management", active: "6", resolved: "23", avgTime: "4.1d" }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color} tabular-nums`}>
                  {stat.value}{stat.suffix}
                </p>
                <p className="text-xs text-muted-foreground">{stat.subtext}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Reports and Department Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{getPriorityIndicator(report.priority)}</span>
                    <p className="font-medium text-sm">{report.category}: {report.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{report.location}</p>
                  <p className="text-xs text-muted-foreground">🤖 AI Priority: {report.priority}</p>
                </div>
                <Badge className={`${getStatusColor(report.status)} text-white text-xs`}>
                  {report.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Department Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {departmentPerformance.map((dept, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm">{dept.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{dept.active} active</span>
                    <span>•</span>
                    <span>{dept.resolved} resolved</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Avg Response Time</span>
                  <span className="font-medium">{dept.avgTime}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;
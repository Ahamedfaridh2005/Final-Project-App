import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const DepartmentsSection = () => {
  const departments = [
    {
      name: "Public Works",
      status: "8 active",
      activeIssues: 12,
      resolvedThisMonth: 45,
      avgResponseTime: "3.2d"
    },
    {
      name: "Parks & Recreation", 
      status: "3 active",
      activeIssues: 8,
      resolvedThisMonth: 32,
      avgResponseTime: "2.8d"
    },
    {
      name: "Sanitation",
      status: "6 active", 
      activeIssues: 15,
      resolvedThisMonth: 67,
      avgResponseTime: "1.9d"
    },
    {
      name: "Traffic Management",
      status: "5 active",
      activeIssues: 6,
      resolvedThisMonth: 23, 
      avgResponseTime: "4.1d"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {departments.map((dept, index) => (
        <Card key={index} className="border border-gray-200">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">{dept.name}</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {dept.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Active Issues</p>
                <p className="font-semibold text-lg">{dept.activeIssues}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Resolved This Month</p>
                <p className="font-semibold text-lg">{dept.resolvedThisMonth}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Average Response Time</p>
                <p className="font-semibold text-lg">{dept.avgResponseTime}</p>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full flex items-center justify-center gap-2 text-civic-blue border-civic-blue hover:bg-civic-blue hover:text-white"
            >
              👥 Manage Team
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DepartmentsSection;
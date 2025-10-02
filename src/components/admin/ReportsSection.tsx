import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";

const ReportsSection = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const reports = [
    {
      id: "#xj3s",
      title: "Large pothole on Main Street",
      location: "Main St & 5th Ave",
      reporter: "Sarah Johnson",
      assignedTo: "John Smith",
      department: "Public Works",
      completion: "1/8/2024",
      status: "In Progress",
      priority: "High"
    },
    {
      id: "#kl8m",
      title: "Broken streetlight in park", 
      location: "Central Park, North Path",
      reporter: "David Chen",
      assignedTo: "Mike Rodriguez", 
      department: "Parks & Recreation",
      completion: "1/8/2024",
      status: "Resolved",
      priority: "Medium"
    },
    {
      id: "#p9q1",
      title: "Overflowing trash bin",
      location: "Pine Street Bus Stop",
      reporter: "Emily Thompson",
      assignedTo: "Lisa Park",
      department: "Sanitation",
      completion: "1/29/2024",
      status: "Acknowledged",
      priority: "Low"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Progress':
        return 'bg-civic-blue';
      case 'Resolved': 
        return 'bg-status-resolved';
      case 'Acknowledged':
        return 'bg-civic-orange';
      default:
        return 'bg-muted';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'text-red-600';
      case 'Medium':
        return 'text-orange-600';
      case 'Low':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          All Reports
        </Button>
      </div>

      {/* Reports Table */}
      <div className="space-y-4">
        {reports.map((report) => (
          <div key={report.id} className="bg-white border rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">{report.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Report ID: {report.id} • {report.department}
                </p>
                <p className="text-sm text-muted-foreground">📍 {report.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button className="bg-civic-blue hover:bg-civic-blue-dark text-white px-4 py-1 text-sm">
                  Assign
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="font-medium">Reporter</p>
                <p className="text-muted-foreground">{report.reporter}</p>
              </div>
              <div>
                <p className="font-medium">Assigned To</p>
                <p className="text-muted-foreground">{report.assignedTo}</p>
              </div>
              <div>
                <p className="font-medium">Department</p>
                <p className="text-muted-foreground">{report.department}</p>
              </div>
              <div>
                <p className="font-medium">Est. Completion</p>
                <p className="text-muted-foreground">{report.completion}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge className={`${getStatusColor(report.status)} text-white`}>
                {report.status}
              </Badge>
              <Badge variant="outline" className={getPriorityColor(report.priority)}>
                {report.priority}
              </Badge>
              <Button variant="outline" size="sm" className="text-xs">
                Update Status
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsSection;
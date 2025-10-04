import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";
import { useReports } from "@/hooks/useReports";

const ReportsSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { reports } = useReports();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(r =>
      r.title.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q) ||
      r.department.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q) ||
      r.priority.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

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
      case 'Critical':
        return 'text-red-600 font-bold';
      case 'High':
        return 'text-orange-600 font-semibold';
      case 'Medium':
        return 'text-yellow-600';
      case 'Low':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-600 hover:bg-red-700';
      case 'High':
        return 'bg-orange-500 hover:bg-orange-600';
      case 'Medium':
        return 'bg-yellow-500 hover:bg-yellow-600';
      case 'Low':
        return 'bg-green-500 hover:bg-green-600';
      default:
        return 'bg-muted hover:bg-muted/80';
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

      {/* Reports List (from users) */}
      <div className="space-y-4">
        {filtered.map((report) => (
          <div key={report.id} className="bg-white border rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">{report.title}</h3>
                <p className="text-sm text-muted-foreground">Report ID: {report.reportId} • {report.department}</p>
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
                <p className="font-medium">Submitted</p>
                <p className="text-muted-foreground">{report.date}</p>
              </div>
              <div>
                <p className="font-medium">Department</p>
                <p className="text-muted-foreground">{report.department}</p>
              </div>
              <div>
                <p className="font-medium">Priority</p>
                <p className="text-muted-foreground">{report.priority}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge className={`${getStatusColor(report.status)} text-white`}>
                {report.status}
              </Badge>
              <Badge className={`${getPriorityBadgeColor(report.priority)} text-white border-0`}>
                🤖 {report.priority} Priority
              </Badge>
              <Button variant="outline" size="sm" className="text-xs">
                Update Status
              </Button>
            </div>

            {/* Media */}
            {(report.imageUrl || (report.attachments && report.attachments.length)) && (
              <div className="pt-3 border-t">
                <p className="text-xs font-medium mb-2">Submitted Media</p>
                <div className="flex flex-wrap gap-3">
                  {report.imageUrl && (
                    <img src={report.imageUrl} alt="attachment" className="h-20 w-20 object-cover rounded border" />
                  )}
                  {report.attachments?.map((a, i) => (
                    a.type.startsWith('audio/') ? (
                      <audio key={i} controls className="h-10">
                        <source src={a.url} type={a.type} />
                      </audio>
                    ) : (
                      <a key={i} href={a.url} target="_blank" rel="noreferrer" className="text-xs underline text-civic-blue">
                        {a.name}
                      </a>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsSection;
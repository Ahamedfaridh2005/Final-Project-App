import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";
import { useReports } from "@/hooks/useReports";
import { useEffect } from "react";

const ReportsSection = () => {
  // Existing states
  const [searchQuery, setSearchQuery] = useState("");
  const { reports } = useReports();

  // New states for form inputs
  const [newIssue, setNewIssue] = useState({
    title: "",
    location: "",
    department: "",
    status: "In Progress", // default status
    priority: "Medium",
    reporter: "",
    date: new Date().toISOString().split('T')[0], // yyyy-mm-dd format
    reportId: "",
    imageUrl: "",
    attachments: [],
  });

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.priority.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  // ... (existing getStatusColor, getPriorityColor, getPriorityBadgeColor)

  // Handler for input changes in form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewIssue((prev) => ({ ...prev, [name]: value }));
  };

  // Submit handler (local only; Supabase removed)
  const handleSubmitNewIssue = async () => {
    alert("Supabase has been removed; this form now only manages local draft data.");
    localStorage.removeItem("newIssue");
    setNewIssue({
      title: "",
      location: "",
      department: "",
      status: "In Progress",
      priority: "Medium",
      reporter: "",
      date: new Date().toISOString().split("T")[0],
      reportId: "",
      imageUrl: "",
      attachments: [],
    });
  };

  // Load form data from localStorage if any (optional)
  useState(() => {
    const saved = localStorage.getItem("newIssue");
    if (saved) setNewIssue(JSON.parse(saved));
  });

  // Save form data to localStorage on change
  useEffect(() => {
    localStorage.setItem("newIssue", JSON.stringify(newIssue));
  }, [newIssue]);


  return (
    <div className="space-y-6">
      {/* Search and Filter (existing) */}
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

      {/* New Issue Form */}
      <div className="bg-white border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-lg">Submit New Issue</h2>
        <Input
          placeholder="Title"
          name="title"
          value={newIssue.title}
          onChange={handleInputChange}
          className="mb-2"
        />
        <Input
          placeholder="Location"
          name="location"
          value={newIssue.location}
          onChange={handleInputChange}
          className="mb-2"
        />
        <Input
          placeholder="Department"
          name="department"
          value={newIssue.department}
          onChange={handleInputChange}
          className="mb-2"
        />
        <Input
          placeholder="Reporter"
          name="reporter"
          value={newIssue.reporter}
          onChange={handleInputChange}
          className="mb-2"
        />
        <Input
          placeholder="Report ID"
          name="reportId"
          value={newIssue.reportId}
          onChange={handleInputChange}
          className="mb-2"
        />

        <select
          name="priority"
          value={newIssue.priority}
          onChange={handleInputChange}
          className="mb-2 border rounded p-2 w-full"
        >
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          name="status"
          value={newIssue.status}
          onChange={handleInputChange}
          className="mb-2 border rounded p-2 w-full"
        >
          <option value="In Progress">In Progress</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Resolved">Resolved</option>
        </select>

        <Button onClick={handleSubmitNewIssue}>Submit Issue</Button>
      </div>

      {/* Reports List (existing) */}
      <div className="space-y-4">
        {filtered.map((report) => (
          <div key={report.id} className="bg-white border rounded-lg p-6 space-y-4">
            {/* ... your existing report rendering ... */}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsSection;

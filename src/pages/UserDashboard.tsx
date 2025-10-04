import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { Plus, Clock, CheckCircle, MapPin, Calendar, Building2, User, LogOut, Map, FileText, Camera, Upload, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { mockReports } from "@/data/mockReports";
import { useReports } from "@/hooks/useReports";
import { Leaderboard } from "@/components/Leaderboard";
const UserDashboard = () => {
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const [completionDialog, setCompletionDialog] = useState<{
    open: boolean;
    reportId: string | null;
  }>({
    open: false,
    reportId: null
  });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const { reports } = useReports();
  const [selectedReport, setSelectedReport] = useState<typeof reports[0] | null>(null);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-status-resolved';
      case 'In Progress':
        return 'bg-status-progress';
      case 'Acknowledged':
        return 'bg-status-acknowledged';
      default:
        return 'bg-status-pending';
    }
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircle className="h-4 w-4" />;
      case 'In Progress':
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };
  const handleCompleteIssue = (reportId: string) => {
    setCompletionDialog({
      open: true,
      reportId
    });
  };
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };
  const handleTakePhoto = () => {
    // Create file input for camera
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.onchange = e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        setUploadedFile(file);
      }
    };
    input.click();
  };
  const submitCompletion = () => {
    if (!uploadedFile) {
      toast({
        title: "Upload Required",
        description: "Please upload proof of completion before submitting.",
        variant: "destructive"
      });
      return;
    }

    // Simulate completion submission
    toast({
      title: "Issue Completed! 🎉",
      description: "You've earned 10 reward points for completing this issue."
    });
    setCompletionDialog({
      open: false,
      reportId: null
    });
    setUploadedFile(null);
  };
  const stats = {
    pending: reports.filter(r => r.status === 'Pending').length,
    inProgress: reports.filter(r => r.status === 'In Progress').length,
    resolved: reports.filter(r => r.status === 'Resolved').length,
    total: reports.length
  };
  const [userLocation, setUserLocation] = useState<string>("");
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
        const data = await response.json();
        const address = data.locality || data.city || data.principalSubdivision || 'Unknown location';
        const fullAddress = `${address}, ${data.countryName || ''}`;
        setUserLocation(`${fullAddress} (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`);
      } catch {
        setUserLocation(`Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`);
      }
    });
  }, []);
  return <div className="min-h-screen bg-background page-transition">
      {/* Header */}
      <header className="border-b bg-card animate-slide-up">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-civic-blue" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Citizen Dashboard</h1>
                <p className="text-muted-foreground">Report issues and track their resolution</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => navigate('/report')} className="bg-civic-blue hover:bg-civic-blue-dark">
                <Plus className="h-4 w-4 mr-2" />
                Report New Issue
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate('/auth')}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card className="shadow-card hover-lift animate-stagger">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-status-pending/10 rounded-full">
                  <Clock className="h-6 w-6 text-status-pending" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-status-pending">1</p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover-lift animate-stagger">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-status-progress/10 rounded-full">
                  <Clock className="h-6 w-6 text-status-progress" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-status-progress">2</p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover-lift animate-stagger">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-status-resolved/10 rounded-full">
                  <CheckCircle className="h-6 w-6 text-status-resolved" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-status-resolved">1</p>
                  <p className="text-sm text-muted-foreground">Resolved</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover-lift animate-stagger">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-civic-blue/10 rounded-full">
                  <MapPin className="h-6 w-6 text-civic-blue" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-civic-blue">4</p>
                  <p className="text-sm text-muted-foreground">Total Reports</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Location */}
        <Card className="shadow-card mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-civic-blue" />
              Your Current Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {userLocation || 'Fetching your location...'}
            </p>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="reports" className="space-y-6">
          <TabsList>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              My Reports
            </TabsTrigger>
            <TabsTrigger value="leaderboard" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Leaderboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reports">
            <div className="space-y-4">
              {reports.map((report, index) => <Card key={report.id} className="shadow-card bg-card/50 hover-scale animate-fade-in" style={{
              animationDelay: `${index * 0.1}s`
            }}>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header with title and report ID */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-foreground">{report.title}</h3>
                            <div className="flex items-center gap-2">
                              <Badge className={`${getStatusColor(report.status)} text-white`}>
                                <span className="flex items-center gap-1">
                                  {getStatusIcon(report.status)}
                                  {report.status}
                                </span>
                              </Badge>
                              <Badge variant="outline" className="text-muted-foreground">
                                {report.priority}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            Report ID: {report.reportId} • {report.category}
                          </p>
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{report.location}</span>
                      </div>

                      {/* Description */}
                      <p className="text-foreground">{report.description}</p>

                      {/* Submission details */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Submitted: {report.date}</span>
                        <span>Department: {report.department}</span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-3 pt-2">
                        <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={() => setSelectedReport(report)}>
                          👁️ View Details
                        </Button>
                        
                        <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={() => handleCompleteIssue(report.reportId)}>
                          ✅ Complete Issue
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>)}
            </div>
          </TabsContent>

          <TabsContent value="leaderboard">
            <Leaderboard />
          </TabsContent>

          
        </Tabs>
      </div>

      {/* View Details Dialog */}
      <Dialog open={!!selectedReport} onOpenChange={open => !open && setSelectedReport(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-foreground">Report Details</DialogTitle>
          </DialogHeader>
          
          {selectedReport && <div className="space-y-4">
              {/* Report ID and Status */}
              <div className="flex items-center justify-between pb-4 border-b">
                <div>
                  <p className="text-sm text-muted-foreground">Report ID</p>
                  <p className="font-mono font-semibold text-foreground">{selectedReport.reportId}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={`${getStatusColor(selectedReport.status)} text-white`}>
                    <span className="flex items-center gap-1">
                      {getStatusIcon(selectedReport.status)}
                      {selectedReport.status}
                    </span>
                  </Badge>
                  <Badge variant="outline" className="text-muted-foreground">
                    {selectedReport.priority}
                  </Badge>
                </div>
              </div>

              {/* Title */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Issue Title</p>
                <h3 className="text-lg font-semibold text-foreground">{selectedReport.title}</h3>
              </div>

              {/* Category and Department */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Category</p>
                  <p className="text-foreground">{selectedReport.category}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Department</p>
                  <p className="text-foreground">{selectedReport.department}</p>
                </div>
              </div>

              {/* Location */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Location</p>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <p className="text-foreground">{selectedReport.location}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Description</p>
                <p className="text-foreground leading-relaxed">{selectedReport.description}</p>
              </div>

              {/* Submitted Date */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Submitted On</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <p className="text-foreground">{selectedReport.date}</p>
                </div>
              </div>

              {/* Submitted By */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Submitted By</p>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <p className="text-foreground">{selectedReport.reporter}</p>
                </div>
              </div>
            </div>}
        </DialogContent>
      </Dialog>

      {/* Completion Dialog */}
      <Dialog open={completionDialog.open} onOpenChange={open => setCompletionDialog({
      open,
      reportId: null
    })}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-foreground">Upload Completion Proof *</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Upload Options */}
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" className="h-24 flex-col gap-2 border-dashed" onClick={handleTakePhoto}>
                <Camera className="h-8 w-8 text-muted-foreground" />
                <span className="text-sm">Take Photo</span>
              </Button>
              
              <div className="relative">
                <Button variant="outline" className="h-24 w-full flex-col gap-2 border-dashed" onClick={() => document.getElementById('file-upload')?.click()}>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm">Upload File</span>
                </Button>
                <input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </div>
            </div>

            {/* File Preview */}
            {uploadedFile && <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-foreground">Selected: {uploadedFile.name}</p>
              </div>}

            {/* Description */}
            <p className="text-sm text-muted-foreground">
              Upload a photo showing that the issue has been resolved. This is required to complete the issue.
            </p>

            {/* Reward Info */}
            <div className="bg-civic-blue/10 p-4 rounded-lg border border-civic-blue/20">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Completion Reward:</span>
                <span className="text-lg font-bold text-civic-blue">+10 points</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Base reward: 10 pts</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setCompletionDialog({
              open: false,
              reportId: null
            })}>
                Cancel
              </Button>
              <Button className="flex-1 bg-civic-blue hover:bg-civic-blue-dark" onClick={submitCompletion}>
                Submit Completion
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>;
};
export default UserDashboard;
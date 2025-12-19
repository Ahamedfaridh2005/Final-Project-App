import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  TestTube,
  Search,
  MapPin,
  FileText,
  Image
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { advancedDuplicateDetectionSystemFallback, type AdvancedDuplicateResult, type IssueReport } from "@/lib/advancedDuplicateDetectionFallback";

const TestExactDuplicateScenario = () => {
  const [testResults, setTestResults] = useState<AdvancedDuplicateResult | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  // Mock existing reports based on the image scenario
  const mockExistingReports: IssueReport[] = [
    {
      id: "2wpn",
      title: "pothole in street",
      description: "pothole in street",
      category: "road",
      location: "Chennai, India (13.135483, 80.255677)",
      lat: 13.135483,
      lng: 80.255677,
      createdAt: "2025-10-03T00:00:00Z",
      priority: "High"
    },
    {
      id: "i2qo",
      title: "pothole in street",
      description: "pothole in street",
      category: "road",
      location: "Chennai, India (13.135483, 80.255677)",
      lat: 13.135483,
      lng: 80.255677,
      createdAt: "2025-10-03T00:00:00Z",
      priority: "High"
    }
  ];

  // New report that should be detected as duplicate
  const newReport = {
    title: "pothole in street",
    description: "pothole in street",
    category: "road",
    location: "Chennai, India (13.135483, 80.255677)",
    lat: 13.135483,
    lng: 80.255677,
    priority: "High" as const
  };

  const runExactDuplicateTest = async () => {
    setIsTesting(true);
    
    try {
      console.log('🧪 Testing exact duplicate scenario from image...');
      console.log('📊 Mock existing reports:', mockExistingReports);
      console.log('🆕 New report:', newReport);

      const result = await advancedDuplicateDetectionSystemFallback.detectDuplicates(
        newReport,
        undefined, // No image file
        mockExistingReports // Pass mock existing reports
      );

      setTestResults(result);

      if (result.isDuplicate) {
        toast({
          title: "✅ Duplicate Detection Working!",
          description: `Successfully detected duplicate with ${Math.round(result.confidence * 100)}% confidence`,
        });
      } else {
        toast({
          title: "❌ Duplicate Detection Failed",
          description: "Failed to detect obvious duplicate with identical coordinates and text",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Test failed:', error);
      toast({
        title: "Test Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const getCheckIcon = (passed: boolean) => {
    return passed ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getCheckColor = (passed: boolean) => {
    return passed ? "text-green-600" : "text-red-600";
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Exact Duplicate Scenario Test</h1>
          <p className="text-muted-foreground">
            Test the exact scenario from the provided image with identical coordinates and content
          </p>
        </div>

        {/* Scenario Description */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-blue-500" />
              Test Scenario Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Existing Reports (from image):</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockExistingReports.map((report, index) => (
                    <Card key={index} className="p-4 border-orange-200">
                      <div className="space-y-2 text-sm">
                        <p><strong>Report ID:</strong> #{report.id}</p>
                        <p><strong>Title:</strong> {report.title}</p>
                        <p><strong>Description:</strong> {report.description}</p>
                        <p><strong>Category:</strong> {report.category}</p>
                        <p><strong>Location:</strong> {report.location}</p>
                        <p><strong>Coordinates:</strong> ({report.lat}, {report.lng})</p>
                        <p><strong>Priority:</strong> {report.priority}</p>
                        <p><strong>Status:</strong> Pending</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">New Report (should be detected as duplicate):</h4>
                <Card className="p-4 border-red-200">
                  <div className="space-y-2 text-sm">
                    <p><strong>Title:</strong> {newReport.title}</p>
                    <p><strong>Description:</strong> {newReport.description}</p>
                    <p><strong>Category:</strong> {newReport.category}</p>
                    <p><strong>Location:</strong> {newReport.location}</p>
                    <p><strong>Coordinates:</strong> ({newReport.lat}, {newReport.lng})</p>
                    <p><strong>Priority:</strong> {newReport.priority}</p>
                  </div>
                </Card>
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Expected Result:</strong> This new report should be detected as a duplicate because:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Exact same coordinates: (13.135483, 80.255677)</li>
                    <li>Identical title: "pothole in street"</li>
                    <li>Identical description: "pothole in street"</li>
                    <li>Same category: "road"</li>
                    <li>Same location text: "Chennai, India"</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>

        {/* Test Button */}
        <Card>
          <CardContent className="pt-6">
            <Button 
              onClick={runExactDuplicateTest} 
              disabled={isTesting}
              className="w-full"
              size="lg"
            >
              {isTesting ? "Testing..." : "Run Exact Duplicate Test"}
            </Button>
          </CardContent>
        </Card>

        {/* Test Results */}
        {testResults && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Test Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className={testResults.isDuplicate ? "border-green-500" : "border-red-500"}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Result:</strong> {testResults.isDuplicate ? "✅ DUPLICATE DETECTED" : "❌ NO DUPLICATE DETECTED"}
                  <br />
                  <strong>Confidence:</strong> {Math.round(testResults.confidence * 100)}%
                  <br />
                  <strong>Reasoning:</strong> {testResults.reasoning}
                </AlertDescription>
              </Alert>

              <div className="mt-6 space-y-4">
                <h4 className="font-semibold">3-Step Analysis Results</h4>
                
                {/* Step 1: Location Check */}
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-blue-500" />
                    <div className="flex-1">
                      <h5 className="font-medium">Step 1: Location Check (30m radius)</h5>
                      <div className="flex items-center gap-2 mt-1">
                        {getCheckIcon(testResults.checks.locationCheck.passed)}
                        <span className={getCheckColor(testResults.checks.locationCheck.passed)}>
                          {testResults.checks.locationCheck.passed ? "PASSED" : "FAILED"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Distance: {Math.round(testResults.checks.locationCheck.distance)}m
                        </span>
                        {testResults.checks.locationCheck.isExactMatch && (
                          <Badge variant="destructive" className="text-xs">
                            EXACT MATCH
                          </Badge>
                        )}
                        {testResults.checks.locationCheck.matchType === 'proximity' && (
                          <Badge variant="outline" className="text-xs">
                            PROXIMITY
                          </Badge>
                        )}
                      </div>
                      {testResults.checks.locationCheck.passed && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          <p>New: ({testResults.checks.locationCheck.coordinates.new.lat}, {testResults.checks.locationCheck.coordinates.new.lng})</p>
                          <p>Existing: ({testResults.checks.locationCheck.coordinates.existing.lat}, {testResults.checks.locationCheck.coordinates.existing.lng})</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Step 2: Text Similarity Check */}
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-green-500" />
                    <div className="flex-1">
                      <h5 className="font-medium">Step 2: Text Similarity Check (80% threshold)</h5>
                      <div className="flex items-center gap-2 mt-1">
                        {getCheckIcon(testResults.checks.textSimilarityCheck.passed)}
                        <span className={getCheckColor(testResults.checks.textSimilarityCheck.passed)}>
                          {testResults.checks.textSimilarityCheck.passed ? "PASSED" : "FAILED"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Similarity: {Math.round(testResults.checks.textSimilarityCheck.similarity * 100)}%
                        </span>
                        <Badge variant="outline">{testResults.checks.textSimilarityCheck.method}</Badge>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Step 3: Image Similarity Check */}
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <Image className="h-5 w-5 text-purple-500" />
                    <div className="flex-1">
                      <h5 className="font-medium">Step 3: Image Similarity Check (80% threshold)</h5>
                      <div className="flex items-center gap-2 mt-1">
                        {getCheckIcon(testResults.checks.imageSimilarityCheck.passed)}
                        <span className={getCheckColor(testResults.checks.imageSimilarityCheck.passed)}>
                          {testResults.checks.imageSimilarityCheck.passed ? "PASSED" : "FAILED"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Similarity: {Math.round(testResults.checks.imageSimilarityCheck.similarity * 100)}%
                        </span>
                        <Badge variant="outline">{testResults.checks.imageSimilarityCheck.method}</Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Matched Report Details */}
              {testResults.matchedReport && (
                <div className="mt-6">
                  <h4 className="font-semibold mb-3">Matched Report Details</h4>
                  <Card className="p-4 border-orange-200">
                    <div className="space-y-2 text-sm">
                      <p><strong>Report ID:</strong> {testResults.matchedReport.id}</p>
                      <p><strong>Title:</strong> {testResults.matchedReport.title}</p>
                      <p><strong>Category:</strong> {testResults.matchedReport.category}</p>
                      <p><strong>Location:</strong> {testResults.matchedReport.location}</p>
                      <p><strong>Coordinates:</strong> ({testResults.matchedReport.lat}, {testResults.matchedReport.lng})</p>
                      <p><strong>Created:</strong> {new Date(testResults.matchedReport.createdAt).toLocaleString()}</p>
                      <p><strong>Priority:</strong> {testResults.matchedReport.priority}</p>
                    </div>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TestExactDuplicateScenario;

























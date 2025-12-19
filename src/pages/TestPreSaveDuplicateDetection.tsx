import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  TestTube,
  Search,
  MapPin,
  FileText,
  Image,
  Database,
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { preSaveDuplicateDetectionSystem, type PreSaveDuplicateResult, type IssueReport } from "@/lib/preSaveDuplicateDetection";

const TestPreSaveDuplicateDetection = () => {
  const [testResults, setTestResults] = useState<PreSaveDuplicateResult | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testImage, setTestImage] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");

  // Test form data
  const [formData, setFormData] = useState({
    title: "pothole in street",
    description: "pothole in street",
    category: "road",
    location: "Chennai, India",
    lat: 13.135483,
    lng: 80.255677
  });

  // Mock existing reports based on your image scenario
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
    },
    {
      id: "abc123",
      title: "broken streetlight",
      description: "streetlight not working properly",
      category: "lighting",
      location: "Chennai, India (13.135500, 80.255700)",
      lat: 13.135500,
      lng: 80.255700,
      createdAt: "2025-10-02T00:00:00Z",
      priority: "Medium"
    }
  ];

  // Predefined test scenarios
  const testScenarios = [
    {
      name: "Exact Duplicate (Current Image)",
      data: {
        title: "pothole in street",
        description: "pothole in street",
        category: "road",
        location: "Chennai, India",
        lat: 13.135483,
        lng: 80.255677
      },
      expectedResult: "duplicate",
      description: "Tests exact scenario from your image - should be detected as duplicate"
    },
    {
      name: "Close Location (Within 30m)",
      data: {
        title: "pothole in street",
        description: "pothole in street",
        category: "road",
        location: "Chennai, India",
        lat: 13.135500, // 1.9m away
        lng: 80.255700
      },
      expectedResult: "duplicate",
      description: "Tests proximity within 30m radius - should be detected as duplicate"
    },
    {
      name: "Far Location (Beyond 30m)",
      data: {
        title: "pothole in street",
        description: "pothole in street",
        category: "road",
        location: "Chennai, India",
        lat: 13.135800, // 35m+ away
        lng: 80.256000
      },
      expectedResult: "unique",
      description: "Tests location beyond 30m radius - should be allowed as new issue"
    },
    {
      name: "Different Text (Same Location)",
      data: {
        title: "road damage",
        description: "road surface needs repair",
        category: "road",
        location: "Chennai, India",
        lat: 13.135483,
        lng: 80.255677
      },
      expectedResult: "unique",
      description: "Tests different text at same location - should be allowed as new issue"
    },
    {
      name: "Different Category (Same Location)",
      data: {
        title: "broken streetlight",
        description: "streetlight not working",
        category: "lighting",
        location: "Chennai, India",
        lat: 13.135483,
        lng: 80.255677
      },
      expectedResult: "unique",
      description: "Tests different category at same location - should be allowed as new issue"
    }
  ];

  const runCustomTest = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in title and description",
        variant: "destructive",
      });
      return;
    }

    setIsTesting(true);
    setProgress(0);
    setCurrentStep("Initializing...");

    try {
      setProgress(10);
      setCurrentStep("Step 1: Location check (30m radius using Haversine formula)...");

      const result = await preSaveDuplicateDetectionSystem.checkForDuplicates(
        {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          location: formData.location,
          lat: formData.lat,
          lng: formData.lng,
          priority: "Medium"
        },
        mockExistingReports,
        testImage || undefined
      );

      setProgress(100);
      setCurrentStep("Analysis complete");
      setTestResults(result);

      if (result.isDuplicate) {
        toast({
          title: "🚨 Duplicate Detected!",
          description: `Database insertion prevented. Confidence: ${Math.round(result.confidence * 100)}%`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "✅ Unique Issue",
          description: "No duplicates found. Safe to save to database.",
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
      setProgress(0);
      setCurrentStep("");
    }
  };

  const runScenarioTest = async (scenario: typeof testScenarios[0]) => {
    setIsTesting(true);
    setProgress(0);
    setCurrentStep(`Testing: ${scenario.name}`);

    try {
      setProgress(10);
      setCurrentStep("Step 1: Location check (30m radius)...");

      const result = await preSaveDuplicateDetectionSystem.checkForDuplicates(
        {
          title: scenario.data.title,
          description: scenario.data.description,
          category: scenario.data.category,
          location: scenario.data.location,
          lat: scenario.data.lat,
          lng: scenario.data.lng,
          priority: "Medium"
        },
        mockExistingReports
      );

      setProgress(100);
      setCurrentStep("Analysis complete");
      setTestResults(result);

      const isCorrect = (result.isDuplicate && scenario.expectedResult === "duplicate") ||
                       (!result.isDuplicate && scenario.expectedResult === "unique");

      toast({
        title: isCorrect ? "✅ Test Passed" : "❌ Test Failed",
        description: `Expected: ${scenario.expectedResult}, Got: ${result.isDuplicate ? "duplicate" : "unique"}`,
        variant: isCorrect ? "default" : "destructive",
      });
    } catch (error) {
      console.error('Scenario test failed:', error);
      toast({
        title: "Test Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
      setProgress(0);
      setCurrentStep("");
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setTestImage(file);
      toast({
        title: "Image Selected",
        description: `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`,
      });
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
          <h1 className="text-3xl font-bold mb-2">Pre-Save Duplicate Detection Test Suite</h1>
          <p className="text-muted-foreground">
            Test the pre-save duplicate detection system that prevents database insertion when duplicates are found
          </p>
        </div>

        {/* Progress Indicator */}
        {isTesting && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{currentStep}</span>
                  <span className="text-sm text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Mock Data Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-500" />
              Mock Existing Reports (Database)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {mockExistingReports.map((report, index) => (
                <Card key={index} className="p-4 border-orange-200">
                  <div className="space-y-2 text-sm">
                    <p><strong>ID:</strong> #{report.id}</p>
                    <p><strong>Title:</strong> {report.title}</p>
                    <p><strong>Category:</strong> {report.category}</p>
                    <p><strong>Location:</strong> ({report.lat}, {report.lng})</p>
                    <p><strong>Priority:</strong> {report.priority}</p>
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Test Scenarios */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-blue-500" />
              Predefined Test Scenarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testScenarios.map((scenario, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-3">
                    <h4 className="font-semibold">{scenario.name}</h4>
                    <p className="text-sm text-muted-foreground">{scenario.description}</p>
                    <div className="space-y-1 text-xs">
                      <p><strong>Title:</strong> {scenario.data.title}</p>
                      <p><strong>Category:</strong> {scenario.data.category}</p>
                      <p><strong>Coordinates:</strong> {scenario.data.lat}, {scenario.data.lng}</p>
                    </div>
                    <Badge variant={scenario.expectedResult === "duplicate" ? "destructive" : "default"}>
                      Expected: {scenario.expectedResult}
                    </Badge>
                    <Button 
                      onClick={() => runScenarioTest(scenario)} 
                      disabled={isTesting}
                      className="w-full"
                      size="sm"
                    >
                      {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Run Test"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Custom Test Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-green-500" />
              Custom Test
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Issue Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Enter issue title..."
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="road">Road Maintenance</SelectItem>
                    <SelectItem value="lighting">Street Lighting</SelectItem>
                    <SelectItem value="sanitation">Waste Management</SelectItem>
                    <SelectItem value="water">Water Supply</SelectItem>
                    <SelectItem value="drainage">Drainage</SelectItem>
                    <SelectItem value="parks">Parks & Recreation</SelectItem>
                    <SelectItem value="traffic">Traffic</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter issue description..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="Enter location..."
                />
              </div>
              <div>
                <Label htmlFor="lat">Latitude</Label>
                <Input
                  id="lat"
                  type="number"
                  step="0.000001"
                  value={formData.lat}
                  onChange={(e) => setFormData({...formData, lat: parseFloat(e.target.value)})}
                  placeholder="13.135483"
                />
              </div>
              <div>
                <Label htmlFor="lng">Longitude</Label>
                <Input
                  id="lng"
                  type="number"
                  step="0.000001"
                  value={formData.lng}
                  onChange={(e) => setFormData({...formData, lng: parseFloat(e.target.value)})}
                  placeholder="80.255677"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="image">Test Image (Optional)</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full"
              />
            </div>

            <Button 
              onClick={runCustomTest} 
              disabled={isTesting}
              className="w-full"
            >
              {isTesting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Testing...
                </>
              ) : (
                "Run Custom Test"
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Test Results */}
        {testResults && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Pre-Save Analysis Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className={testResults.isDuplicate ? "border-red-500" : "border-green-500"}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Result:</strong> {testResults.isDuplicate ? "🚨 DUPLICATE DETECTED" : "✅ UNIQUE ISSUE"}
                  <br />
                  <strong>Database Action:</strong> {testResults.shouldSave ? "✅ SAVE TO DATABASE" : "❌ DO NOT SAVE - DUPLICATE"}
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
                      <h5 className="font-medium">Step 1: Location Check (30m radius using Haversine formula)</h5>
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
                        <Badge variant="outline" className="text-xs">
                          {testResults.checks.locationCheck.method}
                        </Badge>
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
                      <h5 className="font-medium">Step 2: Text Similarity Check (80% threshold using cosine similarity)</h5>
                      <div className="flex items-center gap-2 mt-1">
                        {getCheckIcon(testResults.checks.textSimilarityCheck.passed)}
                        <span className={getCheckColor(testResults.checks.textSimilarityCheck.passed)}>
                          {testResults.checks.textSimilarityCheck.passed ? "PASSED" : "FAILED"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Similarity: {Math.round(testResults.checks.textSimilarityCheck.similarity * 100)}%
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {testResults.checks.textSimilarityCheck.method}
                        </Badge>
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        <p>Title: {Math.round(testResults.checks.textSimilarityCheck.titleSimilarity * 100)}%</p>
                        <p>Description: {Math.round(testResults.checks.textSimilarityCheck.descriptionSimilarity * 100)}%</p>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Step 3: Image Similarity Check */}
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <Image className="h-5 w-5 text-purple-500" />
                    <div className="flex-1">
                      <h5 className="font-medium">Step 3: Image Similarity Check (80% threshold using perceptual hashing)</h5>
                      <div className="flex items-center gap-2 mt-1">
                        {testResults.checks.imageSimilarityCheck ? (
                          <>
                            {getCheckIcon(testResults.checks.imageSimilarityCheck.passed)}
                            <span className={getCheckColor(testResults.checks.imageSimilarityCheck.passed)}>
                              {testResults.checks.imageSimilarityCheck.passed ? "PASSED" : "FAILED"}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              Similarity: {Math.round(testResults.checks.imageSimilarityCheck.similarity * 100)}%
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {testResults.checks.imageSimilarityCheck.method}
                            </Badge>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-500">SKIPPED</span>
                            <span className="text-sm text-muted-foreground">No image provided</span>
                          </>
                        )}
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

export default TestPreSaveDuplicateDetection;

























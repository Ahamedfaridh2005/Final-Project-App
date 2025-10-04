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
  Search
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { duplicateDetectionService, type IssueReport } from "@/lib/duplicateDetectionService";

const TestDuplicateDetection = () => {
  const [testResults, setTestResults] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);

  // Test case based on the exact scenario from the images
  const testScenario = {
    name: "Pothole in Residential Streets - Chennai",
    existingReports: [
      {
        id: "vz50",
        title: "pothole in residential streets",
        description: "pothole in residential streets",
        category: "road",
        location: "Chennai, India (13.135482, 80.255706)",
        lat: 13.135482,
        lng: 80.255706,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        priority: "High"
      },
      {
        id: "8k12",
        title: "pothole in residential streets",
        description: "pothole in residential streets",
        category: "road",
        location: "Chennai, India (13.135501, 80.255722)",
        lat: 13.135501,
        lng: 80.255722,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        priority: "High"
      }
    ] as IssueReport[],
    newReport: {
      title: "pothole in residential streets",
      description: "pothole in residential streets",
      category: "road",
      location: "Chennai, India (13.135490, 80.255710)",
      lat: 13.135490,
      lng: 80.255710,
      priority: "High"
    }
  };

  const runDuplicateDetectionTest = async () => {
    setIsTesting(true);
    
    try {
      // Set up the existing reports
      duplicateDetectionService.updateReports(testScenario.existingReports);
      
      // Test the new report
      const result = await duplicateDetectionService.detectDuplicates(testScenario.newReport);
      
      setTestResults({
        scenario: testScenario,
        result,
        success: true
      });

      if (result.isDuplicate) {
        toast({
          title: "✅ Duplicate Detection Working!",
          description: `Successfully detected duplicate with ${Math.round(result.similarityScore * 100)}% similarity`,
        });
      } else {
        toast({
          title: "❌ Duplicate Detection Failed",
          description: "Failed to detect obvious duplicate",
          variant: "destructive",
        });
      }
    } catch (error) {
      setTestResults({
        scenario: testScenario,
        error: error instanceof Error ? error.message : "Unknown error",
        success: false
      });
      
      toast({
        title: "Test Failed",
        description: "Error running duplicate detection test",
        variant: "destructive",
      });
    }
    
    setIsTesting(false);
  };

  const runMultipleScenarios = async () => {
    setIsTesting(true);
    
    const scenarios = [
      {
        name: "Exact Match",
        existing: [{
          id: "1",
          title: "broken streetlight",
          description: "streetlight not working",
          category: "lighting",
          location: "Main Street",
          lat: 40.7128,
          lng: -74.0060,
          createdAt: new Date().toISOString(),
          priority: "High"
        }],
        new: {
          title: "broken streetlight",
          description: "streetlight not working",
          category: "lighting",
          location: "Main Street",
          lat: 40.7128,
          lng: -74.0060,
          priority: "High"
        },
        expectedDuplicate: true
      },
      {
        name: "Similar but Different",
        existing: [{
          id: "2",
          title: "pothole on highway",
          description: "large pothole causing traffic issues",
          category: "road",
          location: "Highway 1",
          lat: 40.7128,
          lng: -74.0060,
          createdAt: new Date().toISOString(),
          priority: "High"
        }],
        new: {
          title: "pothole on main road",
          description: "small pothole needs repair",
          category: "road",
          location: "Main Road",
          lat: 40.7200,
          lng: -74.0100,
          priority: "Medium"
        },
        expectedDuplicate: false
      },
      {
        name: "Same Location, Different Issue",
        existing: [{
          id: "3",
          title: "broken streetlight",
          description: "light not working",
          category: "lighting",
          location: "Park Avenue",
          lat: 40.7128,
          lng: -74.0060,
          createdAt: new Date().toISOString(),
          priority: "High"
        }],
        new: {
          title: "pothole on road",
          description: "pothole needs repair",
          category: "road",
          location: "Park Avenue",
          lat: 40.7128,
          lng: -74.0060,
          priority: "Medium"
        },
        expectedDuplicate: false
      }
    ];

    const results = [];
    
    for (const scenario of scenarios) {
      try {
        duplicateDetectionService.updateReports(scenario.existing);
        const result = await duplicateDetectionService.detectDuplicates(scenario.new);
        
        results.push({
          name: scenario.name,
          expected: scenario.expectedDuplicate,
          actual: result.isDuplicate,
          similarity: result.similarityScore,
          correct: result.isDuplicate === scenario.expectedDuplicate,
          reasoning: result.reasoning
        });
      } catch (error) {
        results.push({
          name: scenario.name,
          expected: scenario.expectedDuplicate,
          actual: "Error",
          similarity: 0,
          correct: false,
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }
    
    setTestResults({
      type: "multiple",
      results,
      success: true
    });
    
    const correctCount = results.filter(r => r.correct).length;
    const accuracy = (correctCount / results.length) * 100;
    
    toast({
      title: "Multiple Scenario Test Complete",
      description: `Accuracy: ${accuracy.toFixed(1)}% (${correctCount}/${results.length} correct)`,
    });
    
    setIsTesting(false);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Duplicate Detection Test Suite</h1>
          <p className="text-muted-foreground">
            Test the enhanced duplicate detection system with real-world scenarios
          </p>
        </div>

        {/* Test Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-blue-500" />
                Chennai Pothole Scenario
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Test the exact scenario from the images: Multiple pothole reports in Chennai with similar coordinates.
              </p>
              <Button 
                onClick={runDuplicateDetectionTest} 
                disabled={isTesting}
                className="w-full"
              >
                {isTesting ? "Testing..." : "Run Chennai Test"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5 text-green-500" />
                Multiple Scenarios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Test various duplicate detection scenarios including exact matches, similar issues, and different categories.
              </p>
              <Button 
                onClick={runMultipleScenarios} 
                disabled={isTesting}
                className="w-full"
              >
                {isTesting ? "Testing..." : "Run Multiple Tests"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Test Results */}
        {testResults && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Test Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              {testResults.type === "multiple" ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {testResults.results.map((result: any, index: number) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold">{result.name}</h4>
                          <div className="flex items-center gap-2">
                            <Badge variant={result.expected ? "default" : "secondary"}>
                              Expected: {result.expected ? "Duplicate" : "Unique"}
                            </Badge>
                            <Badge variant={result.actual ? "destructive" : "default"}>
                              Actual: {result.actual ? "Duplicate" : "Unique"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            {result.correct ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="text-sm">
                              Similarity: {Math.round(result.similarity * 100)}%
                            </span>
                          </div>
                          {result.reasoning && (
                            <p className="text-xs text-muted-foreground">
                              {result.reasoning}
                            </p>
                          )}
                          {result.error && (
                            <p className="text-xs text-red-500">
                              Error: {result.error}
                            </p>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Alert className={testResults.result.isDuplicate ? "border-red-500" : "border-green-500"}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Test Result:</strong> {testResults.result.isDuplicate ? "DUPLICATE DETECTED" : "NO DUPLICATE FOUND"}
                      <br />
                      <strong>Similarity Score:</strong> {Math.round(testResults.result.similarityScore * 100)}%
                      <br />
                      <strong>Confidence:</strong> {Math.round(testResults.result.confidence * 100)}%
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <h4 className="font-semibold mb-2">New Report</h4>
                      <div className="space-y-1 text-sm">
                        <p><strong>Title:</strong> {testResults.scenario.newReport.title}</p>
                        <p><strong>Category:</strong> {testResults.scenario.newReport.category}</p>
                        <p><strong>Description:</strong> {testResults.scenario.newReport.description}</p>
                        <p><strong>Location:</strong> {testResults.scenario.newReport.location}</p>
                      </div>
                    </Card>
                    <Card className="p-4">
                      <h4 className="font-semibold mb-2">Existing Reports</h4>
                      <div className="space-y-2">
                        {testResults.scenario.existingReports.map((report: any, index: number) => (
                          <div key={index} className="text-sm border-l-2 border-gray-200 pl-2">
                            <p><strong>ID:</strong> {report.id}</p>
                            <p><strong>Title:</strong> {report.title}</p>
                            <p><strong>Location:</strong> {report.location}</p>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>

                  {testResults.result.matchedReports.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Matched Reports</h4>
                      <div className="space-y-2">
                        {testResults.result.matchedReports.map((match: any, index: number) => (
                          <Card key={index} className="p-3 border-red-200">
                            <div className="space-y-1 text-sm">
                              <p><strong>Report ID:</strong> {match.id}</p>
                              <p><strong>Title:</strong> {match.title}</p>
                              <p><strong>Similarity:</strong> {Math.round(match.similarityScore * 100)}%</p>
                              <p><strong>Match Reasons:</strong></p>
                              <ul className="list-disc list-inside ml-2">
                                {match.matchReasons.map((reason: string, idx: number) => (
                                  <li key={idx}>{reason}</li>
                                ))}
                              </ul>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold mb-2">Analysis Details</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div className="p-2 bg-gray-100 rounded">
                        <strong>Category Match:</strong> {testResults.result.analysisDetails.categoryMatch ? "Yes" : "No"}
                      </div>
                      <div className="p-2 bg-gray-100 rounded">
                        <strong>Title Similarity:</strong> {Math.round(testResults.result.analysisDetails.titleSimilarity * 100)}%
                      </div>
                      <div className="p-2 bg-gray-100 rounded">
                        <strong>Location Proximity:</strong> {Math.round(testResults.result.analysisDetails.locationProximity * 100)}%
                      </div>
                      <div className="p-2 bg-gray-100 rounded">
                        <strong>Time Proximity:</strong> {Math.round(testResults.result.analysisDetails.timeProximity * 100)}%
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Reasoning</h4>
                    <p className="text-sm text-muted-foreground">{testResults.result.reasoning}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TestDuplicateDetection;



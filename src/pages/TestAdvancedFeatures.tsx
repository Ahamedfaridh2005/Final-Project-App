import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Brain, 
  Search, 
  Image, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Upload,
  TestTube
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { huggingFaceService, classifyUrgencyByKeywords } from "@/lib/huggingFaceService";
import { duplicateDetectionService, type IssueReport } from "@/lib/duplicateDetectionService";
import { imageAnalysisService } from "@/lib/imageAnalysisService";

const TestAdvancedFeatures = () => {
  const [testResults, setTestResults] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [testImage, setTestImage] = useState<File | null>(null);

  // Test cases for different scenarios
  const testCases = [
    {
      name: "Pothole on Highway",
      title: "Large pothole on National Highway 1",
      description: "There's a massive pothole on the highway causing traffic issues and potential vehicle damage. Multiple cars have been affected.",
      category: "road",
      expectedUrgency: "High"
    },
    {
      name: "Pothole on Street",
      title: "Small pothole on Main Street",
      description: "There's a small pothole on the street that needs repair.",
      category: "road",
      expectedUrgency: "Medium"
    },
    {
      name: "Emergency Gas Leak",
      title: "Gas leak emergency on residential street",
      description: "Strong smell of gas detected, immediate danger to residents. People are evacuating the area.",
      category: "other",
      expectedUrgency: "Critical"
    },
    {
      name: "Broken Streetlight",
      title: "Streetlight not working in park area",
      description: "The streetlight in the park is broken, creating safety hazard for pedestrians at night.",
      category: "lighting",
      expectedUrgency: "High"
    },
    {
      name: "Cosmetic Graffiti",
      title: "Graffiti on public building wall",
      description: "There's some graffiti on the wall of the public building. It's a cosmetic issue affecting appearance.",
      category: "other",
      expectedUrgency: "Low"
    }
  ];

  const runUrgencyClassificationTest = async () => {
    setIsAnalyzing(true);
    const results = [];

    for (const testCase of testCases) {
      try {
        const fullText = `${testCase.title}. ${testCase.description}. Category: ${testCase.category}`;
        
        let classification;
        if (huggingFaceService) {
          classification = await huggingFaceService.classifyUrgencyWithCategory(
            fullText, 
            testCase.category, 
            testCase.title
          );
        } else {
          classification = classifyUrgencyByKeywords(fullText, testCase.category, testCase.title);
        }

        results.push({
          testCase: testCase.name,
          expected: testCase.expectedUrgency,
          actual: classification.urgency,
          confidence: classification.confidence,
          correct: classification.urgency === testCase.expectedUrgency,
          reasoning: classification.reasoning,
          factors: classification.factors
        });
      } catch (error) {
        results.push({
          testCase: testCase.name,
          expected: testCase.expectedUrgency,
          actual: "Error",
          confidence: 0,
          correct: false,
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }

    setTestResults({ type: "urgency", results });
    setIsAnalyzing(false);

    const correctCount = results.filter(r => r.correct).length;
    const accuracy = (correctCount / results.length) * 100;

    toast({
      title: "Urgency Classification Test Complete",
      description: `Accuracy: ${accuracy.toFixed(1)}% (${correctCount}/${results.length} correct)`,
    });
  };

  const runDuplicateDetectionTest = async () => {
    setIsAnalyzing(true);
    
    // Create some mock existing reports
    const mockReports: IssueReport[] = [
      {
        id: "1",
        title: "Pothole on Main Street",
        description: "There's a pothole on Main Street that needs repair",
        category: "road",
        location: "Main Street, City",
        lat: 40.7128,
        lng: -74.0060,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        priority: "Medium"
      },
      {
        id: "2",
        title: "Broken streetlight in park",
        description: "The streetlight in the park is not working",
        category: "lighting",
        location: "Central Park, City",
        lat: 40.7589,
        lng: -73.9851,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        priority: "High"
      }
    ];

    duplicateDetectionService.updateReports(mockReports);

    const testReport = {
      title: "Pothole on Main Street", // Similar to existing report
      description: "There's a pothole on Main Street that needs repair", // Exact match
      category: "road",
      location: "Main Street, City",
      lat: 40.7128,
      lng: -74.0060,
      priority: "Medium"
    };

    try {
      const result = await duplicateDetectionService.detectDuplicates(testReport);
      
      setTestResults({ 
        type: "duplicate", 
        result,
        testReport,
        existingReports: mockReports
      });

      toast({
        title: "Duplicate Detection Test Complete",
        description: result.isDuplicate 
          ? `Duplicate detected with ${Math.round(result.similarityScore * 100)}% similarity`
          : "No duplicates found",
      });
    } catch (error) {
      setTestResults({ 
        type: "duplicate", 
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }

    setIsAnalyzing(false);
  };

  const runImageAnalysisTest = async () => {
    if (!testImage) {
      toast({
        title: "No Image Selected",
        description: "Please select an image file to test image analysis.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);

    try {
      const result = await imageAnalysisService.analyzeImage(testImage, "road");
      
      setTestResults({ 
        type: "image", 
        result,
        imageFile: testImage
      });

      toast({
        title: "Image Analysis Test Complete",
        description: `AI Generated: ${result.isAIGenerated ? 'Yes' : 'No'} (${Math.round(result.confidence * 100)}%), Relevance: ${Math.round(result.relevanceScore * 100)}%`,
      });
    } catch (error) {
      setTestResults({ 
        type: "image", 
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }

    setIsAnalyzing(false);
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

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'bg-red-500';
      case 'High': return 'bg-orange-500';
      case 'Medium': return 'bg-yellow-500';
      case 'Low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Advanced Features Test Suite</h1>
          <p className="text-muted-foreground">
            Test the enhanced urgency classification, duplicate detection, and image analysis features
          </p>
        </div>

        {/* Test Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-blue-500" />
                Urgency Classification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Test the enhanced tokenization-based urgency classification with predefined test cases.
              </p>
              <Button 
                onClick={runUrgencyClassificationTest} 
                disabled={isAnalyzing}
                className="w-full"
              >
                {isAnalyzing ? "Testing..." : "Run Urgency Test"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-green-500" />
                Duplicate Detection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Test duplicate detection with mock existing reports and similarity analysis.
              </p>
              <Button 
                onClick={runDuplicateDetectionTest} 
                disabled={isAnalyzing}
                className="w-full"
              >
                {isAnalyzing ? "Testing..." : "Run Duplicate Test"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5 text-purple-500" />
                Image Analysis
              </CardTitle>
            </CardHeader>
            <CardHeader>
              <p className="text-sm text-muted-foreground mb-4">
                Test AI detection and image relevance analysis.
              </p>
              <div className="space-y-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full"
                />
                <Button 
                  onClick={runImageAnalysisTest} 
                  disabled={isAnalyzing || !testImage}
                  className="w-full"
                >
                  {isAnalyzing ? "Analyzing..." : "Run Image Test"}
                </Button>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Test Results */}
        {testResults && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Test Results: {testResults.type.charAt(0).toUpperCase() + testResults.type.slice(1)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {testResults.type === "urgency" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {testResults.results.map((result: any, index: number) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold">{result.testCase}</h4>
                          <div className="flex items-center gap-2">
                            <Badge className={getUrgencyColor(result.expected)}>
                              Expected: {result.expected}
                            </Badge>
                            <Badge className={getUrgencyColor(result.actual)}>
                              Actual: {result.actual}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            {result.correct ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="text-sm">
                              Confidence: {Math.round(result.confidence * 100)}%
                            </span>
                          </div>
                          {result.reasoning && (
                            <p className="text-xs text-muted-foreground">
                              {result.reasoning}
                            </p>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {testResults.type === "duplicate" && (
                <div className="space-y-4">
                  {testResults.error ? (
                    <div className="text-red-500">
                      <AlertTriangle className="h-5 w-5 inline mr-2" />
                      Error: {testResults.error}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="p-4">
                          <h4 className="font-semibold mb-2">Test Report</h4>
                          <div className="space-y-1 text-sm">
                            <p><strong>Title:</strong> {testResults.testReport.title}</p>
                            <p><strong>Category:</strong> {testResults.testReport.category}</p>
                            <p><strong>Description:</strong> {testResults.testReport.description}</p>
                          </div>
                        </Card>
                        <Card className="p-4">
                          <h4 className="font-semibold mb-2">Detection Result</h4>
                          <div className="space-y-1 text-sm">
                            <p><strong>Is Duplicate:</strong> {testResults.result.isDuplicate ? "Yes" : "No"}</p>
                            <p><strong>Similarity Score:</strong> {Math.round(testResults.result.similarityScore * 100)}%</p>
                            <p><strong>Confidence:</strong> {Math.round(testResults.result.confidence * 100)}%</p>
                            <p><strong>Matched Reports:</strong> {testResults.result.matchedReports.length}</p>
                          </div>
                        </Card>
                      </div>
                      {testResults.result.matchedReports.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Matched Reports</h4>
                          <div className="space-y-2">
                            {testResults.result.matchedReports.map((match: any, index: number) => (
                              <Card key={index} className="p-3">
                                <div className="space-y-1 text-sm">
                                  <p><strong>Title:</strong> {match.title}</p>
                                  <p><strong>Similarity:</strong> {Math.round(match.similarityScore * 100)}%</p>
                                  <p><strong>Match Reasons:</strong> {match.matchReasons.join(", ")}</p>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {testResults.type === "image" && (
                <div className="space-y-4">
                  {testResults.error ? (
                    <div className="text-red-500">
                      <AlertTriangle className="h-5 w-5 inline mr-2" />
                      Error: {testResults.error}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="p-4">
                          <h4 className="font-semibold mb-2">Image Analysis Result</h4>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              {testResults.result.isAIGenerated ? (
                                <XCircle className="h-4 w-4 text-red-500" />
                              ) : (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              )}
                              <span>AI Generated: {testResults.result.isAIGenerated ? "Yes" : "No"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {testResults.result.isRelevant ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-500" />
                              )}
                              <span>Relevant: {testResults.result.isRelevant ? "Yes" : "No"}</span>
                            </div>
                            <p><strong>Confidence:</strong> {Math.round(testResults.result.confidence * 100)}%</p>
                            <p><strong>Relevance Score:</strong> {Math.round(testResults.result.relevanceScore * 100)}%</p>
                          </div>
                        </Card>
                        <Card className="p-4">
                          <h4 className="font-semibold mb-2">Analysis Details</h4>
                          <div className="space-y-1 text-sm">
                            <p><strong>AI Detection Score:</strong> {Math.round(testResults.result.analysisDetails.aiDetectionScore * 100)}%</p>
                            <p><strong>Detected Objects:</strong> {testResults.result.analysisDetails.relevanceAnalysis.detectedObjects.join(", ") || "None"}</p>
                            <p><strong>Scene Description:</strong> {testResults.result.analysisDetails.relevanceAnalysis.sceneDescription}</p>
                            <p><strong>Image Size:</strong> {testResults.result.analysisDetails.imageMetadata.width}x{testResults.result.analysisDetails.imageMetadata.height}</p>
                          </div>
                        </Card>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Reasoning</h4>
                        <p className="text-sm text-muted-foreground">{testResults.result.reasoning}</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TestAdvancedFeatures;



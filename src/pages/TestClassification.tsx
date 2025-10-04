import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { huggingFaceService, classifyUrgencyByKeywords } from "@/lib/huggingFaceService";
import { Link } from "react-router-dom";

const TestClassification = () => {
  const [testText, setTestText] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testCategory, setTestCategory] = useState("road");
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testCases = [
    {
      title: "Small pothole on residential street",
      text: "Small pothole on residential street causing minor inconvenience to local residents",
      category: "road",
      expected: "Low"
    },
    {
      title: "Large pothole on highway",
      text: "Large pothole on national highway causing vehicle damage and traffic disruption",
      category: "road",
      expected: "High"
    },
    {
      title: "Massive pothole on main road",
      text: "Massive pothole on main commercial road causing major traffic jam and vehicle damage",
      category: "road",
      expected: "Critical"
    },
    {
      title: "Small pothole on highway",
      text: "Small pothole on highway but still causing some vehicle issues",
      category: "road",
      expected: "Medium"
    },
    {
      title: "Emergency gas leak at hospital",
      text: "Emergency! Gas leak at Apollo Hospital. Patients and staff evacuating immediately",
      category: "water",
      expected: "Critical"
    },
    {
      title: "Graffiti on temple wall",
      text: "Graffiti on temple wall needs cleaning. Minor aesthetic issue",
      category: "parks",
      expected: "Low"
    },
    {
      title: "Trash bin overflow at market",
      text: "Trash bin overflowing at busy market area during festival time",
      category: "sanitation",
      expected: "High"
    },
    {
      title: "Broken streetlight near school",
      text: "Streetlight not working near school during morning hours. Children safety at risk",
      category: "lighting",
      expected: "Critical"
    },
    {
      title: "Traffic signal malfunction at junction",
      text: "Traffic signal stuck on red at busy junction during rush hour causing major jam",
      category: "traffic",
      expected: "High"
    },
    {
      title: "Water main burst in residential area",
      text: "Water main burst causing flooding in residential colony. 200+ families affected",
      category: "water",
      expected: "Critical"
    },
    {
      title: "Park bench repair needed",
      text: "Park bench has loose slat but still usable for sitting. Minor maintenance",
      category: "parks",
      expected: "Low"
    },
    {
      title: "Bridge collapse emergency",
      text: "Bridge collapse on highway. Traffic completely blocked. Emergency response needed",
      category: "road",
      expected: "Critical"
    },
    {
      title: "ATM machine not working",
      text: "ATM machine not working at bank. People unable to withdraw cash",
      category: "other",
      expected: "High"
    }
  ];

  const handleTest = async () => {
    if (!testText.trim() || !testTitle.trim()) return;
    
    setIsLoading(true);
    setResult(null);

    try {
      let classification;
      let method = "";

      if (huggingFaceService) {
        try {
          classification = await huggingFaceService.classifyUrgencyWithCategory(testText, testCategory, testTitle);
          method = "Enhanced AI + Category Rules";
        } catch (error) {
          classification = classifyUrgencyByKeywords(testText, testCategory, testTitle);
          method = "Enhanced Keyword + Category Rules";
        }
      } else {
        classification = classifyUrgencyByKeywords(testText, testCategory, testTitle);
        method = "Enhanced Keyword + Category Rules";
      }

      setResult({
        urgency: classification.urgency,
        confidence: classification.confidence,
        method,
        reasoning: classification.reasoning,
        factors: classification.factors
      });
    } catch (error) {
      console.error('Classification error:', error);
      setResult({
        urgency: "Error",
        confidence: 0,
        method: "Failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-600';
      case 'High':
        return 'bg-orange-500';
      case 'Medium':
        return 'bg-yellow-500';
      case 'Low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityEmoji = (priority: string) => {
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

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>🧪 Urgency Classification Test</CardTitle>
            <div className="mt-4 space-x-2 flex flex-wrap gap-2">
              <Link to="/test-advanced">
                <Button variant="outline">
                  🚀 Test Advanced Features (Duplicate Detection & Image Analysis)
                </Button>
              </Link>
              <Link to="/test-duplicates">
                <Button variant="outline">
                  🔍 Test Duplicate Detection (Chennai Scenario)
                </Button>
              </Link>
              <Link to="/test-advanced-duplicates">
                <Button variant="outline">
                  🧠 Test Advanced 3-Step Duplicate Detection
                </Button>
              </Link>
              <Link to="/test-exact-duplicate">
                <Button variant="outline">
                  🎯 Test Exact Duplicate Scenario (Current Image)
                </Button>
              </Link>
              <Link to="/test-presave-duplicates">
                <Button variant="outline">
                  💾 Test Pre-Save Duplicate Detection (Prevents DB Insertion)
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="testTitle">Issue Title</Label>
                <Input
                  id="testTitle"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  placeholder="Enter issue title..."
                />
              </div>
              <div>
                <Label htmlFor="testCategory">Category</Label>
                <Select value={testCategory} onValueChange={setTestCategory}>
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
              <Label htmlFor="testText">Issue Description</Label>
              <Textarea
                id="testText"
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                placeholder="Enter detailed issue description..."
                rows={3}
              />
            </div>
            
            <Button onClick={handleTest} disabled={isLoading || !testText.trim() || !testTitle.trim()}>
              {isLoading ? "Analyzing..." : "Test Enhanced Classification"}
            </Button>

            {result && (
              <Card className="mt-4">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getPriorityEmoji(result.urgency)}</span>
                    <div>
                      <Badge className={`${getPriorityColor(result.urgency)} text-white`}>
                        {result.urgency} Priority
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        Confidence: {Math.round(result.confidence * 100)}% • Method: {result.method}
                      </p>
                      {result.reasoning && (
                        <p className="text-xs text-blue-600 mt-1">Reasoning: {result.reasoning}</p>
                      )}
                      {result.factors && result.factors.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-gray-600">Analysis Factors:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {result.factors.map((factor: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {factor}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {result.wordAnalysis && (
                        <div className="mt-3 p-2 bg-blue-50 rounded">
                          <p className="text-xs font-medium text-blue-800 mb-1">Word Analysis:</p>
                          <div className="space-y-1 text-xs">
                            {result.wordAnalysis.criticalUrgencyWords.length > 0 && (
                              <p className="text-red-600">🔴 Critical: {result.wordAnalysis.criticalUrgencyWords.join(', ')}</p>
                            )}
                            {result.wordAnalysis.highUrgencyWords.length > 0 && (
                              <p className="text-orange-600">🟠 High: {result.wordAnalysis.highUrgencyWords.join(', ')}</p>
                            )}
                            {result.wordAnalysis.mediumUrgencyWords.length > 0 && (
                              <p className="text-yellow-600">🟡 Medium: {result.wordAnalysis.mediumUrgencyWords.join(', ')}</p>
                            )}
                            {result.wordAnalysis.lowUrgencyWords.length > 0 && (
                              <p className="text-green-600">🟢 Low: {result.wordAnalysis.lowUrgencyWords.join(', ')}</p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {result.locationSecurity && (
                        <div className="mt-3 p-2 bg-green-50 rounded">
                          <p className="text-xs font-medium text-green-800 mb-1">Location Security:</p>
                          <div className="space-y-1 text-xs">
                            <p><strong>Type:</strong> {result.locationSecurity.locationType}</p>
                            <p><strong>Security Level:</strong> {result.locationSecurity.securityLevel}</p>
                            <p><strong>Population Density:</strong> {result.locationSecurity.populationDensity}</p>
                            <p><strong>Time Sensitivity:</strong> {result.locationSecurity.timeSensitivity}</p>
                            <p><strong>Impact Multiplier:</strong> {result.locationSecurity.impactMultiplier}x</p>
                          </div>
                        </div>
                      )}
                      
                      {result.parameterScores && (
                        <div className="mt-3 p-2 bg-purple-50 rounded">
                          <p className="text-xs font-medium text-purple-800 mb-1">Enhanced Parameter Scores:</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p><strong>Word Analysis:</strong> {Math.round(result.parameterScores.wordAnalysisScore)}/100</p>
                              <p><strong>Location Security:</strong> {Math.round(result.parameterScores.locationSecurityScore)}/100</p>
                              <p><strong>Time Sensitivity:</strong> {Math.round(result.parameterScores.timeSensitivityScore)}/100</p>
                              <p><strong>Population Impact:</strong> {Math.round(result.parameterScores.populationImpactScore)}/100</p>
                            </div>
                            <div>
                              <p><strong>Infrastructure:</strong> {Math.round(result.parameterScores.infrastructureImpactScore)}/100</p>
                              <p><strong>Safety Risk:</strong> {Math.round(result.parameterScores.safetyRiskScore)}/100</p>
                              <p><strong>Size Severity:</strong> {Math.round(result.parameterScores.sizeSeverityScore)}/100</p>
                              <p><strong>Location Type:</strong> {Math.round(result.parameterScores.locationTypeScore)}/100</p>
                            </div>
                          </div>
                          <p className="text-xs font-bold text-purple-800 mt-1">
                            Final Score: {Math.round(result.parameterScores.finalWeightedScore)}/100
                          </p>
                        </div>
                      )}
                      {result.error && (
                        <p className="text-sm text-red-600 mt-1">Error: {result.error}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🎯 Quick Test Cases</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {testCases.map((testCase, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                <div className="flex-1">
                  <p className="text-sm font-medium">{testCase.title}</p>
                  <p className="text-xs text-muted-foreground">{testCase.text}</p>
                  <p className="text-xs text-muted-foreground">Category: {testCase.category} • Expected: {testCase.expected}</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setTestTitle(testCase.title);
                    setTestText(testCase.text);
                    setTestCategory(testCase.category);
                  }}
                >
                  Test
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🔧 Debug Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p><strong>Hugging Face API:</strong> {huggingFaceService ? "✅ Available" : "❌ Not configured"}</p>
              <p><strong>Keyword Fallback:</strong> ✅ Always available</p>
              <p><strong>Environment:</strong> {import.meta.env.MODE}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestClassification;


import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { 
  Camera, 
  Upload, 
  Mic, 
  MapPin, 
  ArrowLeft, 
  Building2,
  Info
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

const ReportIssue = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "Report Submitted Successfully",
        description: "Your issue has been reported and will be reviewed by the relevant authorities.",
      });
      navigate('/dashboard');
    }, 2000);
  };

  const handleLocationDetection = () => {
    const locationInput = document.getElementById('location') as HTMLInputElement;
    if (!locationInput) return;

    if (!navigator.geolocation) {
      toast({
        title: "Location Not Supported",
        description: "Your browser doesn't support location detection.",
        variant: "destructive",
      });
      return;
    }

    locationInput.value = "Getting location...";

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Use reverse geocoding to get readable address
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await response.json();
          
          const address = data.locality || data.city || data.principalSubdivision || 'Unknown location';
          const fullAddress = `${address}, ${data.countryName || ''}`;
          
          locationInput.value = `${fullAddress} (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`;
          
          toast({
            title: "Location Detected",
            description: `Found your location: ${address}`,
          });
        } catch (error) {
          locationInput.value = `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`;
          toast({
            title: "Location Detected",
            description: "Location coordinates obtained successfully.",
          });
        }
      },
      (error) => {
        let errorMessage = "Failed to get location.";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied by user.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out.";
            break;
        }
        
        locationInput.value = "";
        toast({
          title: "Location Error",
          description: errorMessage,
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Building2 className="h-6 w-6 text-civic-blue" />
            <h1 className="text-xl font-semibold">Report a Civic Issue</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Report a Civic Issue</h1>
            <p className="text-muted-foreground">
              Help us improve your community by reporting issues you encounter
            </p>
          </div>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-civic-blue" />
                Issue Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Issue Category</Label>
                    <Select required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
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

                  <div className="space-y-2">
                    <Label htmlFor="urgency">Urgency Level</Label>
                    <Select required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select urgency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Issue Title</Label>
                  <Input 
                    id="title"
                    placeholder="Brief description of the issue"
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea 
                    id="description"
                    placeholder="Provide more details about the issue..."
                    rows={4}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="location"
                      placeholder="Getting location..."
                      required 
                      className="flex-1"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={handleLocationDetection}
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Attachments</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="h-20 flex-col gap-2"
                    >
                      <Camera className="h-6 w-6" />
                      <span className="text-sm">Take Photo</span>
                    </Button>
                    
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="h-20 flex-col gap-2"
                    >
                      <Upload className="h-6 w-6" />
                      <span className="text-sm">Upload File</span>
                    </Button>
                    
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="h-20 flex-col gap-2"
                    >
                      <Mic className="h-6 w-6" />
                      <span className="text-sm">Voice Note</span>
                    </Button>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-civic-blue hover:bg-civic-blue-dark"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting Report...' : 'Submit Report'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReportIssue;
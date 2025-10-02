import { useState, useRef } from "react";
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
  Info,
  X,
  FileIcon,
  Play,
  Pause
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Attachment = {
  id: string;
  name: string;
  type: string;
  url: string;
  file: File;
};

const ReportIssue = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRefs = useRef<Map<string, HTMLAudioElement>>(new Map());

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

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Attachment[] = [];
    
    Array.from(files).forEach((file) => {
      const id = Math.random().toString(36).substr(2, 9);
      const url = URL.createObjectURL(file);
      
      newAttachments.push({
        id,
        name: file.name,
        type: file.type,
        url,
        file
      });
    });

    setAttachments([...attachments, ...newAttachments]);
    
    toast({
      title: "Files Uploaded",
      description: `${newAttachments.length} file(s) attached successfully.`,
    });

    // Reset input
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const id = Math.random().toString(36).substr(2, 9);
    const url = URL.createObjectURL(file);
    
    const newAttachment: Attachment = {
      id,
      name: file.name,
      type: file.type,
      url,
      file
    };

    setAttachments([...attachments, newAttachment]);
    
    toast({
      title: "Photo Captured",
      description: "Photo attached successfully.",
    });

    // Reset input
    if (event.target) {
      event.target.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    const attachment = attachments.find(a => a.id === id);
    if (attachment) {
      URL.revokeObjectURL(attachment.url);
    }
    setAttachments(attachments.filter(a => a.id !== id));
    
    toast({
      title: "Attachment Removed",
      description: "File removed from attachments.",
    });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const id = Math.random().toString(36).substr(2, 9);
        const url = URL.createObjectURL(audioBlob);
        
        // Create a File object from the blob
        const file = new File([audioBlob], `voice-note-${Date.now()}.webm`, { type: 'audio/webm' });
        
        const newAttachment: Attachment = {
          id,
          name: file.name,
          type: file.type,
          url,
          file
        };

        setAttachments([...attachments, newAttachment]);
        
        toast({
          title: "Voice Note Recorded",
          description: "Audio attached successfully.",
        });

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: "Recording Started",
        description: "Speak now to record your voice note.",
      });
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access to record voice notes.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      toast({
        title: "Recording Stopped",
        description: "Processing your voice note...",
      });
    }
  };

  const handleVoiceNote = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const toggleAudioPlayback = (attachmentId: string, audioUrl: string) => {
    let audio = audioRefs.current.get(attachmentId);
    
    if (!audio) {
      audio = new Audio(audioUrl);
      audio.onended = () => setPlayingAudioId(null);
      audioRefs.current.set(attachmentId, audio);
    }

    if (playingAudioId === attachmentId) {
      audio.pause();
      audio.currentTime = 0;
      setPlayingAudioId(null);
    } else {
      // Stop any currently playing audio
      if (playingAudioId) {
        const currentAudio = audioRefs.current.get(playingAudioId);
        if (currentAudio) {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        }
      }
      
      audio.play();
      setPlayingAudioId(attachmentId);
    }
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
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleCameraCapture}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="h-20 flex-col gap-2"
                      onClick={() => cameraInputRef.current?.click()}
                    >
                      <Camera className="h-6 w-6" />
                      <span className="text-sm">Take Photo</span>
                    </Button>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,application/pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="h-20 flex-col gap-2"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-6 w-6" />
                      <span className="text-sm">Upload File</span>
                    </Button>
                    
                    <Button 
                      type="button" 
                      variant={isRecording ? "destructive" : "outline"}
                      className="h-20 flex-col gap-2"
                      onClick={handleVoiceNote}
                    >
                      <Mic className={`h-6 w-6 ${isRecording ? 'animate-pulse' : ''}`} />
                      <span className="text-sm">
                        {isRecording ? 'Stop Recording' : 'Voice Note'}
                      </span>
                    </Button>
                  </div>

                  {/* Display attached files */}
                  {attachments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <Label className="text-sm text-muted-foreground">
                        Attached Files ({attachments.length})
                      </Label>
                      <div className="grid grid-cols-1 gap-2">
                        {attachments.map((attachment) => (
                          <div 
                            key={attachment.id}
                            className="flex items-center gap-3 p-3 border rounded-lg bg-card"
                          >
                            {attachment.type.startsWith('image/') ? (
                              <img 
                                src={attachment.url} 
                                alt={attachment.name}
                                className="h-12 w-12 object-cover rounded"
                              />
                            ) : attachment.type.startsWith('audio/') ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-12 w-12 rounded-full"
                                onClick={() => toggleAudioPlayback(attachment.id, attachment.url)}
                              >
                                {playingAudioId === attachment.id ? (
                                  <Pause className="h-5 w-5" />
                                ) : (
                                  <Play className="h-5 w-5" />
                                )}
                              </Button>
                            ) : (
                              <div className="h-12 w-12 flex items-center justify-center bg-muted rounded">
                                <FileIcon className="h-6 w-6 text-muted-foreground" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {attachment.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {attachment.type.startsWith('audio/') ? 'Voice Note • ' : ''}
                                {(attachment.file.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeAttachment(attachment.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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
import { useEffect, useState, useRef } from "react";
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
import { useReports } from "@/hooks/useReports";
import { supabase } from "@/lib/supabaseClient";
import { huggingFaceService, classifyUrgencyByKeywords } from "@/lib/huggingFaceService";
import { duplicateDetectionService, type IssueReport } from "@/lib/duplicateDetectionService";
import { imageAnalysisService } from "@/lib/imageAnalysisService";
import { advancedDuplicateDetectionSystemFallback } from "@/lib/advancedDuplicateDetectionFallback";
import { preSaveDuplicateDetectionSystem } from "@/lib/preSaveDuplicateDetection";

type Attachment = {
  id: string;
  name: string;
  type: string;
  url: string;
  file: File;
};

const ReportIssue = () => {
  const navigate = useNavigate();
  const { addReport } = useReports();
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
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const title = String(formData.get('title') || '').trim();
    const description = String(formData.get('description') || '').trim();
    const locationText = String(formData.get('location') || '').trim();
    const category = String(formData.get('category') || 'Other');
    const department = inferDepartmentFromCategory(category);

    let { lat, lng } = extractCoords(locationText);

    // If coordinates are missing, try forward geocoding from the address
    if ((lat === 0 && lng === 0) && locationText) {
      try {
        const q = encodeURIComponent(locationText);
        const resp = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`);
        const results = await resp.json();
        if (Array.isArray(results) && results.length > 0) {
          lat = parseFloat(results[0].lat);
          lng = parseFloat(results[0].lon);
        }
      } catch {}
    }

    // Enhanced AI-powered analysis pipeline
    let priority = 'Medium'; // Default fallback
    const fullText = `${title}. ${description}. Category: ${category}`;
    
    // Step 1: Pre-Save Duplicate Detection (Prevents Database Insertion)
    let duplicateResult = null;
    const firstImage = attachments.find(a => a.type.startsWith('image/'));
    
    try {
      toast({
        title: "🔍 Pre-Save Duplicate Detection",
        description: "Checking existing reports before saving to database...",
      });

      // Get existing reports for duplicate detection
      const existingReports = await getExistingReports();
      console.log(`📊 Found ${existingReports.length} existing reports for duplicate detection`);

      // Use the pre-save duplicate detection system
      const preSaveResult = await preSaveDuplicateDetectionSystem.checkForDuplicates(
        {
          title,
          description,
          category,
          location: locationText,
          lat,
          lng,
          priority: 'Medium' // Will be updated later
        },
        existingReports,
        firstImage?.file
      );

      if (preSaveResult.isDuplicate) {
        // Show detailed duplicate information with 3-step analysis
        const locationCheck = preSaveResult.checks.locationCheck;
        const textCheck = preSaveResult.checks.textSimilarityCheck;
        const imageCheck = preSaveResult.checks.imageSimilarityCheck;
        
        const duplicateDetails = `
🚨 PRE-SAVE DUPLICATE DETECTION RESULTS:

📍 Step 1 - Location Check: ${locationCheck.passed ? 'PASSED' : 'FAILED'}
   ${locationCheck.isExactMatch ? '🎯 EXACT COORDINATE MATCH' : `Distance: ${Math.round(locationCheck.distance)}m`} (threshold: 30m)
   New: (${locationCheck.coordinates.new.lat}, ${locationCheck.coordinates.new.lng})
   Existing: (${locationCheck.coordinates.existing.lat}, ${locationCheck.coordinates.existing.lng})

📝 Step 2 - Text Similarity: ${textCheck.passed ? 'PASSED' : 'FAILED'}
   Similarity: ${Math.round(textCheck.similarity * 100)}% (threshold: 80%)
   Title: ${Math.round(textCheck.titleSimilarity * 100)}%
   Description: ${Math.round(textCheck.descriptionSimilarity * 100)}%

${imageCheck ? `🖼️ Step 3 - Image Similarity: ${imageCheck.passed ? 'PASSED' : 'FAILED'}
   Similarity: ${Math.round(imageCheck.similarity * 100)}% (threshold: 80%)` : '🖼️ Step 3 - Image Similarity: SKIPPED (no image provided)'}

Overall Confidence: ${Math.round(preSaveResult.confidence * 100)}%

${preSaveResult.matchedReport ? 
  `Matched Report: #${preSaveResult.matchedReport.id} - "${preSaveResult.matchedReport.title}"` : 
  'No specific match found'}

⚠️ DECISION: ${preSaveResult.shouldSave ? 'SAVE TO DATABASE' : 'DO NOT SAVE - DUPLICATE DETECTED'}
}`;
        
        toast({
          title: "🚨 DUPLICATE ISSUE DETECTED!",
          description: `Pre-save analysis detected duplicate with ${Math.round(preSaveResult.confidence * 100)}% confidence. Database insertion prevented.`,
          variant: "destructive",
        });
        
        // Show detailed confirmation dialog
        const shouldContinue = window.confirm(
          `🚨 PRE-SAVE DUPLICATE DETECTION ALERT!\n\n` +
          duplicateDetails + `\n\n` +
          `Reasoning: ${preSaveResult.reasoning}\n\n` +
          `This report will NOT be saved to the database.\n` +
          `Do you want to proceed anyway? (Not recommended)`
        );
        
        if (!shouldContinue) {
          setIsSubmitting(false);
          toast({
            title: "Submission Cancelled",
            description: "Duplicate detected. Report not saved to database.",
            variant: "destructive",
          });
          return;
        }
      } else {
        toast({
          title: "✅ No Duplicates Found",
          description: "Pre-save analysis confirms this is a unique issue. Proceeding to save.",
        });
      }

      duplicateResult = preSaveResult;
    } catch (error) {
      console.error('Pre-save duplicate detection failed:', error);
      toast({
        title: "Pre-Save Duplicate Check Failed",
        description: "Could not perform duplicate detection. Proceeding with caution.",
        variant: "destructive",
      });
    }

    // Step 2: Image Analysis (if image is present)
    let imageAnalysisResult = null;
    if (firstImage) {
      try {
        toast({
          title: "Analyzing Image",
          description: "Checking image authenticity and relevance...",
        });

        imageAnalysisResult = await imageAnalysisService.analyzeImage(firstImage.file, category);

        if (imageAnalysisResult.isAIGenerated) {
          toast({
            title: "⚠️ AI-Generated Image Detected",
            description: `Image appears to be AI-generated (${Math.round(imageAnalysisResult.confidence * 100)}% confidence). Please use a real photo.`,
            variant: "destructive",
          });
          
          const shouldContinue = window.confirm(
            `The uploaded image appears to be AI-generated (${Math.round(imageAnalysisResult.confidence * 100)}% confidence). Do you want to continue with this image?`
          );
          
          if (!shouldContinue) {
            setIsSubmitting(false);
            return;
          }
        }

        if (!imageAnalysisResult.isRelevant) {
          toast({
            title: "⚠️ Image Relevance Warning",
            description: `Image may not be relevant to ${category} issue (${Math.round(imageAnalysisResult.relevanceScore * 100)}% relevance). ${imageAnalysisResult.reasoning}`,
            variant: "destructive",
          });
        } else {
          toast({
            title: "✅ Image Analysis Complete",
            description: `Image is relevant to ${category} issue (${Math.round(imageAnalysisResult.relevanceScore * 100)}% relevance).`,
          });
        }
      } catch (error) {
        console.error('Image analysis failed:', error);
        toast({
          title: "Image Analysis Failed",
          description: "Could not analyze image, proceeding with submission.",
          variant: "destructive",
        });
      }
    }

    // Step 3: Check if we should proceed with saving (duplicate detection result)
    if (duplicateResult && !duplicateResult.shouldSave) {
      console.log('🚨 Duplicate detected - preventing database insertion');
      setIsSubmitting(false);
      toast({
        title: "🚨 Duplicate Detected",
        description: "This issue has already been reported. Database insertion prevented.",
        variant: "destructive",
      });
      return;
    }

    // Step 4: Enhanced Urgency Classification with Tokenization
    if (huggingFaceService) {
      try {
        toast({
          title: "Analyzing Report",
          description: "AI is determining urgency level with advanced tokenization...",
        });

        // Use enhanced classification with category and title context
        const classification = await huggingFaceService.classifyUrgencyWithCategory(fullText, category, title);
        priority = classification.urgency;

        const confidencePercent = Math.round(classification.confidence * 100);
        const priorityEmoji = {
          'Critical': '🔴',
          'High': '🟠', 
          'Medium': '🟡',
          'Low': '🟢'
        }[classification.urgency] || '⚪';

        const factorsText = classification.factors?.slice(0, 2).join(', ') || '';
        const reasoningText = classification.reasoning ? ` (${classification.reasoning})` : '';

        toast({
          title: "🎯 AI Analysis Complete",
          description: `${priorityEmoji} Classified as ${classification.urgency} priority (${confidencePercent}% confidence)${reasoningText}`,
        });

        console.log('🎯 Enhanced classification details:', {
          urgency: classification.urgency,
          confidence: classification.confidence,
          reasoning: classification.reasoning,
          factors: classification.factors,
          tokenAnalysis: classification.wordAnalysis,
          duplicateResult,
          imageAnalysisResult
        });
      } catch (error) {
        console.error('Error classifying urgency:', error);
        // Fallback to enhanced keyword-based classification
        const fallbackClassification = classifyUrgencyByKeywords(fullText, category, title);
        priority = fallbackClassification.urgency;
        
        const priorityEmoji = {
          'Critical': '🔴',
          'High': '🟠', 
          'Medium': '🟡',
          'Low': '🟢'
        }[fallbackClassification.urgency] || '⚪';

        toast({
          title: "Enhanced Keyword Analysis",
          description: `${priorityEmoji} Classified as ${fallbackClassification.urgency} priority using category-specific rules`,
        });

        console.log('🔄 Fallback classification details:', {
          urgency: fallbackClassification.urgency,
          confidence: fallbackClassification.confidence,
          factors: fallbackClassification.factors
        });
      }
    } else {
      // Use enhanced keyword-based classification when Hugging Face API is not available
      console.log('🤖 Hugging Face API not available, using enhanced keyword-based classification');
      const classification = classifyUrgencyByKeywords(fullText, category, title);
      priority = classification.urgency;

      const confidencePercent = Math.round(classification.confidence * 100);
      const priorityEmoji = {
        'Critical': '🔴',
        'High': '🟠', 
        'Medium': '🟡',
        'Low': '🟢'
      }[classification.urgency] || '⚪';

      toast({
        title: "Smart Category-Based Classification",
        description: `${priorityEmoji} Classified as ${classification.urgency} priority (${confidencePercent}% confidence)`,
      });

      console.log('📊 Enhanced classification details:', {
        category,
        title,
        urgency: classification.urgency,
        confidence: classification.confidence,
        factors: classification.factors
      });
    }

    let imageUrl: string | null = null;
    // If there is a single image attachment, upload it
    const imageAttachment = attachments.find(a => a.type.startsWith('image/'));
    if (imageAttachment && supabase) {
      try {
        const fileExt = imageAttachment.file.name.split('.').pop();
        const filePath = `reports/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage.from('attachments').upload(filePath, imageAttachment.file, { upsert: false });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('attachments').getPublicUrl(uploadData.path);
        imageUrl = data.publicUrl;
      } catch {}
    }

    await addReport({
      title,
      description,
      location: locationText,
      category,
      department,
      priority,
      lat,
      lng,
      imageUrl,
      attachments: attachments.map((a) => ({ name: a.name, type: a.type, url: a.url }))
    });

    setIsSubmitting(false);
    toast({
      title: "Report Submitted Successfully",
      description: "Your issue has been reported and will be reviewed by the relevant authorities.",
    });
    navigate('/dashboard');
  };

  const extractCoords = (text: string): { lat: number; lng: number } => {
    const match = text.match(/([+-]?[0-9]*\.?[0-9]+),\s*([+-]?[0-9]*\.?[0-9]+)/);
    if (match) {
      return { lat: parseFloat(match[1]), lng: parseFloat(match[2]) };
    }
    // Fallback to 0,0 if not provided
    return { lat: 0, lng: 0 };
  };

  const inferDepartmentFromCategory = (category: string): string => {
    switch (category.toLowerCase()) {
      case 'road':
      case 'roads':
        return 'Transportation';
      case 'lighting':
        return 'Public Works';
      case 'sanitation':
        return 'Waste Management';
      case 'water':
        return 'Water Supply';
      case 'drainage':
        return 'Drainage';
      case 'parks':
        return 'Parks & Recreation';
      case 'traffic':
        return 'Traffic Management';
      default:
        return 'Public Works';
    }
  };

  // Helper method to get existing reports for duplicate detection
  const getExistingReports = async (): Promise<IssueReport[]> => {
    try {
      if (!supabase) return [];
      
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100); // Get recent 100 reports for duplicate detection
      
      if (error) {
        console.error('Error fetching existing reports:', error);
        return [];
      }
      
      return data?.map(report => ({
        id: report.id,
        title: report.title,
        description: report.description,
        category: report.category,
        location: report.location,
        lat: report.lat,
        lng: report.lng,
        imageUrl: report.image_url,
        createdAt: report.created_at,
        priority: report.priority
      })) || [];
    } catch (error) {
      console.error('Error in getExistingReports:', error);
      return [];
    }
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

  // Try to auto-detect current location on load
  useEffect(() => {
    handleLocationDetection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
                <div className="space-y-2">
                  <Label htmlFor="category">Issue Category</Label>
                  <Select name="category" required>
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
                  <Label htmlFor="title">Issue Title</Label>
                  <Input 
                    id="title"
                    name="title"
                    placeholder="Brief description of the issue"
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea 
                    id="description"
                    name="description"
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
                      name="location"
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
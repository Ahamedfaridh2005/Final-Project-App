import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { 
  MapPin, 
  ArrowLeft, 
  Building2,
  Info,
  Upload,
  X
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabaseClient";
import { useReports } from "@/hooks/useReports";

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
  const [submittedIssue, setSubmittedIssue] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load draft from localStorage or initialize blank
  const [newIssueDraft, setNewIssueDraft] = useState(() => {
    const saved = localStorage.getItem("newIssue");
    return saved
      ? JSON.parse(saved)
      : {
          title: "",
          description: "",
          location: "",
          category: "other",
        };
  });

  // Sync draft to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("newIssue", JSON.stringify(newIssueDraft));
  }, [newIssueDraft]);

  const extractCoords = (text: string): { lat: number; lng: number } => {
    const match = text.match(/([+-]?[0-9]\.?[0-9]+),\s*([+-]?[0-9]*\.?[0-9]+)/);
    if (match) return { lat: parseFloat(match[1]), lng: parseFloat(match[2]) };
    return { lat: 0, lng: 0 };
  };

  const inferDepartmentFromCategory = (category: string): string => {
    switch (category.toLowerCase()) {
      case "road": return "Transportation";
      case "lighting": return "Public Works";
      case "sanitation": return "Waste Management";
      case "water": return "Water Supply";
      case "drainage": return "Drainage";
      case "parks": return "Parks & Recreation";
      case "traffic": return "Traffic Management";
      default: return "Public Works";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const title = newIssueDraft.title.trim();
    const description = newIssueDraft.description.trim();
    const locationText = newIssueDraft.location.trim();
    const category = newIssueDraft.category || "other";
    const department = inferDepartmentFromCategory(category);
    let { lat, lng } = extractCoords(locationText);

    let imageUrl: string | null = null;
    const imageAttachment = attachments.find(a => a.type.startsWith("image/"));

    // Upload image if available and Supabase is configured
    if (imageAttachment && supabase) {
      try {
        const fileExt = imageAttachment.file.name.split(".").pop();
        const filePath = `issues/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const { data, error } = await supabase.storage
          .from("attachments")
          .upload(filePath, imageAttachment.file);

        if (error) throw error;

        const { data: publicUrlData } = supabase.storage.from("attachments").getPublicUrl(filePath);
        imageUrl = publicUrlData.publicUrl;
      } catch (err) {
        console.error("Upload failed:", err);
        toast({ title: "Upload Failed", description: "Image upload failed.", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }
    } else if (imageAttachment && !supabase) {
      // Fallback: convert image to base64 for localStorage
      try {
        imageUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (reader.result) {
              resolve(reader.result as string);
            } else {
              reject(new Error("Failed to read file"));
            }
          };
          reader.onerror = () => reject(new Error("File read error"));
          reader.readAsDataURL(imageAttachment.file);
        });
      } catch (err) {
        console.error("Image conversion failed:", err);
        // Continue without image
      }
    }

    try {
      let insertedData;

      if (supabase) {
        // Use Supabase if available
        const issueData = {
          id: Date.now().toString(),
          title,
          description,
          category,
          department,
          location: locationText,
          latitude: lat,
          longitude: lng,
          image_url: imageUrl,
          status: "Pending",
          priority: "Medium",
          created_at: new Date().toISOString()
        };

        const { data, error } = await supabase
          .from("Issues")
          .insert([issueData])
          .select("*")
          .single();

        if (error) throw error;
        insertedData = data;
      } else {
        // Use useReports hook to store in the same location as admin portal
        const attachmentsData = attachments.map(a => ({
          name: a.name,
          type: a.type,
          url: a.url
        }));

        insertedData = await addReport({
          title,
          description,
          category,
          department,
          location: locationText,
          lat,
          lng,
          imageUrl,
          status: "Pending",
          priority: "Medium",
          attachments: attachmentsData.length > 0 ? attachmentsData : undefined
        });
      }

      toast({ title: "✅ Report Submitted", description: "Your issue was added successfully." });

      // Clear localStorage draft and reset form state
      localStorage.removeItem("newIssue");
      setNewIssueDraft({
        title: "",
        description: "",
        location: "",
        category: "other",
      });
      setAttachments([]);

      // Set submitted issue to display below form
      setSubmittedIssue(insertedData);
    } catch (error: any) {
      console.error(error);
      toast({ title: "Error", description: error.message || "Failed to submit issue", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Attachment[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file),
      file,
    }));

    setAttachments(prev => [...prev, ...newAttachments]);
    toast({ title: "File(s) Attached", description: `${newAttachments.length} file(s) added.` });
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  // Location auto-detect function
  const handleLocationDetection = () => {
    const locationInput = document.getElementById("location") as HTMLInputElement;
    if (!navigator.geolocation) return;

    locationInput.value = "Detecting location...";
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        const coordsStr = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        locationInput.value = coordsStr;
        setNewIssueDraft(prev => ({ ...prev, location: coordsStr }));
        toast({ title: "Location Detected", description: coordsStr });
      },
      () => toast({ title: "Location Error", description: "Unable to fetch location.", variant: "destructive" }),
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    if (!newIssueDraft.location) {
      handleLocationDetection();
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Building2 className="h-6 w-6 text-civic-blue" />
          <h1 className="text-xl font-semibold">Report a Civic Issue</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-civic-blue" />
              Issue Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newIssueDraft.title}
                  onChange={(e) =>
                    setNewIssueDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter issue title"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newIssueDraft.description}
                  onChange={(e) =>
                    setNewIssueDraft((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Describe the issue in detail"
                  rows={5}
                  required
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="flex gap-2">
                  <Input
                    id="location"
                    value={newIssueDraft.location}
                    onChange={(e) =>
                      setNewIssueDraft((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="Enter location or coordinates"
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLocationDetection}
                    className="flex items-center gap-2"
                  >
                    <MapPin className="h-4 w-4" />
                    Auto-detect
                  </Button>
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newIssueDraft.category}
                  onValueChange={(value) =>
                    setNewIssueDraft((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="road">Road</SelectItem>
                    <SelectItem value="lighting">Lighting</SelectItem>
                    <SelectItem value="sanitation">Sanitation</SelectItem>
                    <SelectItem value="water">Water</SelectItem>
                    <SelectItem value="drainage">Drainage</SelectItem>
                    <SelectItem value="parks">Parks</SelectItem>
                    <SelectItem value="traffic">Traffic</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label>Attachments</Label>
                <div className="flex items-center gap-2">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Files
                  </Button>
                </div>
                {attachments.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center justify-between p-2 border rounded"
                      >
                        <span className="text-sm truncate">{attachment.name}</span>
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
                )}
              </div>

              {/* Submit Button */}
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Submitting..." : "Submit Issue"}
              </Button>
            </form>

            {/* Display Submitted Issue */}
            {submittedIssue && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">Issue Submitted Successfully!</h3>
                <p className="text-sm text-green-700">
                  Your issue has been recorded. Issue ID: {submittedIssue.id}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportIssue;

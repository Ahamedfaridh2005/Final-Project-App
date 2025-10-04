export interface Report {
  id: number;
  reportId: string;
  title: string;
  location: string;
  description: string;
  date: string;
  status: string;
  category: string;
  department: string;
  priority: string;
  reporter: string;
  lat: number;
  lng: number;
  imageUrl?: string | null;
  attachments?: { name: string; type: string; url: string }[];
}

export const mockReports: Report[] = [
  {
    id: 1,
    reportId: "#63qs",
    title: "Large pothole on Main Street",
    location: "RMK Group Of Institutions, Ariyathurai Temple Road, Kavaraipettai, Gummidipoondi, Thiruvallur, Tamil Nadu, 601206, India",
    description: "Large pothole causing traffic issues and potential vehicle damage",
    date: "9/10/2025",
    status: "In Progress",
    category: "Roads",
    department: "Transportation",
    priority: "High",
    reporter: "Sarah Johnson",
    lat: 13.3115,
    lng: 80.1474
  },
  {
    id: 2,
    reportId: "#xjpn", 
    title: "Broken Streetlight",
    location: "Park Avenue, Block B, Central District, City Center, 560001, India",
    description: "Streetlight not working for 3 days, creating safety concerns",
    date: "9/10/2025",
    status: "Acknowledged",
    category: "Lighting",
    department: "Public Works",
    priority: "Medium",
    reporter: "David Chen",
    lat: 12.9716,
    lng: 77.5946
  },
  {
    id: 3,
    reportId: "#k8mn",
    title: "Garbage Collection Missed", 
    location: "Housing Complex A, Residential Area, Sector 15, 110001, India",
    description: "Trash bin overflowing for 2 days, attracting pests",
    date: "9/09/2025",
    status: "Resolved",
    category: "Sanitation",
    department: "Waste Management",
    priority: "Low",
    reporter: "Emily Thompson",
    lat: 28.6139,
    lng: 77.2090
  },
  {
    id: 4,
    reportId: "#a9bx",
    title: "Traffic signal malfunction",
    location: "MG Road Junction, Brigade Road, Bangalore, Karnataka, 560001, India",
    description: "Traffic light stuck on red, causing major congestion",
    date: "9/08/2025",
    status: "In Progress",
    category: "Traffic",
    department: "Traffic Management", 
    priority: "Urgent",
    reporter: "Mike Rodriguez",
    lat: 12.9760,
    lng: 77.6069
  }
];

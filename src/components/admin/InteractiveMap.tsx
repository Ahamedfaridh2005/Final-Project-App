import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, MapPin, Clock, User } from "lucide-react";
import { Report, mockReports } from "@/data/mockReports";

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});
interface InteractiveMapProps {
  reports?: Report[];
}
const InteractiveMap = ({
  reports = mockReports
}: InteractiveMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Report | null>(null);
  const getMarkerColor = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return '#dc2626'; // red
      case 'High':
        return '#ea580c'; // orange
      case 'Medium':
        return '#eab308'; // yellow
      case 'Low':
        return '#16a34a'; // green
      default:
        return '#6b7280'; // gray
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-status-resolved';
      case 'In Progress':
        return 'bg-civic-blue';
      case 'Acknowledged':
        return 'bg-civic-orange';
      default:
        return 'bg-muted';
    }
  };
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'text-red-600 font-bold';
      case 'High':
        return 'text-orange-600 font-semibold';
      case 'Medium':
        return 'text-yellow-600';
      case 'Low':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-600 hover:bg-red-700';
      case 'High':
        return 'bg-orange-500 hover:bg-orange-600';
      case 'Medium':
        return 'bg-yellow-500 hover:bg-yellow-600';
      case 'Low':
        return 'bg-green-500 hover:bg-green-600';
      default:
        return 'bg-muted hover:bg-muted/80';
    }
  };
  useEffect(() => {
    if (!mapContainer.current || !reports.length) return;

    // Calculate center point based on all report coordinates
    const avgLat = reports.reduce((sum, report) => sum + report.lat, 0) / reports.length;
    const avgLng = reports.reduce((sum, report) => sum + report.lng, 0) / reports.length;

    // Initialize map centered on the average location
    map.current = L.map(mapContainer.current).setView([avgLat, avgLng], 6);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map.current);

    // Add markers for each issue
    reports.forEach(report => {
      if (map.current) {
        // Create custom marker icon
        const markerIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="
            background-color: ${getMarkerColor(report.priority)};
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 10px;
            font-weight: bold;
          ">●</div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        const marker = L.marker([report.lat, report.lng], {
          icon: markerIcon
        }).addTo(map.current).on('click', () => {
          setSelectedIssue(report);
          // Pan to the marker when clicked
          map.current?.setView([report.lat, report.lng], 12);
        });
      }
    });

    // Cleanup function
    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, [reports]);
  return <div className="relative">
      <div ref={mapContainer} className="w-full h-96 rounded-lg border" style={{
      minHeight: '400px'
    }} />
      
      {/* Issue Detail Card Overlay */}
      {selectedIssue && <div className="absolute top-4 right-4 z-[1000]">
          <Card className="w-80 shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base font-semibold pr-2">
                  {selectedIssue.title}
                </CardTitle>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setSelectedIssue(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Status and Priority */}
              <div className="flex items-center gap-2">
                <Badge className={`${getStatusColor(selectedIssue.status)} text-white text-xs`}>
                  {selectedIssue.status}
                </Badge>
                <Badge className={`${getPriorityBadgeColor(selectedIssue.priority)} text-white border-0 text-xs`}>
                  🤖 {selectedIssue.priority}
                </Badge>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{selectedIssue.location}</span>
              </div>

              {/* Reporter and Date */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Reported by {selectedIssue.reporter}</span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{new Date(selectedIssue.date).toLocaleDateString()}</span>
              </div>

              {/* Description */}
              <p className="text-sm text-foreground">{selectedIssue.description}</p>

              {/* Department */}
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  Department: <span className="font-medium">{selectedIssue.department}</span>
                </p>
              </div>

              {/* Media */}
              {(selectedIssue.imageUrl || (selectedIssue.attachments && selectedIssue.attachments.length)) && (
                <div className="pt-2 border-t space-y-2">
                  <p className="text-xs font-medium">Submitted Media</p>
                  <div className="flex flex-wrap gap-3">
                    {selectedIssue.imageUrl && (
                      <img src={selectedIssue.imageUrl} alt="attachment" className="h-16 w-16 object-cover rounded border" />
                    )}
                    {selectedIssue.attachments?.map((a, i) => (
                      a.type?.startsWith('audio/') ? (
                        <audio key={i} controls className="h-8">
                          <source src={a.url} type={a.type} />
                        </audio>
                      ) : (
                        <a key={i} href={a.url} target="_blank" rel="noreferrer" className="text-xs underline text-civic-blue">
                          {a.name}
                        </a>
                      )
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>}
    </div>;
};
export default InteractiveMap;
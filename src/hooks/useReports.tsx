import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { mockReports, type Report } from "@/data/mockReports";

interface ReportsContextValue {
  reports: Report[];
  addReport: (report: Omit<Report, "id" | "reportId" | "date" | "status" | "reporter"> & Partial<Pick<Report, "status">> & { imageUrl?: string | null; attachments?: { name: string; type: string; url: string }[] }) => Promise<Report>;
  clearReports: () => void;
}

const ReportsContext = createContext<ReportsContextValue | undefined>(undefined);

const STORAGE_KEY = "app.reports";

export const ReportsProvider = ({ children }: { children: React.ReactNode }) => {
  const [reports, setReports] = useState<Report[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Report[];
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    return mockReports;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {}
  }, [reports]);

  // Supabase has been removed; we rely on localStorage + mockReports only.

  const addReport = useCallback<ReportsContextValue["addReport"]>(async (input) => {
    const payload = {
      report_id: `#${Math.random().toString(36).slice(2, 6)}`,
      title: input.title,
      location: input.location,
      description: input.description,
      status: input.status ?? 'Pending',
      category: input.category,
      department: input.department,
      priority: input.priority,
      reporter: 'You',
      lat: input.lat,
      lng: input.lng,
      image_url: input.imageUrl ?? null,
      attachments: input.attachments ?? null,
    };
    // Local-only insert (no Supabase)
    const newReport: Report = {
      id: reports.length ? Math.max(...reports.map(r => r.id)) + 1 : 1,
      reportId: payload.report_id,
      title: payload.title,
      location: payload.location,
      description: payload.description,
      date: new Date().toLocaleDateString(),
      status: payload.status,
      category: payload.category,
      department: payload.department,
      priority: payload.priority,
      reporter: payload.reporter,
      lat: payload.lat,
      lng: payload.lng,
      imageUrl: payload.image_url,
      attachments: payload.attachments ?? undefined,
    };
    setReports(prev => [newReport, ...prev]);
    return newReport;
  }, [reports]);

  const clearReports = useCallback(() => setReports([]), []);

  const value = useMemo(() => ({ reports, addReport, clearReports }), [reports, addReport, clearReports]);

  return (
    <ReportsContext.Provider value={value}>
      {children}
    </ReportsContext.Provider>
  );
};

export const useReports = () => {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error("useReports must be used within ReportsProvider");
  return ctx;
};




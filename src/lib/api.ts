import { useQuery } from "@tanstack/react-query";
import { Asset, Alert, Inspection } from "./mock-data";

const API_URL = "http://localhost:8001/api";

// Map backend Asset to frontend Asset
const mapAsset = (a: any): Asset => ({
  id: a.id,
  name: a.name,
  model: a.model,
  type: "Excavator", // Mocked for now, can be extracted from model
  site: a.location,
  serial: a.id,
  hours: a.engine_hours,
  utilization: 80, // Default mock
  health: a.health_score,
  status: a.status === "healthy" ? "ok" : a.status === "warning" ? "warn" : "critical",
  rulDays: a.rul_days || 0,
  lastService: "2026-06-01",
  nextService: "2026-08-01",
  location: { x: a.lng ? (a.lng + 100) / 200 : 0.5, y: a.lat ? (a.lat - 40) / 10 : 0.5 },
  image: "https://images.unsplash.com/photo-1581091870622-1e7e2f0c1c69?auto=format&fit=crop&w=800&q=60",
  sensors: { temp: 95, vibration: 5.5, oilPressure: 220, rpm: 1600, fuelRate: 35.0 },
});

// Map backend Alert to frontend Alert
const mapAlert = (a: any): Alert => ({
  id: a.id,
  assetId: a.asset_id,
  severity: a.severity === "high" ? "critical" : a.severity === "medium" ? "warning" : "info",
  title: a.title,
  detail: a.description,
  component: "Unknown",
  predictedFailureDays: 14,
  confidence: 0.85,
  recommendation: "Inspect soon",
  parts: [],
  createdAt: a.timestamp,
});

export function useAssets() {
  return useQuery({
    queryKey: ["assets"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/assets`);
      if (!res.ok) throw new Error("Failed to fetch assets");
      const data = await res.json();
      return data.map(mapAsset) as Asset[];
    },
  });
}

export function useAlerts() {
  return useQuery({
    queryKey: ["alerts"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/alerts`);
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const data = await res.json();
      return data.map(mapAlert) as Alert[];
    },
  });
}

export function useInspections() {
  return useQuery({
    queryKey: ["inspections"],
    queryFn: async () => {
      const { inspections } = await import("./mock-data");
      return inspections as Inspection[];
    },
  });
}

export function useFleetKpis() {
  const { data: assets } = useAssets();
  
  if (!assets) return null;

  const total = assets.length;
  const critical = assets.filter((a) => a.status === "critical").length;
  const warn = assets.filter((a) => a.status === "warn").length;
  const ok = assets.filter((a) => a.status === "ok").length;
  const avgHealth = total > 0 ? Math.round(assets.reduce((s, a) => s + a.health, 0) / total) : 0;
  const avgUptime = total > 0 ? Math.round(assets.reduce((s, a) => s + a.utilization, 0) / total) : 0;
  const predicted7 = assets.filter((a) => a.rulDays <= 7).length;
  const predicted30 = assets.filter((a) => a.rulDays <= 30).length;
  const savings = critical * 48000 + warn * 12500;
  
  return { total, critical, warn, ok, avgHealth, avgUptime, predicted7, predicted30, savings };
}

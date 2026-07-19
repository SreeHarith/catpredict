// Mock fleet + sensor data for the predictive maintenance demo.
// All values are deterministic so the dashboard looks identical on every load.

export type HealthStatus = "ok" | "warn" | "critical";

export type Asset = {
  id: string;
  name: string;
  model: string;
  type: "Excavator" | "Haul Truck" | "Wheel Loader" | "Dozer" | "Motor Grader";
  site: string;
  serial: string;
  hours: number;
  utilization: number; // %
  health: number; // 0-100
  status: HealthStatus;
  rulDays: number; // Remaining Useful Life until predicted service
  lastService: string;
  nextService: string;
  location: { x: number; y: number }; // normalized 0-1 for the site map
  image: string;
  sensors: {
    temp: number; // °C engine coolant
    vibration: number; // mm/s RMS
    oilPressure: number; // kPa
    rpm: number;
    fuelRate: number; // L/h
  };
};

export type SensorPoint = {
  t: string;
  temp: number;
  vibration: number;
  oilPressure: number;
  rpm: number;
};

export type Alert = {
  id: string;
  assetId: string;
  severity: "info" | "warning" | "critical";
  title: string;
  detail: string;
  component: string;
  predictedFailureDays: number;
  confidence: number; // 0-1
  recommendation: string;
  parts: string[];
  createdAt: string;
};

export type Inspection = {
  id: string;
  assetId: string;
  technician: string;
  date: string;
  status: "pass" | "flagged" | "fail";
  notes: string;
  score: number;
};

const IMG =
  "https://images.unsplash.com/photo-1581091870622-1e7e2f0c1c69?auto=format&fit=crop&w=800&q=60";
const IMG2 =
  "https://images.unsplash.com/photo-1517637382994-f02da38c6728?auto=format&fit=crop&w=800&q=60";
const IMG3 =
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=60";

export const assets: Asset[] = [
  {
    id: "CAT-320-001",
    name: "Excavator 320-01",
    model: "CAT 320",
    type: "Excavator",
    site: "North Pit",
    serial: "XKT01142",
    hours: 8420,
    utilization: 78,
    health: 42,
    status: "critical",
    rulDays: 9,
    lastService: "2026-05-14",
    nextService: "2026-07-24",
    location: { x: 0.22, y: 0.35 },
    image: IMG,
    sensors: { temp: 104, vibration: 8.2, oilPressure: 210, rpm: 1850, fuelRate: 22.4 },
  },
  {
    id: "CAT-797-002",
    name: "Haul Truck 797-02",
    model: "CAT 797F",
    type: "Haul Truck",
    site: "North Pit",
    serial: "HTF20981",
    hours: 15230,
    utilization: 91,
    health: 61,
    status: "warn",
    rulDays: 22,
    lastService: "2026-06-01",
    nextService: "2026-08-08",
    location: { x: 0.55, y: 0.22 },
    image: IMG2,
    sensors: { temp: 92, vibration: 5.4, oilPressure: 255, rpm: 1620, fuelRate: 78.1 },
  },
  {
    id: "CAT-966-003",
    name: "Wheel Loader 966-03",
    model: "CAT 966M",
    type: "Wheel Loader",
    site: "South Yard",
    serial: "WL966073",
    hours: 6120,
    utilization: 64,
    health: 88,
    status: "ok",
    rulDays: 74,
    lastService: "2026-06-22",
    nextService: "2026-09-30",
    location: { x: 0.72, y: 0.58 },
    image: IMG3,
    sensors: { temp: 84, vibration: 3.1, oilPressure: 268, rpm: 1440, fuelRate: 31.2 },
  },
  {
    id: "CAT-D8-004",
    name: "Dozer D8T-04",
    model: "CAT D8T",
    type: "Dozer",
    site: "East Cut",
    serial: "D8T44219",
    hours: 11940,
    utilization: 82,
    health: 55,
    status: "warn",
    rulDays: 18,
    lastService: "2026-05-30",
    nextService: "2026-08-01",
    location: { x: 0.38, y: 0.68 },
    image: IMG,
    sensors: { temp: 97, vibration: 6.8, oilPressure: 232, rpm: 1720, fuelRate: 44.6 },
  },
  {
    id: "CAT-140-005",
    name: "Motor Grader 140-05",
    model: "CAT 140",
    type: "Motor Grader",
    site: "Haul Road 3",
    serial: "MG140558",
    hours: 4820,
    utilization: 55,
    health: 93,
    status: "ok",
    rulDays: 96,
    lastService: "2026-06-30",
    nextService: "2026-10-14",
    location: { x: 0.14, y: 0.78 },
    image: IMG2,
    sensors: { temp: 81, vibration: 2.4, oilPressure: 275, rpm: 1380, fuelRate: 18.9 },
  },
  {
    id: "CAT-320-006",
    name: "Excavator 320-06",
    model: "CAT 320",
    type: "Excavator",
    site: "South Yard",
    serial: "XKT01188",
    hours: 3210,
    utilization: 71,
    health: 82,
    status: "ok",
    rulDays: 58,
    lastService: "2026-07-02",
    nextService: "2026-09-12",
    location: { x: 0.62, y: 0.44 },
    image: IMG3,
    sensors: { temp: 86, vibration: 3.6, oilPressure: 262, rpm: 1470, fuelRate: 20.7 },
  },
  {
    id: "CAT-797-007",
    name: "Haul Truck 797-07",
    model: "CAT 797F",
    type: "Haul Truck",
    site: "East Cut",
    serial: "HTF21044",
    hours: 9840,
    utilization: 88,
    health: 38,
    status: "critical",
    rulDays: 5,
    lastService: "2026-04-19",
    nextService: "2026-07-19",
    location: { x: 0.48, y: 0.82 },
    image: IMG,
    sensors: { temp: 111, vibration: 9.4, oilPressure: 188, rpm: 1910, fuelRate: 82.5 },
  },
  {
    id: "CAT-D8-008",
    name: "Dozer D8T-08",
    model: "CAT D8T",
    type: "Dozer",
    site: "North Pit",
    serial: "D8T44301",
    hours: 7200,
    utilization: 69,
    health: 74,
    status: "warn",
    rulDays: 34,
    lastService: "2026-06-11",
    nextService: "2026-08-22",
    location: { x: 0.32, y: 0.5 },
    image: IMG2,
    sensors: { temp: 90, vibration: 4.9, oilPressure: 245, rpm: 1580, fuelRate: 39.8 },
  },
  {
    id: "CAT-966-009",
    name: "Wheel Loader 966-09",
    model: "CAT 966M",
    type: "Wheel Loader",
    site: "Haul Road 3",
    serial: "WL966102",
    hours: 5400,
    utilization: 60,
    health: 86,
    status: "ok",
    rulDays: 62,
    lastService: "2026-06-28",
    nextService: "2026-09-20",
    location: { x: 0.82, y: 0.28 },
    image: IMG3,
    sensors: { temp: 83, vibration: 2.8, oilPressure: 270, rpm: 1420, fuelRate: 29.4 },
  },
  {
    id: "CAT-140-010",
    name: "Motor Grader 140-10",
    model: "CAT 140",
    type: "Motor Grader",
    site: "South Yard",
    serial: "MG140612",
    hours: 8990,
    utilization: 74,
    health: 49,
    status: "warn",
    rulDays: 15,
    lastService: "2026-05-08",
    nextService: "2026-07-30",
    location: { x: 0.68, y: 0.72 },
    image: IMG,
    sensors: { temp: 99, vibration: 6.2, oilPressure: 224, rpm: 1690, fuelRate: 21.6 },
  },
];

/** Deterministic pseudo-random for reproducible sensor trend generation. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function buildSensorHistory(asset: Asset, days = 30): SensorPoint[] {
  const rand = seeded(
    asset.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0),
  );
  const points: SensorPoint[] = [];
  const now = Date.now();
  const degradation = (100 - asset.health) / 100; // higher = worse
  for (let i = days - 1; i >= 0; i--) {
    const drift = (days - i) / days;
    const noise = () => (rand() - 0.5) * 2;
    points.push({
      t: new Date(now - i * 86400000).toISOString().slice(5, 10),
      temp: +(asset.sensors.temp - 6 + drift * 8 * degradation + noise() * 2).toFixed(1),
      vibration: +(
        asset.sensors.vibration -
        1 +
        drift * 3 * degradation +
        noise() * 0.4
      ).toFixed(2),
      oilPressure: +(
        asset.sensors.oilPressure +
        10 -
        drift * 30 * degradation +
        noise() * 4
      ).toFixed(0),
      rpm: +(asset.sensors.rpm - 40 + drift * 100 * degradation + noise() * 20).toFixed(0),
    });
  }
  return points;
}

export const alerts: Alert[] = [
  {
    id: "A-1001",
    assetId: "CAT-320-001",
    severity: "critical",
    title: "Hydraulic pump failure imminent",
    detail:
      "Vibration RMS 8.2 mm/s (+142% baseline) combined with oil pressure drop to 210 kPa.",
    component: "Hydraulic pump",
    predictedFailureDays: 9,
    confidence: 0.92,
    recommendation:
      "Schedule hydraulic pump replacement within 7 days. Inspect suction strainer and fluid contamination.",
    parts: ["Hydraulic pump 320-9876", "Suction strainer 1R-0750", "Hyd oil HYDO 10W"],
    createdAt: "2026-07-16T09:12:00Z",
  },
  {
    id: "A-1002",
    assetId: "CAT-797-007",
    severity: "critical",
    title: "Engine overheat trend + injector wear",
    detail:
      "Coolant temp 111°C sustained; fuel rate anomaly suggests injector nozzle degradation.",
    component: "Engine / Cooling",
    predictedFailureDays: 5,
    confidence: 0.88,
    recommendation:
      "Pull truck from cycle. Pressure test radiator, replace injectors 3 & 6, sample coolant.",
    parts: ["Injector 253-0616 (x2)", "Radiator cap 8T-0246", "Coolant ELC 205L"],
    createdAt: "2026-07-16T14:03:00Z",
  },
  {
    id: "A-1003",
    assetId: "CAT-D8-004",
    severity: "warning",
    title: "Undercarriage wear trending high",
    detail: "Track pin wear projected past service limit within 3 weeks based on hour-usage model.",
    component: "Undercarriage",
    predictedFailureDays: 18,
    confidence: 0.74,
    recommendation: "Rotate track pins and bushings at next scheduled downtime window.",
    parts: ["Track pin kit 6Y-1580", "Master link 8E-6258"],
    createdAt: "2026-07-15T18:41:00Z",
  },
  {
    id: "A-1004",
    assetId: "CAT-140-010",
    severity: "warning",
    title: "Transmission oil pressure drift",
    detail: "Oil pressure 224 kPa, down 15% over 14 days. Possible solenoid clog.",
    component: "Transmission",
    predictedFailureDays: 15,
    confidence: 0.71,
    recommendation: "Perform transmission oil analysis; replace filter element.",
    parts: ["Trans filter 1R-0755", "TDTO 30W (60L)"],
    createdAt: "2026-07-15T11:20:00Z",
  },
  {
    id: "A-1005",
    assetId: "CAT-797-002",
    severity: "warning",
    title: "Elevated tire temperature — right rear",
    detail: "TKPH exceeds spec on Haul Road 3 in afternoon cycles.",
    component: "Tires",
    predictedFailureDays: 22,
    confidence: 0.66,
    recommendation: "Adjust cycle pattern; reduce payload 4% until road grade re-profiled.",
    parts: [],
    createdAt: "2026-07-14T15:55:00Z",
  },
  {
    id: "A-1006",
    assetId: "CAT-D8-008",
    severity: "info",
    title: "Air filter restriction approaching threshold",
    detail: "Restriction indicator at 82% — replace before next PM cycle.",
    component: "Air intake",
    predictedFailureDays: 34,
    confidence: 0.58,
    recommendation: "Include air filter in next scheduled PM.",
    parts: ["Air filter 6I-2503"],
    createdAt: "2026-07-13T08:10:00Z",
  },
];

export const inspections: Inspection[] = [
  {
    id: "I-501",
    assetId: "CAT-320-001",
    technician: "M. Alvarez",
    date: "2026-07-15",
    status: "fail",
    notes: "Hydraulic seepage at pump housing. Metallic content in oil sample.",
    score: 42,
  },
  {
    id: "I-502",
    assetId: "CAT-797-007",
    technician: "J. Chen",
    date: "2026-07-14",
    status: "fail",
    notes: "Coolant weep at upper hose. Injector cough on cold start.",
    score: 48,
  },
  {
    id: "I-503",
    assetId: "CAT-D8-004",
    technician: "R. Patel",
    date: "2026-07-13",
    status: "flagged",
    notes: "Track tension acceptable; pin wear approaching limit.",
    score: 71,
  },
  {
    id: "I-504",
    assetId: "CAT-966-003",
    technician: "S. Nguyen",
    date: "2026-07-12",
    status: "pass",
    notes: "All fluid levels nominal. No leaks. Bucket teeth 80% remaining.",
    score: 94,
  },
  {
    id: "I-505",
    assetId: "CAT-140-005",
    technician: "M. Alvarez",
    date: "2026-07-11",
    status: "pass",
    notes: "Blade wear even. Steering play within spec.",
    score: 96,
  },
];

export const fleetKpis = () => {
  const total = assets.length;
  const critical = assets.filter((a) => a.status === "critical").length;
  const warn = assets.filter((a) => a.status === "warn").length;
  const ok = assets.filter((a) => a.status === "ok").length;
  const avgHealth = Math.round(assets.reduce((s, a) => s + a.health, 0) / total);
  const avgUptime = Math.round(assets.reduce((s, a) => s + a.utilization, 0) / total);
  const predicted7 = assets.filter((a) => a.rulDays <= 7).length;
  const predicted30 = assets.filter((a) => a.rulDays <= 30).length;
  // ROI: each avoided critical failure ≈ $48k saved downtime (industry heuristic).
  const savings = critical * 48000 + warn * 12500;
  return { total, critical, warn, ok, avgHealth, avgUptime, predicted7, predicted30, savings };
};

export const getAsset = (id: string) => assets.find((a) => a.id === id);
export const alertsForAsset = (id: string) => alerts.filter((a) => a.assetId === id);
export const inspectionsForAsset = (id: string) =>
  inspections.filter((i) => i.assetId === id);

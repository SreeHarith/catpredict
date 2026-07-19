import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { ArrowLeft, Clock, Gauge, Thermometer, Vibrate, Droplet } from "lucide-react";
import { RequireAuth } from "@/components/require-auth";
import { StatusBadge } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  getAsset,
  buildSensorHistory,
  alertsForAsset,
  inspectionsForAsset,
} from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/assets/$id")({
  loader: ({ params }) => {
    const asset = getAsset(params.id);
    if (!asset) throw notFound();
    return { asset };
  },
  notFoundComponent: () => (
    <div className="p-8 text-center text-muted-foreground">Asset not found.</div>
  ),
  component: () => (
    <RequireAuth>
      <AssetDetail />
    </RequireAuth>
  ),
});

function AssetDetail() {
  const { asset } = Route.useLoaderData();
  const history = buildSensorHistory(asset, 30);
  const assetAlerts = alertsForAsset(asset.id);
  const assetInspections = inspectionsForAsset(asset.id);

  return (
    <div className="space-y-6">
      <Link
        to="/assets"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to fleet
      </Link>

      {/* Header */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div
          className="relative h-48 bg-cover bg-center"
          style={{ backgroundImage: `url(${asset.image})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5">
            <div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                {asset.id}
              </div>
              <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
                {asset.name}
              </h1>
              <div className="text-sm text-muted-foreground">
                {asset.model} · {asset.type} · {asset.site} · SN {asset.serial}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={asset.status} />
              <Button
                size="sm"
                variant="outline"
                onClick={() => toast.success("Work order created", { description: "Assigned to on-shift crew" })}
              >
                Schedule maintenance
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <SensorTile icon={Gauge} label="Health" value={`${asset.health}`} suffix="/100" />
        <SensorTile icon={Clock} label="RUL" value={`${asset.rulDays}`} suffix=" days" />
        <SensorTile icon={Thermometer} label="Coolant" value={`${asset.sensors.temp}`} suffix="°C" />
        <SensorTile icon={Vibrate} label="Vibration" value={`${asset.sensors.vibration}`} suffix=" mm/s" />
        <SensorTile
          icon={Droplet}
          label="Oil pressure"
          value={`${asset.sensors.oilPressure}`}
          suffix=" kPa"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">
              30-day sensor history
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="t" stroke="var(--muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    dot={false}
                    type="monotone"
                    dataKey="temp"
                    name="Temp °C"
                    stroke="var(--cat-yellow)"
                    strokeWidth={2}
                  />
                  <Line
                    dot={false}
                    type="monotone"
                    dataKey="vibration"
                    name="Vibration mm/s"
                    stroke="var(--status-crit)"
                    strokeWidth={2}
                  />
                  <Line
                    dot={false}
                    type="monotone"
                    dataKey="oilPressure"
                    name="Oil kPa"
                    stroke="var(--chart-4)"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">Vitals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <VitalRow label="Health score" value={asset.health} max={100} />
            <VitalRow label="Utilization" value={asset.utilization} max={100} />
            <div className="rounded-md border border-border bg-background/40 p-3 text-xs">
              <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                Service window
              </div>
              <div className="flex justify-between">
                <span>Last</span>
                <span className="font-medium">{asset.lastService}</span>
              </div>
              <div className="flex justify-between">
                <span>Next</span>
                <span className="font-medium text-primary">{asset.nextService}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Predictive alerts */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide">
            AI predictive insights
          </CardTitle>
          <div className="text-xs text-muted-foreground">
            Ensemble model (XGBoost + Random Forest) over 90-day sensor windows
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {assetAlerts.length === 0 && (
            <div className="rounded-md border border-status-ok/30 bg-status-ok/5 p-4 text-sm text-status-ok">
              No active predictions. All monitored components within nominal bounds.
            </div>
          )}
          {assetAlerts.map((a) => (
            <div
              key={a.id}
              className={`rounded-md border p-4 ${
                a.severity === "critical"
                  ? "border-status-crit/40 bg-status-crit/5"
                  : a.severity === "warning"
                    ? "border-status-warn/40 bg-status-warn/5"
                    : "border-border bg-background/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={a.severity === "critical" ? "destructive" : "secondary"}
                      className="uppercase tracking-wider"
                    >
                      {a.severity}
                    </Badge>
                    <span className="text-sm font-semibold">{a.title}</span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">{a.detail}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-bold">
                    {a.predictedFailureDays}d
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {Math.round(a.confidence * 100)}% confidence
                  </div>
                </div>
              </div>
              <div className="mt-3 rounded-md bg-background/60 p-3 text-xs">
                <div className="text-[10px] uppercase tracking-widest text-primary">
                  Recommendation
                </div>
                <div className="mt-1">{a.recommendation}</div>
                {a.parts.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {a.parts.map((p) => (
                      <Badge key={p} variant="outline" className="font-mono text-[10px]">
                        {p}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Inspection history */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide">
            Inspection history
          </CardTitle>
        </CardHeader>
        <CardContent>
          {assetInspections.length === 0 ? (
            <div className="text-sm text-muted-foreground">No inspections recorded.</div>
          ) : (
            <div className="divide-y divide-border">
              {assetInspections.map((i) => (
                <div
                  key={i.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold">
                      {i.date} · {i.technician}
                    </div>
                    <div className="text-xs text-muted-foreground">{i.notes}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="font-display text-lg font-bold">{i.score}</div>
                    <Badge
                      variant={
                        i.status === "pass"
                          ? "secondary"
                          : i.status === "flagged"
                            ? "outline"
                            : "destructive"
                      }
                      className="uppercase"
                    >
                      {i.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SensorTile({
  icon: Icon,
  label,
  value,
  suffix,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {label}
          </div>
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-1 font-display text-2xl font-bold">
          {value}
          <span className="text-sm font-medium text-muted-foreground">{suffix}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function VitalRow({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">
          {value}/{max}
        </span>
      </div>
      <Progress value={(value / max) * 100} className="mt-1.5 h-1.5" />
    </div>
  );
}

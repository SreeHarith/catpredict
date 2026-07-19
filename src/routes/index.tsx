import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  DollarSign,
  Gauge,
  ShieldCheck,
  TrendingUp,
  Wrench,
  MapPin,
} from "lucide-react";
import { RequireAuth } from "@/components/require-auth";
import { StatusBadge, StatusDot } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAssets, useAlerts, useFleetKpis } from "@/lib/api";
import { buildSensorHistory } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  component: () => (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  ),
});

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  tone = "default",
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "warn" | "crit" | "ok";
}) {
  const toneClass = {
    default: "text-primary",
    warn: "text-status-warn",
    crit: "text-status-crit",
    ok: "text-status-ok",
  }[tone];
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {label}
          </div>
          <Icon className={`h-4 w-4 ${toneClass}`} />
        </div>
        <div className={`mt-2 font-display text-3xl font-bold ${toneClass}`}>{value}</div>
        {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { data: assets, isLoading: assetsLoading } = useAssets();
  const { data: alerts, isLoading: alertsLoading } = useAlerts();
  const k = useFleetKpis();

  if (assetsLoading || alertsLoading || !assets || !alerts || !k) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-muted-foreground animate-pulse font-display text-lg tracking-widest uppercase">
          Loading fleet data...
        </div>
      </div>
    );
  }

  const critAsset = assets.find((a) => a.status === "critical") || assets[0];
  const trend = critAsset ? buildSensorHistory(critAsset, 30) : [];
  const utilData = assets.map((a) => ({
    name: a.name.replace(/.* /, ""),
    util: a.utilization,
    health: a.health,
  }));
  const criticalAlerts = alerts.filter((a) => a.severity === "critical").slice(0, 3);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi icon={Wrench} label="Fleet size" value={String(k.total)} sub={`${k.ok} healthy`} />
        <Kpi
          icon={Activity}
          label="Avg uptime"
          value={`${k.avgUptime}%`}
          sub="Last 7 days"
          tone="ok"
        />
        <Kpi
          icon={AlertTriangle}
          label="Failures ≤ 7d"
          value={String(k.predicted7)}
          sub={`${k.predicted30} within 30d`}
          tone="crit"
        />
        <Kpi
          icon={DollarSign}
          label="Downtime avoided"
          value={`$${(k.savings / 1000).toFixed(0)}k`}
          sub="Prevented this month"
          tone="default"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sensor trend of highest-risk asset */}
        <Card className="lg:col-span-2 border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="font-display uppercase tracking-wide">
                Highest-risk asset — sensor trend
              </CardTitle>
              <div className="mt-1 text-xs text-muted-foreground">
                {critAsset.name} · {critAsset.model} · {critAsset.site}
              </div>
            </div>
            <StatusBadge status={critAsset.status} />
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--cat-yellow)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--cat-yellow)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g2" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--status-crit)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--status-crit)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="temp"
                    name="Temp °C"
                    stroke="var(--cat-yellow)"
                    fill="url(#g1)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="vibration"
                    name="Vib mm/s"
                    stroke="var(--status-crit)"
                    fill="url(#g2)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { k: "Health score", v: `${critAsset.health}/100` },
                { k: "RUL", v: `${critAsset.rulDays} days` },
                { k: "Engine hrs", v: critAsset.hours.toLocaleString() },
                { k: "Utilization", v: `${critAsset.utilization}%` },
              ].map((m) => (
                <div key={m.k} className="rounded-md border border-border bg-background/40 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {m.k}
                  </div>
                  <div className="mt-1 font-display text-lg font-bold">{m.v}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Critical alerts */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">
              Predictive alerts
            </CardTitle>
            <div className="text-xs text-muted-foreground">
              XGBoost + rule engine · confidence-scored
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalAlerts.map((a) => {
              const asset = assets.find((x) => x.id === a.assetId)!;
              return (
                <Link
                  key={a.id}
                  to="/assets/$id"
                  params={{ id: a.assetId }}
                  className="block rounded-md border border-status-crit/30 bg-status-crit/5 p-3 transition-colors hover:bg-status-crit/10"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{a.title}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {asset.name} · {a.component}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-display text-lg font-bold text-status-crit">
                        {a.predictedFailureDays}d
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {Math.round(a.confidence * 100)}% conf
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            <Link
              to="/alerts"
              className="block rounded-md border border-border py-2 text-center text-xs font-semibold text-primary hover:bg-accent"
            >
              View all alerts →
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Fleet health bars */}
        <Card className="lg:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">
              Fleet utilization vs health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={utilData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="util" name="Utilization %" fill="var(--cat-yellow)" radius={4} />
                  <Bar dataKey="health" name="Health score" fill="var(--status-ok)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Site map */}
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="font-display uppercase tracking-wide">Site map</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="relative aspect-square w-full overflow-hidden rounded-md border border-border bg-gradient-to-br from-cat-black to-background">
              {/* topo grid */}
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
                  backgroundSize: "10% 10%",
                }}
              />
              {assets.map((a) => (
                <Link
                  key={a.id}
                  to="/assets/$id"
                  params={{ id: a.id }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group"
                  style={{ left: `${a.location.x * 100}%`, top: `${a.location.y * 100}%` }}
                  title={a.name}
                >
                  <StatusDot status={a.status} />
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-popover px-1.5 py-0.5 text-[9px] font-medium opacity-0 group-hover:opacity-100">
                    {a.name}
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-3 flex justify-around text-[11px]">
              <span className="flex items-center gap-1.5">
                <StatusDot status="ok" /> {k.ok} healthy
              </span>
              <span className="flex items-center gap-1.5">
                <StatusDot status="warn" /> {k.warn} watch
              </span>
              <span className="flex items-center gap-1.5">
                <StatusDot status="critical" /> {k.critical} critical
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ROI + fleet health */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">
              Asset health roster
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {assets.map((a) => (
              <Link
                to="/assets/$id"
                params={{ id: a.id }}
                key={a.id}
                className="flex items-center gap-4 rounded-md border border-border bg-background/40 p-3 transition-colors hover:border-primary/50"
              >
                <StatusDot status={a.status} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate text-sm font-semibold">{a.name}</div>
                    <div className="text-xs text-muted-foreground">RUL {a.rulDays}d</div>
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {a.model} · {a.site} · {a.hours.toLocaleString()} hrs
                  </div>
                  <Progress value={a.health} className="mt-2 h-1.5" />
                </div>
                <div className="hidden font-display text-lg font-bold sm:block">
                  {a.health}
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">ROI impact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-primary/40 bg-primary/5 p-4">
              <div className="text-[10px] uppercase tracking-widest text-primary">
                Downtime avoided (MTD)
              </div>
              <div className="mt-1 font-display text-4xl font-bold text-primary">
                ${(k.savings / 1000).toFixed(0)}k
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                Based on ${(48).toLocaleString()}k per prevented critical failure ×{" "}
                {k.critical} caught + warn triage.
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Metric icon={ShieldCheck} label="MTTR" value="4.2h" delta="−38%" />
              <Metric icon={TrendingUp} label="MTBF" value="612h" delta="+21%" />
              <Metric icon={Gauge} label="Avg health" value={`${k.avgHealth}`} />
              <Metric icon={Activity} label="Uptime" value={`${k.avgUptime}%`} delta="+3.1%" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  delta,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  delta?: string;
}) {
  return (
    <div className="rounded-md border border-border bg-background/40 p-3">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <div className="mt-1 font-display text-xl font-bold">{value}</div>
      {delta && <div className="text-[11px] font-semibold text-status-ok">{delta}</div>}
    </div>
  );
}

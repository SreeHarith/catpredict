import { createFileRoute } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Download, FileText } from "lucide-react";
import { RequireAuth } from "@/components/require-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { assets, fleetKpis } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/reports")({
  component: () => (
    <RequireAuth>
      <ReportsPage />
    </RequireAuth>
  ),
});

const downtimeSeries = [
  { m: "Jan", planned: 42, unplanned: 88 },
  { m: "Feb", planned: 48, unplanned: 74 },
  { m: "Mar", planned: 51, unplanned: 62 },
  { m: "Apr", planned: 55, unplanned: 48 },
  { m: "May", planned: 60, unplanned: 34 },
  { m: "Jun", planned: 64, unplanned: 22 },
  { m: "Jul", planned: 68, unplanned: 14 },
];

function ReportsPage() {
  const k = fleetKpis();
  const dist = [
    { name: "Healthy", value: k.ok, fill: "var(--status-ok)" },
    { name: "Watch", value: k.warn, fill: "var(--status-warn)" },
    { name: "Critical", value: k.critical, fill: "var(--status-crit)" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold uppercase">Executive report</h2>
          <p className="text-sm text-muted-foreground">
            July 2026 · CatPredict fleet intelligence summary
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => toast.success("PDF report generated", { description: "8 pages · 2.4 MB" })}
          >
            <FileText className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          <Button onClick={() => toast.success("CSV downloaded")}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { k: "Downtime avoided", v: `$${(k.savings / 1000).toFixed(0)}k` },
          { k: "Failures prevented", v: `${k.critical + k.warn}` },
          { k: "MTBF gain", v: "+21%" },
          { k: "ROI multiple", v: "6.4×" },
        ].map((s) => (
          <Card key={s.k} className="border-border bg-card">
            <CardContent className="p-5">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {s.k}
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-primary">{s.v}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">
              Planned vs unplanned downtime (hours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={downtimeSeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="m" stroke="var(--muted-foreground)" fontSize={11} />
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
                    type="monotone"
                    dataKey="planned"
                    stroke="var(--cat-yellow)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="unplanned"
                    stroke="var(--status-crit)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Unplanned downtime is down 84% year-to-date as predictive triage shifts hours
              into planned service windows.
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide">
              Fleet distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dist}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {dist.map((d) => (
                      <Cell key={d.name} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide">
            Top-risk assets this cycle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[10px] uppercase tracking-widest text-muted-foreground">
                  <th className="pb-2">Asset</th>
                  <th className="pb-2">Site</th>
                  <th className="pb-2">Health</th>
                  <th className="pb-2">RUL</th>
                  <th className="pb-2">Hours</th>
                </tr>
              </thead>
              <tbody>
                {[...assets]
                  .sort((a, b) => a.rulDays - b.rulDays)
                  .slice(0, 6)
                  .map((a) => (
                    <tr key={a.id} className="border-b border-border/60">
                      <td className="py-3 font-medium">{a.name}</td>
                      <td className="py-3 text-muted-foreground">{a.site}</td>
                      <td className="py-3">{a.health}</td>
                      <td className="py-3 text-status-crit">{a.rulDays}d</td>
                      <td className="py-3 text-muted-foreground">
                        {a.hours.toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

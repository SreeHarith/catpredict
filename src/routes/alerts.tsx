import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { alerts, assets } from "@/lib/mock-data";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/alerts")({
  component: () => (
    <RequireAuth>
      <AlertsPage />
    </RequireAuth>
  ),
});

function AlertsPage() {
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const visible = alerts.filter(
    (a) => (filter === "all" || a.severity === filter) && !dismissed.includes(a.id),
  );

  return (
    <div className="space-y-5">
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList>
          <TabsTrigger value="all">All ({alerts.length})</TabsTrigger>
          <TabsTrigger value="critical">
            Critical ({alerts.filter((a) => a.severity === "critical").length})
          </TabsTrigger>
          <TabsTrigger value="warning">
            Warning ({alerts.filter((a) => a.severity === "warning").length})
          </TabsTrigger>
          <TabsTrigger value="info">
            Info ({alerts.filter((a) => a.severity === "info").length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        {visible.length === 0 && (
          <div className="rounded-md border border-status-ok/30 bg-status-ok/5 p-6 text-center text-sm text-status-ok">
            <CheckCircle2 className="mx-auto mb-2 h-6 w-6" />
            All clear — no active {filter !== "all" ? filter : ""} alerts.
          </div>
        )}
        {visible.map((a) => {
          const asset = assets.find((x) => x.id === a.assetId)!;
          const border =
            a.severity === "critical"
              ? "border-status-crit/40"
              : a.severity === "warning"
                ? "border-status-warn/40"
                : "border-border";
          return (
            <Card key={a.id} className={`${border} bg-card`}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge
                        variant={a.severity === "critical" ? "destructive" : "secondary"}
                        className="uppercase tracking-wider"
                      >
                        {a.severity}
                      </Badge>
                      <Link
                        to="/assets/$id"
                        params={{ id: a.assetId }}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        {asset.name}
                      </Link>
                      <span className="text-xs text-muted-foreground">· {a.component}</span>
                    </div>
                    <div className="text-sm font-semibold">{a.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{a.detail}</div>
                    <div className="mt-2 text-xs">
                      <span className="text-[10px] uppercase tracking-widest text-primary">
                        Recommendation ·{" "}
                      </span>
                      {a.recommendation}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <div className="font-display text-2xl font-bold">
                        {a.predictedFailureDays}d
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {Math.round(a.confidence * 100)}% conf
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          toast.success("Work order dispatched", {
                            description: `${asset.name} · ${a.component}`,
                          });
                          setDismissed((d) => [...d, a.id]);
                        }}
                      >
                        Dispatch
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDismissed((d) => [...d, a.id]);
                          toast("Alert dismissed");
                        }}
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

import { Link, useRouterState } from "@tanstack/react-router";
import {
  Gauge,
  Truck,
  BellRing,
  ClipboardCheck,
  FileBarChart2,
  LogOut,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuth, roleLabel } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { alerts } from "@/lib/mock-data";

const nav = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/assets", label: "Assets", icon: Truck },
  { to: "/alerts", label: "Alerts", icon: BellRing },
  { to: "/inspections", label: "Inspections", icon: ClipboardCheck },
  { to: "/reports", label: "Reports", icon: FileBarChart2 },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const criticalCount = alerts.filter((a) => a.severity === "critical").length;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wrench className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display text-lg font-bold uppercase tracking-wider text-sidebar-foreground">
              CatPredict
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Fleet intelligence
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4">
          {nav.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`mb-1 flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.to === "/alerts" && criticalCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[10px]"
                  >
                    {criticalCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="hazard-stripe h-2" />
        <div className="p-4 text-[11px] text-muted-foreground">
          <div>Cat Digital · VisionLink demo</div>
          <div>v1.0 · 10 assets tracked</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/60 px-4 backdrop-blur md:px-6">
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Predictive Maintenance
            </div>
            <div className="truncate font-display text-lg font-semibold">
              {nav.find((n) => (n.to === "/" ? path === "/" : path.startsWith(n.to)))?.label ??
                "Overview"}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden text-right sm:block">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="text-[11px] uppercase tracking-wider text-primary">
                  {roleLabel[user.role]}
                </div>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={logout} title="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export function StatusDot({ status }: { status: "ok" | "warn" | "critical" }) {
  const color =
    status === "ok"
      ? "bg-status-ok"
      : status === "warn"
        ? "bg-status-warn"
        : "bg-status-crit animate-pulse";
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />;
}

export function StatusBadge({ status }: { status: "ok" | "warn" | "critical" }) {
  const map = {
    ok: "bg-status-ok/15 text-status-ok border-status-ok/30",
    warn: "bg-status-warn/15 text-status-warn border-status-warn/30",
    critical: "bg-status-crit/15 text-status-crit border-status-crit/30",
  } as const;
  const label = { ok: "Healthy", warn: "Watch", critical: "Critical" }[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${map[status]}`}
    >
      <StatusDot status={status} />
      {label}
    </span>
  );
}

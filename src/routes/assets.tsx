import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { StatusBadge } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Search } from "lucide-react";
import { assets } from "@/lib/mock-data";

export const Route = createFileRoute("/assets")({
  component: () => (
    <RequireAuth>
      <AssetsList />
    </RequireAuth>
  ),
});

function AssetsList() {
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () =>
      assets.filter((a) =>
        [a.name, a.model, a.site, a.id].join(" ").toLowerCase().includes(q.toLowerCase()),
      ),
    [q],
  );

  return (
    <div className="space-y-5">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, model, site…"
          className="pl-9"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((a) => (
          <Link to="/assets/$id" params={{ id: a.id }} key={a.id}>
            <Card className="group h-full overflow-hidden border-border bg-card transition-colors hover:border-primary/60">
              <div
                className="relative h-32 bg-cover bg-center"
                style={{ backgroundImage: `url(${a.image})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                <div className="absolute right-3 top-3">
                  <StatusBadge status={a.status} />
                </div>
                <div className="absolute bottom-2 left-3 right-3">
                  <div className="font-display text-lg font-bold uppercase tracking-wide">
                    {a.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {a.model} · {a.site}
                  </div>
                </div>
              </div>
              <CardContent className="space-y-3 p-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] uppercase text-muted-foreground">Health</div>
                    <div className="font-display text-lg font-bold">{a.health}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-muted-foreground">RUL</div>
                    <div className="font-display text-lg font-bold">{a.rulDays}d</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-muted-foreground">Hours</div>
                    <div className="font-display text-lg font-bold">
                      {(a.hours / 1000).toFixed(1)}k
                    </div>
                  </div>
                </div>
                <Progress value={a.health} className="h-1.5" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Wrench, ShieldCheck, HardHat, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useAuth, type Role } from "@/lib/auth";
import { toast } from "sonner";

export function LoginScreen() {
  const { login, loginAs } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = login(email, password);
    if (!res.ok) toast.error(res.error);
    else toast.success("Signed in");
  }

  const demo: Array<{ role: Role; label: string; icon: typeof ShieldCheck; desc: string }> = [
    { role: "admin", label: "Admin", icon: ShieldCheck, desc: "Full access" },
    { role: "fleet_manager", label: "Fleet Manager", icon: Briefcase, desc: "Fleet + ROI" },
    { role: "technician", label: "Technician", icon: HardHat, desc: "Inspections" },
  ];

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,var(--cat-yellow)_0%,transparent_55%)] opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-cat-black via-background to-background" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wrench className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display text-xl font-bold uppercase tracking-widest">
                CatPredict
              </div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                Predictive maintenance
              </div>
            </div>
          </div>
          <div>
            <h1 className="font-display text-5xl font-bold leading-[1.05] uppercase">
              Zero unplanned
              <br />
              <span className="text-primary">downtime.</span>
            </h1>
            <p className="mt-4 max-w-md text-muted-foreground">
              AI-driven health scoring, remaining useful life predictions, and technician
              workflows for your Caterpillar heavy equipment fleet.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
              {[
                { k: "Uptime", v: "97.4%" },
                { k: "Avoided", v: "$312k" },
                { k: "Assets", v: "10" },
              ].map((s) => (
                <div key={s.k} className="rounded-md border border-border bg-card/40 p-3">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {s.k}
                  </div>
                  <div className="font-display text-xl font-bold text-primary">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="hazard-stripe h-2 w-32 rounded" />
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Wrench className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div className="font-display text-xl font-bold uppercase tracking-wider">
                CatPredict
              </div>
            </div>
          </div>
          <h2 className="font-display text-3xl font-bold">Sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your fleet intelligence dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@cat.demo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full font-semibold">
              Sign in
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Quick demo access
            </div>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {demo.map((d) => {
              const Icon = d.icon;
              return (
                <Card
                  key={d.role}
                  onClick={() => {
                    loginAs(d.role);
                    toast.success(`Signed in as ${d.label}`);
                  }}
                  className="cursor-pointer border-border bg-card p-3 text-center transition-colors hover:border-primary"
                >
                  <Icon className="mx-auto h-5 w-5 text-primary" />
                  <div className="mt-2 text-xs font-semibold">{d.label}</div>
                  <div className="text-[10px] text-muted-foreground">{d.desc}</div>
                </Card>
              );
            })}
          </div>
          <p className="mt-4 text-center text-[11px] text-muted-foreground">
            Any account uses password <span className="font-mono">demo</span>.
          </p>
        </div>
      </div>
    </div>
  );
}

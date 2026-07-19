import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { assets, inspections } from "@/lib/mock-data";
import { toast } from "sonner";
import { Camera, Mic } from "lucide-react";

export const Route = createFileRoute("/inspections")({
  component: () => (
    <RequireAuth>
      <InspectionsPage />
    </RequireAuth>
  ),
});

const CHECKLIST = [
  "Fluid levels (engine oil, coolant, hydraulic)",
  "Visible leaks / seepage",
  "Track / tire condition",
  "Belts and hoses",
  "Cab controls & instrument panel",
  "Safety devices (horn, lights, alarms)",
  "Ground engaging tools wear",
  "Battery terminals & connections",
];

function InspectionsPage() {
  const [assetId, setAssetId] = useState(assets[0].id);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState("");

  const score =
    (Object.values(checked).filter(Boolean).length / CHECKLIST.length) * 100;

  function submit() {
    toast.success("Inspection submitted", {
      description: `Score: ${Math.round(score)} — recorded for ${
        assets.find((a) => a.id === assetId)?.name
      }`,
    });
    setChecked({});
    setNotes("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2 border-border bg-card">
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide">
            New pre-op inspection
          </CardTitle>
          <div className="text-xs text-muted-foreground">
            Guided checklist · voice / photo capture supported
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label>Asset</Label>
            <Select value={assetId} onValueChange={setAssetId}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {assets.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name} · {a.model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Checklist</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {CHECKLIST.map((item) => (
                <label
                  key={item}
                  className="flex cursor-pointer items-start gap-2 rounded-md border border-border bg-background/40 p-3 text-sm hover:border-primary/40"
                >
                  <Checkbox
                    checked={!!checked[item]}
                    onCheckedChange={(v) =>
                      setChecked((c) => ({ ...c, [item]: Boolean(v) }))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <div className="relative mt-1">
              <Textarea
                id="notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observed a slight coolant weep near the upper radiator hose…"
              />
              <div className="absolute right-2 top-2 flex gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toast("Voice capture (demo)")}
                  title="Voice note"
                >
                  <Mic className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() =>
                    toast.success("Photo analyzed", {
                      description: "AI vision: no severe wear detected on bucket teeth.",
                    })
                  }
                  title="Attach photo"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <div className="text-sm">
              <span className="text-muted-foreground">Live score: </span>
              <span className="font-display text-2xl font-bold text-primary">
                {Math.round(score)}
              </span>
            </div>
            <Button onClick={submit} className="font-semibold">
              Submit inspection
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide">
            Recent inspections
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {inspections.map((i) => {
            const asset = assets.find((a) => a.id === i.assetId)!;
            return (
              <div
                key={i.id}
                className="rounded-md border border-border bg-background/40 p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">{asset.name}</div>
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
                <div className="mt-1 text-[11px] text-muted-foreground">
                  {i.date} · {i.technician} · score {i.score}
                </div>
                <div className="mt-1 text-xs">{i.notes}</div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

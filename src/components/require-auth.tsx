import { useAuth } from "@/lib/auth";
import { LoginScreen } from "./login-screen";
import { AppShell } from "./app-shell";
import type { ReactNode } from "react";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="min-h-screen bg-background" />;
  if (!user) return <LoginScreen />;
  return <AppShell>{children}</AppShell>;
}

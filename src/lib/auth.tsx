// Lightweight demo auth — session persisted to localStorage.
// This is intentionally NOT production auth; it exists to demo role-based UI.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "admin" | "fleet_manager" | "technician";

export type DemoUser = {
  email: string;
  name: string;
  role: Role;
};

export const DEMO_ACCOUNTS: Array<DemoUser & { password: string }> = [
  { email: "admin@cat.demo", password: "demo", name: "Alex Admin", role: "admin" },
  {
    email: "manager@cat.demo",
    password: "demo",
    name: "Morgan Fleet",
    role: "fleet_manager",
  },
  { email: "tech@cat.demo", password: "demo", name: "Taylor Tech", role: "technician" },
];

type AuthCtx = {
  user: DemoUser | null;
  login: (email: string, password: string) => { ok: true } | { ok: false; error: string };
  loginAs: (role: Role) => void;
  logout: () => void;
  ready: boolean;
};

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "cat-pm-session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  const persist = (u: DemoUser | null) => {
    setUser(u);
    if (u) localStorage.setItem(KEY, JSON.stringify(u));
    else localStorage.removeItem(KEY);
  };

  const login: AuthCtx["login"] = (email, password) => {
    const match = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password,
    );
    if (!match) return { ok: false, error: "Invalid credentials. Try a demo account below." };
    const { password: _p, ...u } = match;
    persist(u);
    return { ok: true };
  };

  const loginAs: AuthCtx["loginAs"] = (role) => {
    const acc = DEMO_ACCOUNTS.find((a) => a.role === role)!;
    const { password: _p, ...u } = acc;
    persist(u);
  };

  return (
    <Ctx.Provider value={{ user, login, loginAs, logout: () => persist(null), ready }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}

export const roleLabel: Record<Role, string> = {
  admin: "Administrator",
  fleet_manager: "Fleet Manager",
  technician: "Technician",
};

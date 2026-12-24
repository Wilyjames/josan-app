// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — le morceau `App` se télécharge PENDANT la
//  lecture du profil, pas après (boot-bank RTT 250 : ~200 ms de réseau muet
//  avant le menu). Garde de source : l'appel est dans l'effet de session,
//  après `if (!session) return;`, AVANT la lecture de `profiles` ; et il vise
//  le MÊME module que `faul()` (un seul téléchargement).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const AG = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");

describe("R3.4 · App vorladen", () => {
  it("dans l'effet de session, avant la lecture du profil, même module que faul()", () => {
    const aufruf = AG.indexOf("    appVorladen();");
    expect(aufruf).toBeGreaterThan(0);
    const davor = AG.lastIndexOf("if (!session) return;", aufruf);
    expect(davor).toBeGreaterThan(0);
    expect(AG.slice(davor, aufruf)).not.toMatch(/useEffect\(/);
    const profil = AG.indexOf('supabase.from("profiles").select("role,drole', aufruf);
    expect(profil).toBeGreaterThan(aufruf);
    expect(AG).toContain('const App = faul(() => import("./legacy/App.jsx"), { warte });');
    expect(AG).toContain('import("./legacy/App.jsx").catch(() => {})');
  });
});

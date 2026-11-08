// MA-DESIGN-2 · Tank nach der Maquette (abgegeben an die Fenster-B-Linie) :
// benannte Lücken, und die geliehene Ansicht liest kein Konto.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { MQ2_MANQUE_TANK } from "../tank/TankMaquette.jsx";

describe("MA-DESIGN-2 · Tank", () => {
  it("die fehlenden Serverangaben sind benannt", () => { expect(MQ2_MANQUE_TANK.length).toBeGreaterThan(0); });
  it("kein Konto, kein auth.uid() im Modul (geliehene Ansicht)", () => {
    const dir = new URL("..", import.meta.url).pathname; const files = [];
    const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== "__tests__") walk(p); } else if (/\.(jsx?|css)$/.test(f)) files.push(p); });
    walk(dir);
    for (const f of files) expect(readFileSync(f, "utf8")).not.toMatch(/auth\.uid|supabase\.auth|getSession\(|getUser\(|useAuth\(|useAccount\(/);
  });
});

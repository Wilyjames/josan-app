// ============================================================
//  R3.5 · 28.10.2026 — Prod-Rundgang 3.4 (Deploy-Agent, Schreibungen
//  gesperrt): Rentabilität ÖFFNEN sendet noch EINE Glocke je Rolle (master,
//  chefin, teamleiter, projektmanager). Regel: 0 beim Öffnen.
//   ① der berechnete Lot wird vorgemerkt, NICHT gesendet (rot ohne Fix:
//     WirtschaftCockpit rief alarmGlockenSenden im Effekt) ;
//   ② die erste Geste IM Cockpit sendet ihn — über alarmGlockenSenden, also
//     sendeAlle/serverHatSchon (EIN Mechanismus) ; eine zweite Geste nichts ;
//   ③ ein geänderter Lot wartet wieder auf eine Geste ;
//   ④ das Cockpit hängt die Geste an pointerdown/keydown seiner Wurzel.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { alarmGlockenVormerken, alarmGlockenGeste, _alarmGlockenVergessen } from "../alarmGlocken.js";

const flush = () => new Promise((r) => setTimeout(r, 0));
const repo = () => { const lots = []; return { lots, sendeAlle: async (l) => { lots.push(l); return l; } }; };
const lot = (anker) => [{ id: "stat-alarm:statistiker:marge:b1", an: "dispo:statistiker", typ: "statistik_marge", text: `[${anker}] x` }];

beforeEach(() => _alarmGlockenVergessen());

describe("R3.5 · Rentabilität: Glocke erst mit Geste", () => {
  it("① + ② + ③ vormerken schweigt, die Geste sendet einmal", async () => {
    const r = repo();
    expect(alarmGlockenVormerken(lot("2026-10"), r)).toBe(1);
    alarmGlockenVormerken(lot("2026-10"), r);   // Neuberechnung
    await flush();
    expect(r.lots).toEqual([]);
    expect(alarmGlockenGeste()).toBe(1);
    await flush();
    expect(r.lots).toHaveLength(1);
    expect(alarmGlockenGeste()).toBe(0);
    alarmGlockenVormerken(lot("2026-10"), r);   // gleicher Inhalt nach der Geste
    expect(alarmGlockenGeste()).toBe(0);
    alarmGlockenVormerken(lot("2026-11"), r);
    await flush();
    expect(r.lots).toHaveLength(1);
    alarmGlockenGeste();
    await flush();
    expect(r.lots).toHaveLength(2);
  });
  it("④ WirtschaftCockpit: Effekt merkt vor, Wurzel trägt die Geste", () => {
    const WC = readFileSync("src/modules/statistik/components/WirtschaftCockpit.jsx", "utf8");
    expect(WC).not.toMatch(/alarmGlockenSenden\(/);
    expect(WC).toContain('<div className="kf-lt stk" onPointerDownCapture={alarmGlockenGeste} onKeyDownCapture={alarmGlockenGeste}>');
    expect(readFileSync("src/modules/statistik/alarmGlocken.js", "utf8")).toMatch(/return alarmGlockenSenden\(liste, repo\);/);
  });
});

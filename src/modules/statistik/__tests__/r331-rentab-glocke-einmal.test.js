// ============================================================
//  R3.3.1 · HOTFIX (27.10.2026) — « RENTABILITÄT » NE SONNE PLUS À CHAQUE
//  CALCUL (alarmGlocken.js, WirtschaftCockpit.jsx).
//  Production 3.3 (Rundgang lecture seule) : 48 à 96 `glocke_senden` par rôle
//  à la seule ouverture de « rentab ».
//   ① UN lot (les avis que l'écran construit, inchangés) ; un recalcul au
//     même contenu n'envoie RIEN, même
//     si l'envoi précédent a échoué (pas de tempête) ; un ensemble changé
//     repart ;
//   ② WirtschaftCockpit passe par là et n'envoie plus avis par avis
//     (ROUGE SANS LE CORRECTIF).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { alarmGlockenSenden, _alarmGlockenVergessen } from "../alarmGlocken.js";

const flush = () => new Promise((r) => setTimeout(r, 0));
const repo = (fehler = false) => { const lots = []; return { lots, sendeAlle: async (l) => { lots.push(l); if (fehler) throw new Error("blockiert"); return l; } }; };

beforeEach(() => _alarmGlockenVergessen());

describe("R3.3.1 · rentab : les alarmes sonnent une fois", () => {
  it("① un lot ; même contenu → rien, même après un échec ; changé → repart", async () => {
    const lot = (anker) => [{ id: "stat-alarm:statistiker:marge:b1", an: "dispo:statistiker", typ: "statistik_marge", text: `[${anker}] x` },
      { id: "stat-alarm:chefin:marge:b1", an: "dispo:chefin", typ: "statistik_marge", text: `[${anker}] x` }];
    const r = repo(true);
    expect(alarmGlockenSenden(lot("2026-10"), r)).toBe(2);
    await flush();
    for (let i = 0; i < 5; i++) expect(alarmGlockenSenden(lot("2026-10"), r)).toBe(0);
    await flush();
    expect(r.lots).toEqual([lot("2026-10")]);
    expect(alarmGlockenSenden(lot("2026-11"), r)).toBe(2);
    await flush();
    expect(r.lots).toHaveLength(2);
    expect(alarmGlockenSenden([], r)).toBe(0);
  });

  it("② WirtschaftCockpit passe par le lot, plus d'envoi avis par avis", () => {
    const WC = fs.readFileSync(path.resolve(process.cwd(), "src/modules/statistik/components/WirtschaftCockpit.jsx"), "utf8");
    expect(WC).toContain("}); alarmGlockenVormerken(lot, notificationsRepository);");   // R3.5 : au premier geste, par le même envoi
    expect(WC).toContain("lot.push({\n          id: `stat-alarm:${drole}:${a.typ}:");
    expect(WC).not.toMatch(/for \(const drole of STATISTIK_ALARM_EMPFAENGER\)\s*notificationsRepository\.sende\(/);
  });
});

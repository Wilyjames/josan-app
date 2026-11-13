// (vert depuis A.l-zero 11.11.2026, ex-.rouge) la confirmation de semaine de la démonstration est écrite sous « <KW>_Dorian Hellmann » alors que la porte de paie lit `wKey` = « <KW>_dorian hellmann » (namensSchluessel) : en démonstration, les Schichten confirmées de la personne de démo comptent « Nicht bestätigt » (0 h dans Stunden) — à verdir par la correction dans src/lib/demoData.js (l. 274)
// ============================================================
//  PARCOURS 008 (11.11.2026) · Mitarbeiter, monde de banc (demoData).
//  Geste : Stunden de la personne de démo. Sa semaine courante est confirmée
//  dans `conf` (demoData.js l. 274), et pourtant aucune de ses Schichten ne
//  compte : la clé n'a pas la forme qu'écrit `wKey` (bestaetigung/logic.js
//  l. 57) ni celle que lit `torBestaetigt` (woche.js l. 137/140).
//  Correction : `conf:{[wKey(w1.tag,"Dorian Hellmann")]:iso2(heute)}` (ou la
//  clé en minuscules), une ligne pour une ligne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { demoData } from "../../lib/demoData.js";

const NAME = "Dorian Hellmann";   // personne INVENTÉE de demoData.js
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T12:00:00+01:00")); });
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });

describe("PARCOURS 008 · démonstration : la semaine confirmée compte", () => {
  it("la clé de `conf` est celle de wKey, et la porte laisse passer les Schichten de la semaine confirmée", () => {
    const d = demoData();
    const conf = d.demoStates.conf;
    const schluessel = Object.keys(conf);
    expect(schluessel.length).toBeGreaterThan(0);
    const tag = schluessel[0].split("_")[0];
    expect(schluessel[0], "forme de clé écrite par wKey").toBe(wKey(tag, NAME));

    const week = d.weeks.find((w) => w.tag === tag);
    expect(week).toBeTruthy();
    setBestaetigungsTor({ conf, conf2: {} });
    const pflichtig = weekEinsaetze(week).filter((e) => gleicherName(e.name, NAME) && e.zusagePflicht);
    expect(pflichtig.length).toBeGreaterThan(0);
    expect(pflichtig.map((e) => e.wirk.label)).not.toContain("Nicht bestätigt");
  });
});

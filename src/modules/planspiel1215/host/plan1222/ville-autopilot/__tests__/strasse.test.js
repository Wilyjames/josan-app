//  PLANSPIEL 1222 · K7 — la rue : mêmes nombres que chaque bâtiment, « nicht gelesen » jamais 0, Geld fixe.
import { describe, it, expect } from "vitest";
import { probe, JETZT } from "./_probe.js";
import { strasseModell, HAEUSER } from "../strasse.js";
import { autopilotModell } from "../modell.js";
import { autopilotOrt } from "../schalter.js";
import { BEREICH } from "../../../../../v2/autonomie/zulaessigkeit.js";

describe("K7 · la rue des autopilotes", () => {
  it("chaque maison dit les nombres de son bâtiment", () => {
    const q = probe(), m = strasseModell(q, { jetzt: JETZT }); expect(m.haeuser.map((h) => h.id)).toEqual([...HAEUSER]);
    for (const h of m.haeuser) { const z = autopilotModell(q, { jetzt: JETZT, ort: autopilotOrt(h.id) }).zahl; expect([h.getan, h.korrigiert, h.fehler, h.wartet], h.id).toEqual([z.getan, z.korrigiert, z.fehler, z.wartet]); }
    const alle = autopilotModell(q, { jetzt: JETZT, ort: autopilotOrt("org.haende") }).zahl.getan; expect(m.haeuser.reduce((n, h) => n + h.getan, 0) + m.ohneHaus).toBe(alle); expect(m.haeuser[0].getan).toBeGreaterThan(0);
  });
  it("Geld : niveaux fixes, jamais proposés ; Netz : la montée proposée se voit", () => {
    const m = strasseModell(probe(), { jetzt: JETZT }), je = Object.fromEntries(m.haeuser.map((h) => [h.id, h]));
    expect(je["ap.geld"].stufe).toBe("Stufen bleiben fest"); expect(je["ap.geld"].hoch).toBe(0); expect(je["ap.netz"].stufe).toBe("2 Stufen höher möglich");
  });
  it("rien lu : « nicht gelesen » ; le Netz sans son Verlauf : « nur zum Teil gelesen »", () => {
    const l = strasseModell({}, { jetzt: JETZT }); expect(l.ohneHaus).toBe(null); for (const h of l.haeuser) { expect(h.getan).toBe(null); expect(h.zeilen).toEqual(["nicht gelesen"]); }
    const t = strasseModell({ ...probe(), netzVerlauf: null, leitung: null }, { jetzt: JETZT }); expect(t.haeuser[0].zeilen).toEqual(["nicht gelesen"]); expect(t.haeuser[0].getan).toBe(null); expect(t.haeuser[1].teil).toBe(false);
    const o = autopilotModell({ ...probe(), netzVerlauf: null, leitung: null }, { jetzt: JETZT, ort: autopilotOrt("ap.netz") }); expect(o.haus.antwort).toMatch(/^Nicht gelesen, was er getan hat/); expect(o.teil).toBe(true); expect(o.haus.antwort).not.toMatch(/nichts ausgeführt|0 /);
    const a = autopilotModell({ ...probe(), netzVerlauf: null, leitung: null }, { jetzt: JETZT, ort: autopilotOrt("org.haende") }); expect(a.haus.antwort).toMatch(/^Nur zum Teil gelesen: mindestens 1 Aktion in 28 Tagen/); expect(autopilotModell(probe(), { jetzt: JETZT, ort: autopilotOrt("org.haende") }).teil).toBe(false);
  });
  it("les huit maisons sont les bâtiments ap.* de la ville, chacune son domaine", () => { const b = HAEUSER.map((id) => autopilotOrt(id).bereich); expect(new Set(b).size).toBe(8); for (const id of HAEUSER) expect(BEREICH[id.slice(3)]).toBeTruthy(); });
});

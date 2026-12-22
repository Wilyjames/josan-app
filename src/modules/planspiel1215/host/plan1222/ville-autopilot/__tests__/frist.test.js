//  PLANSPIEL 1222 · K7 — AU-6.9 : la fin de la Einspruchsfrist, une milliseconde avant, pile, une milliseconde après ; tous les lieux disent le même état.
//  Règle du serveur : fin <= maintenant → passée (netz_motor_ticken ; zwilling_auftraege, 20261217120400).
import { describe, it, expect, vi, afterEach } from "vitest";
import { laufModell } from "../../motor/lauf.js";
import { motorModell, motorZeilen } from "../../motor/modell.js";
import { motorSpeicher } from "../../motor/speicher.js";
import { zwillingMotor } from "../../../../lesen/innen/modell1222/zwillingMotor.js";
import { autopilotModell } from "../modell.js";
import { autopilotOrt } from "../schalter.js";
import { probe, JETZT } from "./_probe.js";

const bau = (ende, status = "einspruch_frist") => { const q = probe(); q.leitung.offen = [{ ref: "n", aktion: "schliessen", ablauf_id: "nachtrag", nr: 1, zustand: "wartet", stufe: 2, erstellt_am: "2026-12-01T08:00:00Z", faellig_ab: new Date(ende).toISOString() }];
  q.auftraege = [{ id: "a", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status, erstellt_am: "2026-12-01T08:00:00Z", einspruch_bis: new Date(ende).toISOString() }]; return q; };
const lage = (q, jetzt) => {
  const L = laufModell(q, { jetzt }), M = motorModell(q, { jetzt, profil: "chefin" }), a = autopilotModell(q, { jetzt, ort: autopilotOrt("org.haende"), gelesenAm: jetzt }), text = JSON.stringify(M);
  const Z = zwillingMotor({ modell: M, zimmer: { objekte: [], leer: {} } }, false, new Set(["haende"])).objekte.filter((o) => /^hand:/.test(o.id)).map((o) => o.kurz), R = a.haus.objekte.filter((o) => o.stufe === "einspruch");
  return { laeuft: L.einspruch.length, vorbei: L.vorbei.length, haende: Number((text.match(/(\d+) in der Einspruchsfrist/) || [0, 0])[1]), zeile: motorZeilen(M).find((x) => x.id === "einspruch").zahl, zwilling: Z.filter((x) => /Frist vorbei/.test(x)).length, autopilot: R.filter((o) => o.kurz === "Frist vorbei").length, raum: R.length,
    entscheiden: R.filter((o) => o.gesten.some((g) => g.id === "entscheiden")).length, gerade: a.gerade.gleich.filter((x) => /widersprechen/.test(x.text)).length };
};
const LAEUFT = { laeuft: 2, vorbei: 0, haende: 2, zeile: 2, zwilling: 0, autopilot: 0, raum: 2, entscheiden: 2, gerade: 2 }, VORBEI = { laeuft: 0, vorbei: 2, haende: 0, zeile: 0, zwilling: 2, autopilot: 2, raum: 2, entscheiden: 0, gerade: 0 };
const ENDE = JETZT + 5 * 60000;
describe("la fin de la Einspruchsfrist", () => {
  it("juste avant : elle court, partout", () => { expect(lage(bau(ENDE), ENDE - 1)).toEqual(LAEUFT); });
  it("pile à la fin : passée, partout", () => { expect(lage(bau(ENDE), ENDE)).toEqual(VORBEI); });
  it("juste après, et huit jours après : passée, pas exécutée, plus rien à opposer", () => { expect(lage(bau(ENDE), ENDE + 1)).toEqual(VORBEI); expect(lage(bau(JETZT - 8 * 86400000), JETZT)).toEqual(VORBEI); });
  it("minuit de Berlin et changement d'heure : c'est l'instant qui compte", () => { for (const e of ["2026-12-22T23:00:00Z", "2026-10-25T01:00:00Z", "2026-03-29T01:00:00Z"].map(Date.parse)) { expect(lage(bau(e), e - 1).laeuft).toBe(2); expect(lage(bau(e), e).laeuft).toBe(0); } });
  it("« faellig » au serveur : passée, même si l'heure lue dit autre chose", () => { const q = bau(ENDE, "faellig"); q.leitung.offen = []; expect(lage(q, ENDE - 1)).toMatchObject({ laeuft: 0, vorbei: 1, raum: 1, autopilot: 1, entscheiden: 0 }); });
  it("fin non lue : ni « en cours », ni « passée »", () => { const q = bau(ENDE); q.auftraege = []; q.leitung.offen[0].faellig_ab = null; const l = laufModell(q, { jetzt: JETZT }); expect([l.einspruch.length, l.vorbei[0].abgelaufen]).toEqual([0, null]); expect(autopilotModell(q, { jetzt: JETZT, ort: autopilotOrt("ap.netz") }).haus.objekte.find((o) => o.stufe === "einspruch").kurz).toBe("Frist nicht gelesen"); });
});
describe("la Frist finit pendant qu'on regarde", () => {
  afterEach(() => vi.useRealTimers());
  it("recompté à cet instant, sans relire, et une seule fois", async () => {
    vi.useFakeTimers({ now: ENDE - 3000 }); const motorLesen = vi.fn(async () => bau(ENDE)), s = motorSpeicher({ laden: async () => ({ motorLesen, motorHoeren: () => () => {} }) }), ab = s.halten({ profil: "chefin" }); const n = vi.fn(); s.abonnieren(n);
    await vi.advanceTimersByTimeAsync(10); expect(s.stand().lauf.einspruch.length).toBe(2); const vor = n.mock.calls.length;
    await vi.advanceTimersByTimeAsync(3000); expect(s.stand().lauf.einspruch.length).toBe(0); expect(s.stand().lauf.vorbei.length).toBe(2); expect(n.mock.calls.length).toBe(vor + 1); await vi.advanceTimersByTimeAsync(20000); expect(n.mock.calls.length).toBe(vor + 1); expect(motorLesen).toHaveBeenCalledTimes(1); ab();
  });
});

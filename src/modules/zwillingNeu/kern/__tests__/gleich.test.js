// Même mot, même nombre : la liste neuve, la Lage (kompassFuerProfil) et le Planspiel (profile/zaehlen.js) sur la même file du serveur, pour les 15 profils.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { listeAusApp } from "../teile.js";
import { kompassFuerProfil } from "../../../../lib/kompass.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";
import { ZUSTAND_SCHALTER, zustandSetzen, _zustandZuruecksetzen } from "../../../zwillingZustand/zustand.js";
import { offeneVon, wieViel } from "../../../planspielFassung/direkt/profile/zaehlen.js";
import { faelleDesProfils } from "../../../planspiel1215/host/plan1222/stunde/anschluss.js";
import * as EN from "../../../../lib/entscheidungen.js";
import * as Q2 from "../../../zwillingRegler/q2/schalter.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const jetzt = Date.parse("2030-01-09T09:00:00Z"), PROFILE = Object.keys(DROLE_LABEL);
const REGELN = [...EN.ENTSCHEIDUNG_REGELN, ...EN.C2_REGELN];
const fakten = REGELN.flatMap((r, i) => [0, 1].map((n) => ({ id: `kompass:${r.regel}:o${n}`, quelle: "kompass", regel: r.regel, titel: r.text, schwere: r.schwere, frist: `2030-01-${String(5 + ((i + n) % 20)).padStart(2, "0")}`, daten: { ziel: r.ziel, anzahl: n ? 3 : null } }))).concat([{ id: "netz:k1#2", quelle: "netz", regel: "kette_schritt_wartet", titel: "Prüfen", schwere: "orange", daten: { anzahl: 6 } }]);

describe("dieselben Zahlen wie die Lage und das Planspiel", () => {
  beforeAll(() => { _readFromFuerBank({ [ZUSTAND_SCHALTER]: "an", [Q2.Q2_SCHALTER]: "an" }); });
  afterAll(() => { _readFromFuerBank({}); _zustandZuruecksetzen(); });
  it.each(PROFILE)("%s", (p) => {
    zustandSetzen({ fakten, ich: [p], gelesenAm: "2030-01-09T08:59:00Z" });
    const r = listeAusApp(p, { jetzt, speicher: null }), lage = kompassFuerProfil(p, { problemSchichten: [] }, { jetzt: new Date(jetzt).toISOString(), aufschuebe: [] }), plan = offeneVon(faelleDesProfils(p, undefined, { speicher: null }).faelle);
    expect(lage.aufgaben.length).toBeGreaterThan(0);
    expect(r.zahlen.offen).toBe(plan.length); expect(r.zahlen.offen + r.zahlen.lohn).toBe(lage.aufgaben.length);
    expect(r.gruppen.reduce((n, g) => n + g.anzahl, 0)).toBe(plan.reduce((n, f) => n + wieViel(f), 0));
    expect(r.eintraege.length + r.danach.length).toBe(plan.length); expect(r.vorn.length).toBeLessThanOrEqual(5);
  });
  it("nicht gelesen bleibt nicht gelesen", () => { zustandSetzen(null); const r = listeAusApp("qm", { jetzt }); expect(r.zahlen.offen).toBe(null); expect(r.nichtGelesen).toContain("Offene Fälle"); });
});

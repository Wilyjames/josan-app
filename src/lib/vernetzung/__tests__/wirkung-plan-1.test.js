// ============================================================
//  VERNETZUNG V6.plan.1–3 (17.12.2026) — le domaine plan (wirkung/plan.js), 1/6 à 3/6 :
//   ① clé vernetzung:wirkung_plan_1217 AUS → rien n'est chargé, même avec verw AN ; AN → le domaine se charge
//   ② 151 gestes sur 75 Abläufe (41 + 59 + 51), tous à 1 avec leur raison, sans exécuteur ni déclencheur ; ids uniques
//   ③ couverture : chaque pas des Abläufe confiés à V6.plan.1–3 (VERNETZUNG-ZUORDNUNG.json) a son geste au KATALOG.json
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { PLAN_GESTEN, PLAN_AUSLOESER } from "../wirkung/plan.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V6.plan.1 · ① la clé du domaine", () => {
  it("plan AUS (verw AN) : plan n'est pas chargé ; plan AN : chargé, ses gestes lisibles", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")]);
    expect(await wirkungLaden()).toEqual(["verw"]);
    expect(gesteVon("pl.app.antragEntscheidung.antragGenehmigen")).toBeFalsy();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("plan")]);
    expect(await wirkungLaden()).toEqual(["verw", "plan"]);
    expect(gesteVon("pl.app.antragEntscheidung.antragGenehmigen")).toBeTruthy();
    expect(ausloeserAlle().filter((a) => a.domaene === "plan")).toEqual([]);
  });
});

describe("V6.plan.1 · ② ③ gestes, plafonds, couverture", () => {
  it("151 gestes, 75 Abläufe, tous à 1 avec raison ; ids uniques ; aucun pas oublié, aucun hors catalogue", () => {
    expect(PLAN_GESTEN.length).toBe(151);
    expect(new Set(PLAN_GESTEN.map((g) => g.id)).size).toBe(151);
    expect(new Set(PLAN_GESTEN.map((g) => g.ablauf)).size).toBe(75);
    expect(PLAN_AUSLOESER).toEqual([]);
    expect(PLAN_GESTEN.every((g) => !g.ausfuehren && gesteDeckel(g, {}) === 1 && g.deckelGrund)).toBe(true);
    expect(gesteGrenzeText(PLAN_GESTEN.find((g) => g.id === "pl.app.lnKlassisch.lnGeprueft"))).toBe("Den Leistungsnachweis prüft und führt nur ein Mensch: höchstens Stufe 1");
    expect(gesteGrenzeText(PLAN_GESTEN.find((g) => g.id === "pl.app.istZeitEntscheiden.istZeitBestaetigen"))).toBe("Berührt Stunden und Lohn: der Zwilling schreibt hier nichts: höchstens Stufe 1");
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => ["V6.plan.1", "V6.plan.2", "V6.plan.3"].includes(e.lot)).map((e) => e.ablauf));
    const haben = new Set(PLAN_GESTEN.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(75);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
});

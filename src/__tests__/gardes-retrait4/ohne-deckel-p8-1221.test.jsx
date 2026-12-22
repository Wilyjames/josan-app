// ============================================================
//  fix:autonomie_ohne_deckel_1221 — suite du point 8 (C2-GARDES-RETRAIT-4, 22.12.2026) : niveau 4, Selbstständigkeit, Steuerpult.
//   AUS (clé absente) : à l'octet d'hier (Lohn « bei dir », « immer Stufe 1 », « Lohn: manuell ») ;
//   AN : Lohn et Projekte suivent leur Stufe ; la Selbstständigkeit ne dit plus « immer Stufe 1 » ; un Ablauf de paie se lit et se règle.
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { niveau4Bild, eintragPlatz, PROJEKTE_SATZ, LOHN_SATZ, OHNE_DECKEL_SATZ, FAMILIEN } from "../../modules/v2/autonomie/niveau4.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { selbstText, selbstBereiche, SELBST_TEXT, SELBST_BEREICHE } from "../../modules/zwillingRegler/selbst/selbst.js";
import GEN from "../../modules/planspiel1215/lesen/pupitre.gen.json";
import { pupitreLesen, reglerDeckel, laeuftText } from "../../modules/planspiel1215/lesen/pupitre.js";
import { einzelPlan, stufenWahl } from "../../modules/planspiel1215/host/pupitre/regeln.js";

const K = "fix:autonomie_ohne_deckel_1221";
const N4 = { "concept:v2_niveau4_1219": "an" };
const KAT = [{ id: "lohn:a", bereich: "lohn", stufe: 4 }, { id: "p1", bereich: "projekte", stufe: 3 }, { id: "x", bereich: "planung", stufe: 4 }];
afterEach(() => schalterLeserSetzen(null));

describe("niveau 4 (v2/autonomie/niveau4.js)", () => {
  it("AUS : Lohn Stufe 1 « bei dir », Projekte « bei dir », neuf familles, phrases d'hier", () => {
    const b = niveau4Bild(N4, KAT);
    expect(b.bleiben).toMatchObject({ lohn: 1, projekte: 1 });
    expect(b.familien).toHaveLength(FAMILIEN.length);
    expect(b.saetze.slice(0, 2)).toEqual([PROJEKTE_SATZ, LOHN_SATZ]);
    expect(eintragPlatz({ id: "lohn:x", bereich: "lohn", stufe: 4 })).toMatchObject({ platz: "bleiben", stufe: 1 });
  });
  it("AN : Lohn à 4 → allein, Projekte à 3 → Vorschlag, onze familles, une phrase", () => {
    const b = niveau4Bild({ ...N4, [K]: "an" }, KAT);
    expect(b.bleiben).toMatchObject({ lohn: 0, projekte: 0, summe: 0 });
    expect(b.laut_einstellung).toBe(2);
    expect(b.vorschlag).toBe(1);
    expect(b.familien.map((f) => f.bereich).slice(-2)).toEqual(["projekte", "lohn"]);
    expect(b.saetze[0]).toBe(OHNE_DECKEL_SATZ);
    expect(b.stimmig).toBe(true);
    expect(eintragPlatz({ id: "lohn:x", bereich: "lohn", stufe: 4 }, { ohneDeckel: true })).toEqual({ platz: "allein", familie: "lohn", stufe: 4 });
  });
});

describe("Selbstständigkeit (zwillingRegler/selbst)", () => {
  it("AUS : textes et Bereiche d'hier", () => {
    schalterLeserSetzen(() => ({}));
    expect(selbstText()).toBe(SELBST_TEXT);
    expect(selbstBereiche()).toBe(SELBST_BEREICHE);
    expect(SELBST_TEXT.lohnFest).toBe("immer Stufe 1");
  });
  it("AN : plus de « immer Stufe 1 » ; le Bereich Lohn est connu", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    expect(selbstText().lohnFest).not.toMatch(/Stufe 1/);
    expect(selbstText().satz).not.toMatch(/Lohn/);
    expect(selbstBereiche().lohn).toBe("Lohn");
  });
});

describe("Steuerpult du Planspiel (lesen/pupitre.js + regeln.js)", () => {
  const LOHN = Object.keys(GEN.ablaeufe).find((id) => GEN.ablaeufe[id].d === "lohn");
  const lohnAblauf = (karte) => pupitreLesen({ gen: GEN, karte, ablaufStufen: { stufen: {}, darf: true }, autopilot: {}, auftraege: [] }).lohn.ablaeufe.find((a) => a.id === LOHN);
  it("AUS : « Lohn: manuell », aucun réglage", () => {
    const a = lohnAblauf({ "concept:vernetzung_1217": "an" });
    expect(a.paie).toBe(true);
    expect(laeuftText(a, {})).toBe("Lohn: manuell");
    expect(reglerDeckel(a)).toBe(null);
    expect(stufenWahl(a)).toEqual([]);
    expect(einzelPlan(a, 1)).toBe(null);
  });
  it("AN : l'Ablauf de paie a son plafond et se règle", () => {
    const a = lohnAblauf({ "concept:vernetzung_1217": "an", [K]: "an" });
    expect(a.paie).toBe(false);
    expect(reglerDeckel(a)).toBeGreaterThanOrEqual(1);
    expect(stufenWahl(a).length).toBeGreaterThan(1);
    expect(einzelPlan(a, 1)).toMatchObject({ ablaeufe: [{ id: LOHN, nach: 1 }] });
  });
});

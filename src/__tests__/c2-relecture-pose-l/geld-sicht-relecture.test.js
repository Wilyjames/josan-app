// ============================================================
//  C2-RELECTURE-C1-POSE-L (lot F39, compte 2, 19.12.2026) — B3 · fix:v2_geld_sicht_1218 (src/modules/v2/anschluss/sicht.js
//  l.118 BETRAG_TEXT, l.120-129 ohneGeldTief). La fiche promet « aucun montant à aucune profondeur » hors GELD_PROFILE ;
//  le motif du texte ne reconnaît qu'un nombre SUIVI de « € » ou « EUR » : « 480 Euro », « EUR 480 » et « € 480 » passent.
//  Les champs qui ne traversent PAS textFuer (name, titel, rueckfall, bedeutung[].wert, v1…) les montrent donc tels quels.
//  Preuve en `it.fails` (suite verte, bug visible) ; version rouge `it(...)` : docs/plan-1217/audit/RELECTURE-C1-POSE-L.md.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { vergleichSicht, ohneGeldTief, V2_GELD_SICHT } from "../../modules/v2/anschluss/sicht.js";

const PLAN = Object.freeze({ profil: "einsatzleiter", gelesen: true, darf: Object.freeze({ plan: true, antraege: false, verwaltung: false, personalakte: false, fuhrpark: false, unterkunft: false, material: false }) });
const AN = () => true;
afterEach(() => schalterLeserSetzen(null));

describe("B3 · ohneGeldTief laisse des montants écrits autrement que « 480 € »", () => {
  it("témoin : « 480 € » et « 12 EUR » sont masqués", () => {
    expect(ohneGeldTief({ t: "Bett 480 € / Tank 12 EUR" }, PLAN, AN)).toEqual({ t: "Bett Betrag nicht freigegeben / Tank Betrag nicht freigegeben" });
  });
  for (const s of ["Bett 480 Euro", "Bett EUR 480", "Bett € 480", "Bett €480"]) {
    it.fails(`PREUVE B3 : « ${s} » ne garde aucun chiffre (attendu) — le montant reste (bug)`, () => {
      expect(ohneGeldTief({ t: s }, PLAN, AN).t).not.toMatch(/480/);
    });
  }
  it.fails("PREUVE B3 par l'écran : vergleichSicht, clé AN, profil plan — le nom d'une variante « P1 · EUR 480 » ne montre pas 480", () => {
    schalterLeserSetzen(() => ({ [V2_GELD_SICHT]: "an" }));
    const v = { id: "P1", name: "P1 · EUR 480", zustand: "bereit", verdikte: [], grund: "", zusatz: "" };
    const r = vergleichSicht({ von: "2026-12-14", bis: "2026-12-20", quellen: {}, fehlend: [], varianten: [v], kopie: true, schreibt: false }, PLAN);
    expect(JSON.stringify(r)).not.toMatch(/480/);
  });
});

// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R3 — KOSTEN CARBURANT : UN TICKET RÉEL
//  D'UN AUTRE MOIS EFFACE L'ESTIMATION DU MOIS REGARDÉ.
//
//  statistik/hooks.js:224 `echterKraftstoff: baustellenMitEchtemKraftstoff(abgeleitet)`
//  — l'ensemble des chantiers « à carburant réel » est construit sur TOUTES les
//  positions, sans période. statistik/logic.js:771 : pour un chantier de cet
//  ensemble, l'estimation `fuelBy` de CHAQUE Einsatz est retirée, quelle que soit
//  la période. Les positions réelles, elles, sont filtrées par période
//  (inPeriode). Résultat : en septembre, ni estimation ni réel → 0 €.
//  Attendu : un mois sans carburant réel garde son estimation.
//  Données inventées. TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../../modules/statistik/logic.js";
import { kostenAusKraftstoff, baustellenMitEchtemKraftstoff } from "../../modules/statistik/sammler.js";

const B = "AUD-Baustelle-K";
const SEPT = { id: "e-sep", date: new Date(2026, 8, 10), baustelle: B, net: 480, wirk: { zaehlt: true, lohn: true } };
const fuelBy = { "e-sep": 40 };   // estimation de septembre : 40 €
const FUELREQ = { anfragen: [{ id: "a-okt", status: "angenommen", betragFreigegeben: 60, name: "Teste Epsilon",
  datum: "2026-10-12", erstelltAm: "2026-10-12T08:00:00Z", schichtInfo: { baustelle: B, datum: "2026-10-12" } }],
  transaktionen: [], belege: [] };

const kraftstoffSept = (echt) => {
  const positionen = kostenAusKraftstoff(FUELREQ);
  const res = rentabilitaetJeBaustelle({ einsaetze: [SEPT], lohnBy: { "e-sep": 0 }, fuelBy, erloes: {},
    kostenPositionen: positionen, periode: "monat", ankerIso: new Date(2026, 8, 15), echterKraftstoff: echt });
  const z = (res.zeilen || res.rows || []).find((r) => r.baustelle === B);
  return { z, positionen };
};

describe("R3 · carburant : l'estimation de septembre survit à un ticket d'octobre", () => {
  it("décor : la position réelle est datée d'octobre", () => {
    const p = kostenAusKraftstoff(FUELREQ);
    expect(p).toHaveLength(1);
    expect(String(p[0].datum).slice(0, 7)).toBe("2026-10");
  });
  it("sans ticket réel du tout : septembre porte 40 € d'estimation", () => {
    const { z } = kraftstoffSept(new Set());
    expect(z && z._ct ? z._ct.kraftstoff : z && z.kraftstoffCt).toBe(4000);
  });
  it("avec le ticket d'OCTOBRE (chemin de hooks.js:224) : septembre garde ses 40 €", () => {
    const { z, positionen } = kraftstoffSept(baustellenMitEchtemKraftstoff(positionen0()));
    void positionen;
    expect(z && z._ct ? z._ct.kraftstoff : z && z.kraftstoffCt, "Kraftstoff septembre (ct)").toBe(4000);
  });
});
function positionen0() { return kostenAusKraftstoff(FUELREQ); }

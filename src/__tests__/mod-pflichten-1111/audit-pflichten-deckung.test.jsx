// ============================================================
//  AUDIT DU DOMAINE « pflichten » — 11.11.2026.
//
//  Chaque `describe` est UNE faute trouvée en lisant puis en faisant tourner
//  `src/lib/pflichten/` et `src/modules/pflichten/`. Ce sont des bancs de
//  COMPORTEMENT : on appelle la porte publique ou on rend l'écran, et on lit
//  ce qui sort. Les mondes sont inventés (« Anna Muster », « Schein Beispiel »).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  deckungVon, deckungenVon, pflichtenQuellen, PFLICHT_ART, DECKUNG,
} from "../../lib/pflichten/index.js";

const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };

afterEach(() => { vi.restoreAllMocks(); });

// REVUE 11.11.2026 : A4 de l'audit ANNULÉ. `pruefung: null` est, dans la maison,
// l'acceptation INCONNUE (lib/dokument/leser.js : « Le moteur de couverture ne
// compte JAMAIS une pièce sans acceptation connue ») ; le lire comme « sans
// champ » faisait un vert. Le banc est réécrit dans l'autre sens, aussi strict.
describe("A4 (revu) · une preuve dont le champ de contrôle vaut `null` reste « À vérifier »", () => {
  const p = { id: "dokument:person-ma-muster:typ", art: PFLICHT_ART.DOKUMENT, objekt: PERSON,
    umfang: { stichtag: "2026-10-01" }, blockierend: true, nachweisVerlangt: { typId: "typ" } };

  it("`pruefung: null` (acceptation inconnue) ne couvre pas ; `pruefung` absent couvre comme avant", () => {
    expect(deckungVon(p, [{ id: "d", typId: "typ" }]).ergebnis).toBe(DECKUNG.GEDECKT);
    expect(deckungVon(p, [{ id: "d", typId: "typ", pruefung: null }]).ergebnis).toBe(DECKUNG.ZU_PRUEFEN);
  });

  it("TÉMOIN : « ungeprueft » reste « À vérifier »", () => {
    expect(deckungVon(p, [{ id: "d", typId: "typ", pruefung: "ungeprueft" }]).ergebnis)
      .toBe(DECKUNG.ZU_PRUEFEN);
  });
});

describe("A5 · une exception échue n'ouvre plus le geste (§5 : elle conserve sa durée)", () => {
  const p = { id: "dokument:person-ma-muster:typ", art: PFLICHT_ART.DOKUMENT, objekt: PERSON,
    umfang: { von: "2026-10-01", stichtag: "2026-10-01" }, blockierend: true,
    nachweisVerlangt: { typId: "typ", typName: "Schein Beispiel" } };
  const aus = (extra) => ({ grund: "Termin beim Arzt steht", umfang: "eine Schicht",
    autor: "chefin", ...extra });

  it("échue avant le jour jugé : affichée avec ses quatre champs, mais `gesteErlaubt` est faux", () => {
    const d = deckungVon(p, [], { ausnahme: aus({ von: "2026-01-01", bis: "2026-02-01" }) });
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
    expect(d.ausnahme).toMatchObject({ autor: "chefin", bis: "2026-02-01" });
    expect(d.gesteErlaubt).toBe(false);
  });

  it("pas encore commencée au jour jugé : pas de geste non plus", () => {
    expect(deckungVon(p, [], { ausnahme: aus({ von: "2026-11-01", bis: "2026-11-30" }) })
      .gesteErlaubt).toBe(false);
  });

  it("TÉMOINS : en cours, ou sans borne lisible, elle ouvre le geste comme avant", () => {
    expect(deckungVon(p, [], { ausnahme: aus({ von: "2026-09-01", bis: "2026-10-01" }) })
      .gesteErlaubt).toBe(true);
    expect(deckungVon(p, [], { ausnahme: aus({ dauer: "drei Schichten" }) }).gesteErlaubt).toBe(true);
  });

  it("la file de décision ne promet plus « Ausnahme erlaubt » pour une exception échue", () => {
    const jetzt = new Date("2026-10-01T08:00:00");
    const file = (ausnahme) => pflichtenQuellen(
      deckungenVon([p], () => [], { ausnahmen: { [p.id]: ausnahme } }), { jetzt }).pflichtVorEinsatz;
    expect(file(aus({ bis: "2026-02-01" }))[0].grund).not.toContain("Ausnahme");
    expect(file(aus({ bis: "2026-12-31" }))[0].grund).toContain("Eine genehmigte Ausnahme erlaubt die Handlung.");
  });
});

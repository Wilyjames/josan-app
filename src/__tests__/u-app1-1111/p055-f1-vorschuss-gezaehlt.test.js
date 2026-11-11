// P055-F1 (MAJEUR, part App.jsx) — « Anträge entscheiden » (Lage, l. dispoErledigen antraegeOffen) et la pastille
// « Anträge » (altZaehler.antr) lisent `openA`. Il ne comptait que state:antraege filtré par « voir » : la
// Lohnbuchhaltung voyait « 1 » (une Krankmeldung qu'elle ne peut pas décider) et son Vorschuss « beantragt »
// (state:sonstige_antraege) n'était compté nulle part. Contrat posé ici : openA = state:antraege au droit « voir »
// (INCHANGÉ — tranché M1.chef-routeurs, bus …lo28 : la pastille du menu ne se réduit pas sans interrupteur) +
// sonstige que ce profil décide et qui attendent un geste (antragOffen). La moitié « ne pas compter la Krank qu'on
// ne décide pas » sur la Lage = P015-F3/P057-2 (Lot C, openAEnt). TRANCHÉ (PROTOCOLE §5) : n°69 (antraege/logic.js, Wilfrid
// « c'est une erreur ») — un Vorschuss genehmigt attend encore sa retenue, un Tausch genehmigt son inscription :
// il compte (le contrat P055 disait antragWartetAufEntscheidung ; écart signalé à M1.c-antraege). Même ligne : P025-F4.
// Ce banc EXÉCUTE la vraie ligne `const openA=` du Dispo d'App.jsx.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import * as antr from "../../modules/antraege/logic.js";
import { abwesenheitUnentschieden } from "../../modules/abwesenheit/logic.js";

const ANTRAEGE = [   // monde inventé
  { id: "k1", typ: "krank", status: "eingereicht" },
  { id: "k2", typ: "krank", status: "eingereicht" },
  { id: "u1", typ: "urlaub", status: "genehmigt" },
];
const SONSTIGE = [
  { id: "v1", typ: "vorschuss", status: "beantragt", betrag: 250.75 },
  { id: "v2", typ: "vorschuss", status: "genehmigt", betrag: 120 },   // n°69 : attend le clic « abgezogen »
  { id: "v4", typ: "vorschuss", status: "abgezogen", betrag: 80 },    // clos
  { id: "v3", typ: "vorschuss", status: "beantragt", deletedAt: "2026-11-10" },
];

function openA({ drole, antraege = ANTRAEGE, sonstige = SONSTIGE }) {
  const quelle = zeile("const sonstigeEntscheiden=useSonstigeAntraege()");
  const namen = {
    antraege, drole, vorStichtag: () => false,
    seesAntrag: (a) => antr.siehtAltAntrag(drole, a.typ),
    abwesenheitUnentschieden,
    useSonstigeAntraege: () => ({ antraege: sonstige, checkins: [], papierkorb: [], laedt: false }),
    kannBearbeiten: antr.kannBearbeiten, antragOffen: antr.antragOffen,
  };
  return ausfuehren(`${quelle}\nreturn openA;`, namen);
}

describe("P055-F1 — openA compte aussi le Vorschuss que le profil décide", () => {
  it("Lohnbuchhaltung : ses deux Krank vues (inchangé) + les deux Vorschüsse qui attendent un geste", () => {
    expect(openA({ drole: "lohn" })).toBe(4);
  });
  it("seul un Vorschuss beantragt attend : la paie ne lit pas 0", () => {
    expect(openA({ drole: "lohn", antraege: [], sonstige: SONSTIGE.slice(0, 1) })).toBe(1);
  });
  it("garde : archivé (deletedAt) ou clos (abgezogen) ne compte pas", () => {
    expect(openA({ drole: "lohn", antraege: [], sonstige: SONSTIGE.filter((x) => x.id === "v3" || x.id === "v4") })).toBe(0);
  });
  it("Einsatzleitung : ses deux Krankmeldungen, pas le Vorschuss (elle ne le décide pas)", () => {
    expect(openA({ drole: "einsatzleiter" })).toBe(2);
  });
  it("GF : les deux Krank + les deux Vorschüsse ouverts", () => {
    expect(openA({ drole: "chefin" })).toBe(4);
  });
  it("garde (M1.chef-routeurs lo28) : sans sonstige, le compte est celui d'avant (droit « voir »)", () => {
    for (const drole of ["lohn", "einsatzleiter", "verwaltung", "teamleiter", "chefin"])
      expect(openA({ drole, sonstige: [] })).toBe(ANTRAEGE.filter((a) => abwesenheitUnentschieden(a.status) && antr.siehtAltAntrag(drole, a.typ)).length);
  });
});

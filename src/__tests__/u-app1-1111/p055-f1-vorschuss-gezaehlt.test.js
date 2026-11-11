// P055-F1 (MAJEUR, part App.jsx) — « Anträge entscheiden » (Lage, l. dispoErledigen antraegeOffen) et la pastille
// « Anträge » (altZaehler.antr) lisent `openA`. Il ne comptait que state:antraege filtré par « voir » : la
// Lohnbuchhaltung voyait « 1 » (une Krankmeldung qu'elle ne peut pas décider) et son Vorschuss « beantragt »
// (state:sonstige_antraege) n'était compté nulle part. Contrat du parcours 055 (même formule que
// antraegeZuEntscheiden de M1.c-antraege) : antraege décidables + sonstige qui attendent une décision.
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
  { id: "v2", typ: "vorschuss", status: "genehmigt", betrag: 120 },
  { id: "v3", typ: "vorschuss", status: "beantragt", deletedAt: "2026-11-10" },
];

function openA({ drole, antraege = ANTRAEGE, sonstige = SONSTIGE }) {
  const quelle = zeile("const openA=antraege.filter(");
  const anfragen = [];
  const namen = {
    antraege, drole, vorStichtag: () => false,
    seesAntrag: (a) => antr.siehtAltAntrag(drole, a.typ),
    abwesenheitUnentschieden,
    useQuery: (o) => { anfragen.push(o); return { data: o.enabled === false ? undefined : { antraege: sonstige, checkins: [] } }; },
    sonstigeAntraegeRepository: { uebersicht: () => ({ antraege: sonstige, checkins: [] }) },
    antrKannEntscheiden: antr.kannBearbeiten, kannBearbeiten: antr.kannBearbeiten,
    antragWartetAufEntscheidung: antr.antragWartetAufEntscheidung,
  };
  return { wert: ausfuehren(`${quelle}\nreturn openA;`, namen), anfragen };
}

describe("P055-F1 — openA compte ce que le profil DÉCIDE, Vorschuss compris", () => {
  it("Lohnbuchhaltung : 1 (le Vorschuss beantragt), pas les Krankmeldungen", () => {
    expect(openA({ drole: "lohn" }).wert).toBe(1);
  });
  it("seul un Vorschuss attend : la paie ne lit pas 0", () => {
    expect(openA({ drole: "lohn", antraege: [] }).wert).toBe(1);
  });
  it("Einsatzleitung : ses deux Krankmeldungen, pas le Vorschuss (elle ne le décide pas)", () => {
    expect(openA({ drole: "einsatzleiter" }).wert).toBe(2);
  });
  it("GF : les deux Krank + le Vorschuss", () => {
    expect(openA({ drole: "chefin" }).wert).toBe(3);
  });
  it("la lecture de state:sonstige_antraege partage la clé du module (une seule requête, mêmes invalidations)", () => {
    const { anfragen } = openA({ drole: "lohn" });
    expect(anfragen.map((o) => JSON.stringify(o.queryKey))).toContain(JSON.stringify(["sonstige_antraege", "uebersicht"]));
  });
});

// ROUGE VOULU : « Anträge entscheiden » (Lage) et la pastille « Anträge » de la Lohnbuchhaltung ne comptent pas le Vorschuss qu'elle seule (avec la GF) décide, et comptent la Krankmeldung qu'elle ne peut pas décider — à verdir par la correction dans src/modules/antraege/logic.js (nouvelle fonction `antraegeZuEntscheiden`) puis src/legacy/App.jsx:4334 et :5683
// ============================================================
//  PARCOURS 055 · Lohnbuchhaltung · Lage / menu « Anträge ».
//  JOUÉ À L'ÉCRAN (1366×768 et 390×844), monde PGlite local :
//   · un Vorschuss « beantragt » de 250,75 € attend la Lohnbuchhaltung
//     (« VORSCHÜSSE (1 offen) », boutons « ✓ Genehmigen / ✕ Ablehnen ») ;
//   · une Krankmeldung attend l'Einsatzleitung (« ⏳ Entscheidung:
//     Einsatzleitung · Geschäftsführung · Administrator », aucun bouton).
//   La Lage dit « Anträge entscheiden 1 » et la pastille « Anträge 1 —
//   Wartet auf eine Entscheidung » : ce « 1 » est la Krankmeldung. Le
//   Vorschuss n'est compté NULLE PART (seulement la cloche). Quand la
//   Krankmeldung sera tranchée, la Lage dira « Keine Anträge offen » alors
//   qu'un Vorschuss attend la paie.
//  CAUSE : `openA` (App.jsx:4334) ne lit que state:antraege et filtre par
//  `seesAntrag` (= voir), pas par `kannBearbeiten` (= décider) ; il est passé
//  tel quel à `dispoErledigen({antraegeOffen:openA})` (App.jsx:5683) et au
//  menu (App.jsx:4624). state:sonstige_antraege n'y entre jamais.
//  Le parcours 015 (F3) a vu la moitié « compte ce qu'on ne décide pas » pour
//  le Teamleiter ; ce banc ajoute la moitié « oublie ce qu'on décide ».
//  CONTRAT PROPOSÉ (pur, dans antraege/logic.js) :
//    antraegeZuEntscheiden({ antraege, sonstige, drole }) → nombre
//    = state:antraege   : abwesenheitUnentschieden(status) && !deletedAt && kannBearbeiten(drole, typ)
//    + sonstige_antraege: antragWartetAufEntscheidung(status) && !deletedAt && kannBearbeiten(drole, typ)
// ============================================================
import { describe, it, expect } from "vitest";
import * as logic from "../../modules/antraege/logic.js";

const ANTRAEGE = [   // state:antraege — monde inventé
  { id: "k1", typ: "krank", name: "Erfunden, Eins", status: "eingereicht", von: "2026-11-11", bis: "2026-11-11" },
  { id: "k2", typ: "krank", name: "Erfunden, Zwei", status: "eingereicht", von: "2026-11-12", bis: "2026-11-13" },
  { id: "u1", typ: "urlaub", name: "Erfunden, Drei", status: "genehmigt", von: "2026-11-19", bis: "2026-11-19" },
];
const SONSTIGE = [   // state:sonstige_antraege — monde inventé
  { id: "v1", typ: "vorschuss", mitarbeiterId: "e4", name: "Erfunden, Vier", betrag: 250.75, status: "beantragt" },
  { id: "v2", typ: "vorschuss", mitarbeiterId: "e5", name: "Erfunden, Fünf", betrag: 120, status: "genehmigt" },   // retenue due, plus de décision
];

describe("parcours 055 · F1 — la paie compte ce qu'elle décide", () => {
  it("témoin : la paie décide le Vorschuss, pas la Krankmeldung (droits livrés)", () => {
    expect(logic.kannBearbeiten("lohn", "vorschuss")).toBe(true);
    expect(logic.kannBearbeiten("lohn", "krank")).toBe(false);
    expect(logic.antragWartetAufEntscheidung("beantragt")).toBe(true);
    expect(logic.antragWartetAufEntscheidung("genehmigt")).toBe(false);
  });

  it("le compteur « Anträge entscheiden » de la paie vaut 1 (le Vorschuss), pas 2 (les Krank)", () => {
    expect(typeof logic.antraegeZuEntscheiden, "antraegeZuEntscheiden (antraege/logic.js) manque").toBe("function");   // ROUGE
    expect(logic.antraegeZuEntscheiden({ antraege: ANTRAEGE, sonstige: SONSTIGE, drole: "lohn" })).toBe(1);
  });

  it("seul un Vorschuss attend : le compteur n'est pas 0", () => {
    expect(typeof logic.antraegeZuEntscheiden).toBe("function");   // ROUGE
    expect(logic.antraegeZuEntscheiden({ antraege: [], sonstige: SONSTIGE.slice(0, 1), drole: "lohn" })).toBe(1);
  });

  it("l'Einsatzleitung compte ses deux Krankmeldungen, et pas le Vorschuss", () => {
    expect(typeof logic.antraegeZuEntscheiden).toBe("function");   // ROUGE
    expect(logic.antraegeZuEntscheiden({ antraege: ANTRAEGE, sonstige: SONSTIGE, drole: "einsatzleiter" })).toBe(2);
  });
});

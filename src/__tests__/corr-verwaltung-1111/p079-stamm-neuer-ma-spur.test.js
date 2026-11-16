// CORRECTIFS VERWALTUNG (11.11.2026) — repris du parcours 079 (stamm-neuer-ma-spur.rouge.test.js), vert depuis la garde de rôle de neuerMitarbeiterMitSpur. La part App.jsx (18566, 19303) est à un autre lot.
// écrit au Verlauf « mitarbeiter_angelegt » par le QM pour une fiche que le serveur n'a jamais reçue — à verdir par la
// correction dans src/modules/verwaltung/mitarbeiterAnlegen.js (neuerMitarbeiterMitSpur : garde de rôle avant la spur)
// et src/legacy/App.jsx:18566 (passer drole/schreibRechte) + App.jsx:19303 (bouton du haut `disabled={!maDarf}`).
//
// Mesuré au navigateur (parcours 079, monde de banc local, compte p-rolle-qm@bank.test, 11.11.2026) :
// Verwaltung & System › Stammdaten › « + Mitarbeiter » → toast « Keine Berechtigung — dein Profil darf die
// Stundensätze nur lesen » ; app:stammdaten inchangé (5 fiches) ; MAIS state:eventlog reçoit
// { domaene: "stammdaten", aktion: "mitarbeiter_angelegt", akteur: "P-Rolle-Qm", rolle: "qm", ref: <id fantôme> }.
// Le QM audite : une ligne de Verlauf qui dit une création qui n'a pas eu lieu est une fausse preuve.
import { describe, it, expect } from "vitest";
import { neuerMitarbeiterMitSpur } from "../../modules/verwaltung/mitarbeiterAnlegen.js";

describe("P079-01 · « + Mitarbeiter » sans droit n'écrit ni fiche ni ligne de Verlauf", () => {
  it("QM (pas de groupe « mitarbeiter ») : aucune ligne mitarbeiter_angelegt, aucune fiche rendue", () => {
    const journal = [];
    const r = neuerMitarbeiterMitSpur({ sperre: null, uid: () => "fiche-fantome", drole: "qm", schreibRechte: null,
      logEreignis: (z) => journal.push(z) });
    expect(journal.filter((z) => z.aktion === "mitarbeiter_angelegt"), "une création refusée n'entre pas au Verlauf").toEqual([]);
    expect(r, "le geste refusé ne rend pas de fiche à poser").toBeNull();
  });

  it("témoin (vert avant et après) : le master crée la fiche et sa ligne, une fois", () => {
    const journal = [];
    const r = neuerMitarbeiterMitSpur({ sperre: null, uid: () => "fiche-neu", drole: "master", schreibRechte: null,
      logEreignis: (z) => journal.push(z) });
    expect(r && r.id).toBe("fiche-neu");
    expect(journal.filter((z) => z.aktion === "mitarbeiter_angelegt")).toHaveLength(1);
  });
});

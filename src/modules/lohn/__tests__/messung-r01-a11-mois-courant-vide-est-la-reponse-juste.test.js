// ============================================================
//  03.09.2026 (soir) · MESURE — lohn-a11-auszahlung-egale-brutto-moins-abzuege
//  (4/5, SCHIRM-COULOIR-A-RONDE2.json) — LE MOIS COURANT SANS EINSATZ N'EST
//  PAS UN DÉFAUT : C'EST LA RÈGLE ÉCRITE DE K-1417.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien. Il REJOUE, par les portes
//  réelles `monateVerfuegbar` et `berechneLohnMonat`, la même situation que
//  la sonde a lue sur le build local : September 2026 (le mois COURANT,
//  aujourd'hui) sans aucun Einsatz saisi pour l'instant.
//
//  LU À L'ÉCRAN (assertion #5, ROUGE) : « le mois courant (September 2026)
//  porte au moins une ligne rendue — lu 0 ; l'écran dit "Keine Einsätze in
//  diesem Monat." »
//
//  CE QUE CE BANC MONTRE, MOT POUR MOT CONTRE LA RÈGLE ÉCRITE DANS LE CODE
//  (LohnBereich.jsx, commentaire K-1417, décision de le propriétaire le 02.09) :
//    « LE MOIS OÙ L'ON VIT S'OUVRE TOUJOURS, MÊME VIDE : on doit pouvoir y
//      lire le ZÉRO, QUI EST LA RÉPONSE JUSTE. »
//
//  La barre des mois (`monate`, LohnBereich.jsx l.174-176) ajoute TOUJOURS
//  le mois courant même quand `monateVerfuegbar` (qui ne liste QUE les mois
//  PORTANT des Einsätze) ne le connaît pas — DEUX FAITS DISTINCTS que la
//  sonde a confondus : (a) le mois courant est TOUJOURS ATTEIGNABLE dans la
//  barre (vrai, MESURÉ VERT par cette même sonde : assertion #3) ; (b) le
//  mois courant PORTE au moins une ligne (FAUX en général, et FAUX ce
//  soir — un mois qui commence n'a pas encore d'Einsätze planifiés).
//
//  VERDICT : nicht_reproduziert. Zéro ligne sur un mois qui vient de
//  commencer est le comportement DOCUMENTÉ ET VOULU (K-1417), pas une panne
//  de calcul — `berechneLohnMonat` répond correctement `rows: []`,
//  `summe.brutto: 0`, sans jamais planter ni renvoyer NaN/undefined. La
//  sonde doit soit tester A11 (l'identité Brutto−Abzüge=Auszahlung) sur un
//  mois qu'elle SAIT peuplé (comme le fait déjà lohn-etalon-sechs-flaechen,
//  qui vise explicitement août 2026), soit accepter zéro ligne comme une
//  réponse VALIDE sur le mois courant et vérifier l'identité seulement s'il
//  y a des lignes.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, monateVerfuegbar, mitAbzuegen, rund2 } from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

const SD = { mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }], loehne: { "ma-1": { std: 11 } } };

// Un seul Einsatz, en AOÛT 2026 — septembre (le mois "courant" de ce banc,
// comme sur le build local le 03.09.2026) n'a RIEN.
const SCHICHT_AOUT = { id: "s-1", date: new Date(2026, 7, 3), name: "Max Mustermann",
  funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30",
  status: "", wirk: statusWirkung("") };

describe("A11 · le mois courant sans Einsatz répond ZÉRO — jamais une panne", () => {
  it("berechneLohnMonat(septembre) sur des données d'août SEUL rend une liste VIDE, un Brutto à 0 — sans planter", () => {
    const res = mitAbzuegen(
      berechneLohnMonat({ einsaetze: [SCHICHT_AOUT], sd: SD, konfig: {}, monat: "2026-09" }),
      new Map(),
    );
    expect(res.rows).toEqual([]);
    expect(res.summe.brutto).toBe(0);
    expect(res.summe.count).toBe(0);
    expect(Number.isFinite(res.summe.brutto), "jamais un NaN sur un mois vide").toBe(true);
  });

  it("monateVerfuegbar NE LISTE PAS septembre (aucun Einsatz) — pourtant l'écran l'ouvre quand même (K-1417)", () => {
    // Fait (a) : le mois courant vient TOUJOURS s'ajouter à la barre, MÊME
    // SANS DONNÉE — c'est le geste que LohnBereich.jsx pose lui-même
    // (l.174-176 : `monateMitDaten.includes(monatJetzt) ? … : [...monateMitDaten, monatJetzt]`),
    // rejoué ici sans aucun composant React, juste l'arithmétique des clés.
    const monateAvecDonnees = monateVerfuegbar([SCHICHT_AOUT]);
    expect(monateAvecDonnees).toEqual(["2026-08"]);
    const monatCourant = "2026-09";
    const barreAffichee = monateAvecDonnees.includes(monatCourant)
      ? monateAvecDonnees
      : [...monateAvecDonnees, monatCourant].sort();
    expect(barreAffichee, "le mois courant EST dans la barre — atteignable").toContain(monatCourant);
    expect(monateAvecDonnees, "…mais il NE PORTE PAS de données, et ce n'est pas la même question").not.toContain(monatCourant);
  });

  it("l'identité A11 (Brutto − Abzüge + Rundung = Auszahlung) reste vraie même sur le mois vide — la SOMME, jamais une ligne", () => {
    const res = mitAbzuegen(
      berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-09" }), new Map());
    expect(rund2(res.summe.brutto - res.summe.abzuege + (res.summe.rundung || 0))).toBe(rund2(res.summe.auszahlung));
    expect(res.summe.auszahlung).toBe(0);
  });
});

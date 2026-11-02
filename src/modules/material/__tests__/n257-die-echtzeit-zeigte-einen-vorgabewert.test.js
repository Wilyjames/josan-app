// ============================================================
//  n°257 — « ECHTZEIT-ÜBERSICHT » DISAIT « AUSGABE GEPLANT » À TOUT LE MONDE.
//
//  Mesuré en production le 18.08 (TEST 59, « aperçu en temps réel ») :
//  trois positions au plan, trois statuts réels DIFFÉRENTS, lus à l'écran
//  dans l'Einsatztabelle par la valeur du champ (pas l'innerText) —
//    P-TEST17-MATERIAL  → « Automatisch: nicht im Bestand »
//    P-TEST40-Kegel/A   → « Automatisch: im Lager »
//    P-TEST40-Kegel/C   → « Automatisch: Ausgabe in Prüfung »
//  — et les TROIS lignes de l'aperçu affichaient AUSGABE GEPLANT.
//
//  La cause, isolée par un différentiel A→B→A′ par la porte du produit :
//  poser une surcharge manuelle (`defekt`) faisait apparaître DEFEKT dans
//  l'aperçu, la retirer ramenait AUSGABE GEPLANT. La table ne lisait donc
//  que `m.status` — qui n'est PAS le statut, mais la surcharge manuelle,
//  vide dans la vie normale (l'écran l'écrit lui-même : « Automatisch: … »).
//
//  Famille (ii), une valeur que personne ne lit : `materialPlanStatus`
//  dérive le statut des mouvements QR depuis toujours, `materialVerlauf`
//  la lit déjà (`m.status || ableitung.status`), et l'Einsatztabelle
//  l'affiche. Seul l'aperçu — celui qui s'appelle « temps réel » —
//  recalculait à côté de l'autorité et inventait un défaut.
//
//  DEUX ÉTAGES, comme l'exige la campagne :
//   UNIT  — la règle du module par sa surface exportée.
//   KETTE — les VRAIS modules voisins, dans les deux sens :
//           · dateien → material : `postfachMaterial` (volet Material du
//             Baustellen-Postfach) APPELLE l'autorité et reçoit le statut ;
//           · material → durchfuehrung : le statut dérivé traverse jusqu'à
//             `abschlussAmpel`, qui nomme enfin la position non rendue.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  echtzeitUebersicht, materialPlanStatus, DRAUSSEN_STATUS,
} from "../logic.js";
import { postfachMaterial } from "../../dateien/logic.js";
import { abschlussAmpel } from "../../durchfuehrung/abschluss.js";

const MONTAG = "2026-08-17";

// L'inventaire du Lager : un article existe, l'autre n'a jamais été créé.
const inventar = [
  { id: "a-kegel", name: "P-TEST40-Kegel", bestand: 10, standort: "", mindest: 3 },
];

/** Une semaine de plan : trois positions, aucune surcharge manuelle —
 *  exactement l'état mesuré en production. */
const woche = (mat) => [{
  tag: "17.08-23.08", monday: MONTAG,
  blocks: [{
    titles: ["T12-C", "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, () => ({ status: "" })),
    mat,
  }],
}];

const POS_UNBEKANNT = { tag: 2, name: "P-TEST17-MATERIAL", menge: "3", status: "", standort: "" };
const POS_IM_LAGER = { tag: 0, name: "P-TEST40-Kegel", menge: "4", status: "", standort: "" };

const zeile = (rows, name) => rows.find((r) => r.material === name && r.letzteBewegung === "Plan (Mosaik)");

// ============================================================
//  UNIT — la règle du module : le statut RÉEL, jamais un défaut
// ============================================================
describe("n257 UNIT — l'aperçu temps réel lit le statut dérivé", () => {
  it("① un article absent de l'inventaire : « nicht im Bestand », pas « Ausgabe geplant »", () => {
    const rows = echtzeitUebersicht({ inventar, bewegungen: [], rueckgaben: [],
      weeks: woche([POS_UNBEKANNT]) });
    const r = zeile(rows, "P-TEST17-MATERIAL");
    expect(r, "la position du plan doit remonter").toBeTruthy();
    expect(r.status, "mesuré à l'écran : l'Einsatztabelle dit « nicht im Bestand »")
      .toBe("nicht im Bestand");
    expect(r.menge).toBe(3);
    expect(r.baustelle).toBe("T12-C");
  });

  it("② sorti puis rendu (le cas T12-A) : « im Lager », et le Standort du Lager", () => {
    // Mesuré en production sur T12-A : 4 sortis le 14.08 à 08:48, 4 rendus à
    // 09:04 — l'Einsatztabelle dit « Automatisch: im Lager ».
    const bewegungen = [
      { id: "b1", artikelId: "a-kegel", typ: "ausgabe", menge: 4, baustelle: "T12-C",
        empfaenger: "Alex Nguefack", ts: "2026-08-14T06:48:00Z" },
      { id: "b2", artikelId: "a-kegel", typ: "rueckgabe", menge: 4, baustelle: "T12-C",
        ts: "2026-08-14T07:04:00Z" },
    ];
    const rows = echtzeitUebersicht({ inventar: [{ ...inventar[0], standort: "Lager Rodgau" }],
      bewegungen, rueckgaben: [], weeks: woche([POS_IM_LAGER]) });
    const r = zeile(rows, "P-TEST40-Kegel");
    expect(r.status).toBe("im Lager");
    expect(r.standort, "le Standort aussi se dérive — il valait le nom de la Baustelle")
      .toBe("Lager Rodgau");
  });

  it("②bis rien n'a jamais bougé : « Ausgabe geplant » est alors le VRAI statut", () => {
    // La valeur par défaut n'est pas fausse en soi — elle l'était partout.
    const rows = echtzeitUebersicht({ inventar, bewegungen: [], rueckgaben: [],
      weeks: woche([POS_IM_LAGER]) });
    expect(zeile(rows, "P-TEST40-Kegel").status).toBe("Ausgabe geplant");
  });

  it("③ une Übergabe déposée et non confirmée : « Ausgabe in Prüfung » chez le porteur", () => {
    const bewegungen = [{ id: "b1", artikelId: "a-kegel", typ: "ausgabe", menge: 4,
      baustelle: "T12-C", empfaenger: "Alex Nguefack", uebergabeArt: "depot",
      empfangBestaetigt: false, ts: "2026-08-14T09:00:00Z" }];
    const rows = echtzeitUebersicht({ inventar, bewegungen, rueckgaben: [], weeks: woche([POS_IM_LAGER]) });
    const r = zeile(rows, "P-TEST40-Kegel");
    expect(r.status).toBe("Ausgabe in Prüfung");
    expect(r.standort).toBe("Alex Nguefack");
  });

  it("④ du matériel réellement dehors chez un Mitarbeiter : « bei Mitarbeiter »", () => {
    const bewegungen = [{ id: "b1", artikelId: "a-kegel", typ: "ausgabe", menge: 6,
      baustelle: "T12-C", empfaenger: "Alex Nguefack", ts: "2026-08-14T09:00:00Z" }];
    const rows = echtzeitUebersicht({ inventar, bewegungen, rueckgaben: [], weeks: woche([POS_IM_LAGER]) });
    const r = zeile(rows, "P-TEST40-Kegel");
    expect(r.status).toBe("bei Mitarbeiter");
    expect(r.standort).toBe("Alex Nguefack");
  });

  it("⑤ une Rückgabe en Prüfung remonte — le magasin n'était même pas transmis", () => {
    const bewegungen = [{ id: "b1", artikelId: "a-kegel", typ: "ausgabe", menge: 6,
      baustelle: "T12-C", empfaenger: "Alex Nguefack", ts: "2026-08-14T09:00:00Z" }];
    const rueckgaben = [{ id: "r1", artikelId: "a-kegel", baustelle: "T12-C",
      menge: 6, status: "pruefung" }];
    const rows = echtzeitUebersicht({ inventar, bewegungen, rueckgaben, weeks: woche([POS_IM_LAGER]) });
    expect(zeile(rows, "P-TEST40-Kegel").status).toBe("Rückgabe in Prüfung");
    // et sans le magasin : la même position ne peut pas le savoir
    expect(zeile(echtzeitUebersicht({ inventar, bewegungen, weeks: woche([POS_IM_LAGER]) }),
      "P-TEST40-Kegel").status, "sans rueckgaben, l'aperçu ne voit pas la Prüfung")
      .not.toBe("Rückgabe in Prüfung");
  });

  it("⑥ la surcharge MANUELLE gagne toujours — c'est sa raison d'être", () => {
    const rows = echtzeitUebersicht({ inventar, bewegungen: [], rueckgaben: [],
      weeks: woche([{ ...POS_UNBEKANNT, status: "defekt", standort: "Werkstatt" }]) });
    const r = zeile(rows, "P-TEST17-MATERIAL");
    expect(r.status).toBe("defekt");
    expect(r.standort).toBe("Werkstatt");
  });

  it("⑦ la Baustelle affichée est CELLE sur laquelle le statut a été calculé", () => {
    // le titre du jour de la position est vide : l'autorité prend le premier
    // titre non vide — l'aperçu prenait `titles[m.tag]`, donc pas la même.
    const bewegungen = [{ id: "b1", artikelId: "a-kegel", typ: "ausgabe", menge: 6,
      baustelle: "T12-C", empfaenger: "Alex Nguefack", ts: "2026-08-14T09:00:00Z" }];
    const rows = echtzeitUebersicht({ inventar, bewegungen, rueckgaben: [],
      weeks: woche([{ ...POS_IM_LAGER, tag: 3 }]) });
    const r = zeile(rows, "P-TEST40-Kegel");
    expect(r.baustelle).toBe("T12-C");
    expect(r.status, "statut calculé sur T12-C ⇒ affiché sur T12-C").toBe("bei Mitarbeiter");
  });

  it("⑧ une position sans nom ne fabrique aucune ligne", () => {
    const rows = echtzeitUebersicht({ inventar, bewegungen: [], rueckgaben: [],
      weeks: woche([{ tag: 0, name: "", menge: "", status: "", standort: "" }]) });
    expect(rows.filter((r) => r.letzteBewegung === "Plan (Mosaik)")).toHaveLength(0);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n257 KETTE — le statut traverse les modules", () => {
  const bewegungen = [{ id: "b1", artikelId: "a-kegel", typ: "ausgabe", menge: 6,
    baustelle: "T12-C", empfaenger: "Alex Nguefack", ts: "2026-08-14T09:00:00Z" }];
  const weeks = woche([POS_IM_LAGER, POS_UNBEKANNT]);

  it("AMONT · dateien → material : le Postfach du chantier APPELLE l'autorité et reçoit le statut", () => {
    const panel = postfachMaterial(weeks[0], 0, { inventar, bewegungen, rueckgaben: [] });
    const kegel = panel.find((m) => m.name === "P-TEST40-Kegel");
    const unbekannt = panel.find((m) => m.name === "P-TEST17-MATERIAL");
    expect(kegel.status, "le volet promet « mit Menge, Status und Standort »").toBe("bei Mitarbeiter");
    expect(kegel.standort).toBe("Alex Nguefack");
    expect(unbekannt.status).toBe("nicht im Bestand");
    // et les DEUX écrans disent la même chose de la même position
    const rows = echtzeitUebersicht({ inventar, bewegungen, rueckgaben: [], weeks });
    expect(zeile(rows, "P-TEST40-Kegel").status).toBe(kegel.status);
    expect(zeile(rows, "P-TEST17-MATERIAL").status).toBe(unbekannt.status);
  });

  it("AMONT · sans magasin, le Postfach garde son comportement d'avant (aucun statut inventé)", () => {
    const panel = postfachMaterial(weeks[0], 0);
    expect(panel.find((m) => m.name === "P-TEST40-Kegel").status).toBe("");
  });

  it("AVAL · material → durchfuehrung : l'Ampel de clôture nomme la position non rendue", () => {
    const offen = weeks[0].blocks[0].mat.filter((m) => m.name
      && DRAUSSEN_STATUS.includes(m.status
        || materialPlanStatus(m, "T12-C", inventar, bewegungen, []).status)).length;
    expect(offen, "6 Kegel sont chez Alex : la Schicht n'est pas rendue").toBe(1);
    const ampel = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true,
      teamErfasst: true, zeitenErfasst: true, materialOffen: offen });
    expect(ampel.ampel).toBe("gelb");
    expect(ampel.text).toContain("1 Material-Position(en) nicht zurückgemeldet");
  });

  it("AVAL · lu à l'ancienne (la surcharge brute), l'Ampel déclarait la Schicht complète", () => {
    const brut = weeks[0].blocks[0].mat.filter((m) => DRAUSSEN_STATUS.includes(m.status)).length;
    expect(brut, "m.status est vide : l'ancienne lecture ne comptait jamais rien").toBe(0);
    expect(abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, materialOffen: brut }).ampel, "d'où le vert mensonger").toBe("gruen");
  });

  it("AVAL · le matériel rendu éteint le point : l'Ampel repasse au vert", () => {
    const zurueck = [...bewegungen, { id: "b2", artikelId: "a-kegel", typ: "rueckgabe",
      menge: 6, baustelle: "T12-C", ts: "2026-08-15T09:00:00Z" }];
    const offen = weeks[0].blocks[0].mat.filter((m) => m.name
      && DRAUSSEN_STATUS.includes(m.status
        || materialPlanStatus(m, "T12-C", inventar, zurueck, []).status)).length;
    expect(offen).toBe(0);
    expect(abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, materialOffen: offen }).ampel).toBe("gruen");
    // et l'aperçu suit le même mouvement
    expect(zeile(echtzeitUebersicht({ inventar, bewegungen: zurueck, rueckgaben: [], weeks }),
      "P-TEST40-Kegel").status).toBe("im Lager");
  });
});

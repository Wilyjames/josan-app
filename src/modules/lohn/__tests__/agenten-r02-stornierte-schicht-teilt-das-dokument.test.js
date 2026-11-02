// ============================================================
//  R02 · NACHWEIS ET STUNDENZETTEL — A3 (cycle de vie), A10 (orphelins et
//  cascades), A12 (le temps), et l'entrée (55) du Wortlaut revendiquée par
//  l'état civil du dossier : « LN ET AUSFALLSCHICHTEN — SEUL STORNIERT EST
//  EXCLU DU LN ».
//
//  CE QUI L'A FAIT NAÎTRE. Le n°277 a sorti la répartition du n°143 de
//  l'écran et lui a donné un nom : `nachweisAufteilung`. Cette autorité
//  décide, pour un mois, s'il y a UN document (Büro seul) ou DEUX
//  (Baustelle + Büro) — et où vont les absences. Elle tranche sur une seule
//  question : « cet homme a-t-il un Einsatz ce mois-ci ? »
//
//      nachweis.js:491
//        const eigene = (einsaetze || []).filter((e) => e && gleicherName(e.name, name)
//                                                    && einsatzMonat(e) === monat);
//        const nurBuero = bueroTage.length > 0 && eigene.length === 0;
//
//  Il n'y a AUCUN filtre sur `e.wirk.zaehlt`. Or c'est le seul filtre que
//  toutes les autres portes du même fichier appliquent :
//    nachweis.js:211  `if (!e.wirk || !e.wirk.zaehlt) continue;`   (les lignes)
//    nachweis.js:719  `if (e.wirk && !e.wirk.zaehlt) continue;`    (einsatzTageVon)
//  et que l'écran promet en toutes lettres, NachweisTab.jsx:222 :
//    « Storniert, gelöscht oder nicht bestätigt: erscheint hier nie. »
//
//  CE QUI EST MESURÉ ICI. Un Mitarbeiter de bureau, août 2026, deux jours
//  Büro validés (8 h + 8 h) et un jour d'Urlaub. Une seule Schicht de
//  chantier lui a été planifiée puis STORNIERTE — elle n'existe pas.
//  · SOLL : un seul document, le Nachweis Büro, portant ses 16 h de bureau
//    ET son jour d'Urlaub (`nurBuero` — c'est la règle écrite dans
//    nachweis.js:486-488 : « Pour qui ne fait QUE du bureau ce mois-là il
//    n'y a pas de document Baustelle du tout, et ses absences reviennent
//    alors au document Büro »).
//  · MESURÉ : `nurBuero` vaut false, `hatBeides` vaut true. L'écran ouvre
//    donc DEUX onglets et s'ouvre sur « 🛠 Nachweis Baustelle » — un
//    document de chantier pour un homme qui n'a pas mis les pieds sur un
//    chantier : aucune ligne d'Einsatz, le jour d'Urlaub arraché au
//    document Büro, et le compte-temps jugé contre les 168 h du contrat de
//    CHANTIER → AZK Abbau 160 h, AZK NEU −160 h. Cent soixante heures de
//    compte-temps créées par une Schicht annulée.
//
//  INVARIANTS : TIME (un compte-temps qui bouge sur un fait annulé) ·
//  SINGLE_SOURCE (deux réponses dans un même fichier à la question « cette
//  Schicht existe-t-elle ? ») · LIFECYCLE (un storno laisse une trace qui
//  gouverne encore).
//
//  ------------------------------------------------------------
//  RÉPARÉ LE 03.09.2026 (K-1465). La question « cette Schicht existe-t-elle ? »
//  a pris un nom — `zaehltAlsEinsatz` (nachweis.js) — et la répartition la lit
//  comme les lignes du document la lisaient déjà. `nurBuero` vaut de nouveau
//  true : UN seul document, le Nachweis Büro, portant les 16 h de bureau ET le
//  jour d'Urlaub ; AZK immobile ; UNE page de PDF. Les quatre preuves ci-dessous
//  se sont retournées (`it.fails` → `it`), et la MESURE d'origine — qui
//  épinglait `hatBeides === true` — dit maintenant la vérité mesurée après la
//  réparation. Les chiffres de l'état disparu (Soll 168 · Ist 8 · Abbau 160 ·
//  AZK NEU −160, deux pages) restent écrits ci-dessus : c'est ce qui a été
//  mesuré le 02.09, et une des preuves les garde sous les yeux pour montrer
//  QUEL document a cessé d'être fabriqué.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisAufteilung, nachweisMonat, nachweisReihe, ohneEigenenSollFuer,
  einsatzTageVon } from "../nachweis.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-R02-STORNO", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});

const STORNIERT = {
  name: "P-R02-STORNO", monday: MONTAG, tag: 3, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
  wirk: statusWirkung("Storniert"), uhrzeit: "07:00-15:00",
  date: new Date("2026-08-13T00:00:00.000Z"),
};
const KATEGORIEN = [
  { datum: "2026-08-10", kuerzel: "Büro", stunden: 8, von: "08:00", bis: "16:30" },
  { datum: "2026-08-11", kuerzel: "Büro", stunden: 8, von: "08:00", bis: "16:30" },
  { datum: "2026-08-12", kuerzel: "Urlaub", stunden: 8 },
];
const MONAT = "2026-08";

const aufteilungMit = (einsaetze) =>
  nachweisAufteilung({ monat: MONAT, name: "P-R02-STORNO", kategorien: KATEGORIEN, einsaetze });

describe("R02 · une Schicht STORNIERTE décide encore de quel document le Mitarbeiter reçoit", () => {
  const mit = aufteilungMit([STORNIERT]);
  const ohne = aufteilungMit([]);

  it("MESURE — toutes les portes du fichier la tiennent pour inexistante", () => {
    // La ligne : le Nachweis ne l'imprime pas (nachweis.js#nachweisMonat).
    const n = nachweisMonat({ monat: MONAT, name: "P-R02-STORNO", sd: SD,
      einsaetze: [STORNIERT], kategorien: [] });
    expect(n.zeilen, "storniert : aucune ligne").toHaveLength(0);
    // Le calendrier des fériés : elle ne vaut pas « travaillé » (einsatzTageVon).
    expect(einsatzTageVon([STORNIERT], "P-R02-STORNO", MONAT).size).toBe(0);
    // …et la répartition, DEPUIS LE 03.09 (K-1465), répond comme elles : la
    // Schicht annulée ne fait plus diverger le document. Jusque-là cette même
    // ligne épinglait `mit.hatBeides === true` — l'écran ouvrait deux onglets.
    expect(ohne.nurBuero, "sans la Schicht annulée : UN seul document").toBe(true);
    expect(mit.hatBeides, "avec elle : toujours UN seul document").toBe(false);
    expect(mit.nurBuero).toBe(true);
  });

  it("RÉPARÉ — une Schicht annulée ne fabrique plus de Nachweis Baustelle", () => {
    // Entrée (55) : seul storniert est exclu. Il ne peut pas, en même temps,
    // décider de la structure du document officiel.
    expect(mit.nurBuero).toBe(ohne.nurBuero);
  });

  it("RÉPARÉ — le jour d'Urlaub reste sur le document que l'homme reçoit", () => {
    // Sans la Schicht annulée, l'Urlaub voyage AVEC les jours Büro
    // (nachweis.js#nachweisAufteilung, la règle du `nurBuero`).
    expect(ohne.bueroKategorien.map((k) => k.kuerzel).sort())
      .toEqual(["Büro", "Büro", "Urlaub"]);
    // Avec elle, il ne lui est plus arraché : le 02.09 il partait sur un
    // Nachweis Baustelle qui ne portait aucune heure de chantier.
    expect(mit.bueroKategorien.map((k) => k.kuerzel).sort())
      .toEqual(ohne.bueroKategorien.map((k) => k.kuerzel).sort());
  });

  it("RÉPARÉ (l'argent du temps) — plus aucun compte-temps ne naît d'un storno", () => {
    // Le document que l'homme reçoit désormais : Büro seul, sans Soll propre.
    // On le construit comme la série le construit (`nachweisReihe` : le compte
    // du bureau ne connaît aucun Einsatz).
    const nBuero = nachweisMonat({ monat: MONAT, name: "P-R02-STORNO", sd: SD,
      einsaetze: [], kategorien: mit.bueroKategorien, sollStunden: null,
      ohneEigenenSoll: ohneEigenenSollFuer("buero", null) });
    expect(nBuero.azk.neu, "le compte ne bouge pas").toBe(0);
    expect(nBuero.azk.abbau).toBe(0);
    // Ce que valait le document FABRIQUÉ par la répartition d'avant — Ist 8 h
    // (le seul Urlaub) contre les 168 h du contrat de CHANTIER. Le calcul n'a
    // pas changé : c'est le document lui-même qui n'est plus construit.
    const nBaustelle = nachweisMonat({ monat: MONAT, name: "P-R02-STORNO", sd: SD,
      einsaetze: [STORNIERT], kategorien: mit.baustelleKategorien });
    expect(nBaustelle.azk.abbau, "la mesure du 02.09 : 168 − 8").toBe(160);
    expect(nBaustelle.azk.neu).toBe(-160);
    // …et c'est là tout le sujet : ce document n'existe plus.
    expect(mit.nurBuero, "aucun Nachweis Baustelle à ouvrir").toBe(true);
  });

  it("RÉPARÉ (la série PDF) — une seule page pour le même mois", () => {
    const reihe = nachweisReihe({ name: "P-R02-STORNO", sd: SD, einsaetze: [STORNIERT],
      kategorienVon: (m) => (m === MONAT ? KATEGORIEN : []), merk: {}, maId: "m1",
      monate: [MONAT] });
    const reiheOhne = nachweisReihe({ name: "P-R02-STORNO", sd: SD, einsaetze: [],
      kategorienVon: (m) => (m === MONAT ? KATEGORIEN : []), merk: {}, maId: "m1",
      monate: [MONAT] });
    expect(reiheOhne.map((p) => p.bereich), "le document juste").toEqual(["buero"]);
    expect(reihe.map((p) => p.bereich)).toEqual(reiheOhne.map((p) => p.bereich));
  });
});

describe("R02 · SAIN — ce que la répartition tient déjà", () => {
  it("un vrai Einsatz au chantier ouvre bien les DEUX documents (n°143)", () => {
    const echt = { ...STORNIERT, wirk: statusWirkung("") };
    const a = aufteilungMit([echt]);
    expect(a.hatBeides).toBe(true);
    expect(a.nurBuero).toBe(false);
    expect(a.baustelleKategorien.map((k) => k.kuerzel)).toEqual(["Urlaub"]);
    expect(a.bueroKategorien.map((k) => k.kuerzel)).toEqual(["Büro", "Büro"]);
  });

  it("l'Einsatz d'un AUTRE mois ne fabrique aucun document (le bord du mois)", () => {
    const juillet = { ...STORNIERT, wirk: statusWirkung(""),
      monday: new Date("2026-07-06T00:00:00.000Z").toISOString(),
      date: new Date("2026-07-09T00:00:00.000Z") };
    expect(aufteilungMit([juillet]).nurBuero).toBe(true);
  });

  it("l'Einsatz d'un AUTRE Mitarbeiter ne décide de rien", () => {
    const fremd = { ...STORNIERT, wirk: statusWirkung(""), name: "Quelqu'un d'autre" };
    expect(aufteilungMit([fremd]).nurBuero).toBe(true);
  });
});

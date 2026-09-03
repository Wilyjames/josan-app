// ============================================================
//  R02 · NACHWEIS ET STUNDENZETTEL — A12 (le temps), A13 (la trace),
//  Bloc 12 du cahier : « Chaque mouvement doit enregistrer : date ; Aufbau
//  ou Abbau ; heures ; motif ; Schicht ; auteur ; solde avant ; solde
//  après. »
//
//  CE QUI L'A FAIT NAÎTRE. Le n°227 (17.08) est né exactement de cet écart :
//  « le panneau disait −192 → −224,5, le journal 0 → −32,5 » — deux soldes
//  pour un compte, sur le même écran. Sa correction a rendu au journal les
//  mois portés par leurs seules catégories (nachweis.js:609-612 : le journal
//  ajoute bisMonat et les 12 mois qui précèdent).
//
//  CE QUI RESTAIT (mesuré le 02.09, réparé le 03.09). Les deux lecteurs du
//  même compte ne parcouraient pas la même fenêtre :
//    nachweis.js:533  `azkVormonatAuto({ …, tiefe = 12, … })`
//    nachweis.js:537  `if (rest <= 0) return 0;`     ← la chaîne repartait de ZÉRO
//    nachweis.js:587  le journal ajoutait AUSSI tous les mois où le Mitarbeiter
//                     a un Einsatz — sans aucune borne de profondeur.
//  Le panneau lisait la chaîne bornée à douze mois ; le journal, juste en
//  dessous, remontait jusqu'au premier Einsatz du Mitarbeiter. Passé un an
//  d'ancienneté dans l'app, les deux ne pouvaient plus dire le même nombre.
//
//  CE QUI EST MESURÉ ICI, jamais supposé. Un Vollzeit 168 h qui travaille
//  une journée de 8 h par mois, de janvier 2025 à août 2026 — vingt mois,
//  chacun 160 h sous le contrat, donc Abbau 160 h par mois.
//    · le journal (Bloc 12, « jede Bewegung ») : Saldo davor du mois affiché
//      = −3040 h, dix-neuf mouvements avant lui ;
//    · le panneau « AZK Vormonat » du MÊME écran : −1920 h.
//  Onze cent vingt heures d'écart entre deux nombres imprimés à dix
//  centimètres l'un de l'autre, sur le document que le Mitarbeiter reçoit —
//  et le mois suivant héritait du faux, puisque le NEU nourrit le Vormonat.
//  Pire qu'un décalage : une fenêtre GLISSANTE de douze mois fige le solde à
//  −1920 h POUR TOUJOURS, quelle que soit l'ancienneté.
//
//  LA RÉPARATION (03.09, R02). Un seul endroit dit désormais où le compte
//  commence — `azkStartMonat` (nachweis.js) : le plus ancien mois qui porte
//  quelque chose pour ce compte (Einsatz du Mitarbeiter, ou Vormonat
//  mémorisé), au minimum douze mois en arrière, au maximum trente ans pour
//  qu'une date aberrante ne remonte pas sans fond. La chaîne ET le journal
//  le lui demandent : `tiefe` n'est plus un plafond mais un PLANCHER, et le
//  journal remplit sa fenêtre sans trou. Le panneau dit maintenant −3040 h,
//  comme le journal ; le NEU imprimé passe de −2080 h à −3200 h.
//
//  INVARIANTS : TIME · SINGLE_SOURCE · TRACE (le journal se veut exhaustif
//  et contredisait le panneau qu'il documente).
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkVormonatAuto, azkJournalFuer, nachweisMonat } from "../nachweis.js";

const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-R02-KETTE", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});

/** Le premier lundi d'un mois — une journée de 8 h, le même geste chaque mois. */
const schichtIm = (jahr, monat) => {
  const d = new Date(Date.UTC(jahr, monat - 1, 1));
  while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  return { name: "P-R02-KETTE", monday: d.toISOString(), tag: 0, funktion: "100 SI",
    von: "07:00", bis: "15:30", net: 480, baustelle: "Speyer Bf",
    wirk: statusWirkung(""), uhrzeit: "07:00-15:30", date: new Date(d) };
};

const EINSAETZE = [];
for (let j = 2025; j <= 2026; j++) {
  for (let m = 1; m <= 12; m++) {
    if (j === 2026 && m > 8) break;
    EINSAETZE.push(schichtIm(j, m));
  }
}
const BIS = "2026-08";
const ARGS = { name: "P-R02-KETTE", sd: SD, einsaetze: EINSAETZE,
  kategorienVon: () => [], merk: {}, maId: "m1" };

describe("R02 · le panneau AZK et son journal ne remontent pas le même temps", () => {
  const auto = azkVormonatAuto({ ...ARGS, monat: BIS });
  const journal = azkJournalFuer({ ...ARGS, bisMonat: BIS });
  const zeileDesMonats = journal.find((b) => b.monat === BIS);

  it("MESURE — vingt mois tenus, un mouvement par mois, chacun de 160 h", () => {
    expect(EINSAETZE).toHaveLength(20);
    expect(journal.length, "le journal les voit tous").toBe(20);
    expect(journal.every((b) => b.art === "abbau" && b.stunden === 160)).toBe(true);
    expect(journal[0].monat).toBe("2025-01");
    expect(journal[0].davor, "le journal ouvre à zéro").toBe(0);
    // Les deux nombres, tels qu'ils s'affichent côte à côte.
    expect(zeileDesMonats.davor, "journal : Saldo davor du mois affiché").toBe(-3040);
    // 03.09 : le panneau disait −1920 h (fenêtre glissante de douze mois).
    expect(auto, "panneau : AZK Vormonat").toBe(-3040);
  });

  it("RÉPARÉ — le panneau et son propre journal disent le même nombre", () => {
    expect(auto).toBe(zeileDesMonats.davor);
  });

  it("RÉPARÉ — la chaîne ne repart plus de zéro au treizième mois", () => {
    // Un compte-temps ne se remet pas à zéro parce que l'app ne remonte que
    // douze mois : le solde du treizième mois est un fait, pas un oubli.
    // `tiefe` est devenu un PLANCHER — l'élargir ne change plus rien, la
    // chaîne descendait déjà jusqu'au premier mois tenu.
    const tief = azkVormonatAuto({ ...ARGS, monat: BIS, tiefe: 240 });
    expect(tief, "avec une fenêtre assez large, la chaîne trouve le vrai solde").toBe(-3040);
    expect(auto).toBe(tief);
  });

  it("RÉPARÉ (le report) — le NEU du mois affiché part du vrai Vormonat", () => {
    const n = nachweisMonat({ monat: BIS, name: "P-R02-KETTE", sd: SD,
      einsaetze: EINSAETZE, kategorien: [], azkVormonat: auto });
    // 03.09 : le PDF imprimait −2080 h — le faux Vormonat −1920 h moins
    // l'Abbau du mois. Le vrai report est −3040 − 160.
    expect(n.azk.neu, "ce que le PDF imprime").toBe(-3200);
    expect(n.azk.neu, "ce que le journal du même écran calcule").toBe(zeileDesMonats.danach);
  });

  it("RÉPARÉ — le solde ne se fige plus : un mois de plus, 160 h de plus", () => {
    // La preuve que la fenêtre a cessé de glisser. Avant, juillet et août
    // annonçaient tous deux −1920 h : douze mois × 160 h, quel que soit le
    // mois consulté et quelle que soit l'ancienneté.
    const juli = azkVormonatAuto({ ...ARGS, monat: "2026-07" });
    expect(juli).toBe(-2880);
    expect(auto - juli).toBe(-160);
  });
});

describe("R02 · SAIN — la chaîne dans sa fenêtre", () => {
  it("sur douze mois d'ancienneté, panneau et journal disent le même nombre", () => {
    const kurz = EINSAETZE.filter((e) => e.date >= new Date(Date.UTC(2025, 8, 1)));
    const args = { ...ARGS, einsaetze: kurz };
    const auto = azkVormonatAuto({ ...args, monat: BIS });
    const j = azkJournalFuer({ ...args, bisMonat: BIS });
    expect(auto).toBe(j.find((b) => b.monat === BIS).davor);
  });

  it("le NEU d'un mois EST le Vormonat du suivant (Wortlaut 47.5, contrôle n° 3)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-R02-KETTE", sd: SD,
      einsaetze: EINSAETZE, kategorien: [], azkVormonat: -100 });
    expect(n.kontrollen.azkKette).toBe(true);
    expect(n.azk.neu).toBe(-100 + n.azk.aufbau - n.azk.abbau);
  });
});

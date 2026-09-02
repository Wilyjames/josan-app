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
//  CE QUI RESTE. Les deux lecteurs du même compte ne parcourent toujours pas
//  la même fenêtre :
//    nachweis.js:533  `azkVormonatAuto({ …, tiefe = 12, … })`
//    nachweis.js:537  `if (rest <= 0) return 0;`     ← la chaîne repart de ZÉRO
//    nachweis.js:587  le journal ajoute AUSSI tous les mois où le Mitarbeiter
//                     a un Einsatz — sans aucune borne de profondeur.
//  Le panneau lit la chaîne bornée à douze mois ; le journal, juste en
//  dessous, remonte jusqu'au premier Einsatz du Mitarbeiter. Passé un an
//  d'ancienneté dans l'app, les deux ne peuvent plus dire le même nombre.
//
//  CE QUI EST MESURÉ ICI, jamais supposé. Un Vollzeit 168 h qui travaille
//  une journée de 8 h par mois, de janvier 2025 à août 2026 — vingt mois,
//  chacun 160 h sous le contrat, donc Abbau 160 h par mois.
//    · le journal (Bloc 12, « jede Bewegung ») : Saldo davor du mois affiché
//      = −3040 h, dix-neuf mouvements avant lui ;
//    · le panneau « AZK Vormonat » du MÊME écran : −1920 h.
//  Onze cent vingt heures d'écart entre deux nombres imprimés à dix
//  centimètres l'un de l'autre, sur le document que le Mitarbeiter reçoit —
//  et le mois suivant héritera du faux, puisque le NEU nourrit le Vormonat.
//
//  INVARIANTS : TIME · SINGLE_SOURCE · TRACE (le journal se veut exhaustif
//  et contredit le panneau qu'il documente).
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
    expect(auto, "panneau : AZK Vormonat").toBe(-1920);
  });

  it.fails("DÉFAUT — 1120 h d'écart entre le panneau et son propre journal", () => {
    expect(auto).toBe(zeileDesMonats.davor);
  });

  it.fails("DÉFAUT — la chaîne repart de zéro au treizième mois, et le dit à personne", () => {
    // Un compte-temps ne se remet pas à zéro parce que l'app ne remonte que
    // douze mois : le solde du treizième mois est un fait, pas un oubli.
    // Aucun drapeau ne signale la troncature — ni `nichtGefuehrt`, ni autre.
    const tief = azkVormonatAuto({ ...ARGS, monat: BIS, tiefe: 240 });
    expect(tief, "avec une fenêtre assez large, la chaîne trouve le vrai solde").toBe(-3040);
    expect(auto).toBe(tief);
  });

  it.fails("DÉFAUT (le report) — le NEU du mois affiché hérite du faux Vormonat", () => {
    const n = nachweisMonat({ monat: BIS, name: "P-R02-KETTE", sd: SD,
      einsaetze: EINSAETZE, kategorien: [], azkVormonat: auto });
    expect(n.azk.neu, "ce que le PDF imprime").toBe(-2080);
    expect(n.azk.neu, "ce que le journal du même écran calcule").toBe(zeileDesMonats.danach);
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

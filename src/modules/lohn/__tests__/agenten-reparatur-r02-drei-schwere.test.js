// ============================================================
//  R02 · NON-RÉGRESSION DES TROIS GRAVES DU 02-03.09 (K-1464 / K-1465 / K-1466)
//
//  Les trois défauts ont été MESURÉS le 02.09 et RÉPARÉS le 03.09 dans
//  `nachweis.js` ; leurs bancs de mesure (`agenten-r02-grundlohn-rundung`,
//  `agenten-r02-stornierte-schicht-teilt-das-dokument`,
//  `agenten-r02-azk-kette-zwoelf-monate`) sont verts et épinglent l'état
//  réparé sur le cas exact qui les a fait naître.
//
//  CE BANC-CI ne rejoue pas ces cas : il ferme les CHEMINS PAR LESQUELS la
//  réparation pourrait revenir sans que personne ne le voie — ceux qu'aucune
//  des trois preuves n'emprunte.
//
//    1. Grundlohn · l'euro se calcule sur la vraie durée
//       — quand le réel REMPLACE le plan (n°275, `ist`) : c'est `eff.net`
//         qui doit voyager dans `netMin`, pas les minutes planifiées ;
//       — quand PLUSIEURS journées s'additionnent : la somme des heures
//         arrondies n'est pas l'heure de la somme ;
//       — quand des catégories PAYÉES s'ajoutent aux Einsätze ;
//       — quand il n'y a AUCUN Einsatz (document Büro) : pas de NaN.
//    2. Storniert · une seule réponse à « cette Schicht existe-t-elle ? »
//       — la MATRICE des cinq Wirkungen de `statusWirkung` : la répartition,
//         les lignes du document et le calendrier des jours travaillés
//         répondent la même chose à chacune, jamais l'une sans les autres.
//    3. AZK · un seul endroit dit où le compte commence
//       — le compte du BUREAU, qui ne connaît aucun Einsatz : sa fenêtre ne
//         se règle que sur sa propre mémoire (`merk`), et le panneau doit
//         suivre son journal là aussi ;
//       — une date aberrante ne fait pas remonter le compte sans fond.
//
//  L'AUTORITÉ reste `src/modules/lohn/logic.js` (la paie) : quand un euro est
//  comparé ici, c'est toujours le Zettel qui doit rejoindre la paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, geldLinie, kategorienLohn } from "../../../lib/lohn.js";
import { nachweisMonat, nachweisAufteilung, zaehltAlsEinsatz, einsatzTageVon,
  azkVormonatAuto, azkJournalFuer } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-R02-REPAR", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});
const KONFIG = { nurBestaetigt: false };
const MONAT = "2026-08";

/** Une journée du bloc : `tag` 0 = lundi 10.08. */
const schicht = (tag, extra = {}) => ({
  name: "P-R02-REPAR", monday: MONTAG, tag, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
  date: new Date(Date.UTC(2026, 7, 10 + tag)), id: `s${tag}`, ...extra,
});

// ------------------------------------------------------------
//  1. GRUNDLOHN — l'arrondi appartient à l'affichage (K-1464)
// ------------------------------------------------------------
describe("R02 · non-régression K-1464 — l'euro du Grundlohn suit la vraie durée", () => {
  it("le RÉEL remplace le plan : `netMin` porte les minutes constatées, pas les planifiées", () => {
    // n°275 : une Ist-Zeit tranchée remplace le plan. Si `netMin` repartait
    // de `e.net` (450) au lieu de `eff.net` (485), le Zettel paierait de
    // nouveau un autre euro que la paie — sans qu'aucune heure affichée ne
    // bouge de plus de deux centièmes.
    const e = schicht(0);
    const ist = { s0: { st: "ok", von: "06:45", bis: "15:20" } };
    const nw = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD, einsaetze: [e], ist });
    const res = berechneLohnMonat({ einsaetze: [e], sd: SD, konfig: KONFIG, monat: MONAT, ist });
    expect(nw.zeilen[0].von, "la plage RÉELLE est imprimée").toBe("06:45");
    expect(nw.zeilen[0].netMin, "485 min constatées, pas 450 planifiées").toBe(485);
    expect(res.rows[0].netMin).toBe(485);
    expect(nw.lohnkosten.grundlohn.summe).toBe(145.5);
    expect(nw.lohnkosten.grundlohn.summe).toBe(res.rows[0].grund);
  });

  it("le plan sans constat reste le plan (l'inverse du même chemin)", () => {
    const e = schicht(0);
    const nw = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD, einsaetze: [e], ist: {} });
    expect(nw.zeilen[0].netMin).toBe(450);
    expect(nw.lohnkosten.grundlohn.summe).toBe(135);
  });

  it("trois journées : la somme des heures ARRONDIES n'est pas l'heure de la somme", () => {
    // 3 × 485 min = 1455 min = 24,25 h exactes → 436,50 €.
    // 3 × R2(8,0833) = 24,24 h → 436,32 €. L'écart ne vient d'aucune journée
    // prise seule : il naît de l'addition, et c'est lui que la paie ne fait pas.
    const drei = [0, 1, 2].map((t) => schicht(t, { von: "06:45", bis: "15:20", net: 485,
      uhrzeit: "06:45-15:20" }));
    const nw = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD, einsaetze: drei });
    const res = berechneLohnMonat({ einsaetze: drei, sd: SD, konfig: KONFIG, monat: MONAT });
    expect(nw.lohnkosten.grundlohn.stunden, "ce qui s'imprime").toBe(24.24);
    expect(nw.lohnkosten.grundlohn.summe, "ce qui se paie").toBe(436.5);
    expect(nw.lohnkosten.grundlohn.summe).toBe(res.rows[0].grund);
    expect(nw.lohnkosten.grundlohn.summe)
      .not.toBe(geldLinie(nw.lohnkosten.grundlohn.stunden * 18));
  });

  it("Einsätze À MINUTES + catégorie PAYÉE : le Zettel et la paie disent le même Brutto", () => {
    // n°224 : les heures de catégorie passent par `kategorienLohn`, la même
    // autorité des deux côtés. La ligne du Grundlohn additionne les deux —
    // la réparation ne doit pas avoir perdu la moitié « catégories » en
    // chemin (`grundStundenExakt` = minutes exactes + heures payées).
    const e = schicht(0, { von: "06:45", bis: "15:20", net: 485, uhrzeit: "06:45-15:20" });
    const kats = [{ datum: "2026-08-11", kuerzel: "Krank", stunden: 8 }];
    const nw = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD,
      einsaetze: [e], kategorien: kats });
    // La MÊME autorité, avec le MÊME Mitarbeiter que lisent les deux portes :
    // `absenzBezahlt` se prononce sur son contrat (n°64/n°104).
    const kl = kategorienLohn(SD, SD.mitarbeiter[0], kats);
    expect(kl.betrag, "le Krank est payé en Vollzeit (n°64)").toBe(144);
    // G1 (28.10) : le Krank a SA ligne (8 h, 144 €) ; le Grundlohn porte les 8,08 h de l'Einsatz.
    expect(nw.lohnkosten.grundlohn.stunden, "8,08 imprimées au Grundlohn").toBe(8.08);
    expect(nw.lohnkosten.grundlohn.summe).toBe(geldLinie(485 / 60 * 18));
    expect(nw.lohnkosten.kategorien.krank.summe).toBe(kl.betrag);
    const res = berechneLohnMonat({ einsaetze: [e], sd: SD, konfig: KONFIG, monat: MONAT,
      kategorienJeMa: new Map([["P-R02-REPAR", kats]]) });
    expect(nw.lohnkosten.stdUndZulagen, "Zettel = paie, au centime").toBe(res.rows[0].brutto);
  });

  it("AUCUN Einsatz (le document Büro) : l'euro reste un euro, jamais un NaN", () => {
    const kats = [{ datum: "2026-08-10", kuerzel: "Büro", stunden: 7.5, von: "08:00", bis: "16:00" }];
    const nw = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD,
      einsaetze: [], kategorien: kats, sollStunden: 80 });
    expect(Number.isFinite(nw.lohnkosten.grundlohn.summe)).toBe(true);
    // G1 : la journée Büro porte SON euro sur sa ligne ; le Grundlohn (aucun Einsatz) vaut 0.
    expect(nw.lohnkosten.grundlohn.summe).toBe(0);
    expect(nw.lohnkosten.grundlohn.stunden).toBe(0);
    expect(nw.lohnkosten.kategorien.buero.summe).toBe(135);
    expect(nw.lohnkosten.stdUndZulagen).toBe(135);
  });
});

// ------------------------------------------------------------
//  2. STORNIERT — une seule réponse à « cette Schicht existe-t-elle ? » (K-1465)
// ------------------------------------------------------------
describe("R02 · non-régression K-1465 — les trois portes lisent le même prédicat", () => {
  const KATS = [{ datum: "2026-08-10", kuerzel: "Büro", stunden: 8, von: "08:00", bis: "16:30" }];
  // Les cinq Wirkungen que `lib/lohn.js#statusWirkung` sait produire.
  const FAELLE = [
    ["", true],
    ["Storniert", false],
    ["Ausfallschicht unbezahlt", false],
    ["Ausfallschicht", false],           // décision ouverte
    ["Ausfallschicht bezahlt", true],    // entrée (55) : seul storniert sort
  ];

  for (const [status, zaehlt] of FAELLE) {
    it(`« ${status || "(normal)"} » : répartition, lignes et calendrier répondent ${zaehlt}`, () => {
      const e = schicht(3, { wirk: statusWirkung(status) });
      expect(zaehltAlsEinsatz(e), "le prédicat nommé").toBe(zaehlt);
      // Porte 1 — les lignes du document.
      const n = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD,
        einsaetze: [e], kategorien: [] });
      expect(n.zeilen.length > 0, "les lignes du Stundenzettel").toBe(zaehlt);
      // Porte 2 — le calendrier des jours travaillés.
      expect(einsatzTageVon([e], "P-R02-REPAR", MONAT).size > 0, "einsatzTageVon").toBe(zaehlt);
      // Porte 3 — la répartition, celle qui décide QUEL document est remis.
      const a = nachweisAufteilung({ monat: MONAT, name: "P-R02-REPAR",
        kategorien: KATS, einsaetze: [e] });
      expect(a.hatBeides, "deux documents ?").toBe(zaehlt);
      expect(a.nurBuero, "un seul document Büro ?").toBe(!zaehlt);
    });
  }

  it("une Schicht sans Wirkung du tout n'ouvre pas un document qu'elle ne remplirait pas", () => {
    // Le cas dégradé (donnée sans `wirk`) : ce qui compte n'est pas la
    // réponse, c'est qu'elle soit LA MÊME aux trois portes — le défaut du
    // 02.09 était une divergence, pas une valeur.
    const nackt = { ...schicht(3) };
    delete nackt.wirk;
    const n = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD,
      einsaetze: [nackt], kategorien: [] });
    const a = nachweisAufteilung({ monat: MONAT, name: "P-R02-REPAR",
      kategorien: KATS, einsaetze: [nackt] });
    expect(a.hatBeides).toBe(n.zeilen.length > 0);
    expect(a.hatBeides).toBe(zaehltAlsEinsatz(nackt));
  });

  it("le compte-temps ne bouge pas d'une heure sur une Schicht annulée", () => {
    // La mesure du 02.09 tenait en un nombre : AZK NEU −160 h. Ici la
    // Schicht annulée est SEULE au mois : le document du chantier ne doit
    // porter ni ligne ni mouvement.
    const storno = schicht(3, { wirk: statusWirkung("Storniert") });
    const n = nachweisMonat({ monat: MONAT, name: "P-R02-REPAR", sd: SD,
      einsaetze: [storno], kategorien: [] });
    expect(n.zeilen).toHaveLength(0);
    expect(n.azk.abbau, "aucun Abbau né d'un storno").toBe(0);
    expect(n.azk.neu).toBe(0);
    expect(n.azk.nichtGefuehrt, "mois non tenu : le solde traverse (n°227)").toBe(true);
  });
});

// ------------------------------------------------------------
//  3. AZK — un seul endroit dit où le compte commence (K-1466)
// ------------------------------------------------------------
describe("R02 · non-régression K-1466 — le panneau et son journal, même fenêtre", () => {
  // Le compte du BUREAU : il ne connaît AUCUN Einsatz. Sa fenêtre ne peut
  // donc se régler que sur sa propre mémoire — le chemin que le banc de
  // mesure (un compte de chantier nourri par vingt Einsätze) n'emprunte pas.
  const MERK = { "m1|buero|2024-01": { azkVormonat: -40, autor: "Lohnbüro", datum: "2024-01-05",
    grund: "AZK Vormonat von Hand gesetzt" } };
  const KATS_BUERO = (m) => (m === "2025-03"
    ? [{ datum: "2025-03-03", kuerzel: "Büro", stunden: 8, von: "08:00", bis: "16:30" }] : []);
  const ARGS = { name: "P-R02-REPAR", sd: SD, einsaetze: [], kategorienVon: KATS_BUERO,
    merk: MERK, maId: "m1", bereich: "buero", sollStunden: 80 };

  it("un Vormonat mémorisé vieux de trente-et-un mois ouvre la fenêtre des DEUX lecteurs", () => {
    const auto = azkVormonatAuto({ ...ARGS, monat: "2026-08" });
    const journal = azkJournalFuer({ ...ARGS, bisMonat: "2026-08" });
    // La correction manuelle de 2024-01, puis le seul mois tenu (mars 2025 :
    // 8 h de bureau contre 80 h de Soll → Abbau 72 h).
    expect(journal.map((b) => `${b.monat}:${b.art}`))
      .toEqual(["2024-01:korrektur", "2025-03:abbau"]);
    expect(journal[1].danach).toBe(-112);
    // Avant le 03.09, la chaîne s'arrêtait douze mois en arrière (2025-08) :
    // elle ne voyait ni la correction ni le mois tenu et rendait 0.
    expect(auto, "le panneau part du même endroit que son journal").toBe(-112);
    expect(auto).not.toBe(0);
  });

  it("le panneau du bureau reste sur SA mémoire — celle du chantier ne l'ouvre pas", () => {
    // n°143 : deux Nachweise, deux chaînes, deux mémoires (`azkMerkKey`).
    const nurBaustelleMerk = { "m1|2024-01": { azkVormonat: -999, autor: "Lohnbüro" } };
    const auto = azkVormonatAuto({ ...ARGS, merk: nurBaustelleMerk, monat: "2026-08" });
    const journal = azkJournalFuer({ ...ARGS, merk: nurBaustelleMerk, bisMonat: "2026-08" });
    expect(auto, "aucune trace de −999 dans le compte du bureau").toBe(0);
    expect(journal.some((b) => b.monat === "2024-01")).toBe(false);
    expect(auto).toBe(0);
  });

  it("une date aberrante ne fait pas remonter le compte sans fond", () => {
    // `AZK_FENSTER_MAX` (trente ans) : une saisie à l'an 1900 ne doit ni
    // faire boucler la chaîne ni déplacer le solde.
    const fou = { name: "P-R02-REPAR", monday: new Date("1900-01-01T00:00:00.000Z").toISOString(),
      tag: 0, funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
      wirk: statusWirkung(""), date: new Date("1900-01-01T00:00:00.000Z"), id: "fou" };
    const sain = [schicht(0)];
    const base = { name: "P-R02-REPAR", sd: SD, kategorienVon: () => [], merk: {}, maId: "m1" };
    const t0 = Date.now();
    const auto = azkVormonatAuto({ ...base, einsaetze: [...sain, fou], monat: "2026-09" });
    expect(Date.now() - t0, "la chaîne ne remonte pas jusqu'à 1900").toBeLessThan(5000);
    expect(Number.isFinite(auto)).toBe(true);
    expect(auto, "le compte du mois précédent, inchangé")
      .toBe(azkVormonatAuto({ ...base, einsaetze: sain, monat: "2026-09" }));
  });

  it("un compte SANS aucune histoire rend zéro — le plancher de douze mois n'invente rien", () => {
    const auto = azkVormonatAuto({ name: "P-R02-REPAR", sd: SD, einsaetze: [],
      kategorienVon: () => [], merk: {}, maId: "m1", monat: "2026-08" });
    expect(auto).toBe(0);
    expect(azkJournalFuer({ name: "P-R02-REPAR", sd: SD, einsaetze: [],
      kategorienVon: () => [], merk: {}, maId: "m1", bisMonat: "2026-08" })).toEqual([]);
  });
});

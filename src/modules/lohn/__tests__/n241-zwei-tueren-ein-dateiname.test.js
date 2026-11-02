// ============================================================
//  TEST 53 · DÉFAUT n°241 — DEUX PORTES, UN SEUL NOM DE FICHIER.
//
//  MESURÉ EN PRODUCTION le 18.08.2026, août 2026. Deux écrans exportent la
//  paie du MÊME mois, et les deux écrivaient le MÊME nom de fichier :
//
//    onglet « Lohn (automatisch) » → Lohn-Monat  (le module)
//        Josan_DATEV_Lohn_2026-08.csv   …;1000;Grundlohn;4.00;88.00
//                                       …;2000;Abzuege …;0.00;-6.98
//
//    barre latérale « Lohn-Monat » → LOHN-GRUNDLAGE  (l'écran legacy)
//        Josan_DATEV_Lohn_2026-08.csv   …;1000;Grundlohn;4.00;88.00
//                                       (AUCUNE ligne 2000)
//
//  Chacun est juste devant son écran : l'un dit le BRUT (88,00 €), l'autre
//  dit ce que l'homme touche (81,02 €, TEST 52). Mais le Steuerberater qui
//  reçoit les deux ne peut pas savoir lequel il a ouvert — et dans un dossier
//  de téléchargement, le second EFFACE le premier. C'est l'ordre des clics qui
//  décidait si le fichier gardé portait les retenues ou pas.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. La porte est connue : chaque
//  écran porte son titre (« LOHN-GRUNDLAGE » contre « Lohn-Monat »). Cette
//  valeur existait, elle était affichée, et elle n'était écrite NULLE PART
//  dans ce qui sort de l'application.
//
//  SOLL — il n'y a pas de clause du Wortlaut sur les noms de fichiers. La règle
//  vient donc de la CONVENTION DE L'APPLICATION (ordre de décision 2), et
//  l'application l'avait déjà tranchée deux fois :
//    · `lib/export/brand.js` se déclare, dans son propre en-tête, « EINZIGE
//      Quelle der Export-Identität (… Dateinamen) » — les quatre portes de
//      paie la contournaient avec des chaînes en ligne ;
//    · la porte du Büro (n°143) nomme sa portée : « Eigener DATEV-Export für
//      die Bürolöhne — GETRENNT vom Baustellen-Export ».
//  DÉCISION : une portée distincte porte un nom distinct. Le fichier de
//  RÉFÉRENCE (le module, celui qui porte les Abzüge et l'AUSZAHLUNG) garde le
//  nom que le Steuerberater connaît déjà ; c'est l'écran du BRUT qui prend un
//  nom à lui. MOTIF : renommer le moins possible, et ne jamais fermer une
//  porte qui marche — supprimer un export est irréversible pour qui s'en sert.
//
//  Invariants : MONEY (le brut et le versé ne peuvent plus s'écraser l'un
//  l'autre sous un seul nom) et SINGLE_SOURCE (un seul endroit nomme les
//  fichiers de paie, et la porte y est un argument OBLIGATOIRE — on ne peut
//  plus l'oublier en silence).
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI : nommer n'est pas expliquer. Le fichier
//  du BRUT ne porte toujours pas, DANS ses colonnes, la phrase « ceci est le
//  brut seul » ; ses 8 colonnes d'origine restent en position 1..8 (n°231,
//  n°240) et je ne déplace pas un import positionnel chez le Steuerberater
//  pour un confort de lecture. Le nom du fichier, lui, ne casse rien.
// ============================================================
import { describe, it, expect } from "vitest";

// Aucun mock : ni E/S, ni magasin. Le nommage est pur, et les deux
// producteurs de contenu (paie chantier, paie bureau) le sont aussi.
import { lohnDateiname, LOHN_PORTEN } from "../../../lib/export/brand.js";
import { berechneLohnMonat, mitAbzuegen, csvDatev, csvMonat } from "../logic.js";
import { bueroLohnMonat, bueroCsvDatev } from "../buero.js";

const MONAT = "2026-08";

// Le sol d'août 2026, réduit à ce qui se vérifie de tête : 10 h à 20 €/h =
// 200,00 € de brut, moins 6,98 € de retenue = 193,02 € versés.
const SD = {
  mitarbeiter: [
    { id: "e1", name: "P-T53-BAU", personalnr: "PN-E1", datevPersonalnr: "5301", steuerklasse: "1" },   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    { id: "b1", name: "P-T53-BUERO", personalnr: "PN-B1", datevPersonalnr: "5302", steuerklasse: "3" },   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
  ],
  loehne: { e1: { std: 20 }, b1: { std: 15 } },
};
const KATS = new Map([["P-T53-BAU", [{ kuerzel: "Urlaub", stunden: 10 }]]]);

// LE FAIT DE L'ÉCRAN LEGACY : le brut seul, sans retenue.
const grundlage = () => berechneLohnMonat({
  einsaetze: [], sd: SD, konfig: {}, monat: MONAT, kategorienJeMa: KATS });
// LE FAIT DU MODULE : le même mois, retenues comprises.
const monatFakt = () => mitAbzuegen(grundlage(), new Map([["P-T53-BAU", 6.98]]));
const bueroFakt = () => bueroLohnMonat(
  [{ maId: "b1", datum: "2026-08-03", stunden: 10, geprueft: true }], SD, MONAT, {});

const zeilen = (csv) => csv.trim().split("\n");
const hatLohnart = (csv, la) => zeilen(csv).slice(1).some((z) => z.split(";")[4] === String(la));

// ============================================================
//  UNIT — l'autorité de nommage, par sa surface exportée.
// ============================================================
describe("n241 UNIT — lohnDateiname : la porte fait partie du nom", () => {
  it("les TROIS portes du même mois donnent TROIS noms distincts", () => {
    // 01.10.2026 · décision 42 : la porte `gesamt` exige sa date de tirage ;
    // toutes la reçoivent, les trois autres l ignorent.
    const noms = LOHN_PORTEN.map((p) => lohnDateiname("DATEV_Lohn", p, MONAT, "2026-10-01"));
    expect(new Set(noms).size).toBe(LOHN_PORTEN.length);
  });

  it("le fichier de RÉFÉRENCE garde le nom que le Steuerberater connaît", () => {
    // Ce nom-là ne doit PAS bouger : c'est celui des archives déjà livrées.
    expect(lohnDateiname("DATEV_Lohn", "monat", MONAT)).toBe("Josan_DATEV_Lohn_2026-08.csv");
    expect(lohnDateiname("Lohn", "monat", MONAT)).toBe("Josan_Lohn_2026-08.csv");
  });

  it("l'écran du BRUT ne peut plus produire ce nom-là — c'était LE défaut", () => {
    expect(lohnDateiname("DATEV_Lohn", "grundlage", MONAT)).not.toBe("Josan_DATEV_Lohn_2026-08.csv");
    expect(lohnDateiname("Lohn", "grundlage", MONAT)).not.toBe("Josan_Lohn_2026-08.csv");
    // et il dit ce qu'il est, en toutes lettres
    expect(lohnDateiname("DATEV_Lohn", "grundlage", MONAT)).toBe("Josan_DATEV_Lohn-Grundlage_2026-08.csv");
    expect(lohnDateiname("Lohn", "grundlage", MONAT)).toBe("Josan_Lohn-Grundlage_2026-08.csv");
  });

  it("la porte du Büro garde son nom d'origine — prouvé à l'écran au n°238", () => {
    expect(lohnDateiname("DATEV", "buero", MONAT)).toBe("DATEV-Buero-2026-08.csv");
  });

  it("OUBLIER la porte est une ERREUR, pas un nom par défaut", () => {
    // C'est cela qui empêche le défaut de revenir : aucune porte ne peut
    // retomber en silence sur le nom d'une autre.
    expect(() => lohnDateiname("DATEV_Lohn", undefined, MONAT)).toThrow();
    expect(() => lohnDateiname("DATEV_Lohn", "", MONAT)).toThrow();
    expect(() => lohnDateiname("DATEV_Lohn", "irgendwas", MONAT)).toThrow();
  });

  it("chaque nom reste un nom de fichier sûr et porte son mois", () => {
    for (const p of LOHN_PORTEN) {
      const n = lohnDateiname("DATEV_Lohn", p, MONAT, "2026-10-01");
      expect(n).toMatch(/^[\w.-]+\.csv$/);
      expect(n).toContain(MONAT);
    }
  });
});

// ============================================================
//  KETTE — les VRAIS voisins : la paie chantier et la paie bureau écrivent
//  leur contenu réel, l'autorité les nomme, et le dossier de téléchargement
//  les reçoit. Rien n'est simulé : `berechneLohnMonat` → `mitAbzuegen` →
//  `csvDatev`/`csvMonat`/`bueroCsvDatev` → `lohnDateiname` → dossier.
// ============================================================
describe("n241 KETTE — du calcul de paie jusqu'au dossier du Steuerberater", () => {
  // Le dossier de téléchargement, tel qu'il se comporte vraiment : une clé
  // par NOM. Deux écritures du même nom, et la première n'existe plus.
  const dossier = (dateien) => {
    const d = new Map();
    for (const [name, inhalt] of dateien) d.set(name, inhalt);
    return d;
  };

  it("aval — les deux DATEV du chantier arrivent ENTIERS, aucun n'écrase l'autre", () => {
    const modul = csvDatev(monatFakt(), SD, null);
    const grund = csvDatev(grundlage(), SD, null);
    // Les deux contenus DIFFÈRENT vraiment : c'est ce qui rend l'écrasement grave.
    expect(hatLohnart(modul, 2000)).toBe(true);    // la retenue, −6,98 €
    expect(hatLohnart(grund, 2000)).toBe(false);   // le brut seul
    expect(modul).not.toBe(grund);

    const d = dossier([
      [lohnDateiname("DATEV_Lohn", "monat", MONAT), modul],
      [lohnDateiname("DATEV_Lohn", "grundlage", MONAT), grund],
    ]);
    expect(d.size).toBe(2);
    // et chacun est retrouvable PAR SON NOM, avec son propre contenu
    expect(hatLohnart(d.get("Josan_DATEV_Lohn_2026-08.csv"), 2000)).toBe(true);
    expect(hatLohnart(d.get("Josan_DATEV_Lohn-Grundlage_2026-08.csv"), 2000)).toBe(false);
  });

  it("aval — ordre des clics inversé : le résultat est le MÊME", () => {
    // Sous l'ancien nommage, c'est ce test-ci qui décidait quel argent
    // survivait dans le dossier du Steuerberater.
    const modul = csvDatev(monatFakt(), SD, null);
    const grund = csvDatev(grundlage(), SD, null);
    const nM = lohnDateiname("DATEV_Lohn", "monat", MONAT);
    const nG = lohnDateiname("DATEV_Lohn", "grundlage", MONAT);
    const avant = dossier([[nM, modul], [nG, grund]]);
    const apres = dossier([[nG, grund], [nM, modul]]);
    expect([...apres.keys()].sort()).toEqual([...avant.keys()].sort());
    expect(apres.get(nM)).toBe(avant.get(nM));
    expect(apres.get(nG)).toBe(avant.get(nG));
  });

  it("aval — le CSV mensuel des deux mêmes écrans coexiste aussi", () => {
    const modul = csvMonat(monatFakt(), SD, null);
    const grund = csvMonat(grundlage(), SD, null);
    const d = dossier([
      [lohnDateiname("Lohn", "monat", MONAT), modul],
      [lohnDateiname("Lohn", "grundlage", MONAT), grund],
    ]);
    expect(d.size).toBe(2);
  });

  it("amont — le nom suit la PORTÉE, pas le hasard : le fichier nommé « Grundlage » est bien celui qui n'a pas de retenue", () => {
    const paires = [
      [lohnDateiname("DATEV_Lohn", "monat", MONAT), csvDatev(monatFakt(), SD, null)],
      [lohnDateiname("DATEV_Lohn", "grundlage", MONAT), csvDatev(grundlage(), SD, null)],
    ];
    for (const [name, inhalt] of paires) {
      // La règle, dans les deux sens : « -Grundlage » dans le nom ⇔ aucune
      // ligne de retenue dans le fichier.
      expect(hatLohnart(inhalt, 2000)).toBe(!name.includes("-Grundlage"));
    }
  });

  it("amont+aval — les TROIS portes du mois (chantier ×2 + bureau) coexistent", () => {
    const d = dossier([
      [lohnDateiname("DATEV_Lohn", "monat", MONAT), csvDatev(monatFakt(), SD, null)],
      [lohnDateiname("DATEV_Lohn", "grundlage", MONAT), csvDatev(grundlage(), SD, null)],
      [lohnDateiname("DATEV", "buero", MONAT), bueroCsvDatev(bueroFakt(), SD, MONAT, null)],
    ]);
    expect(d.size).toBe(3);
    // Le fait du bureau est un fait DISTINCT (Lohnart 1010, n°143) et il
    // arrive intact — il ne partage plus rien avec le chantier, pas même
    // l'accident d'un nom.
    expect(hatLohnart(d.get("DATEV-Buero-2026-08.csv"), 1010)).toBe(true);
    expect(hatLohnart(d.get("DATEV-Buero-2026-08.csv"), 1000)).toBe(false);
    // 03.09.2026 (vague des 42) — la ligne « 1000;Grundlohn;0.00;0.00 » ne
    // s ecrit plus quand le mois n a NI Einsatz, NI heure, NI euro de base.
    // Ce sol est exactement ce cas : aucun Einsatz, un seul conge paye. Le fait
    // du chantier n a pas disparu — il sort sous la Lohnart de sa categorie
    // payee — et il reste etranger au bureau, ce que ce banc mesure.
    expect(hatLohnart(d.get("Josan_DATEV_Lohn_2026-08.csv"), 1000)).toBe(false);
    expect(d.get("Josan_DATEV_Lohn_2026-08.csv")).toContain("5301;");   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    expect(hatLohnart(d.get("Josan_DATEV_Lohn_2026-08.csv"), 1010)).toBe(false);
  });

  it("un autre mois ne se mélange pas non plus : le mois reste dans le nom", () => {
    const noms = new Set([
      lohnDateiname("DATEV_Lohn", "monat", "2026-08"),
      lohnDateiname("DATEV_Lohn", "monat", "2026-09"),
      lohnDateiname("DATEV_Lohn", "grundlage", "2026-08"),
      lohnDateiname("DATEV_Lohn", "grundlage", "2026-09"),
    ]);
    expect(noms.size).toBe(4);
  });
});

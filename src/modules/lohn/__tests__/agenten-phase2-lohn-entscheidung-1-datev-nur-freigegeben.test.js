// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  05.09.2026 · DÉCISION 1 (les 26 du matin) — LE DATEV NE SORT QUE CE QUI
//  EST FREIGEGEBEN, ET LE FICHIER LE DIT.
//
//  LA DÉCISION, mot pour mot (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md,
//  A/1, sur S24/S30) : « Filtrer sur la Freigabe : une ligne non freigegeben
//  ne sort pas, et le fichier le dit. (reco) ».
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/24.fix.json, `offen` ①) : « `csvDatev(resA,
//  sd, abschlussSatz)` (LohnBereich.jsx l.433, appelé par le bouton DATEV
//  l.414) exporte TOUTES les lignes de `resA.rows` — il ne lit ni
//  `state:lohnfreigabe`, ni `lohnSperren`, ni les Klärungen ouvertes. Un homme
//  au Schein périmé, dont la Freigabe vient d'être refusée, sort quand même
//  dans le fichier du Steuerberater. » Le cahier S24 attend le compte inverse :
//  « aucune ligne produite tant que le cadenas tient — 0 ligne à 09 h 06,
//  1 ligne à 11 h 52 ».
//
//  CE QUE CE BANC GARDE, et pourquoi chaque cellule :
//   ① le fichier d'un homme SANS Freigabe est vide de ses lignes — les trois
//     Lohnarten (1000, 8100, 2000) partent ensemble ou pas du tout ;
//   ② l'homme libéré sort, entier, au centime : le filtre ne touche à AUCUN
//     montant, il choisit des lignes ;
//   ③ le fichier DIT ce qu'il ne porte pas (`FreigabeGeprueft`, `OhneFreigabe`)
//     — sans quoi le Steuerberater booke un mois court sans le voir, la faute
//     exacte que le n°231 a corrigée dans l'autre sens ;
//   ④ sans question posée, RIEN ne change : c'est la clause qui laisse verts
//     les six bancs qui appellent `datevZeilen` nue, et les portes legacy ;
//   ⑤ un fichier ENTIÈREMENT retenu garde son en-tête et ses deux colonnes de
//     Freigabe : « 0 ligne » doit rester un fichier lisible, pas un vide muet.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { datevZeilen, csvDatev, freigabeAuswahl, freigabeFelder,
  FREIGABE_SPALTEN } from "../logic.js";

const MONAT = "2026-09";

// Deux hommes, deux situations. Les montants sont ceux d'une Schicht de nuit
// ordinaire : ce banc ne juge pas l'arithmétique (n°230 s'en charge), il juge
// QUI descend dans le fichier.
const RES = () => ({
  monat: MONAT,
  rows: [
    { name: "Uwe Pfaff", count: 4, netMin: 1560, grund: 351, zuschlagSum: 37.6,
      katBetrag: 0, katJe: {},
      zuschlaege: { nz: { name: "Nachtzuschlag", h: 8, eur: 37.6, lohnart: 8100 } },
      brutto: 388.6, abzuege: 15.8, auszahlung: 372.8, rundung: 0 },
    { name: "Sabine Krug", count: 2, netMin: 780, grund: 175.5, zuschlagSum: 18.8,
      katBetrag: 0, katJe: {},
      zuschlaege: { nz: { name: "Nachtzuschlag", h: 4, eur: 18.8, lohnart: 8100 } },
      brutto: 194.3, abzuege: 0, auszahlung: 194.3, rundung: 0 },
  ],
  summe: { mitarbeiter: 2, count: 6, netMin: 2340, grund: 526.5, zuschlagSum: 56.4,
    katBetrag: 0, brutto: 582.9, abzuege: 15.8, auszahlung: 567.1, rundung: 0 },
});

const SD = { mitarbeiter: [
  { name: "Uwe Pfaff", personalnr: "P-77", steuerklasse: "1" },
  { name: "Sabine Krug", personalnr: "P-78", steuerklasse: "3" },
] };

/** La question que l'écran apporte : seul Pfaff est libéré. */
const NUR_PFAFF = (name) => name === "Uwe Pfaff";

const kopf = (csv) => csv.trim().split(/\r?\n/)[0].split(";");
const zeilen = (csv) => csv.trim().split(/\r?\n/).slice(1).map((l) => l.split(";"));
const spalte = (csv, name) => {
  const i = kopf(csv).indexOf(name);
  return zeilen(csv).map((z) => z[i]);
};

describe("Décision 1 · le DATEV ne sort que ce qui est freigegeben", () => {
  it("① l'homme SANS Freigabe n'a plus une seule ligne dans le fichier", () => {
    const z = datevZeilen(RES(), SD, { istFrei: NUR_PFAFF });
    expect(z.filter((x) => x.name === "Sabine Krug"),
      "la ligne non libérée partait quand même chez le Steuerberater").toHaveLength(0);
    // Et elles partaient TOUTES : Grundlohn, Zuschlag, retenue.
    const ohne = datevZeilen(RES(), SD).filter((x) => x.name === "Sabine Krug");
    expect(ohne.map((x) => x.lohnart).sort((a, b) => a - b),
      "témoin : sans la question, les deux Lohnarten de Krug sortaient").toEqual([1000, 8100]);
  });

  it("② l'homme libéré sort ENTIER, au centime — le filtre ne touche aucun montant", () => {
    const mit = datevZeilen(RES(), SD, { istFrei: NUR_PFAFF }).filter((x) => x.name === "Uwe Pfaff");
    const ohne = datevZeilen(RES(), SD).filter((x) => x.name === "Uwe Pfaff");
    expect(mit, "le tri a changé les lignes de celui qui reste").toEqual(ohne);
    expect(mit.find((x) => x.lohnart === 1000).betrag).toBe(351);
    expect(mit.find((x) => x.lohnart === 8100).betrag).toBe(37.6);
    expect(mit.find((x) => x.lohnart === 2000).betrag, "la retenue reste NÉGATIVE (n°113)").toBe(-15.8);
  });

  it("③ ET LE FICHIER LE DIT — deux colonnes nomment la question et le compte", () => {
    const csv = csvDatev(RES(), SD, null, { istFrei: NUR_PFAFF });
    for (const s of FREIGABE_SPALTEN.split(";"))
      expect(kopf(csv), `la colonne ${s} manque à l'en-tête`).toContain(s);
    expect(spalte(csv, "FreigabeGeprueft").every((v) => v === "ja"),
      "chaque ligne doit porter le témoin, un fichier se coupe en fragments").toBe(true);
    expect(spalte(csv, "OhneFreigabe").every((v) => v === "1"),
      "le fichier ne disait pas combien d'hommes il laissait dehors").toBe(true);
    expect(spalte(csv, "Name").every((v) => v === "Uwe Pfaff"),
      "un nom non libéré est descendu dans le fichier").toBe(true);
  });

  it("④ SANS question posée, le fichier est celui d'avant — À L'OCTET PRÈS", () => {
    const avant = datevZeilen(RES(), SD);
    expect(avant, "un appelant nu a changé de comportement").toHaveLength(5);
    const csv = csvDatev(RES(), SD, null);
    // Les colonnes de Freigabe n'apparaissent PAS : une colonne toujours
    // présente et vide se lirait « j'ai vérifié, personne ne manque » aussi
    // bien que « je n'ai pas regardé ». Leur absence ne dit qu'une chose.
    for (const s of FREIGABE_SPALTEN.split(";"))
      expect(kopf(csv), `${s} s'invite dans un fichier non filtré`).not.toContain(s);
    // Et les cinq colonnes du n°231 restent les CINQ DERNIÈRES — c'est ce que
    // le banc n231 exige, « pour qu'un lecteur positionnel garde ses colonnes ».
    expect(kopf(csv).slice(-5)).toEqual(["MonatStatus", "MonatAbschlussBrutto",
      "MonatAbweichung", "MonatAbschlussAuszahlung", "MonatAbweichungAuszahlung"]);
    // La paire de champs, elle, existe et reste honnête : vide, jamais zéro.
    expect(freigabeFelder(freigabeAuswahl(RES(), null))).toBe(";");
  });

  it("⑤ personne de libéré = un fichier À EN-TÊTE SEUL, qui dit pourquoi il est vide", () => {
    // C'est l'état de la maison au lendemain de la décision : la porte de
    // Freigabe est née le 04.09, aucun des 66 n'a encore de ligne
    // (24.fix.json). Le fichier doit rester LISIBLE, et se dénoncer.
    const csv = csvDatev(RES(), SD, null, { istFrei: () => false });
    expect(zeilen(csv), "des lignes sont sorties sans Freigabe").toHaveLength(0);
    expect(kopf(csv), "l'en-tête a disparu avec les lignes").toContain("Lohnart");
    const auswahl = freigabeAuswahl(RES(), () => false);
    expect(auswahl.ohneFreigabe).toEqual(["Uwe Pfaff", "Sabine Krug"]);
    expect(freigabeFelder(auswahl)).toBe("ja;2");
  });

  it("⑥ L'ÉCRAN NOMME LE COMPTE AVANT DE PARTIR — un fichier vide ne s'en va pas en silence", () => {
    // Le tri vit à la porte ; c'est l'écran qui apporte la question et qui
    // doit la POSER à voix haute (frage(), okLabel — règle de la maison).
    const SRC = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    const bloc = SRC.slice(SRC.indexOf("const datev = async"), SRC.indexOf("const lohnKopf"));
    expect(bloc, "le bouton DATEV n'apporte plus la question de la Freigabe").toContain("freigabeAuswahl");
    expect(bloc, "l'écran part sans prévenir de ce qui reste dehors").toContain("frage(");
    expect(bloc, "la question n'a pas d'intitulé de bouton (règle okLabel)").toContain("okLabel");
    expect(bloc, "csvDatev repart sans la question").toMatch(/csvDatev\([^)]*istFrei[^)]*\)/);
  });
});

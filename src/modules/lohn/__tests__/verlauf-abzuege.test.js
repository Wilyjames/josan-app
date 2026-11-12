// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  11.08 · n°73 — LES ABZÜGE DANS LE MODULE LOHN, PAS AILLEURS.
//
//  le propriétaire, en trois temps :
//    « on doit voir les Abzüge là concrètement … qu'on voie le montant SANS
//      Abzüge, après le montant AVEC Abzüge … sehr sehr wichtig »
//    « nn ça ne doit pas être là-bas — ça doit être toujours dans le module
//      Lohn »
//    « enlève ça du protokol global »
//
//  J'avais d'abord écrit les deux montants dans le Verlauf GLOBAL. Mauvais
//  endroit : le Protokoll dit QUI a fait QUOI, pas ce que quelqu'un touche.
//  Ils vivent maintenant dans le Mitarbeiter-Verlauf du module Lohn, à côté
//  des heures qui produisent le Brutto.
//
//  `maVerlauf` reste PURE : les retenues lui sont FOURNIES (elles vivent chez
//  les Anträge et le Kraftstoff). Rien de fourni → aucune retenue inventée.
// ============================================================
import { describe, it, expect } from "vitest";
import { maVerlauf, csvVerlauf } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";

const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "FINALTEST-MA-01", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});
const KONFIG = { nurBestaetigt: false };

/** Deux Einsätze : un en août, un en septembre. 7:30 à 18 €/h = 135 €. */
const einsaetze = [
  { id: "e1", name: "FINALTEST-MA-01", date: "2026-08-11", von: "07:00", bis: "15:00",
    net: 450, funktion: "100 SI", baustelle: "BAU-001", wirk: statusWirkung("") },
  { id: "e2", name: "FINALTEST-MA-01", date: "2026-09-08", von: "07:00", bis: "15:00",
    net: 450, funktion: "100 SI", baustelle: "BAU-001", wirk: statusWirkung("") },
];

const lauf = (abzuegeJeKey, periode = "monat") => maVerlauf({
  einsaetze, sd, konfig: KONFIG, name: "FINALTEST-MA-01", periode, abzuegeJeKey });

describe("n°73 · le Verlauf du Lohn montre les deux montants", () => {
  it("① sans retenue, la Auszahlung égale le Brutto", () => {
    const v = lauf(null);
    expect(v.rows[0].brutto).toBe(135);
    expect(v.rows[0].abzuege).toBe(0);
    expect(v.rows[0].auszahlung).toBe(135);
  });

  it("② une retenue du mois se retire de CE mois — et de lui seul", () => {
    const v = lauf((key) => (key === "2026-08" ? 50 : 0));
    const aout = v.rows.find((r) => r.key === "2026-08");
    const sept = v.rows.find((r) => r.key === "2026-09");
    expect(aout.abzuege).toBe(50);
    expect(aout.auszahlung).toBe(85);
    expect(sept.abzuege, "septembre n'a rien à payer pour août").toBe(0);
    expect(sept.auszahlung).toBe(135);
  });

  it("③ le Brutto ne bouge jamais — les deux montants coexistent", () => {
    const v = lauf((key) => (key === "2026-08" ? 50 : 0));
    expect(v.rows.find((r) => r.key === "2026-08").brutto,
      "on ne cache pas le montant général").toBe(135);
  });

  it("④ la Summe porte les deux totaux", () => {
    const v = lauf((key) => (key === "2026-08" ? 50 : 0));
    expect(v.summe.brutto).toBe(270);
    expect(v.summe.abzuege).toBe(50);
    expect(v.summe.auszahlung).toBe(220);
    expect(v.summe.brutto - v.summe.abzuege).toBe(v.summe.auszahlung);
  });

  it("⑤ à l'ANNÉE, les retenues des mois s'additionnent", () => {
    const proMonat = { "2026-08": 50, "2026-09": 20 };
    const v = maVerlauf({ einsaetze, sd, konfig: KONFIG, name: "FINALTEST-MA-01",
      periode: "jahr",
      abzuegeJeKey: (key) => (key === "2026"
        ? Object.values(proMonat).reduce((s, x) => s + x, 0) : 0) });
    expect(v.rows).toHaveLength(1);
    expect(v.rows[0].abzuege).toBe(70);
    expect(v.rows[0].auszahlung).toBe(200);
  });

  it("⑥ le défaut, reproduit : sans la règle, le Verlauf ne parlait que du Brutto", () => {
    const v = lauf(null);
    // Avant, ces deux champs n'existaient simplement pas.
    expect(v.rows[0]).toHaveProperty("abzuege");
    expect(v.rows[0]).toHaveProperty("auszahlung");
    expect(v.summe).toHaveProperty("auszahlung");
  });

  it("⑦ la fonction reste PURE : elle n'invente aucune retenue", () => {
    const v = maVerlauf({ einsaetze, sd, konfig: KONFIG, name: "FINALTEST-MA-01" });
    expect(v.summe.abzuege).toBe(0);
    expect(v.summe.auszahlung).toBe(v.summe.brutto);
  });

  it("⑧ les deux montants s'arrondissent au cent, et restent cohérents", () => {
    // Une retenue au millième ne doit pas produire deux montants qui se
    // contredisent : affichés côte à côte, leur écart DOIT valoir la retenue.
    const v = lauf((key) => (key === "2026-08" ? 33.335 : 0));
    const r = v.rows.find((x) => x.key === "2026-08");
    expect(r.abzuege, "arrondi au cent").toBe(33.34);
    expect(r.auszahlung).toBe(101.66);
    expect(Math.round((r.brutto - r.auszahlung) * 100) / 100).toBe(r.abzuege);
  });
});

// ============================================================
//  L'EXPORT DOIT DIRE LA MÊME CHOSE QUE L'ÉCRAN.
//
//  En ajoutant les deux colonnes au CSV, j'ai d'abord modifié les LIGNES sans
//  que l'en-tête ne suive : sept titres pour neuf valeurs. Le banc était vert,
//  et le fichier illisible — le Steuerberater aurait lu « Brutto » au-dessus
//  d'un montant de retenue.
//
//  *Un tableau dont l'en-tête ment sur ses colonnes est pire qu'un tableau
//  sans en-tête.* On compte donc les deux, et on les compare.
// ============================================================
describe("le CSV du Verlaufs porte les deux montants, et son en-tête les nomme", () => {
  const v = maVerlauf({ einsaetze, sd, konfig: KONFIG, name: "FINALTEST-MA-01",
    periode: "monat", abzuegeJeKey: (k) => (k === "2026-08" ? 50 : 0) });

  it("① l'en-tête annonce Abzuege et Auszahlung", () => {
    const kopf = csvVerlauf(v).split(/\r?\n/)[0];
    expect(kopf).toContain("Abzuege");
    expect(kopf).toContain("Auszahlung");
  });

  it("② autant de colonnes à l'en-tête que dans CHAQUE ligne", () => {
    const zeilen = csvVerlauf(v).trim().split(/\r?\n/);
    const n = zeilen[0].split(";").length;
    for (const z of zeilen.slice(1))
      expect(z.split(";").length, z).toBe(n);
  });

  it("③ les montants exportés sont ceux de l'écran", () => {
    const zeilen = csvVerlauf(v).trim().split(/\r?\n/);
    const aout = zeilen.find((z) => z.includes("August"));
    expect(aout).toContain("135,00;50,00;85,00");
  });
});

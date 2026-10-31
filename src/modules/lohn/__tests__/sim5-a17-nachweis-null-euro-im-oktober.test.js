// ============================================================
//  23.10.2026 · SIM5 lot A — POURQUOI LE NACHWEIS D'OCTOBRE VAUT 0,00 €,
//  ET COMMENT L'ÉCRAN LE DIT DÉJÀ.
//
//  Le créneau Lohn (9982955d7, connexion 02:03:58–02:04:30 UTC sur le build
//  index-6_SYAMZ3.js du train 2) a lu `Lohnkosten-Gesamt = 0,00 €` pour les
//  CINQ sujets sur /lohnauto, mois 2026-10, contre un recalcul indépendant de
//  144,00 à 184,00 €. Lohn n'a PAS posé l'écart, et il a eu raison : son propre
//  rapport dit que le contenu brut de l'unique ligne journalière (Std.,
//  Baustelle) n'a pas été conservé — or c'est précisément l'entrée qui tranche.
//
//  Ce banc ne fabrique donc pas une fixture « de la forme supposée ». Il mesure
//  CE QUE LE CODE EXIGE pour payer une heure, et il rend les quatre résultats
//  possibles distinguables. L'oracle est lu TEL QUEL
//  (docs/.../SOLL-RECALCUL.json), jamais régénéré.
//
//  LE POINT DE PAIE, mot pour mot — `nachweis.js` l.484-490 :
//
//      for (const z of zeilen) {
//        if (z.art !== "einsatz") continue;
//        const h = (z.netMin || 0) / 60;
//        const hk = herkunftVon(z.als, z.datum);
//        einsatzLohnExakt += h * hk.satz;
//
//  Trois entrées, et AUCUNE porte de confirmation : une ligne visible qui porte
//  des minutes nettes et un taux PAIE. Un zéro ne peut donc venir que de
//  l'absence de l'une des trois.
//
//  CE QUE LA FIXTURE DIT DU MOIS — paket/03-FIXTURE-5-MA.json :
//    · `calendar.financial_month` = "2026-11", gelé (« résoudre une fois,
//      geler, ne pas modifier l'horloge ») ;
//    · les CINQ `financial_shifts` sont datées des 02, 03 et 04 NOVEMBRE ;
//    · la formation M03 (05.11), le Büro M05 (06.11) et l'extension C (05.11)
//      aussi ;
//    · les seules lignes d'OCTOBRE sont les cinq missions `DAY-*` du 21.10, et
//      chacune porte `"not_in_financial_ledger": true`. Le checkpoint DAY0 le
//      répète : « ne fait pas partie du total FIN ».
//
//  Les 144–184 € viennent de SHIFT-GROSS-M01..M05 au checkpoint BASE, dont la
//  fixture dit qu'il est « 5 missions FIN, formation M03 et Büro M05 » — donc
//  novembre. Comparer cet oracle à un écran d'octobre compare deux mois.
//
//  (Deux nuances de la même famille, dites pour qu'on ne les redécouvre pas :
//   le total MENSUEL d'un Nachweis est MONTH-GROSS, pas SHIFT-GROSS — pour M03
//   il vaut 244,00 € (168,00 + 76,00 d'UP) et pour M05 264,00 € (184,00 + 80,00
//   de Büro). Les 144–184 € sont donc la bonne grandeur pour M01, M02 et M04
//   seulement.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";

const RACINE = new URL("../../../../docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/", import.meta.url);
const ORACLE = JSON.parse(readFileSync(new URL("SOLL-RECALCUL.json", RACINE), "utf8"));
const FIXTURE = JSON.parse(readFileSync(new URL("paket/03-FIXTURE-5-MA.json", RACINE), "utf8"));
const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");

/** L'oracle, lu tel quel — aucune valeur recalculée ici. */
const soll = (id, checkpoint = "BASE") => {
  const l = (ORACLE.lignes || []).find((x) => x.id === id && x.checkpoint === checkpoint);
  if (!l) throw new Error("ligne d'oracle absente : " + id + " @ " + checkpoint);
  return l.soll_contrat;   // centimes
};

const M01 = FIXTURE.employees.find((e) => e.id === "M01");
const FIN_M01 = FIXTURE.financial_shifts.find((s) => s.employee === "M01");
const DAY_M01 = FIXTURE.day_shifts.find((s) => s.employee === "M01");

// Le barème de la maison : Grundlohn de la fiche + Zusatz du code de fonction.
// 20,00 €/h + 2,00 € (150 SA) = 22,00 €/h, soit exactement les
// `expected_rate_cents: 2200` que la fixture attend pour M01.
const sdComplet = normSd({
  mitarbeiter: [{ id: "m1", name: "Alice Muster", vertrag: "vollzeit" }],
  loehne: { m1: { std: M01.grundlohn_cents / 100 } }, azkAuszahlung: { abbauBezahlt: false },   // B-13 (K1E-17) : diese Bank misst nicht das AZK-Geld — der Abbau-Schalter (Standard EIN ab 01.11.2026) ist hier aus, damit ihre Zahl bleibt ; die Wechselwirkung hält b13-azk-auszahlung-einstellungen
  funktionsZusaetze: { 150: M01.function_bonus_cents / 100 },
});
// Le MÊME jeu, Grundlohn retiré — rien d'autre ne change.
const sdSansSatz = normSd({
  mitarbeiter: [{ id: "m1", name: "Alice Muster", vertrag: "vollzeit" }],
  loehne: {},
  funktionsZusaetze: { 150: M01.function_bonus_cents / 100 },
});

/** Un Einsatz au format que `nachweisMonat` attend, daté par son lundi. */
const einsatz = (iso, netMin) => {
  const d = new Date(iso + "T00:00:00.000Z");
  const tag = (d.getUTCDay() + 6) % 7;               // 0 = lundi
  const lundi = new Date(d); lundi.setUTCDate(d.getUTCDate() - tag);
  return {
    name: "Alice Muster", monday: lundi.toISOString(), tag,
    funktion: FIN_M01.function, von: FIN_M01.start, bis: FIN_M01.end,
    net: netMin, baustelle: "Baustelle A", anr: "A-1",
    wirk: statusWirkung(""), uhrzeit: FIN_M01.start + "-" + FIN_M01.end,
  };
};

const ct = (eur) => Math.round((eur || 0) * 100);

describe("SIM5 A17 · le 0,00 € d'octobre : calcul faux, ou mois vide ?", () => {
  it("⓿ la fixture gèle son mois financier en NOVEMBRE, et ses seules lignes d'octobre sont hors ledger", () => {
    expect(FIXTURE.calendar.financial_month, "le mois financier est gelé par la fixture").toBe("2026-11");
    for (const s of FIXTURE.financial_shifts)
      expect(s.date, s.id + " doit être en novembre").toMatch(/^2026-11-/);
    for (const s of FIXTURE.day_shifts) {
      expect(s.date, s.id + " est la ligne d'octobre").toMatch(/^2026-10-/);
      expect(s.not_in_financial_ledger, s.id + " est hors du total FIN, la fixture le dit").toBe(true);
    }
    // Donc : aucune ligne facturable en octobre. Ce n'est pas une donnée
    // perdue, c'est un mois sans écriture financière.
  });

  it("① LE CALCUL N'EST PAS FAUX — novembre, données complètes, l'euro tombe sur l'oracle au centime", () => {
    const n = nachweisMonat({
      monat: "2026-11", name: "Alice Muster", sd: sdComplet,
      einsaetze: [einsatz(FIN_M01.date, FIN_M01.net_minutes)],
    });
    // `grundlohn.satz` imprime le Grundlohn SEUL : le Zusatz du code voyage sur
    // sa propre ligne de fonction (`nachweis.js` l.508-512, R02). Le taux composé
    // que la fixture attend (2200) se retrouve donc dans l'EURO, pas dans ce champ.
    expect(ct(n.lohnkosten.grundlohn.satz), "le Grundlohn seul, tel qu'il s'imprime")
      .toBe(M01.grundlohn_cents);
    expect(n.lohnkosten.grundlohn.stunden, "8 h nettes").toBe(FIN_M01.net_minutes / 60);
    expect(ct(n.lohnkosten.gesamt), "SHIFT-GROSS-M01 de l'oracle, lu tel quel")
      .toBe(soll("SHIFT-GROSS-M01"));
    expect(ct(n.lohnkosten.gesamt)).toBe(FIN_M01.expected_gross_cents);
    // CALCUL FAUX est donc exclu : avec les trois entrées, le code rend
    // exactement les 176,00 € attendus.
  });

  it("② LE MÊME CALCUL, LE MÊME JEU, MAIS OCTOBRE : 0,00 € — et c'est exact", () => {
    const n = nachweisMonat({
      monat: "2026-10", name: "Alice Muster", sd: sdComplet,
      einsaetze: [einsatz(FIN_M01.date, FIN_M01.net_minutes)],
    });
    expect(ct(n.lohnkosten.gesamt), "aucune ligne facturable en octobre").toBe(0);
    expect(n.lohnkosten.grundlohn.stunden, "et aucune heure non plus").toBe(0);
  });

  it("③ HEURES PRÉSENTES, TAUX ABSENT : 0,00 € AUSSI — mais l'écran le dit", () => {
    const n = nachweisMonat({
      monat: "2026-11", name: "Alice Muster", sd: sdSansSatz,
      einsaetze: [einsatz(FIN_M01.date, FIN_M01.net_minutes)],
    });
    expect(n.lohnkosten.grundlohn.stunden, "les heures sont là").toBeGreaterThan(0);
    expect(ct(n.lohnkosten.gesamt), "et pourtant rien à payer").toBe(0);
    // n°138 : c'est EXACTEMENT la condition que le Stundenzettel surveille.
    expect(VUE, "la vue garde cette condition-là")
      .toMatch(/\{n\.lohnkosten\.grundlohn\.stunden > 0 && !n\.lohnkosten\.gesamt &&/);
  });

  it("④ LIGNE VISIBLE MAIS SANS HEURE, TAUX PRÉSENT : 0,00 € et l'écran se tait", () => {
    const n = nachweisMonat({
      monat: "2026-11", name: "Alice Muster", sd: sdComplet,
      einsaetze: [einsatz(FIN_M01.date, 0)],
    });
    expect(ct(n.lohnkosten.gesamt)).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden, "zéro heure : la condition du n°138 ne se lève pas").toBe(0);
  });

  it("⑤ LE DISCRIMINANT QUE LOHN PEUT LIRE EN UN COUP D'ŒIL", () => {
    // ③ contre ②/④ : les trois rendent 0,00 €, mais UN SEUL lève
    // l'avertissement du n°138, parce que sa condition exige `stunden > 0`.
    const avecHeures = nachweisMonat({ monat: "2026-11", name: "Alice Muster", sd: sdSansSatz,
      einsaetze: [einsatz(FIN_M01.date, FIN_M01.net_minutes)] });
    const sansHeures = nachweisMonat({ monat: "2026-10", name: "Alice Muster", sd: sdComplet,
      einsaetze: [einsatz(FIN_M01.date, FIN_M01.net_minutes)] });
    const leve = (n) => n.lohnkosten.grundlohn.stunden > 0 && !n.lohnkosten.gesamt;
    expect(leve(avecHeures), "taux manquant → la phrase s'affiche").toBe(true);
    expect(leve(sansHeures), "mois vide → la phrase ne s'affiche pas").toBe(false);
    // DONC, sur l'écran que Lohn a déjà sous les yeux :
    //  · 0,00 € AVEC « Kein Stundensatz hinterlegt … » → il manque un TAUX ;
    //  · 0,00 € SANS cette phrase, et la ligne journalière à 0 Std.  → le mois
    //    n'a aucune heure facturable, et le zéro est le résultat EXACT.
    // Lohn a rapporté les cinq sujets à 0,00 € sans mentionner cette phrase, et
    // la fixture met toutes les heures en novembre : c'est le second cas.
  });

  it("⑥ et la ligne d'octobre de la fixture est bien celle que Lohn a vue : une seule, hors ledger", () => {
    expect(DAY_M01.date).toBe("2026-10-21");
    expect(DAY_M01.not_in_financial_ledger).toBe(true);
    // Lohn : « Chacun des 5 sujets porte exactement 1 ligne journalière visible
    // sur son Nachweis d'octobre 2026 ». La fixture n'en prévoit qu'une, et elle
    // est hors du total FIN par construction.
    expect(FIXTURE.day_shifts.filter((s) => s.employee === "M01")).toHaveLength(1);
  });
});

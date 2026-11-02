// ============================================================
//  RETEST P0 · DÉFAUT n°275 — LE STUNDENZETTEL LISAIT LE PLAN,
//  LA PAIE PAYAIT LE RÉEL.
//
//  MESURÉ EN PRODUCTION le 19.08.2026 (build index-BpHsg73n.js), sur le MÊME
//  homme, le MÊME mois, la MÊME et UNIQUE Schicht — T4-MA-STORNO, 2026-08,
//  « Do 20.08.26 · P-TEST17-STORNO · 100 SI · geplant 07:00–15:00 » :
//
//      Durchführung ▸ Präsenz-Kontrolle .. Ist von 09:00 · Ist bis 13:00
//                                          (« mit Ist-Zeit: 1 »)
//      Lohn-Monat + Mitarbeiter-Verlauf .. NETTO H 4:00 ·  88,00 € brutto
//      Nachweis / Stundenzettel ......... Pause 0,5 · 7,5 h · 165,00 €
//                                          (112,50 € Grundlohn + 52,50 € SI)
//      AZK du même document ............. Iststunden 7,5 · Abbau 72,5
//                                          · « Ist 7,5 h unter Soll 80 h »
//
//  77,00 € d'écart entre la feuille d'heures que l'homme SIGNE et la ligne
//  envoyée au Steuerberater — et 3,5 h d'écart sur son compte-temps.
//
//  CAUSE — famille (ii), une valeur que personne ne lit. `logic.js#lohnEinsatz`
//  passe `ist[e.id]` à `lib/lohn.js#lohnVoll`, qui substitue les heures
//  réellement constatées dès que la Ist-Zeit est tranchée (`st === "ok"`).
//  `nachweis.js#nachweisMonat` n'avait AUCUN paramètre `ist` : il bâtissait
//  chaque ligne sur `e.von` / `e.bis` / `e.net` — le PLAN. Deux documents
//  officiels, deux durées, deux montants.
//
//  SOLL — DÉRIVÉ DE LA PRODUCTION ET DES RÈGLES, JAMAIS DE L'IMPLÉMENTATION :
//      Ist 09:00–13:00 = 240 min bruts ; Pausenregel (≥5 h → 30 min) ne mord
//      pas sous 5 h → pause 0 → 240 min nettes = 4,00 h.
//      Grundlohn 15,00 €/h (lu au Nachweis de décembre) + Zusatz 100 SI
//      7,00 €/h (lu à la ligne « 100 – SI » du même document) = 22,00 €/h.
//          4 × 15,00 = 60,00 €   ·   4 ×  7,00 = 28,00 €   →  88,00 €
//      exactement ce que la porte de paie verse déjà.
//      AZK : Soll 80 h, Ist 4 h → Abbau 76 → AZK NEU −76.
//
//  Invariants : MONEY (l'euro signé = l'euro versé) · TIME (une heure réelle a
//  une seule destination) · SINGLE_SOURCE (une durée, une autorité).
//
//  Les Zuschläge suivent la MÊME substitution : une Ist-Zeit qui sort de la
//  fenêtre de nuit ne doit plus produire de NZ. Le contre-témoin ci-dessous
//  (dimanche 18:00–02:00, réel 18:00–22:00) le prouve dans les deux sens.
// ============================================================
import { describe, it, expect } from "vitest";
import { statusWirkung, lohnVoll, istEinsatz, netMinutes } from "../../../lib/lohn.js";
import { nachweisMonat, azkJournalFuer, nachweisReihe } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { berechneLohnMonat, maVerlauf, maMonatDetail, lohnEinsatz, lohnZeitraum } from "../logic.js";

const MONDAY_KW34 = new Date(2026, 7, 17);          // lundi 17.08.2026
const DO_20_08 = new Date("2026-08-20T00:00:00");
const NAME = "P-N275-MA";

const EINSATZ = {
  id: "e275", name: NAME, date: DO_20_08, monday: MONDAY_KW34, tag: 3,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
  uhrzeit: "07:00-15:00", baustelle: "P-TEST17-STORNO", wirk: statusWirkung(""),
};
const IST = { e275: { st: "ok", von: "09:00", bis: "13:00" } };
const SD = {
  mitarbeiter: [{ id: "u275", name: NAME, vertrag: "teilzeit_80" }],
  loehne: { u275: { std: 15 } },
  funktionsZusaetze: { 100: 7 },
};
const EINSAETZE = [EINSATZ];
const MONAT = "2026-08";

// Les nombres de la production, nommés une fois.
const PLAN_STD = 7.5;
const PLAN_EUR = 165;
const IST_STD = 4;
const IST_EUR = 88;
const GRUNDLOHN_IST = 60;   // 4 × 15,00
const ZUSATZ_IST = 28;      // 4 ×  7,00
const SOLL_VERTRAG = 80;

describe("n275 UNIT — le Stundenzettel compte les heures RÉELLEMENT constatées", () => {
  it("la Pausenregel ne mord pas sous 5 h : 09:00–13:00 vaut 240 min nettes", () => {
    expect(netMinutes("09:00", "13:00")).toBe(240);
    expect(netMinutes("07:00", "15:00")).toBe(450);   // le plan, pour mémoire
  });

  it("`istEinsatz` EST l'autorité : le réel tranché remplace le plan, le reste ne bouge pas", () => {
    const ok = istEinsatz(EINSATZ, IST.e275);
    expect(ok.ist).toBe(true);
    expect(ok.e).toMatchObject({ von: "09:00", bis: "13:00", net: 240 });
    expect(ok.e.baustelle).toBe("P-TEST17-STORNO");   // rien d'autre n'est réécrit
    // …et les trois silences : pas de relevé, relevé non tranché, relevé vide.
    for (const rec of [undefined, null, { st: "offen", von: "09:00", bis: "13:00" },
      { st: "ok", von: "", bis: "" }, { st: "ok", von: "10:00", bis: "10:00" }]) {
      const r = istEinsatz(EINSATZ, rec);
      expect(r.ist).toBe(false);
      expect(r.e).toBe(EINSATZ);                      // le plan, intact
    }
  });

  it("LE DÉFAUT : la ligne du Nachweis disait 07:00–15:00 · 7,5 h · 165,00 €", () => {
    const sansIst = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(sansIst.zeilen[0]).toMatchObject({ von: "07:00", bis: "15:00", pause: 0.5, std: PLAN_STD });
    expect(sansIst.lohnkosten.gesamt).toBe(PLAN_EUR);
  });

  it("LA CORRECTION : avec la Ist-Zeit, le document dit 09:00–13:00 · 4 h · 88,00 €", () => {
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE, ist: IST });
    expect(n.zeilen).toHaveLength(1);
    expect(n.zeilen[0]).toMatchObject({ von: "09:00", bis: "13:00", pause: 0, std: IST_STD });
    expect(n.lohnkosten.grundlohn).toMatchObject({ stunden: IST_STD, satz: 15, summe: GRUNDLOHN_IST });
    expect(n.lohnkosten.funktionen["100"]).toMatchObject({ stunden: IST_STD, zusatz: 7, summe: ZUSATZ_IST });
    expect(n.lohnkosten.stdUndZulagen).toBe(IST_EUR);
    expect(n.lohnkosten.gesamt).toBe(IST_EUR);
    expect(n.lohnkosten.gesamt).not.toBe(PLAN_EUR);
  });

  it("l'en-tête, le damier et les contrôles du gabarit suivent la MÊME durée", () => {
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE, ist: IST });
    expect(n.kopf.grundlohnStunden).toBe(IST_STD);
    // 05.09.2026 · BEFUND LNS-N01 — la troisième case de l'en-tête recopiait la
    // première. Elle porte désormais son propre total (docs/VORLAGE-NACHWEIS.md
    // §5 : Grundlohn-Stunden + Zus.-Stunden). Les 4 h réelles sont à Zulage —
    // code 100, Funktionszusatz 7 €/h — donc elles comptent des deux côtés.
    // 28.10.2026 · Inhaber : les Zulage-Stunden n'entrent plus dans Ges. Lohn
    // (heures payées) — elles gardent leur case, la durée réelle reste la même.
    expect(n.kopf.zusLohnkStunden).toBe(IST_STD);
    expect(n.kopf.gesLohnStunden).toBe(IST_STD);
    expect(n.zaehler.funktionen["100"]).toBe(IST_STD);
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);   // contrôle n°1 du décodage
    expect(n.kontrollen.azkKette).toBe(true);              // contrôle n°3
  });

  it("le compte-temps du MÊME document juge sur le réel : Ist 4 h → Abbau 76 → AZK NEU −76", () => {
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE, ist: IST });
    expect(n.azk).toMatchObject({ soll: SOLL_VERTRAG, ist: IST_STD, abbau: 76, neu: -76 });
    // ce que la production affichait : 7,5 → 72,5 → −72,5
    const sansIst = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(sansIst.azk).toMatchObject({ ist: PLAN_STD, abbau: 72.5, neu: -72.5 });
  });

  it("CONTRE-TÉMOIN — les Zuschläge se comptent aussi sur le réel, pas sur la fenêtre prévue", () => {
    // Dimanche 23.08.2026, prévu 18:00–02:00 (nuit 22:00–02:00 = NZ), réellement
    // 18:00–22:00 : 240 min bruts, pause 0 → 4 h nettes, PLUS AUCUNE heure de
    // nuit, et le dimanche court sur les 4 h. SZ = 4 h, NZ = 0.
    const so = { ...EINSATZ, id: "e275b", date: new Date("2026-08-23T00:00:00"), tag: 6,
      von: "18:00", bis: "02:00", net: 450, uhrzeit: "18:00-02:00" };
    const reel = { e275b: { st: "ok", von: "18:00", bis: "22:00" } };
    const avant = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: [so] });
    expect(avant.zeilen[0].nz).toBeGreaterThan(0);
    const apres = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: [so], ist: reel });
    expect(apres.zeilen[0]).toMatchObject({ von: "18:00", bis: "22:00", std: 4, nz: 0 });
    expect(apres.zeilen[0].sz).toBeCloseTo(4, 10);
    expect(apres.lohnkosten.zuschlaege.nz.summe).toBe(0);
    // …et la paie dit exactement la même chose sur la même Schicht.
    const paie = berechneLohnMonat({ einsaetze: [so], sd: SD, konfig: {}, ist: reel, monat: MONAT });
    expect(apres.lohnkosten.stdUndZulagen).toBe(paie.rows[0].brutto);
  });
});

describe("n275 KETTE — la feuille d'heures signée et la ligne versée disent LE MÊME nombre", () => {
  const paie = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: {}, ist: IST, monat: MONAT });
  const row = paie.rows.find((r) => r.name === NAME);
  const nw = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE, ist: IST });

  it("AMONT — le constat de Durchführung entre par lohnVoll et ressort identique aux deux portes", () => {
    const L = lohnVoll(SD, EINSATZ, DO_20_08, IST.e275);
    expect(L).toMatchObject({ ist: true, net: 240, von: "09:00", bis: "13:00", rate: 22 });
    expect(L.total).toBeCloseTo(IST_EUR, 10);
    // la porte de paie a toujours été juste — c'est la mesure de production
    expect(row.netMin).toBe(240);
    expect(row.einsatzStd).toBe(IST_STD);
    expect(row.brutto).toBe(IST_EUR);
    expect(row.istCount).toBe(1);
  });

  it("LA COMPARAISON QUI A ÉCHOUÉ EN PRODUCTION : 165,00 € contre 88,00 €", () => {
    expect(nw.lohnkosten.stdUndZulagen).toBe(row.brutto);
    expect(nw.lohnkosten.stdUndZulagen).toBe(IST_EUR);
    expect(nw.kopf.grundlohnStunden).toBe(row.einsatzStd);
  });

  it("AVAL — le gabarit imprimé (Vorlage) reçoit les heures réelles, pas le plan", () => {
    const v = nachweisVorlageDaten(nw);
    // Le gabarit peint des CELLULES : [Tag, Datum, als, von, bis, Pause, Std., …]
    const i = v.tabelle.spalten;
    const ligne = v.tabelle.zeilen.find((z) => String(z[1]).startsWith("20.08"));
    expect(ligne[i.indexOf("von")]).toBe("09:00");
    expect(ligne[i.indexOf("bis")]).toBe("13:00");
    expect(ligne[i.indexOf("Std.")]).toBe(IST_STD);
    expect(ligne[i.indexOf("Pause")]).toBe(0);
    expect(v.tabelle.gesamt[i.indexOf("Std.")]).toBe(IST_STD);
    expect(v.kopf.zaehlerRechts.find((z) => z.label === "Grundlohn").wert).toBe(IST_STD);
    // …et le panneau Lohnkosten du gabarit, la ligne qui porte l'euro
    expect(v.lohnkosten.gesamt).toBe(IST_EUR);
    expect(v.azk).toMatchObject({ ist: IST_STD, abbau: 76, neu: -76 });
  });

  it("AVAL — le journal AZK cite le réel dans son motif et dans son solde", () => {
    const j = azkJournalFuer({ name: NAME, sd: SD, einsaetze: EINSAETZE, ist: IST,
      maId: "u275", bisMonat: MONAT });
    const mouvement = j.find((x) => x.monat === MONAT);
    expect(mouvement).toMatchObject({ art: "abbau", stunden: 76, danach: -76 });
    expect(mouvement.grund).toBe("Ist 4 h unter Soll 80 h (Vertrag)");
    expect(mouvement.grund).not.toContain("7,5");
  });

  it("AVAL — la série PDF d'un Mitarbeiter (Bloc 29) porte la même durée", () => {
    const serie = nachweisReihe({ name: NAME, sd: SD, einsaetze: EINSAETZE, ist: IST,
      maId: "u275", monate: [MONAT] });
    expect(serie).toHaveLength(1);
    expect(serie[0].zeilen[0]).toMatchObject({ von: "09:00", bis: "13:00", std: IST_STD });
    expect(serie[0].lohnkosten.gesamt).toBe(IST_EUR);
  });

  it("BALAYAGE DE FAMILLE — la PLAGE affichée suit l'euro : plus de « 07:00-15:00 · 4:00 »", () => {
    // Mesuré en production le 19.08 sur le MONATS-DETAIL du Mitarbeiter-Verlauf,
    // APRÈS le premier correctif : « 07:00-15:00 · 4:00 · 22,00 € · 88,00 € ».
    // La durée et l'argent étaient justes, la plage restait celle du plan —
    // 07:00–15:00 ne fait pas 4 h. Leçon n°195, deuxième occurrence.
    const L = lohnEinsatz(SD, {}, EINSATZ, IST.e275);
    expect(L).toMatchObject({ ist: true, von: "09:00", bis: "13:00", netMin: 240 });
    expect(lohnZeitraum(EINSATZ, L)).toBe("09:00-13:00");
    // …et sans relevé, l'écran garde MOT POUR MOT la graphie de la Schicht
    const sansIst = lohnEinsatz(SD, {}, EINSATZ);
    expect(sansIst.ist).toBe(false);
    expect(lohnZeitraum(EINSATZ, sansIst)).toBe("07:00-15:00");
    expect(lohnZeitraum({ uhrzeit: "07:00 - 15:00" }, { ist: false })).toBe("07:00 - 15:00");
    expect(lohnZeitraum(null, null)).toBe("");
    // la ligne que les deux écrans du module peignent vient de `maMonatDetail`
    const det = maMonatDetail({ einsaetze: EINSAETZE, sd: SD, konfig: {}, ist: IST, name: NAME, monat: MONAT });
    expect(lohnZeitraum(det[0], det[0].L)).toBe("09:00-13:00");
    expect(det[0].L.netMin).toBe(240);
  });

  it("le Mitarbeiter-Verlauf, troisième surface du même fait, reste d'accord avec les deux", () => {
    const vm = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: {}, ist: IST, name: NAME, periode: "monat" });
    expect(vm.rows[0].brutto).toBe(IST_EUR);
    expect(vm.rows[0].brutto).toBe(nw.lohnkosten.stdUndZulagen);
  });

  it("NON-RÉGRESSION — sans Ist-Zeit, RIEN ne change : le plan reste le plan aux deux portes", () => {
    const p = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: {}, monat: MONAT });
    const n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(p.rows[0].brutto).toBe(PLAN_EUR);
    expect(n.lohnkosten.stdUndZulagen).toBe(PLAN_EUR);
    expect(n.zeilen[0]).toMatchObject({ von: "07:00", bis: "15:00", std: PLAN_STD });
    // …et un relevé qui concerne une AUTRE Schicht ne déteint pas sur celle-ci
    const n2 = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE,
      ist: { autre: { st: "ok", von: "09:00", bis: "13:00" } } });
    expect(n2.zeilen[0].std).toBe(PLAN_STD);
    expect(n2.lohnkosten.gesamt).toBe(PLAN_EUR);
  });

  it("DIFFÉRENTIEL — deux hommes, un seul relevé : seul le sien bouge", () => {
    const autre = { ...EINSATZ, id: "e275c", name: "P-N275-TEMOIN" };
    const sd2 = { ...SD, mitarbeiter: [...SD.mitarbeiter, { id: "u276", name: "P-N275-TEMOIN", vertrag: "teilzeit_80" }],
      loehne: { ...SD.loehne, u276: { std: 15 } } };
    const deux = [EINSATZ, autre];
    const mien = nachweisMonat({ monat: MONAT, name: NAME, sd: sd2, einsaetze: deux, ist: IST });
    const sien = nachweisMonat({ monat: MONAT, name: "P-N275-TEMOIN", sd: sd2, einsaetze: deux, ist: IST });
    expect(mien.lohnkosten.gesamt).toBe(IST_EUR);
    expect(sien.lohnkosten.gesamt).toBe(PLAN_EUR);
    expect(sien.zeilen[0]).toMatchObject({ von: "07:00", bis: "15:00", std: PLAN_STD });
  });
});

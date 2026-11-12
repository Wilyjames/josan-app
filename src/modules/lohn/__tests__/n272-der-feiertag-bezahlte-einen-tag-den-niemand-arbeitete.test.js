// ============================================================
//  TEST 45 · DÉFAUT n°272 — LE FÉRIÉ PAYAIT UN JOUR QUE PERSONNE N'AVAIT
//  TRAVAILLÉ. RÉTRACTATION DU n°223 CÔTÉ CHANTIER.
//
//  MESURÉ EN PRODUCTION LE 19.08.2026 (build index-D7rSPc0j.js, profil
//  Administrator), Lohn-Monat DÉCEMBRE 2026 — la liste 🎌 y porte le
//  2026-12-25, un VENDREDI, et personne n'a travaillé ce jour-là :
//    · les 71 Mitarbeiter affichés portaient tous « 🎌 1 FEIERTAG » ;
//    · T14-MA-C : AUCUN Einsatz du mois — Brutto 120,00 €, Auszahlung 120,00 € ;
//    · T4-MA-STORNO : 1 Einsatz de 7:30 h le 30.12 (165,00 €) — Brutto
//      285,00 €, dont 120,00 € pour le 25.12 ;
//    · Summe du mois 405,00 € au lieu de 165,00 €.
//  Son Stundenzettel le disait ligne à ligne : damier FEIERTAG « 8 », ligne
//  « Fr 25.12. · Feiertag · STD. 8 · Baustelle Feiertag », Lohnkosten
//  « Feiertag 8 × 15,00 € = 120,00 € », et l'AZK comptait ces 8 h en Ist
//  (15,5 au lieu de 7,5). Son contrat est Teilzeit 80 h — pas même le cas
//  que la grille n°104 croyait servir.
//  ARGENT INDU MESURÉ : 2 × 120,00 € = 240,00 €.
//
//  SOLL — Wortlaut 152 (19.08.2026), correction de le propriétaire qui PRIME sur le
//  défaut « Feiertag payé pour tous » de la grille n°104 :
//    ① CHANTIER + Einsatz réel ce jour-là → heures effectuées + Feiertags-
//       zuschlag, TOUTES Vertragsarten. Aucune journée en plus (n°111).
//    ② CHANTIER sans Einsatz ce jour-là → RIEN : « Aucune journée créée,
//       aucune heure, aucun euro — Vollzeit comprise, et quelle que soit la
//       raison de son absence ce jour-là. »
//    ③ BÜRO → payé, travaillé ou non (règle propre, n°143).
//  Discriminant ①/② : l'EINSATZ RÉEL au chantier. Discriminant ③ : la
//  présence du côté Büro dans les SOURCES.
//
//  FAMILLE (ii) — une valeur que personne n'aurait dû écrire : le pont
//  écrivait une journée payée sans qu'aucun fait de travail ne l'autorise.
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienAusDaten, nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";

const MA = { id: "ma1", name: "P-T45-MA", vertragsart: "vollzeit" };
const TZ = { id: "ma2", name: "P-T45-TEILZEIT", vertragsart: "teilzeit_80" };
// Le 25.12.2026 est un VENDREDI — c'est la date de la production.
const FEIERTAG = "2026-12-25";
const MONAT = "2026-12";
/** Un jour Büro VALIDÉ : ce qui établit le côté Büro dans les sources (n°143). */
const bueroTag = (ma, datum = "2026-12-21", stunden = 6) =>
  ({ maId: ma.id, datum, stunden, geprueft: true });
/** Un Einsatz qui COMPTE, à la date donnée. */
const einsatz = (ma, iso, id = "e1") =>
  ({ id, name: ma.name, date: new Date(iso + "T00:00:00"), wirk: { zaehlt: true } });

describe("n272 UNIT — les trois cas du Wortlaut 152", () => {
  it("② chantier chômé : AUCUNE journée — et la Vollzeit n'y change rien", () => {
    for (const ma of [MA, TZ]) {
      const out = kategorienAusDaten({ monat: MONAT, ma, feiertage: [FEIERTAG] });
      expect(out).toEqual([]);
    }
  });

  it("② la raison de l'absence est indifférente : malade ce jour-là, toujours rien de férié", () => {
    const out = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG],
      antraege: [{ status: "genehmigt", name: MA.name, typ: "krank", von: FEIERTAG, bis: FEIERTAG }] });
    // Le jour reste DOCUMENTÉ comme Krank — ce qui disparaît, c'est la
    // journée de férié PAYÉE que le n°223 posait par-dessus.
    expect(out.map((k) => k.kuerzel)).toEqual(["Krank"]);
  });

  it("① férié TRAVAILLÉ au chantier : aucune journée en plus — ses heures + FZ le paient", () => {
    const out = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG],
      buero: [bueroTag(MA)], einsaetze: [einsatz(MA, FEIERTAG)] });
    expect(out.filter((k) => k.kuerzel === "Feiertag")).toEqual([]);
  });

  it("③ Büro : la journée existe, et elle part MARQUÉE pour son document", () => {
    const out = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG], buero: [bueroTag(MA)] });
    expect(out).toContainEqual({ datum: FEIERTAG, kuerzel: "Feiertag", stunden: 8, buero: true });
  });

  it("③ le jour Büro d'un AUTRE Mitarbeiter n'ouvre aucun droit — la source est nominative", () => {
    const out = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG], buero: [bueroTag(TZ)] });
    expect(out).toEqual([]);
  });

  it("③ un jour Büro NON validé ne vaut rien (Bloc 15 : seul le validé fait foi)", () => {
    const out = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG],
      buero: [{ ...bueroTag(MA), geprueft: false }] });
    expect(out).toEqual([]);
  });
});

describe("n272 KETTE — de la vraie source jusqu'au vrai argent", () => {
  // Le taux de la production : 15,00 €/h de Grundlohn nu.
  const sd = { mitarbeiter: [{ ...MA }, { ...TZ }], loehne: { ma1: { std: 15 }, ma2: { std: 15 } } };

  it("amont Lohn-Monat (sources SANS Büro) → pont → aval berechneLohnMonat : plus un euro de férié", () => {
    // AMONT : exactement ce que LohnBereich assemble pour le Lohn-Monat —
    // la liste 🎌 voyage, `buero` n'y est jamais (n°143, paie séparée).
    const kats = kategorienAusDaten({ monat: MONAT, ma: TZ, feiertage: [FEIERTAG],
      antraege: [{ status: "genehmigt", name: TZ.name, typ: "urlaub", von: "2026-12-22", bis: "2026-12-22" }],
      einsaetze: [einsatz(TZ, "2026-12-30")] });
    expect(kats.map((k) => k.kuerzel)).toEqual(["Urlaub"]);

    // AVAL : le VRAI moteur d'argent du Lohn-Monat, dans un AUTRE module.
    const res = berechneLohnMonat({ einsaetze: [], sd, konfig: {}, monat: MONAT,
      kategorienJeMa: new Map([[TZ.name, kats]]) });
    const ligne = res.rows ? res.rows.find((r) => r.name === TZ.name)
      : Object.values(res).find((r) => r && r.name === TZ.name);
    // Le témoin Urlaub reste PAYÉ (8 h × 15 €) : ce n'est pas la catégorie qui
    // a été cassée, c'est le férié chômé qui a été retiré.
    expect(ligne.katBetrag).toBe(120);
    expect(ligne.katJe.urlaub).toMatchObject({ stunden: 8, bezahlt: true, summe: 120 });
    // Et le férié n'existe NULLE PART dans la ligne d'argent.
    expect(ligne.katJe.feiertag).toBeUndefined();
  });

  it("amont Nachweis (sources AVEC Büro) → pont → répartition n°143 → aval nachweisMonat", () => {
    // AMONT : exactement ce que NachweisTab assemble — `buero` est transmis.
    const kats = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG],
      buero: [bueroTag(MA)] });

    // RÉPARTITION : le prédicat « appartient au document Büro » du n°143,
    // celui que NachweisTab applique pour couper les deux documents.
    const istBuero = (k) => k && (k.kuerzel === "Büro" || k.buero === true);
    const baustelle = kats.filter((k) => !istBuero(k));
    const buero = kats.filter(istBuero);
    expect(baustelle).toEqual([]);                       // le chantier n'en reçoit RIEN
    expect(buero.map((k) => k.kuerzel).sort()).toEqual(["Büro", "Feiertag"]);

    // AVAL : le VRAI générateur du Stundenzettel, des deux côtés.
    const nBaustelle = nachweisMonat({ monat: MONAT, name: MA.name, sd, einsaetze: [], kategorien: baustelle });
    expect(nBaustelle.zaehler.kategorien.feiertag || 0).toBe(0);
    expect(nBaustelle.lohnkosten.kategorien.feiertag).toBeUndefined();

    const nBuero = nachweisMonat({ monat: MONAT, name: MA.name, sd, einsaetze: [], kategorien: buero });
    expect(nBuero.zaehler.kategorien.feiertag).toBe(8);
    expect(nBuero.lohnkosten.kategorien.feiertag).toMatchObject({ stunden: 8, bezahlt: true, satz: 15, summe: 120 });
  });

  it("la scène EXACTE de la production : décembre 2026, et les 120,00 € ne reviennent pas", () => {
    // T4-MA-STORNO : un Einsatz le 30.12, aucun le 25.12. Le Lohn-Monat ne
    // doit plus porter la moindre heure de catégorie pour lui.
    const kats = kategorienAusDaten({ monat: MONAT, ma: TZ, feiertage: [FEIERTAG],
      einsaetze: [einsatz(TZ, "2026-12-30")] });
    expect(kats).toEqual([]);
    // T14-MA-C : AUCUN Einsatz du mois — c'est le cas qui touchait 120,00 €.
    const katsC = kategorienAusDaten({ monat: MONAT, ma: MA, feiertage: [FEIERTAG] });
    expect(katsC).toEqual([]);
    const res = berechneLohnMonat({ einsaetze: [], sd, konfig: {}, monat: MONAT,
      kategorienJeMa: new Map([[TZ.name, kats], [MA.name, katsC]]) });
    const noms = (res.rows || Object.values(res) || []).map((r) => r && r.name);
    expect(noms).not.toContain(MA.name);   // plus de ligne fabriquée par le férié
    expect(noms).not.toContain(TZ.name);
  });
});

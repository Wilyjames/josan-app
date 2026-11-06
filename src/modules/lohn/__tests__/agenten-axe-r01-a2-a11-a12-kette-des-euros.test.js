// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  03.09.2026 · R01 — LA BATTERIE JOUEE EN MACHINE.
//  RUBRIQUES A2 (un chiffre suivi de bout en bout), A11 (l'argent),
//  A12 (le temps).
//
//  A2 exige, mot pour mot du dossier : « L'etalon vivant : les 81,02 EUR
//  d'aout (88,00 brut, moins 6,98 d'Abzug). Une Schicht, lohnEinsatz,
//  berechneLohnMonat, puis les SIX surfaces au centime : Stundenzettel,
//  Lohn-Monat module, ecran legacy, Verlauf, CSV, somme des Lohnarten
//  DATEV. »
//
//  Ce banc joue le chiffre par les PORTES REELLES du module — aucune carte
//  fabriquee a la main : une Schicht entre, `lohnEinsatz` la paie,
//  `berechneLohnMonat` la range, `maMonatDetail` (Stundenzettel),
//  `maVerlauf` (Verlauf), `csvMonat` (CSV du mois), `csvVerlauf` (CSV du
//  Verlauf), `datevZeilen` + `csvDatev` (la porte du Steuerberater) la
//  relisent. La sixieme surface, l'ecran legacy, est HORS PROPRIETE
//  (src/legacy/App.jsx) : elle se joue ici par le seul point ou les deux
//  portes se rejoignent — `KATEGORIE_LOHNART`, importee par App.jsx:115 —
//  et le reste part en `am_schirm`.
//
//  A11 : « jamais un euro sans ligne, jamais une ligne sans euro » et
//  « Auszahlung = Brutto moins Abzuege » (avec la colonne Rundung, Q49).
//
//  A12 : les bords de mois. Un mois ne prend QUE ses jours ; une Schicht a
//  cheval sur minuit appartient au mois de sa DATE, entiere, jamais coupee.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  berechneLohnMonat, lohnEinsatz, maMonatDetail, maVerlauf, mitAbzuegen,
  csvMonat, csvVerlauf, csvDatev, datevZeilen, rund2, KATEGORIE_LOHNART,
  monateVerfuegbar, periodenKey,
} from "../logic.js";
import { namensSchluessel } from "../../../lib/format.js";
import { statusWirkung } from "../../../lib/lohn.js";

const MONAT = "2026-08";
const NAME = "Max Mustermann";

const SD = {
  mitarbeiter: [{ id: "ma-1", name: NAME, personalnr: "P-4711", datevPersonalnr: "4711", steuerklasse: 1,   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 11 } },   // 11,00 EUR/h — 8 h nettes = 88,00 EUR
};

/** UNE Schicht, telle que le plan la rend au Lohn (weekEinsaetze). */
const SCHICHT = {
  id: "s-1", date: new Date(2026, 7, 3), name: NAME, funktion: "100 SI",
  von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", status: "",
  // `weekEinsaetze` (lib/woche.js:344 puis :361) pose TOUJOURS `wirk` : la
  // Schicht arrive au Lohn deja jugee. On seme donc ce que la porte reelle
  // donne, pas une carte allegee.
  wirk: statusWirkung(""),
};

/** L'Abzug d'aout : il NAIT en R3, cette porte le LIT (frontiere nommee). */
const ABZUEGE = () => new Map([[namensSchluessel(NAME), 6.98]]);

const monat = (einsaetze = [SCHICHT], konfig = {}) =>
  mitAbzuegen(berechneLohnMonat({ einsaetze, sd: SD, konfig, monat: MONAT }), ABZUEGE());

const felder = (csv, i) => csv.split(/\r?\n/)[i].split(";");
const summeDerLohnarten = (res) =>
  rund2(datevZeilen(res, SD).reduce((s, z) => s + z.betrag, 0));

describe("R01 · A2 — le chiffre d'aout suivi de bout en bout", () => {
  it("① la Schicht, payee par lohnEinsatz : 88,00 EUR bruts", () => {
    const L = lohnEinsatz(SD, {}, SCHICHT, undefined);
    expect(L.rate).toBe(11);
    expect(L.netMin).toBe(480);
    expect(L.grund).toBe(88);
    expect(L.zuschlaege.sum).toBe(0);   // un lundi de jour : aucune majoration
    expect(L.brutto).toBe(88);
  });

  it("② les SIX surfaces au centime — 88,00 brut, 6,98 de retenue, 81,02 verses", () => {
    const res = monat();
    const A = res.rows[0];

    // (1) Lohn-Monat module — la porte de l'ecran Lohn.
    expect(A.name).toBe(NAME);
    expect(A.brutto).toBe(88);
    expect(A.abzuege).toBe(6.98);
    expect(A.auszahlung).toBe(81.02);
    expect(res.summe.brutto).toBe(88);

    // (2) Stundenzettel — le detail par jour du PDF.
    const det = maMonatDetail({ einsaetze: [SCHICHT], sd: SD, konfig: {}, name: NAME, monat: MONAT });
    expect(det).toHaveLength(1);
    expect(det[0].L.brutto).toBe(88);

    // (3) Verlauf du Mitarbeiter — « le Verlauf du Mitarbeiter dit son mois ».
    const v = maVerlauf({ einsaetze: [SCHICHT], sd: SD, konfig: {}, name: NAME,
      periode: "monat", abzuegeJeKey: (key) => (key === MONAT ? 6.98 : 0) });
    const g = v.rows.find((r) => r.key === MONAT);
    expect(g, "aout existe dans le Verlauf").toBeTruthy();
    expect(g.brutto).toBe(88);

    // (4) CSV du mois — la colonne du Steuerberater.
    const csv = csvMonat(res, SD, null);
    const l = felder(csv, 1);
    expect(l[0]).toBe(`"${NAME}"`);
    expect(+l[7].replace(",", ".")).toBe(88);      // Brutto
    expect(+l[8].replace(",", ".")).toBe(6.98);    // Abzuege
    expect(+l[9].replace(",", ".")).toBe(81.02);   // Auszahlung
    expect(+l[10].replace(",", ".")).toBe(0);      // Rundung — mode 'none' par defaut

    // (5) CSV du Verlauf — la meme somme, l'autre porte.
    const cv = csvVerlauf(v);
    expect(cv).toContain("88,00");

    // (6) Somme des Lohnarten DATEV — doctrine du n°230.
    expect(summeDerLohnarten(res)).toBe(81.02);
    const dz = datevZeilen(res, SD);
    expect(dz.map((z) => z.lohnart)).toEqual([1000, 2000]);
    expect(dz[0].betrag).toBe(88);
    expect(dz[1].betrag).toBe(-6.98);   // n°113 : la retenue part en NEGATIF
    expect(csvDatev(res, SD, null)).toContain("4711");  // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
  });

  it("③ la sixieme surface (ecran legacy) : le seul point de contact est la table des Lohnarten", async () => {
    // src/legacy/App.jsx est HORS PROPRIETE — on ne l'ecrit pas. Ce qui se
    // MESURE d'ici : les deux portes lisent la MEME table, importee et non
    // recopiee. Un renumerotage ne peut donc pas diverger en silence.
    const { readFileSync } = await import("node:fs");
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    // 01.10.2026 · I1 (update 10) — LA MESURE SUIT L'INTENTION, PAS LA GRAPHIE.
    //
    // Cette ligne exigeait la chaîne EXACTE `import { KATEGORIE_LOHNART } from
    // …`. L'update 10 fait entrer `normLohnKonfig` par la même porte — la vraie
    // Konfig du Lohn, sans laquelle le Lohn-Monat recalculait l'Ausfall autrement
    // que l'entrée « Lohn (automatisch) » (n°233) — et le banc a rougi sur un
    // nom de plus dans l'accolade, pas sur une divergence de chiffres.
    //
    // CE QUI EST MESURÉ MAINTENANT EST PLUS STRICT, pas moins :
    //  ① la table est IMPORTÉE de `modules/lohn/logic.js`, d'où qu'elle vienne
    //     dans l'accolade ;
    //  ② elle n'est RECOPIÉE nulle part dans App.jsx — aucun des quatre
    //     numéros de Lohnart n'y est écrit en littéral à côté de sa catégorie.
    //     C'est exactement ce que la phrase du banc promettait (« importee et
    //     non recopiee ») et que la chaîne exacte ne vérifiait pas.
    const importLigne = /import\s*\{[^}]*\bKATEGORIE_LOHNART\b[^}]*\}\s*from\s*"\.\.\/modules\/lohn\/logic\.js"/;
    // 06.11.2026 · AUDIT L-B3 : App.jsx n'écrit plus aucune ligne de Lohnart (le DATEV Grundlage naît du module) ;
    // la table, si elle y revient, doit être importée — et le module qui écrit les lignes l'importe.
    if (/\bKATEGORIE_LOHNART\b/.test(app)) expect(app).toMatch(importLigne);
    expect(readFileSync(new URL("../logic.js", import.meta.url), "utf8")).toMatch(/KATEGORIE_LOHNART\[id\]/);
    // ② la table n'est pas réécrite à la main dans l'écran legacy.
    for (const [kat, la] of Object.entries(KATEGORIE_LOHNART)) {
      expect(app).not.toMatch(new RegExp(`${kat}\\s*:\\s*${la}\\b`));
    }
    expect(KATEGORIE_LOHNART).toEqual({ up: 1001, krank: 1002, urlaub: 1003, feiertag: 1004 });
  });
});

describe("R01 · A11 — l'argent : jamais un euro sans ligne, jamais une ligne sans euro", () => {
  it("④ Auszahlung = Brutto − Abzuege + Rundung, sur la ligne ET sur la somme", () => {
    for (const rundung of ["none", "cent", "euro"]) {
      const res = monat([SCHICHT], { rundung });
      for (const A of [...res.rows, res.summe]) {
        expect(rund2(A.brutto - A.abzuege + A.rundung),
          `mode ${rundung} : la ligne doit s'additionner`).toBe(rund2(A.auszahlung));
      }
      // Et le fichier du Steuerberater porte l'euro VERSE, pas un autre (Q49).
      expect(summeDerLohnarten(res), `mode ${rundung}`).toBe(rund2(res.rows[0].auszahlung));
    }
  });

  it("⑤ aucune ligne DATEV a 0,00 EUR, et chaque ligne porte un numero de Lohnart", () => {
    // Un mois SANS Einsatz et SANS retenue : le fichier ne porte rien du tout.
    const vide = mitAbzuegen(berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: MONAT }), new Map());
    expect(datevZeilen(vide, SD)).toEqual([]);

    // Un mois plein : chaque ligne a un euro non nul ET un numero.
    const res = monat();
    for (const z of datevZeilen(res, SD)) {
      expect(z.betrag, `la ligne ${z.lohnart} ne porte pas 0,00 EUR`).not.toBe(0);
      expect(Number.isFinite(z.lohnart), "un euro sans Lohnart ne se comptabilise pas").toBe(true);
      expect(String(z.bezeichnung || "").length, "une ligne sans nom n'est pas relisible").toBeGreaterThan(0);
    }
  });

  it("⑥ des heures SANS Stundensatz gardent leur ligne — un taux manquant doit se voir", () => {
    const sansSatz = { ...SD, loehne: {} };
    const res = mitAbzuegen(
      berechneLohnMonat({ einsaetze: [SCHICHT], sd: sansSatz, konfig: {}, monat: MONAT }), new Map());
    expect(res.rows[0].ohneSatz).toBe(1);
    const dz = datevZeilen(res, sansSatz);
    expect(dz).toHaveLength(1);
    expect(dz[0].stunden).toBe(8);
    expect(dz[0].betrag).toBe(0);   // 8,00 h a 0,00 EUR : le trou est LISIBLE
  });

  it("⑦ jamais un montant negatif au Brutto — une retenue plus grande que le brut ne renverse pas la ligne", () => {
    const res = mitAbzuegen(berechneLohnMonat({ einsaetze: [SCHICHT], sd: SD, konfig: {}, monat: MONAT }),
      new Map([[namensSchluessel(NAME), 999]]));
    expect(res.rows[0].brutto).toBe(88);
    // L'Auszahlung PEUT etre negative (la maison retient plus qu'elle ne doit
    // ce mois-ci) — mais le fichier le DIT : la ligne 2000 porte −999,00 et la
    // somme reste exactement l'euro annonce. Ce qui serait faux, c'est un
    // fichier qui s'additionnerait autrement que la ligne de paie.
    expect(summeDerLohnarten(res)).toBe(rund2(res.rows[0].auszahlung));
    expect(res.rows[0].auszahlung).toBe(-911);
  });
});

describe("R01 · A12 — le temps : les bords du mois", () => {
  const veille = { ...SCHICHT, id: "s-0", date: new Date(2026, 6, 31), uhrzeit: "08:00-16:30" };
  const lendemain = { ...SCHICHT, id: "s-2", date: new Date(2026, 8, 1) };

  it("⑧ un mois ne prend QUE ses jours — 31.07 et 01.09 restent dehors", () => {
    const res = monat([veille, SCHICHT, lendemain]);
    expect(res.rows[0].count).toBe(1);
    expect(res.rows[0].brutto).toBe(88);
    // Et les trois mois EXISTENT pour la barre des mois — sans jamais qu'une
    // date soit ecrite en dur ici (K-1417 : le mois ne se suppose pas).
    expect(monateVerfuegbar([veille, SCHICHT, lendemain])).toEqual(["2026-07", "2026-08", "2026-09"]);
    // 03.09.2026 — DEFAUT TROUVE ET REPARE DANS LE TICK. `monateVerfuegbar`
    // exigeait `e.wirk` et n'avait AUCUN repli vers `statusWirkung(e.status)`,
    // la ou `zaehltMit` en a un depuis toujours : une liste d'Einsaetze sans
    // `wirk` faisait disparaitre TOUS les mois de la barre pendant que le
    // moteur, lui, les payait. Aucun producteur aujourd'hui
    // (`lib/woche.js#weekEinsaetze` pose toujours `wirk`) — mais la barre des
    // mois et le calcul doivent poser UNE seule question. Repare a
    // `logic.js#monateVerfuegbar` ; voici la preuve, du bon cote.
    const sansWirk = [veille, SCHICHT, lendemain].map((e) => {
      const copie = { ...e };
      delete copie.wirk;
      return copie;
    });
    expect(monateVerfuegbar(sansWirk)).toEqual(["2026-07", "2026-08", "2026-09"]);
    // …et un statut qui ne compte pas reste dehors, par les deux chemins.
    // (a) le jugement PRE-CALCULE, celui que pose la porte reelle…
    expect(monateVerfuegbar([{ ...SCHICHT, status: "Storniert",
      wirk: statusWirkung("Storniert") }])).toEqual([]);
    // (b) …et le repli sur le statut, quand il manque : meme reponse.
    const sansJugement = { ...SCHICHT, status: "Storniert" };
    delete sansJugement.wirk;
    expect(monateVerfuegbar([sansJugement])).toEqual([]);
  });

  it("⑨ une Schicht a cheval sur minuit au bord du mois appartient a sa DATE, entiere", () => {
    // 31.08 22:00 → 01.09 06:00 : huit heures qui traversent la frontiere.
    const nacht = { ...SCHICHT, id: "s-n", date: new Date(2026, 7, 31),
      von: "22:00", bis: "06:00", net: 480, uhrzeit: "22:00-06:00" };
    const aout = monat([nacht]);
    const sept = mitAbzuegen(berechneLohnMonat({ einsaetze: [nacht], sd: SD, konfig: {}, monat: "2026-09" }), new Map());
    expect(aout.rows[0].netMin, "les 480 minutes tiennent dans aout, entieres").toBe(480);
    expect(sept.rows, "septembre n'en recoit pas la moitie").toEqual([]);
    // Aucune double comptabilisation : la somme des deux mois = un seul mois.
    expect(aout.summe.netMin + (sept.summe ? sept.summe.netMin : 0)).toBe(480);
  });

  it("⑩ la cle de periode ne depend d'aucune date figee — elle se lit sur la Schicht", () => {
    expect(periodenKey(new Date(2026, 7, 31), "monat")).toBe("2026-08");
    expect(periodenKey(new Date(2026, 8, 1), "monat")).toBe("2026-09");
    expect(periodenKey(new Date(2026, 11, 31), "jahr")).toBe("2026");
  });
});

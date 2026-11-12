// ============================================================
//  AGENTS · SENTINELLE — « la porte DATEV se mesure au BRUTTO »
//  (Q6, tranché par le propriétaire le 03.09.2026).
//
//  LE FAIT MESURÉ AVANT : S3 confrontait le Brutto d'un homme à la somme
//  de TOUTES ses lignes DATEV, retenues comprises. Un mois d'Urlaub 10 h
//  à 20,00 €/h = 200,00 € de brut, avec une avance de 6,98 €, sort deux
//  lignes — 1003 = 200,00 € et 2000 = −6,98 € — dont la somme vaut
//  193,02 €. S3 mesurait |200,00 − 193,02| = 6,98 et inscrivait un
//  constat `lohn_cent` à CHAQUE export DATEV de CHAQUE homme qui a une
//  avance : le journal du témoin se remplissait de faits qui ne sont pas
//  des défauts, et un vrai écart du brut s'y noyait.
//
//  LA DÉCISION : l'étalon reste le BRUTTO, donc la somme aussi — S3 ne
//  compte que les Lohnarten brutes (1000, 1001..1004, les Zuschläge) et
//  laisse dehors 2000 (Abzüge) et 2001 (Rundung, Q49 du 02.09.2026).
//
//  Les `it.fails` prouvent un défaut : ils PASSENT tant que le défaut
//  vit, ils DEVIENNENT ROUGES le jour où il est réparé — et ce jour-là
//  on les retourne en `it()`.
//  03.09.2026 — IL N'EN RESTE PLUS : le dernier (⑧, le câblage du point
//  d'appel) est réparé. `LohnBereich.jsx` ne somme plus les lignes
//  lui-même ; il groupe les lignes DATEV par homme et les remet à la
//  sentinelle, qui seule sait en retirer 2000 et 2001. ⑧ est retourné en
//  `it()` et ⑨ mesure le câblage sur un mois à deux hommes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../storage.js";
import {
  ABZUG_LOHNARTEN, istBruttoLohnart, summeBruttoZeilen,
  pruefeLohnCent, meldeLohnDivergenz, liesKonstate, SENTINELLE_KEY,
} from "../sentinelle.js";
import { datevZeilen, ABZUG_LOHNARTEN as ABZUG_AUS_LOGIC } from "../../modules/lohn/logic.js";

const SRC = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ruhe = () => new Promise((r) => setTimeout(r, 20));

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).filter((k) => k.includes("sentinelle")).forEach((k) => delete MEM[k]);
  delete MEM[SENTINELLE_KEY.replace("state:", "demo:state:")];
});

// Le mois EXACT de la mesure : rien que de l'Urlaub payé, et une avance.
function monatUrlaubMitVorschuss({ urlaubEur = 200, abzuege = 6.98 } = {}) {
  return {
    monat: "2026-08",
    rows: [{
      name: "P-Q6-URLAUB", count: 0, netMin: 0, grund: 0, zuschlagSum: 0,
      katJe: { urlaub: { kuerzel: "Urlaub", stunden: 10, summe: urlaubEur } },
      zuschlaege: {}, brutto: urlaubEur, abzuege, rundung: 0,
    }],
  };
}

describe("agents · Sentinelle Q6 — les Lohnarten brutes, et elles seules", () => {
  it("① la liste NOMME ce qu'on retire (2000, 2001), pas ce qu'on garde", () => {
    expect([...ABZUG_LOHNARTEN].sort()).toEqual([2000, 2001]);
    // Le brut : le Grundlohn, les quatre absences payées, les Zuschläge —
    // et tout numéro inconnu, car se taire sur de l'argent serait le pire.
    for (const la of [1000, 1001, 1002, 1003, 1004, 8100, 8101, 8102, 8103, 1010, 8200])
      expect(istBruttoLohnart(la), `Lohnart ${la} fait le brut`).toBe(true);
    expect(istBruttoLohnart(2000)).toBe(false);
    expect(istBruttoLohnart(2001)).toBe(false);
    // Un numéro illisible n'est pas une permission de se taire.
    expect(istBruttoLohnart(undefined)).toBe(true);
    expect(istBruttoLohnart("pas-un-numero")).toBe(true);
  });

  it("② la somme brute laisse dehors la retenue ET l'arrondi", () => {
    const zeilen = [
      { lohnart: 1000, betrag: 135.0 },
      { lohnart: 1003, betrag: 65.0 },
      { lohnart: 8100, betrag: 16.88 },
      { lohnart: 2000, betrag: -6.98 },
      { lohnart: 2001, betrag: -0.9 },
    ];
    expect(summeBruttoZeilen(zeilen)).toBe(216.88);
    expect(summeBruttoZeilen(null)).toBe(0);
    expect(summeBruttoZeilen([])).toBe(0);
  });

  it("③ LA MESURE : Urlaub 10 h = 200,00 € de brut, avance 6,98 € — silence", async () => {
    // Les lignes ne sont pas inventées : elles sortent de la VRAIE porte.
    const res = monatUrlaubMitVorschuss();
    const zeilen = datevZeilen(res, {});
    expect(zeilen.map((z) => z.lohnart).sort()).toEqual([1003, 2000]);
    expect(zeilen.reduce((s, z) => s + z.betrag, 0)).toBeCloseTo(193.02, 2);

    // AVANT (la somme de toutes les lignes) : le témoin criait 6,98 €.
    expect(pruefeLohnCent({ brutto: 200, summeZeilen: 193.02 })).toBe(true);
    // APRÈS (Q6, la somme des Lohnarten brutes) : 200,00 = 200,00.
    expect(summeBruttoZeilen(zeilen)).toBe(200);
    expect(pruefeLohnCent({ brutto: 200, zeilen })).toBe(false);

    meldeLohnDivergenz({ name: res.rows[0].name, monat: res.monat, brutto: 200, zeilen, quelle: "banc-q6" });
    await ruhe();
    expect((await liesKonstate()).filter((k) => k.art === "lohn_cent")).toHaveLength(0);
  });

  it("④ un VRAI écart du brut parle encore, avance ou pas", async () => {
    // Même homme, même avance — mais la ligne d'Urlaub a perdu 0,50 €.
    const res = monatUrlaubMitVorschuss({ urlaubEur: 199.5 });
    const zeilen = datevZeilen(res, {});
    expect(pruefeLohnCent({ brutto: 200, zeilen })).toBe(true);

    meldeLohnDivergenz({ name: "P-Q6-ECART", monat: "2026-08", brutto: 200, zeilen, quelle: "banc-q6" });
    await ruhe();
    const k = (await liesKonstate()).find((x) => x.art === "lohn_cent");
    expect(k, "le témoin voit toujours le centime du n°230").toBeTruthy();
    // Le constat porte la somme RÉELLEMENT comparée — pas la somme nette.
    expect(k.summeZeilen).toBe(199.5);
    expect(k.diff).toBe(0.5);
  });

  it("⑤ l'appelant qui somme lui-même est pris tel quel — la sentinelle n'invente rien", () => {
    // Compatibilité : sans `zeilen`, plus rien n'est retirable ; le nombre
    // donné est comparé mot pour mot. 03.09.2026 — plus AUCUN point d'appel
    // de l'app n'est dans ce régime ; il reste pour l'appelant du dehors (ou
    // de demain) qui n'a qu'un total : mieux vaut lisible que silencieux.
    expect(pruefeLohnCent({ brutto: 200, summeZeilen: 193.02 })).toBe(true);
    expect(pruefeLohnCent({ brutto: 200, summeZeilen: 200 })).toBe(false);
    // `zeilen` gagne quand les deux sont donnés : la sentinelle somme.
    expect(pruefeLohnCent({
      brutto: 200, summeZeilen: 193.02,
      zeilen: [{ lohnart: 1003, betrag: 200 }, { lohnart: 2000, betrag: -6.98 }],
    })).toBe(false);
  });

  it("⑥ le témoin ne casse jamais, même avec des lignes malades", () => {
    expect(() => summeBruttoZeilen([null, undefined, {}, { lohnart: 1000 }])).not.toThrow();
    expect(summeBruttoZeilen([null, {}, { lohnart: 1000 }])).toBe(0);
    expect(() => meldeLohnDivergenz({ zeilen: [null] })).not.toThrow();
  });
});

describe("agents · Sentinelle Q6 — KETTE : la porte DATEV donne-t-elle ses lignes ?", () => {
  it("⑦ les deux Lohnarten retirées sont bien celles que datevZeilen écrit", () => {
    const src = SRC("../../modules/lohn/logic.js");
    // Si logic.js renomme ou renumérote ces deux lignes, ce banc le dit.
    expect(src).toContain("lohnart: 2000, bezeichnung: \"Abzuege (Vorschuss/Kraftstoff)\"");
    expect(src).toContain("lohnart: 2001, bezeichnung: \"Rundung (Auszahlung)\"");
    for (const la of ABZUG_LOHNARTEN) expect(src).toContain(`lohnart: ${la},`);
  });

  // 03.09.2026 — UNE SEULE VÉRITÉ. Jusqu'à ce matin, `sentinelle.js` portait
  // son PROPRE `Object.freeze([2000, 2001])`, recopié de la porte DATEV et
  // nommé comme tel dans `offen`. Le banc ⑦ ci-dessus ne mesurait que la
  // moitié du risque : il vérifiait que logic.js écrit bien ces numéros, pas
  // que la sentinelle lit LES MÊMES. Deux littéraux se corrigent séparément —
  // et le jour où l'un bouge, la sentinelle retire un numéro mort et rougit
  // de nouveau sur chaque homme qui a une avance (le défaut fondateur du Q6).
  // La liste vit dans `modules/lohn/logic.js`, la sentinelle la réexporte.
  it("⑦b la liste n'est plus RECOPIÉE : la sentinelle lit celle de la porte DATEV", () => {
    // Le même objet des deux côtés — pas deux tableaux d'égale valeur.
    expect(ABZUG_LOHNARTEN, "la sentinelle s'est refait une liste à elle")
      .toBe(ABZUG_AUS_LOGIC);
    const sen = SRC("../sentinelle.js")
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(sen, "sentinelle.js recopie de nouveau les numéros de retenue")
      .not.toMatch(/\[\s*2000\s*,\s*2001\s*\]/);
    // 03.09 (midi) : la constante a déménagé dans src/lib/lohnarten.js — une
    // bibliothèque n'importe plus un module (inversion de couche). La porte
    // DATEV (logic.js) et la sentinelle lisent le MÊME objet au même endroit ;
    // `toBe` juste au-dessus le prouve, le chemin d'import le dit.
    expect(sen, "…et ne les tient plus de la porte qui les écrit, mais de lib/lohnarten.js")
      .toMatch(/import \{ ABZUG_LOHNARTEN \} from "\.\/lohnarten\.js"/);
    // Et la liste reste ce qu'elle doit être, vue depuis la porte.
    expect([...ABZUG_AUS_LOGIC].sort()).toEqual([2000, 2001]);
    expect(Object.isFrozen(ABZUG_AUS_LOGIC), "une liste qu'un appelant peut modifier").toBe(true);
  });

  it("⑧ RÉPARÉ : le point d'appel remet ses LIGNES, il ne somme plus rien", () => {
    // AVANT (défaut prouvé par cet `it.fails` jusqu'au 03.09.2026) :
    // LohnBereich.jsx faisait `jeMann[z.name] += z.betrag` sur TOUTES les
    // lignes, retenues comprises, puis passait `summeZeilen` — la décision
    // Q6 était posée dans la bibliothèque mais pas CÂBLÉE, et l'export réel
    // continuait d'inscrire un constat par homme qui a une avance.
    // APRÈS : il groupe les lignes DATEV par homme et les remet telles
    // quelles ; c'est la sentinelle qui retire 2000 et 2001.
    const jsx = SRC("../../modules/lohn/components/LohnBereich.jsx");
    expect(jsx).toMatch(/meldeLohnDivergenz\(\{[^}]*zeilen:/s);
    expect(jsx, "plus de total pré-calculé").not.toMatch(/meldeLohnDivergenz\(\{[^}]*summeZeilen:/s);
    expect(jsx, "les lignes sont groupées, pas additionnées")
      .toMatch(/for \(const z of datevZeilen\([^)]*\)\)[^;]*\.push\(z\)/);
  });

  it("⑨ LE CÂBLAGE MESURÉ : deux hommes, une avance, un vrai écart", async () => {
    // Le risque propre au point d'appel n'est pas la soustraction (⑧ le
    // dit) : c'est le GROUPEMENT. Un mois porte plusieurs hommes, et les
    // lignes arrivent à plat — mélanger deux hommes ferait parler le mauvais.
    const res = {
      monat: "2026-08",
      rows: [
        { name: "P-CABLE-AVANCE", count: 0, netMin: 0, grund: 0, zuschlagSum: 0,
          katJe: { urlaub: { kuerzel: "Urlaub", stunden: 10, summe: 200 } },
          zuschlaege: {}, brutto: 200, abzuege: 6.98, rundung: 0 },
        { name: "P-CABLE-ECART", count: 0, netMin: 0, grund: 0, zuschlagSum: 0,
          katJe: { urlaub: { kuerzel: "Urlaub", stunden: 10, summe: 199.5 } },
          zuschlaege: {}, brutto: 200, abzuege: 0, rundung: 0 },
      ],
    };
    // La forme EXACTE du point d'appel (LohnBereich.jsx, geste `datev`).
    const jeMann = {};
    for (const z of datevZeilen(res, {})) (jeMann[z.name] = jeMann[z.name] || []).push(z);
    for (const A of res.rows)
      meldeLohnDivergenz({ name: A.name, monat: res.monat, brutto: A.brutto,
        zeilen: jeMann[A.name] || [], quelle: "csvDatev" });
    await ruhe();

    const k = (await liesKonstate()).filter((x) => x.art === "lohn_cent");
    expect(k, "un seul homme parle : celui qui a un vrai écart").toHaveLength(1);
    expect(k[0].name).toBe("P-CABLE-ECART");
    expect(k[0].summeZeilen).toBe(199.5);
    expect(k[0].diff).toBe(0.5);
  });
});

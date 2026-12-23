// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — UNE HEURE PAYÉE SANS LOHNART.
//  Relu et tranché le 03.09.2026 (nuit) — voir « CE QUI A ÉTÉ TRANCHÉ » plus bas.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R01 (A2) pose l'étalon : « la somme
//  des Lohnarten DATEV egale le brutto au centime » — c'est la doctrine
//  fermée par le n°230. Le n°224 a donné une Lohnart STABLE à chaque
//  catégorie payée : `logic.js` — `KATEGORIE_LOHNART = { up: 1001,
//  krank: 1002, urlaub: 1003, feiertag: 1004 }`.
//
//  Le catalogue des catégories de temps en porte CINQ payées, pas quatre :
//  `lib/funktionen.js:66` — `{ id: "buero", kuerzel: "Büro", bezahlt: true }`
//  (posée par le n°71 : « les heures BÜRO validées remontent dans le
//  Nachweis — payées au Grundlohn NU »). `kategorienLohn` la paie donc, et
//  `berechneLohnMonat` l'ajoute au Brutto. Mais `datevZeilen` refuse d'écrire
//  toute catégorie absente de la table.
//
//  L'agent de mesure en a conclu : « l'euro entre dans le Brutto par une
//  porte et sort du DATEV par aucune ».
//
// ------------------------------------------------------------
//  CE QUI A ÉTÉ TRANCHÉ, 03.09.2026 (nuit) — agent de réparation.
//
//  ① BÜRO (deux preuves) — SAIN, le scénario n'existe pas. La catégorie
//     `Büro` n'a QU'UN écrivain dans toute l'app : `nachweis.js:740`, à
//     l'intérieur de `kategorienAusDaten`, et il est gardé par la source
//     `buero` (les jours saisis ET validés par le Lohnmanager). Or les DEUX
//     seuls appelants qui fabriquent le `kategorienJeMa` de
//     `berechneLohnMonat` — `components/LohnBereich.jsx` (bloc
//     `const kategorienJeMa = useMemo(`) et `legacy/App.jsx` (bloc
//     `const kats=kategorienAusDaten({monat:mk,ma,`) — ne passent JAMAIS
//     `buero`. C'est la règle du n°143 (Wortlaut 09.08, « deux exports
//     séparés »), et le commentaire de `kategorienVerlauf` l'écrit noir sur
//     blanc : « `buero` reste ABSENT chez les appelants Lohn ».
//     L'euro du Büro sort bien de la maison — par SA porte :
//     `buero.js#bueroDatevZeilen` / `#bueroCsvDatev`, Lohnart 1010 (1011 en
//     Fixgehalt). Le code n'a donc pas été touché : les deux preuves sont
//     retournées en tests SAIN qui épinglent la garde ET la porte de sortie.
//
//  ② VERTRAGSART SOUS SON LIBELLÉ — SAIN, le scénario n'existe pas non plus.
//     `ma.vertrag` n'a qu'UN écrivain : le `<select>` des Stammdaten
//     (`legacy/App.jsx`, `setMa(m.id,{vertrag:e.target.value…})`), dont les
//     `<option>` valent `v.id` — jamais `v.label`. Aucun importateur n'écrit
//     ce champ (`lib/excel.js` ne connaît pas le mot « vertrag » ;
//     `einsatzsteuerung/saat.js`, `lib/demoData.js` et
//     `App.jsx#neuerMitarbeiterMitSpur` ne le posent pas). Le domaine des
//     valeurs stockables est donc EXACTEMENT les huit ids de `VERTRAGSARTEN`,
//     et la preuve les parcourt tous les huit.
//
//  ③ LA LIGNE DE BRUIT À 0,00 € — RÉPARÉ dans `logic.js#datevZeilen`.
//     La règle du n°224 était écrite quatre lignes plus bas (« Pas de ligne
//     à 0 € — un fichier relu ne porte pas de bruit ») et la ligne 1000 s'en
//     dispensait. Mesure d'entrée : mois de pures absences payées (Urlaub
//     8 h × 20,00 € = 160,00 €) → 2 lignes, dont « 1000;Grundlohn;0.00;0.00 »
//     en tête. Après : 1 ligne, 160,00 €. La borne du geste est épinglée
//     juste après : des heures SANS Stundensatz (8,00 h · 0,00 €) gardent
//     leur ligne — un taux manquant doit se voir, ce n'est pas du bruit.
//
//  CE QUI EST MESURÉ. La somme des `betrag` rendus par `datevZeilen`,
//  comparée au `brutto` de la même ligne du même mois. Deux nombres du même
//  objet, rien d'interprété — plus, pour les issues SAIN, le TEXTE des
//  sources qui prouve qu'aucun appelant ne produit l'état dénoncé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { berechneLohnMonat, datevZeilen, csvDatev } from "../logic.js";
import { kategorienAusDaten } from "../nachweis.js";
import { bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev } from "../buero.js";
import { namensSchluessel } from "../../../lib/format.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { VERTRAGSARTEN } from "../../../lib/vertrag.js";

const MONAT = "2026-08";

const SD = {
  mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 20 } },
};

const mitKategorie = (kuerzel, stunden) => berechneLohnMonat({
  einsaetze: [], sd: SD, konfig: {}, monat: MONAT,
  kategorienJeMa: new Map([[namensSchluessel("Max Mustermann"),
    [{ kuerzel, stunden, datum: "2026-08-03" }]]]),
});

const summeDerLohnarten = (res) =>
  Math.round(datevZeilen(res, SD).reduce((s, z) => s + z.betrag, 0) * 100) / 100;

// Le TEXTE des sources — l'issue SAIN se prouve par l'appelant, pas par une
// intention. Retrouvé par son texte et non par son numéro de ligne : le
// numéro bouge, la règle non.
const quelle = (rel) => readFileSync(`${process.cwd()}/${rel}`, "utf8");
const SRC_LOHNBEREICH = quelle("src/modules/lohn/components/LohnBereich.jsx");
const SRC_APP = quelle("src/legacy/App.jsx");
const SRC_EXCEL = quelle("src/lib/excel.js");
/** La fenêtre de source qui suit un repère — bornée, pour qu'un remaniement
 *  voisin ne fasse pas mentir la preuve. */
const fenster = (src, marke, laenge) => {
  const i = src.indexOf(marke);
  return i < 0 ? "" : src.slice(i, i + laenge);
};

describe("LOHNKERN · la somme des Lohnarten et le Brutto", () => {
  // SAIN — les quatre catégories de la table tiennent l'étalon du n°230.
  it.each(["UP", "Krank", "Urlaub", "Feiertag"])(
    "SAIN · %s : la somme des Lohnarten DATEV égale le Brutto au centime",
    (kuerzel) => {
      const res = mitKategorie(kuerzel, 8);
      expect(res.rows[0].brutto).toBeCloseTo(160, 2);
      expect(summeDerLohnarten(res)).toBeCloseTo(res.rows[0].brutto, 2);
    }
  );

  // ------------------------------------------------------------
  //  ① BÜRO — SAIN : la cinquième catégorie payée n'ARRIVE JAMAIS ici.
  // ------------------------------------------------------------
  // Le jour de bureau tel que le Lohnmanager le saisit et le valide
  // (`buero.js` : `[{id, maId, datum, von, bis, stunden, …, geprueft}]`).
  const BUERO_TAG = [{ id: "b-1", maId: "ma-1", datum: "2026-08-03",
    von: "08:00", bis: "16:00", stunden: 8, geprueft: true }];

  it("SAIN · la catégorie Büro est gardée par la source `buero`, que les portes du Lohn ne passent pas", () => {
    // (a) LE PONT SAIT l'écrire — mais seulement si on lui donne la source.
    const mitBuero = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0],
      buero: BUERO_TAG });
    expect(mitBuero.filter((k) => k.kuerzel === "Büro")).toHaveLength(1);

    // (b) LA LISTE D'ARGUMENTS DES PORTES DU LOHN — celle, mot pour mot, que
    // `LohnBereich.jsx` et `legacy/App.jsx` composent pour `kategorienJeMa`.
    const wieDieLohnTuer = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0],
      antraege: [], schulungen: [], feiertage: [], einsaetze: [] });
    expect(wieDieLohnTuer.filter((k) => k.kuerzel === "Büro")).toHaveLength(0);

    // (c) LE FAIT DANS LA SOURCE, chez les deux seuls appelants qui
    // fabriquent le `kategorienJeMa` de `berechneLohnMonat`.
    // BUGS-947 / L12 (S165-3) : la porte du module s'appelle desormais
    // `kategorienJeMaFuer(monat)` — un `useCallback` qui construit la carte
    // pour un mois QUELCONQUE, parce que le brut du mois PRECEDENT se
    // calculait sans elle (le Vormonat paraissait trop bas, et l'ecart
    // annoncait un faux saut de masse salariale). `kategorienJeMa` est
    // maintenant le resultat de cet appel pour le mois affiche. CE QUI EST
    // MESURE ICI NE CHANGE PAS : c'est la porte du Lohn, et le fait qu'elle
    // passe par `kategorienAusDaten` SANS source `buero`. Seul son nom a bouge.
    // 04.11.2026 · AUD-D16-G5-012 : la carte vit dans lohn/lohnMonatQuelle.js,
    // lue par LohnBereich ET par la sous-vue legacy (une seule porte au lieu de deux).
    const SRC_QUELLE = quelle("src/modules/lohn/lohnMonatQuelle.js");
    expect(SRC_LOHNBEREICH).toContain("export { kategorienJeMaBauer }");
    const blocModul = fenster(SRC_QUELLE, "export function kategorienJeMaBauer(", 700);
    expect(blocModul, "le bloc kategorienJeMa du module est introuvable").toContain("kategorienAusDaten(");
    expect(blocModul).not.toContain("buero");
    const blocLegacy = fenster(SRC_APP, "const lmq=useLohnMonatQuellen(", 600);
    expect(blocLegacy, "la sous-vue legacy lit la carte du module").toContain("kategorienJeMaFuer:lmq.kategorienJeMaFuer");
    expect(blocLegacy).not.toContain("buero");
  });

  it("SAIN · l'euro du Büro sort de la maison par SA porte — Lohnart 1010, n°143", () => {
    const lohn = bueroLohnMonat(BUERO_TAG, SD, MONAT);
    const zeilen = bueroDatevZeilen(lohn, SD, MONAT);
    // 8 h × 20,00 €/h = 160,00 € — le même euro, sous son propre numéro.
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].lohnart).toBe(1010);
    expect(zeilen[0].stunden).toBeCloseTo(8, 2);
    expect(zeilen[0].betrag).toBeCloseTo(160, 2);
    expect(bueroCsvDatev(lohn, SD, MONAT)).toContain("Bürolohn");
  });

  it("SAIN · le CSV DATEV du chantier n'a pas à nommer les heures Büro : elles n'y entrent pas", () => {
    // La MÊME journée de bureau, offerte à la porte du chantier avec la liste
    // d'arguments que cette porte utilise réellement : rien n'en sort.
    const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0],
      antraege: [], schulungen: [], feiertage: [], einsaetze: [] });
    const res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: MONAT,
      kategorienJeMa: new Map([[namensSchluessel("Max Mustermann"), kats]]) });
    expect(res.rows).toHaveLength(0);            // aucune ligne à documenter
    expect(csvDatev(res, SD, null)).not.toContain("Büro");
  });

  // ------------------------------------------------------------
  //  ② LE CONTRAT SOUS SON LIBELLÉ — SAIN : personne ne l'écrit ainsi.
  // ------------------------------------------------------------
  it("SAIN · `ma.vertrag` ne peut porter qu'un ID du catalogue — le libellé n'a aucun écrivain", () => {
    // (a) L'UNIQUE ÉCRIVAIN, dans la source : le `<select>` des Stammdaten.
    // 06.11.2026 · lot lohn-buero (L-B4, jeton A 20261106T215237Z) : l'écrivain passe par `vertragWechsel` (lib/vertrag.js), qui écrit
    // `vertrag` = la valeur du <select> (un ID du catalogue) et la date du changement (`vertragVerlauf`) — la règle de ce banc tient.
    const bloc = fenster(SRC_APP, "setMa(m.id,vertragWechsel(m,v3,vab.ab)", 400);
    expect(bloc, "l'écrivain de ma.vertrag est introuvable").toBeTruthy(); expect(SRC_APP).toContain("onChange={async e=>{const v3=e.target.value,alt3=m.vertrag;");   // P7-LOHN 23.12 : v3 = la valeur du <select>
    expect(bloc).toContain("VERTRAGSARTEN.map(v=><option key={v.id} value={v.id}>");
    // (b) L'IMPORTATEUR de Mitarbeiter ne connaît pas le champ.
    // 17.09.2026 — LE MOT ÉTAIT ENTRÉ DANS UN COMMENTAIRE, PAS DANS LE CODE.
    // d3a2d4ed explique, en tête de la fusion d'import, que l'ancien `loadFile`
    // effaçait « le contrat (`vertrag`) » d'une fiche connue — et ce banc, qui
    // lisait la source entière, prenait la phrase pour un écrivain. La règle
    // n'a pas changé : aucun CODE de l'importateur ne nomme ce champ. On lit
    // donc le code seul, commentaires de ligne retirés, comme k1755 le fait.
    const codeSeul = SRC_EXCEL.replace(/^[ \t]*[/][/].*$/gm, "");
    expect(codeSeul.toLowerCase(), "le code de l'importateur ne nomme pas `vertrag`").not.toContain("vertrag");
  });

  it.each(VERTRAGSARTEN.map((v) => [v.id, v.id === "vollzeit_168" ? 160 : 0]))(
    "SAIN · vertrag=%s : le Krank est payé %s € — la règle du n°64, sur tout le domaine stockable",
    (vertragId, erwartet) => {
      const sd = {
        mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
          steuerklasse: 1, vertrag: vertragId }],
        loehne: { "ma-1": { std: 20 } },
      };
      const res = berechneLohnMonat({
        einsaetze: [], sd, konfig: {}, monat: MONAT,
        kategorienJeMa: new Map([[namensSchluessel("Max Mustermann"),
          [{ kuerzel: "Krank", stunden: 8, datum: "2026-08-03" }]]]),
      });
      expect(res.rows[0].katBetrag).toBeCloseTo(erwartet, 2);
      // Et l'étalon du n°230 tient dans les huit cas.
      const summe = Math.round(datevZeilen(res, sd).reduce((s, z) => s + z.betrag, 0) * 100) / 100;
      expect(summe).toBeCloseTo(res.rows[0].brutto, 2);
    }
  );

  // ------------------------------------------------------------
  //  ③ LA LIGNE DE BRUIT — RÉPARÉ (logic.js#datevZeilen, 03.09.2026).
  // ------------------------------------------------------------
  it("RÉPARÉ · un mois sans Einsatz n'écrit pas de ligne Grundlohn à 0,00 €", () => {
    const zeilen = datevZeilen(mitKategorie("Urlaub", 8), SD);
    // La règle que le n°224 s'applique à lui-même : « Pas de ligne à 0 € —
    // un fichier relu ne porte pas de bruit ». Avant : lohnart 1000,
    // stunden 0.00, betrag 0.00, devant la seule ligne qui portait l'argent.
    expect(zeilen.filter((z) => z.betrag === 0)).toHaveLength(0);
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].lohnart).toBe(1003);
    expect(zeilen[0].betrag).toBeCloseTo(160, 2);
    expect(csvDatev(mitKategorie("Urlaub", 8), SD, null)).not.toContain(";1000;Grundlohn;");
  });

  it("RÉPARÉ · la borne du geste : des heures SANS Stundensatz gardent leur ligne Grundlohn", () => {
    // 8 h faites, aucun Stundensatz réglé → 0,00 €. Ce zéro-là n'est pas du
    // bruit : c'est un taux manquant, et il doit rester visible au fichier.
    const sd = {
      mitarbeiter: [{ id: "ma-9", name: "Ohne Satz", personalnr: "P-0009",
        steuerklasse: 1, vertrag: "vollzeit_168" }],
      loehne: {},
    };
    const einsatz = {
      id: "e-os", name: "Ohne Satz", date: new Date("2026-08-03T00:00:00"),
      monday: new Date(2026, 7, 3), tag: 0, funktion: "100 SI",
      von: "08:00", bis: "16:00", net: 480, uhrzeit: "08:00-16:00",
      baustelle: "P-OHNE-SATZ", wirk: statusWirkung(""),
    };
    const res = berechneLohnMonat({ einsaetze: [einsatz], sd, konfig: {}, monat: MONAT });
    const zeilen = datevZeilen(res, sd);
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].lohnart).toBe(1000);
    expect(zeilen[0].stunden).toBeCloseTo(8, 2);
    expect(zeilen[0].betrag).toBeCloseTo(0, 2);
  });
});

import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  03.09.2026 · NACHSPIEL — LES TROIS « SAINS » DU BANC
//  lohnkern-datev-summe, REJOUÉS PAR LES PORTES RÉELLES.
//
//  POURQUOI CE FICHIER EXISTE. Les trois verdicts « le scénario n'existe
//  pas » ont été rendus en LISANT du texte : le banc d'origine ouvre
//  `LohnBereich.jsx`, `App.jsx` et `excel.js` avec `readFileSync` et cherche
//  des chaînes de caractères (`expect(bloc).not.toContain("buero")`,
//  `expect(SRC_EXCEL.toLowerCase()).not.toContain("vertrag")`). Un grep n'est
//  pas une mesure : il dit ce qu'un fichier CONTIENT, jamais ce que l'app
//  PRODUIT. Proprietaire : « chaque cas doit être rejoué par un test FONCTIONNEL
//  qui tente de produire l'état dénoncé avec les portes RÉELLES ».
//
//  ON TENTE DONC DE PRODUIRE L'ÉTAT, sur le magasin en mémoire :
//    ① la journée de bureau est SAISIE et VALIDÉE par sa porte —
//       `bueroRepository.eintragen(...)` puis `.pruefen(id)` (Bloc 15 : seul
//       le validé fait foi), puis RELUE par `.liste()` ;
//    ② l'arrêt maladie est écrit dans `state:antraege` — la clé n'a pas de
//       repository, son seul écrivain est `setAntraege` (App.jsx), qui passe
//       par `sSet` — puis relu par `sGet` ;
//    ③ la Schicht du chantier passe par `planungRepository.writeWeek` /
//       `readWeek` → `allEinsaetze` ;
//    ④ les Stammdaten et les taux par `stammdatenSchreiben` /
//       `stammdatenLesen` (n°370) ;
//    ⑤ et l'importateur Excel est réellement APPELÉ (`parseWorkbook`) sur un
//       classeur qui porte une colonne de contrat — au lieu d'être grepé.
//
//  Les trois verdicts sont réexaminés sur cette matière-là, et chacun porte
//  ci-dessous ce que la mesure a donné.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { stammdatenSchreiben, stammdatenLesen, lohnsaetzeVergessen } from "../../../lib/lohnsaetze.js";
import { normSd } from "../../../lib/lohn.js";
import { allEinsaetze, emptyBlock } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { namensSchluessel } from "../../../lib/format.js";
import { VERTRAGSARTEN } from "../../../lib/vertrag.js";
import { parseWorkbook } from "../../../lib/excel.js";
import { kategorienAusDaten } from "../nachweis.js";
import { berechneLohnMonat, datevZeilen, csvDatev } from "../logic.js";
import { bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev } from "../buero.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { bueroRepository } = await import("../buero.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { lohnRepository } = await import("../repository.js");

const MONAT = "2026-08";
const NAME = "Max Mustermann";
const MA_ID = "ma-1";
const MA = (vertrag) => ({ id: MA_ID, name: NAME, personalnr: "P-4711", steuerklasse: 1, vertrag });

/** La somme des Lohnarten d'un export DATEV — l'étalon du n°230/R01-A2. */
const summeDerLohnarten = (zeilen) =>
  Math.round(zeilen.reduce((s, z) => s + z.betrag, 0) * 100) / 100;

function planWoche(tag, mondayIso) {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-1" };
  b.pers = [{ perDay: Array.from({ length: 7 },
    () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag, monday: mondayIso, blocks: [b] };
}

/** Le stand : magasin vide, un homme (contrat au choix), 20,00 €/h. */
async function stand(vertrag = "vollzeit_168") {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen();
  await stammdatenSchreiben(
    { mitarbeiter: [MA(vertrag)], loehne: { [MA_ID]: { std: 20 } } },
    { schreiben: sSet, drole: "lohn" }
  );
  return normSd(await stammdatenLesen());
}

/** Les Einsätze du mois, sortis du plan enregistré. */
async function chantier() {
  const w = planWoche("10.08-16.08.26", "2026-08-10T00:00:00.000Z");
  await planungRepository.writeWeek(w.tag, w);
  return allEinsaetze({ weeks: [await planungRepository.readWeek(w.tag)] })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
}

/** La carte des catégories EXACTEMENT comme LohnBereich.jsx:181-195 la
 *  compose — mêmes sources, même liste d'arguments, `buero` absent. */
async function kategorienJeMaWieDieLohnTuer(sd, einsaetze) {
  const antraege = await sGet("state:antraege", []);
  const map = new Map();
  for (const ma of sd.mitarbeiter || []) {
    const kats = kategorienAusDaten({ monat: MONAT, ma, antraege,
      schulungen: [], feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze });
    if (kats.length) map.set(namensSchluessel(ma.name), kats);
  }
  return map;
}

// ------------------------------------------------------------
//  ① + ② REJEU — « Büro : la somme des Lohnarten DATEV égale le Brutto au
//     centime » et « le CSV DATEV porte une ligne pour les heures Büro
//     payées ».
//
//  VERDICT : SAIN, PROUVÉ PAR LES PORTES (le code n'est pas touché). La
//  journée de bureau est réellement saisie, réellement validée, réellement
//  relue — et elle n'arrive JAMAIS chez `berechneLohnMonat` : la porte du
//  Lohn n'a pas de source `buero` à lui donner. L'euro n'est pas perdu pour
//  autant : il sort par sa porte, sous la Lohnart 1010, et le rejeu ajoute la
//  mesure que le verdict d'origine ne faisait pas — la somme des DEUX
//  exports égale la somme des DEUX Brutto, au centime. C'est la règle du
//  n°143 (« deux exports séparés »), pas un euro qui manque.
// ------------------------------------------------------------
describe("NACHSPIEL DATEV ①② · la journée de bureau, saisie et validée par sa porte", () => {
  let SD, KONFIG, EINS, BUERO;

  beforeEach(async () => {
    SD = await stand();
    KONFIG = await lohnRepository.konfig();
    EINS = await chantier();
    // ① la saisie du Lohn-Managers, puis SA validation (Bloc 15).
    const ein = await bueroRepository.eintragen({ maId: MA_ID, datum: "2026-08-03",
      von: "08:00", bis: "16:00", stunden: 8, notiz: "Angebote & Dispo", akteur: "Lohnbüro" });
    await bueroRepository.pruefen(ein.id, "Lohnbüro");
    BUERO = await bueroRepository.liste();
  });

  it("le socle : la journée est au magasin, validée, et le chantier a sa Schicht", () => {
    expect(BUERO).toHaveLength(1);
    expect(BUERO[0].stunden).toBe(8);
    expect(BUERO[0].geprueft, "seul le validé fait foi").toBeTruthy();
    expect(EINS).toHaveLength(1);
  });

  it("SAIN — la porte du Lohn n'a pas de source `buero` : aucune journée Büro n'atteint le DATEV du chantier", async () => {
    const jeMa = await kategorienJeMaWieDieLohnTuer(SD, EINS);
    // La carte du mois, telle que l'écran la construit : PAS de Büro dedans.
    expect([...jeMa.values()].flat().filter((k) => k.kuerzel === "Büro")).toHaveLength(0);

    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: KONFIG,
      monat: MONAT, kategorienJeMa: jeMa });
    const zeilen = datevZeilen(res, SD);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].brutto, "7,5 h × 20,00 € — la Schicht seule").toBe(150);
    // L'étalon du n°230 tient sur ce que cette porte publie.
    expect(summeDerLohnarten(zeilen)).toBe(res.rows[0].brutto);
    expect(csvDatev(res, SD, null)).not.toContain("Büro");
    expect(zeilen.some((z) => z.lohnart === 1010), "1010 est la Lohnart du Büro").toBe(false);
  });

  it("SAIN — le pont SAIT écrire la journée Büro : il lui manque seulement la source que cette porte ne passe pas", async () => {
    // La MÊME journée, la MÊME fonction — avec `buero`, elle sort ; sans,
    // elle ne sort pas. La différence est la liste d'arguments de l'appelant,
    // et c'est cela, la règle du n°143.
    const mit = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], buero: BUERO });
    expect(mit.filter((k) => k.kuerzel === "Büro")).toHaveLength(1);
    expect(mit.find((k) => k.kuerzel === "Büro").stunden).toBe(8);
    const ohne = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0],
      antraege: [], schulungen: [], feiertage: [], einsaetze: EINS });
    expect(ohne.filter((k) => k.kuerzel === "Büro")).toHaveLength(0);
  });

  it("SAIN — l'euro du Büro sort par SA porte : 160,00 € sous la Lohnart 1010, et rien ne se perd", async () => {
    const lohn = bueroLohnMonat(BUERO, SD, MONAT);
    const bz = bueroDatevZeilen(lohn, SD, MONAT);
    expect(bz).toHaveLength(1);
    expect(bz[0].lohnart).toBe(1010);
    expect(bz[0].stunden).toBe(8);
    expect(bz[0].betrag).toBe(160);
    expect(bueroCsvDatev(lohn, SD, MONAT)).toContain("Bürolohn");

    // LA MESURE QUE LE VERDICT D'ORIGINE NE FAISAIT PAS : les deux fichiers
    // mis bout à bout ne perdent pas un centime de ce qui a été saisi.
    const jeMa = await kategorienJeMaWieDieLohnTuer(SD, EINS);
    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: KONFIG,
      monat: MONAT, kategorienJeMa: jeMa });
    const gesamtBrutto = Math.round((res.rows[0].brutto
      + bz.reduce((s, z) => s + z.betrag, 0)) * 100) / 100;
    const gesamtLohnarten = Math.round((summeDerLohnarten(datevZeilen(res, SD))
      + summeDerLohnarten(bz)) * 100) / 100;
    expect(gesamtBrutto).toBe(310);          // 150,00 € chantier + 160,00 € bureau
    expect(gesamtLohnarten).toBe(gesamtBrutto);
  });

  // 03.09.2026 (13 h, rejeu du rejeu) — LA BORNE QUE LE PREMIER NACHSPIEL
  // N'AVAIT PAS MESURÉE, ET LE RECENSEMENT QUI LA TIENT FERMÉE.
  //
  // Le rejeu du matin s'arrêtait au constat « la porte du Lohn ne passe pas
  // `buero` », en nommant DEUX appelants. Il y en a huit : NachweisTab.jsx:67,
  // 115 et 226 passent `buero`, et LohnBereich.jsx:751 aussi. Le verdict tient
  // quand même — ces quatre-là nourrissent `nachweisMonat`/`nachweisReihe`, le
  // document, jamais `berechneLohnMonat` — mais il tenait sur un comptage faux,
  // et la marge entre « aucun appelant » et « aucun appelant DE CETTE PORTE »
  // est exactement ce qui décide du verdict. On la mesure donc des deux côtés.
  it("SAIN (la borne, mesurée) — CE QUE coûterait une journée Büro si elle entrait par la porte du Lohn", async () => {
    // Personne ne construit cette carte-là ; on la construit ici pour voir le
    // prix. La journée est la MÊME que ci-dessus, sortie du magasin, et la
    // fonction qui la range est la vraie.
    const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], buero: BUERO });
    const jeMa = new Map([[namensSchluessel(NAME), kats]]);
    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: KONFIG,
      monat: MONAT, kategorienJeMa: jeMa });

    // Le Brutto la PREND (kategorienLohn : le catalogue `funktionen.js:66`
    // donne `buero` bezahlt:true) …
    expect(res.rows[0].katJe.buero.bezahlt).toBe(true);
    expect(res.rows[0].katBetrag).toBe(160);
    expect(res.rows[0].brutto, "150,00 € chantier + 160,00 € bureau").toBe(310);
    // … et le fichier DATEV ne l'écrit PAS : `KATEGORIE_LOHNART` (logic.js:832)
    // ne connaît que up/krank/urlaub/feiertag, et `datevZeilen` saute en
    // silence toute catégorie qu'il n'y trouve pas (logic.js:880).
    const zeilen = datevZeilen(res, SD);
    expect(zeilen.some((z) => z.bezeichnung === "Büro"), "aucune ligne Büro").toBe(false);
    // Voilà l'état dénoncé, chiffré : 160,00 € de moins chez le Steuerberater
    // que sur la colonne Brutto du CSV voisin. C'est bien un défaut EN
    // PUISSANCE — il n'a simplement aucun producteur (les quatre `it` ci-dessus
    // et le recensement ci-dessous), et le refermer en ajoutant `buero: 1010`
    // à KATEGORIE_LOHNART ferait sortir l'euro du Büro DEUX fois, une par
    // export : ce serait casser le n°143 pour parer un scénario sans porte.
    expect(summeDerLohnarten(zeilen)).toBe(150);
    expect(res.rows[0].brutto - summeDerLohnarten(zeilen)).toBe(160);
  });

  it("SAIN — le recensement : les DEUX portes qui nourrissent berechneLohnMonat ne passent pas `buero`, les autres ne mènent pas au DATEV", async () => {
    // Un grep ne prouve rien tout seul (c'est le reproche fait au banc
    // d'origine) — mais après la mesure ci-dessus, il a un rôle précis : dire
    // combien de portes existent, pour qu'une neuvième ne s'ouvre pas sans
    // faire rougir ce banc. La mesure donne le prix, ce bloc tient la liste.
    const { readFileSync } = await import("node:fs");
    const lb = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const nt = readFileSync("src/modules/lohn/components/NachweisTab.jsx", "utf8");

    // ① la porte de l'écran Lohn — la carte va DROIT à berechneLohnMonat.
    //
    // BUGS-947 / L12 (S165-3) : cette porte s'appelle desormais
    // `kategorienJeMaFuer(monat)` — elle construit la carte pour un mois
    // QUELCONQUE, parce que le brut du mois PRECEDENT se calculait sans elle
    // (le Vormonat paraissait trop bas, et l'ecart annoncait un faux saut).
    // Ce qui est mesure ici ne change pas d'un iota : la porte du Lohn passe
    // par `kategorienAusDaten` et n'a AUCUNE source `buero`.
    // 04.11.2026 · AUD-D16-G5-012 : la carte vit dans lohn/lohnMonatQuelle.js (ré-exportée par LohnBereich).
    expect(lb).toContain("export { kategorienJeMaBauer }");
    const lq = readFileSync("src/modules/lohn/lohnMonatQuelle.js", "utf8");
    const debut = lq.indexOf("export function kategorienJeMaBauer(");
    const carteLohn = lq.slice(debut, lq.indexOf("export function lohnMonatArgumente(", debut));
    expect(carteLohn).toContain("kategorienAusDaten(");
    expect(carteLohn, "la porte du Lohn n'a pas de source Büro").not.toContain("buero");
    // ② la porte de l'écran legacy — même carte, même moteur.
    const carteApp = app.slice(app.indexOf("const lmq=useLohnMonatQuellen("));
    expect(carteApp.slice(0, 600)).toContain("kategorienJeMaFuer:lmq.kategorienJeMaFuer");
    expect(carteApp.slice(0, 600)).not.toContain("buero");

    // …et les quatre appelants qui, EUX, passent `buero` : tous documentaires.
    /** Les appels de `kategorienAusDaten` qui reçoivent une source `buero`.
     *  On lit la liste d'arguments telle quelle — jusqu'à l'appel suivant, ou
     *  600 caractères — plutôt qu'un `}` à apparier : les commentaires de règle
     *  vivent DANS ces listes, et une accolade cherchée à la main s'y perd. */
    const avecBuero = (src) => {
      let n = 0;
      for (let i = src.indexOf("kategorienAusDaten({"); i >= 0;
        i = src.indexOf("kategorienAusDaten({", i + 1)) {
        const suivant = src.indexOf("kategorienAusDaten({", i + 1);
        const fin = Math.min(suivant < 0 ? src.length : suivant, i + 600);
        // `buero: quellen.buero` (NachweisTab) ET `buero,` en abrégé
        // (LohnBereich:752) : c'est la MÊME source passée, écrite deux façons.
        if (/\bbuero\s*[:,}]/.test(src.slice(i, fin))) n++;
      }
      return n;
    };
    expect(avecBuero(nt), "NachweisTab : trois (kategorienAlle, azkVormonatAuto, journal)").toBe(3);
    expect(avecBuero(lb), "LohnBereich : un seul, la série de PDF").toBe(1);
    // Aucun d'eux ne touche la porte de la paie : le DATEV du chantier ne se
    // fabrique qu'en un endroit, et il lit `resA`, pas ces cartes-là.
    //
    // 05.09.2026 · DÉCISION 1 — RESSERRÉ, PAS DÉSARMÉ. La porte reste UNIQUE
    // et lit toujours `resA` ; elle porte désormais, en troisième argument, la
    // question de la Freigabe (« une ligne non freigegeben ne sort pas, et le
    // fichier le dit »). Le banc garde donc les deux faits — la source, et le
    // fait qu'il n'y en a qu'une — au lieu d'une chaîne figée qui interdisait
    // à cette porte de recevoir une question.
    expect(lb).toMatch(/datevZeilen\(resA, sd\b/);
    // gros-1 n°15 (1304bed6b9, 08.12, clé stamm:fix_gros1_1208) : sous AN, la ligne
    // d'UN homme se fabrique de SA ligne de resA (`{ ...resA, rows: [A] }`) au lieu
    // du regroupement par nom (homonymes). Deux appels, une seule source : resA,
    // même sd, même question de Freigabe — jamais `buero`.
    expect(lb.match(/datevZeilen\(/g),
      "le DATEV du chantier se fabrique de resA seul (deux appels depuis gros-1 n°15)").toHaveLength(2);
    expect(lb.match(/datevZeilen\((?:resA|\{ \.\.\.resA, rows: \[A\] \}), sd, \{ istFrei: istFreiFuerExport \}\)/g),
      "chaque appel lit resA").toHaveLength(2);
    expect(nt, "l'onglet Nachweis n'exporte aucun DATEV").not.toContain("datevZeilen");
  });
});

// ------------------------------------------------------------
//  ③ REJEU — « un Vertragsart stocké sous son LIBELLÉ paie le Krank comme
//     sous son id ».
//
//  VERDICT : SAIN, PROUVÉ — et cette fois par des portes, pas par un grep.
//  Le domaine des valeurs stockables est parcouru EN ENTIER à travers le
//  magasin (huit écritures, huit relectures) ; l'importateur Excel est
//  réellement exécuté sur un classeur qui PORTE une colonne de contrat, et
//  le Mitarbeiter qu'il fabrique n'a pas de champ `vertrag` du tout ; et le
//  catalogue lui-même est mesuré : aucun `id` n'est égal à un `label`, donc
//  le `<select>` des Stammdaten ne peut pas écrire un libellé.
//
//  CE QUE LE REJEU ÉPINGLE EN PLUS, et qui n'était nulle part : ce que
//  COÛTERAIT le libellé s'il entrait un jour. Mesuré ici — le Krank tombe à
//  0,00 € en silence. Le jour où un importateur écrira ce champ, la dernière
//  mesure de ce bloc dira exactement ce qui se passe.
// ------------------------------------------------------------
describe("NACHSPIEL DATEV ③ · le contrat, sur tout le domaine réellement stockable", () => {
  /** Un arrêt maladie d'UN jour ouvré. `state:antraege` n'a pas de
   *  repository : son SEUL écrivain est `setAntraege` (App.jsx:877), qui
   *  appelle `spiegelSchreiben` — un `useCallback` qui n'est rien d'autre
   *  qu'un `sSet` habillé d'un verdict (n°119). Le hook vit dans un
   *  composant ; on emprunte donc le point d'écriture qu'il emprunte. */
  async function krankTag() {
    await sSet("state:antraege", [{ id: "abw-1", typ: "krank",
      status: "genehmigt", name: NAME, von: "2026-08-03", bis: "2026-08-03" }]);
    expect(await sGet("state:antraege", []), "l'absence est au magasin").toHaveLength(1);
  }

  it.each(VERTRAGSARTEN.map((v) => [v.id, v.id === "vollzeit_168" ? 160 : 0]))(
    "SAIN · vertrag=%s (écrit et RELU au magasin) : le Krank vaut %s € — règle du n°64",
    async (vertragId, erwartet) => {
      const sd = await stand(vertragId);
      await krankTag();
      expect(sd.mitarbeiter[0].vertrag, "le contrat a fait l'aller-retour").toBe(vertragId);
      const konfig = await lohnRepository.konfig();
      const jeMa = await kategorienJeMaWieDieLohnTuer(sd, []);
      expect([...jeMa.values()].flat().map((k) => k.kuerzel)).toEqual(["Krank"]);
      const res = berechneLohnMonat({ einsaetze: [], sd, konfig, monat: MONAT,
        kategorienJeMa: jeMa });
      expect(res.rows[0].katBetrag).toBe(erwartet);
      // Et l'étalon du n°230 tient dans les huit cas.
      expect(summeDerLohnarten(datevZeilen(res, sd))).toBe(res.rows[0].brutto);
    }
  );

  it("SAIN — aucun `id` du catalogue n'est un `label` : le <select> des Stammdaten ne peut pas écrire un libellé", () => {
    const ids = new Set(VERTRAGSARTEN.map((v) => v.id));
    for (const v of VERTRAGSARTEN) expect(ids.has(v.label)).toBe(false);
    expect(ids.size).toBe(VERTRAGSARTEN.length);
  });

  it("SAIN — l'importateur Excel, RÉELLEMENT exécuté sur une colonne de contrat, n'écrit pas le champ", () => {
    // Un classeur comme celui que la maison importe : la feuille Stammdaten,
    // un homme en ligne 4, et — c'est le point — une colonne qui porte le
    // LIBELLÉ du contrat, juste à côté des champs que l'import connaît.
    const ws = {
      "!ref": "A1:Z40",
      H4: { t: "s", v: NAME },
      I4: { t: "s", v: "2024-01-08" },
      J4: { t: "s", v: "0151 2345678" },
      U4: { t: "s", v: "DE" },
      X4: { t: "s", v: "Vollzeit 168 h" },   // le libellé, offert à l'import
      Y4: { t: "s", v: "vollzeit_168" },     // …et l'id, offert lui aussi
    };
    const { stammdaten } = parseWorkbook({ SheetNames: ["Stammdaten"], Sheets: { Stammdaten: ws } });
    expect(stammdaten.mitarbeiter).toHaveLength(1);
    expect(stammdaten.mitarbeiter[0].name).toBe(NAME);
    // Ni le libellé ni l'id : l'import ne connaît pas ce champ, il ne peut
    // donc pas poser une valeur hors domaine.
    expect(Object.keys(stammdaten.mitarbeiter[0])).not.toContain("vertrag");
    expect(JSON.stringify(stammdaten)).not.toContain("Vollzeit 168 h");
  });

  it("SAIN (la borne, mesurée) — CE QUE coûterait un libellé s'il entrait : le Krank tombe à 0,00 € sans un mot", async () => {
    // Aucune porte ne produit cet état (les trois mesures ci-dessus) — mais
    // s'il naissait, il ne ferait PAS de bruit : `vertragsart()` ne trouve
    // rien, `krankBezahlt` rend faux, et l'homme est payé zéro. On l'épingle
    // pour que le jour où un importateur écrira ce champ, la perte ait déjà
    // un nom et un chiffre au banc.
    const sd = await stand("Vollzeit 168 h");
    await krankTag();
    const konfig = await lohnRepository.konfig();
    const jeMa = await kategorienJeMaWieDieLohnTuer(sd, []);
    const res = berechneLohnMonat({ einsaetze: [], sd, konfig, monat: MONAT,
      kategorienJeMa: jeMa });
    // `katStunden` ne compte que les heures PAYÉES ; le détail par catégorie,
    // lui, garde les heures DOCUMENTÉES même non payées (n°104).
    expect(res.rows[0].katJe.krank.stunden, "les heures restent documentées").toBe(8);
    expect(res.rows[0].katJe.krank.bezahlt, "…mais elles ne sont pas payées").toBe(false);
    expect(res.rows[0].katBetrag, "…et l'argent ne suit pas").toBe(0);
    // La comparaison qui donne la mesure son sens : le MÊME homme, sous l'id.
    const sdId = await stand("vollzeit_168");
    await krankTag();
    const resId = berechneLohnMonat({ einsaetze: [], sd: sdId, konfig, monat: MONAT,
      kategorienJeMa: await kategorienJeMaWieDieLohnTuer(sdId, []) });
    expect(resId.rows[0].katBetrag).toBe(160);
  });
});

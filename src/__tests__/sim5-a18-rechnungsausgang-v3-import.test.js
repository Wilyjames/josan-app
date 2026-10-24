// ============================================================
//  SIM5 · ABW-RECHNUNGSAUSGANG-V3-IMPORT-01 (A18) — LE REGISTRE V3 SE LIT
//  SANS FANTÔME ET SANS PERTE.
//
//  Le classeur « Rechnungsausgang v3 » n'a pas la forme du registre d'avant :
//  il porte un bloc de KPI en tête (lignes 1 à 5), son en-tête est en ligne 7,
//  ses feuilles sont MENSUELLES, et il traîne des feuilles de tableau de bord
//  qui ne sont pas des registres. `parseRegister` doit en sortir les factures,
//  et RIEN d'autre.
//
//  CE BANC N'UTILISE AUCUN CHIFFRE RÉEL DE CLIENT. La fixture est SYNTHÉTIQUE
//  et n'a de commun avec le classeur que sa FORME — c'est la consigne de la
//  campagne, et elle vaut aussi pour un banc : un dépôt ne porte pas les
//  factures d'un client. Le seul nombre repris du constat est le rapport de
//  proportionnalité du cas Nr 2541, parce que c'est lui qui est en cause.
//
//  DEUX FAÇONS DE SE TROMPER, ET LE BANC GARDE LES DEUX :
//   · le FANTÔME — une ligne qui n'est pas une facture entre quand même (la
//     ligne « SUMME » du bas de feuille porte un Netto : elle a tout l'air
//     d'une facture pour qui ne lit que les colonnes) ;
//   · la PERTE — une facture vraie n'entre pas, ou entre sans sa période,
//     parce que sa forme de Leistungszeitraum n'est pas reconnue.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { parseRegister, parseZeitraum, zahlAusZelle, zeitraumMeldung } from "../lib/excel.js";
import { rowAnrs } from "../modules/ln/rechnung.js";

//  La forme du v3 : cinq lignes de KPI, une ligne vide, l'en-tête en ligne 7.
const KPI = [
  ["Rechnungsausgang 2026", null, null, null, null],
  ["Offen (Netto)", 12345.67, null, null, null],
  ["Bezahlt (Netto)", 23456.78, null, null, null],
  ["Überfällig", 2, null, null, null],
  ["Stand", "22.10.2026", null, null, null],
  [],
];
const KOPF = ["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto",
  "Eingegangenes Brutto", "Offen", "Status", "Datum", "Leistungszeitraum", "Jahr"];

/** Une feuille de registre au format v3. */
const blatt = (zeilen) => XLSX.utils.aoa_to_sheet([...KPI, KOPF, ...zeilen]);
/** Une feuille de tableau de bord : des chiffres, aucun en-tête de registre. */
const brett = () => XLSX.utils.aoa_to_sheet([
  ["Dashboard"], ["Monat", "Umsatz"], ["Mai", 9999.99], ["Juni", 8888.88],
]);

function mappe(blaetter) {
  const wb = XLSX.utils.book_new();
  for (const [name, ws] of blaetter) XLSX.utils.book_append_sheet(wb, ws, name);
  return wb;
}

describe("A18 ① le fantôme : ce qui n'est pas une facture n'entre pas", () => {
  it("la ligne SUMME du bas de feuille est écartée, bien qu'elle porte un Netto", () => {
    const r = parseRegister(mappe([["Mai 2026", blatt([
      ["2541", "A-1", "Baustelle Nord", "Kunde A", 1000, 1190, 1190, 0, "bez.", "04.05.2026", "04.05.2026", 2026],
      ["SUMME", null, null, null, 1000, 1190, 1190, 0, null, null, null, null],
    ])]]));
    expect(r.map((x) => x.nr), "SUMME n'est pas un numéro de facture").toEqual(["2541"]);
  });

  it("une ligne sans Netto NI Baustelle n'entre pas, et un numéro réservé vide non plus", () => {
    const r = parseRegister(mappe([["Mai 2026", blatt([
      ["2542", null, "Baustelle Süd", "Kunde B", 500, 595, 0, 595, "offen", "05.05.2026", "05.05.2026", 2026],
      ["2543", null, null, null, null, null, null, null, null, null, null, null],
    ])]]));
    expect(r.map((x) => x.nr), "le numéro réservé vide reste vide").toEqual(["2542"]);
  });

  it("un BLOC de numéros réservés vides est écarté en entier, et n'emporte pas les vraies factures", () => {
    //  Demandé par la coordination : le classeur réserve d'avance une plage de
    //  numéros pour le mois (mesuré sur « Oktober », 46 lignes). Chacune porte
    //  SON NUMÉRO et rien d'autre. Une ligne par ligne, le filtre `!netto &&
    //  !bst` les écarte — mais la vraie question est le BLOC : 46 lignes
    //  consécutives ne doivent ni entrer, ni empêcher les factures qui les
    //  suivent d'entrer. Un numéro réservé est une place gardée, pas une
    //  facture : il n'existe au registre que le jour où il porte un montant
    //  ou un chantier.
    const reserves = [];
    for (let n = 70; n <= 115; n++) reserves.push([String(n), null, null, null, null, null, null, null, null, null, null, null]);
    const r = parseRegister(mappe([["Oktober 2026", blatt([
      ["69", null, "Baustelle Nord", "Kunde A", 300, 357, 357, 0, "bez.", "02.10.2026", "02.10.2026", 2026],
      ...reserves,
      ["116", null, "Baustelle Süd", "Kunde B", 150, 178.5, 0, 178.5, "offen", "30.10.2026", "30.10.2026", 2026],
    ])]]));
    expect(r.map((x) => x.nr), "les 46 places gardées restent gardées, et les deux factures entrent").toEqual(["69", "116"]);
  });

  it("un numéro réservé qui porte DÉJÀ un chantier entre, même sans Netto", () => {
    //  Le revers de la clause ci-dessus, et c'est la règle de l'avenant : ce
    //  qui exclut est « sans Netto NI Baustelle ». Dès qu'un chantier est
    //  nommé, la ligne n'est plus une place gardée : elle est une facture en
    //  cours de saisie, et la perdre serait la seconde façon de se tromper.
    const [r] = parseRegister(mappe([["Oktober 2026", blatt([
      ["117", null, "Baustelle Ost", null, null, null, null, null, null, null, null, 2026],
    ])]]));
    expect(r && r.nr, "un chantier nommé suffit à faire exister la ligne").toBe("117");
    expect(r.netto, "sans montant, le Netto est zéro et non inventé").toBe(0);
  });

  it("une feuille de tableau de bord n'est pas un registre", () => {
    const r = parseRegister(mappe([
      ["Übersicht", brett()],
      ["Mai 2026", blatt([["2544", null, "Baustelle Ost", "Kunde C", 100, 119, 0, 119, "offen", "06.05.2026", "06.05.2026", 2026]])],
    ]));
    expect(r.map((x) => x.nr)).toEqual(["2544"]);
  });
});

describe("A18 ② la perte : une facture vraie entre, avec sa période", () => {
  it("les numéros RK-2026-n sont des factures et sont gardés", () => {
    const r = parseRegister(mappe([["Juni 2026", blatt([
      ["RK-2026-7", null, "Baustelle West", "Kunde D", 250, 297.5, 0, 297.5, "offen", "02.06.2026", "02.06.2026", 2026],
    ])]]));
    expect(r.map((x) => x.nr), "un RK n'est pas moins une facture qu'un numéro nu").toEqual(["RK-2026-7"]);
  });

  it("parseZeitraum lit les deux formes abrégées du v3", () => {
    //  LA FORME DE L'ATTENTE COMPTE. Une première rédaction de ce banc
    //  comparait `toISOString().slice(0,10)`, donc une date UTC, à un jour de
    //  calendrier. Le conteneur est à Berlin : le 4 mai à minuit local est le
    //  3 mai à 22 h UTC, et le banc rougissait sur un correctif JUSTE. Un
    //  banc qui dépend du fuseau ne mesure pas le code, il mesure la machine.
    //  L'attente se construit donc comme le code la construit — `new Date(an,
    //  mois, jour)` — et on compare les jours de calendrier LOCAUX.
    const jour = (d) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
    //  « 04 -17.05.2026 » : le début ne porte QUE son jour — le mois et
    //  l'année se lisent sur la fin, qui est complète.
    const a = parseZeitraum("04 -17.05.2026");
    expect(jour(a.von), "04 -17.05.2026 → début").toBe("2026-5-4");
    expect(jour(a.bis), "04 -17.05.2026 → fin").toBe("2026-5-17");
    //  « 18.05 -22.05.2026 » : le début porte jour et mois, pas l'année.
    const b = parseZeitraum("18.05 -22.05.2026");
    expect(jour(b.von), "18.05 -22.05.2026 → début").toBe("2026-5-18");
    expect(jour(b.bis), "18.05 -22.05.2026 → fin").toBe("2026-5-22");
  });

  it("une facture dont le Leistungszeitraum est abrégé entre AVEC ses bornes", () => {
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2545", null, "Baustelle Nord", "Kunde A", 800, 952, 0, 952, "offen", "17.05.2026", "04 -17.05.2026", 2026],
    ])]]));
    //  La ligne porte la date en ISO (UTC), comme `parseRegister` l'écrit :
    //  l'attente se construit donc de la même façon, et non à la main.
    expect(r.von, "sans ses bornes, la facture est muette au Statistiker").toBe(new Date(2026, 4, 4).toISOString());
    expect(r.bis).toBe(new Date(2026, 4, 17).toISOString());
  });
});

describe("A18 ③ le statut en cellule DATE vaut « offen »", () => {
  it("une date dans la colonne Status ne devient pas un statut parasite", () => {
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2546", null, "Baustelle Süd", "Kunde B", 400, 476, 0, 476, new Date(2026, 4, 20), "20.05.2026", "20.05.2026", 2026],
    ])]]));
    expect(r.status, "une date n'est pas « bez. » : la facture est ouverte").toBe("offen");
    expect(r.eingNetto, "rien n'est encaissé sur une facture ouverte").toBe(0);
  });
});

describe("A18 ④ le cas Nr 2541 : l'Erlös suit l'encaissé, au centime", () => {
  it("un encaissé partiel donne 2 499,36 € de Netto encaissé", () => {
    //  Le rapport du constat : netto × encaissé_brut ÷ brut.
    //  2 974,24 × 2 499,38 ÷ 2 974,26 = 2 499,363… → 2 499,36.
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2541", null, "Baustelle Nord", "Kunde A", 2974.24, 2974.26, 2499.38, 474.88, "teilweise", "04.05.2026", "04 -17.05.2026", 2026],
    ])]]));
    expect(r.eingNetto, "c'est cette somme que le Statistiker et la Rentabilität doivent lire").toBe(2499.36);
    expect(r.netto).toBe(2974.24);
  });
});

// ============================================================
//  LES TROIS RESTES MESURÉS PAR LA COORDINATION PRINCIPALE SUR LE VRAI
//  CLASSEUR (lecture seule) — rejoués ici sur fixture SYNTHÉTIQUE.
// ============================================================
describe("A18 ⑤ reste (a) — l'espace collée au séparateur", () => {
  it("« 04 - 17 .05.2026 » se lit comme « 04 -17.05.2026 »", () => {
    const jour = (d) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
    const a = parseZeitraum("04 - 17 .05.2026");
    expect(jour(a.von), "une espace avant le point du mois n'est pas une information").toBe("2026-5-4");
    expect(jour(a.bis)).toBe("2026-5-17");
    //  Et la forme pleine, espacée elle aussi, continue de se lire.
    const b = parseZeitraum("04.05.2026 - 17.05.2026");
    expect(jour(b.von)).toBe("2026-5-4");
    expect(jour(b.bis)).toBe("2026-5-17");
  });

  it("une période qu'on ne sait PAS lire reste vide — elle ne devient pas le 1er janvier", () => {
    //  TROUVÉ EN MESURANT LE RESTE (a), ET PIRE QUE LUI. `revDate` fait
    //  `new Date(<chaîne>)`, et V8 est indulgent : « Mai 2026 » n'y lit que
    //  l'année et rendait le 1er JANVIER 2026. La facture de mai se rangeait
    //  donc en janvier chez le Statistiker et dans la Rentabilität, sans que
    //  rien le dise. Une période vide se voit et se corrige ; une période
    //  fausse se croit.
    expect(parseZeitraum("Mai 2026")).toEqual({ von: null, bis: null });
    expect(parseZeitraum("2026")).toEqual({ von: null, bis: null });
    expect(parseZeitraum("KW 20")).toEqual({ von: null, bis: null });
    //  La forme ISO, que `revDate` lit sans deviner, reste acceptée.
    const iso = parseZeitraum("2026-05-04");
    expect(iso.von && iso.von.getFullYear()).toBe(2026);
  });
});

describe("A18 ⑥ reste (b) — « bez. » avec un encaissé de zéro : facture à 0 € ou perte ?", () => {
  //  MESURÉ, PAS SUPPOSÉ. Avec un statut « bez. », `eingNetto` ne peut valoir
  //  0 que si le NETTO lui-même se lit 0. Les trois chemins ci-dessous sont
  //  tout ce que le code permet, et DEUX d'entre eux rendent le même 0 : le
  //  registre seul ne peut donc pas distinguer une vraie facture à 0 € d'un
  //  montant que le lecteur de nombre n'a pas su lire. Le discriminant n'est
  //  pas ici, il est dans la CELLULE de la facture 2688.
  const ligne = (netto, eingB, brutto, status) => parseRegister(mappe([["Mai 2026", blatt([
    ["2688", null, "Baustelle Nord", "Kunde A", netto, brutto, eingB, 0, status, "04.05.2026", "04.05.2026", 2026],
  ])]]))[0];

  it("chemin ① — une vraie facture à 0 € payée rend bien 0", () => {
    const r = ligne(0, 0, 0, "bez.");
    expect(r.netto).toBe(0);
    expect(r.eingNetto).toBe(0);
  });

  it("chemin ② — un montant illisible rend 0 AUSSI, mais il ne se tait plus", () => {
    //  CETTE CLAUSE A ÉTÉ RÉÉCRITE. Elle disait d'abord que « 2.974,24 EUR »
    //  valait 0 « sans le dire » — c'était vrai, et c'est exactement ce que
    //  l'extension du 22.10 à 22 h 38 a réparé : ce montant se lit maintenant.
    //  L'ambiguïté qu'elle gardait n'existe donc plus sous cette forme-là.
    //  Ce qui reste vrai, et qu'elle garde désormais : un montant qu'on ne
    //  sait VRAIMENT pas lire vaut toujours 0 — on ne devine pas un chiffre —
    //  mais la ligne le NOMME, donc le 0 n'est plus muet.
    const lu = ligne("2.974,24 EUR", 0, 0, "bez.");
    expect(lu.netto, "le mot d'une monnaie ne cache plus le montant").toBe(2974.24);
    const illisible = ligne("ca. 2974", 0, 0, "bez.");
    expect(illisible.netto).toBe(0);
    expect(illisible.geldNichtGelesen.map((d) => d.spalte)).toContain("netto");
  });

  it("chemin ③ — un encaissé vide avec un brut connu rend le NETTO, pas zéro", () => {
    //  C'est la réparation du défaut 51, et elle tient : ce chemin-ci ne peut
    //  donc pas expliquer un eingNetto de 0 sur une facture « bez. ».
    const r = ligne(500, 0, 595, "bez.");
    expect(r.eingNetto).toBe(500);
  });
});

describe("A18 ⑦ reste (c) — le rapprochement marche sans A-Nummer", () => {
  it("une ligne sans Objekt entre, porte un anr vide, et se rapproche par le NOM du chantier", () => {
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2700", null, "Baustelle Nord", "Kunde A", 900, 1071, 1071, 0, "bez.", "04.05.2026", "04.05.2026", 2026],
    ])]]));
    expect(r.nr, "le numéro suffit à faire exister la facture").toBe("2700");
    expect(r.anr, "sans Objekt, l'A-Nummer est vide — pas absente, vide").toBe("");
    //  `matchtBaustelle` de ln/rechnung.js est « anr OU nom du chantier » :
    //  sans A-Nummer, c'est le nom qui rapproche, et `rowAnrs` doit rendre une
    //  liste VIDE pour que le `some(...)` cède la main au nom au lieu de jeter.
    expect(rowAnrs(r), "une liste vide laisse le nom du chantier rapprocher").toEqual([]);
    expect(r.baustelle).toBe("Baustelle Nord");
  });
});

// ============================================================
//  EXTENSION ÉCRITE DU 22.10 À 22 h 38 (CONSIGNES §0 bis, kampagne 0aedeeca2,
//  par délégation, signée « coordinateur cloud ») — LIMITÉE AU LECTEUR DE
//  L'IMPORT DU RECHNUNGSAUSGANG. Deux choses, et rien de plus : le mot « EUR »
//  se retire comme le signe €, et une cellule d'argent NON LUE ne rend plus 0
//  en silence — elle se nomme.
// ============================================================
describe("A18 ⑧ le mot « EUR » se retire comme le signe €", () => {
  it("« 2.974,24 EUR » vaut 2 974,24, collé ou espacé", () => {
    const [a] = parseRegister(mappe([["Mai 2026", blatt([
      ["2800", null, "Baustelle Nord", "Kunde A", "2.974,24 EUR", "2.974,26 EUR", "2.499,38EUR", 0, "teilweise", "04.05.2026", "04.05.2026", 2026],
    ])]]));
    expect(a.netto, "le mot d'une monnaie n'est pas un chiffre, et il n'empêche pas de lire").toBe(2974.24);
    expect(a.brutto).toBe(2974.26);
    expect(a.eingB).toBe(2499.38);
    expect(a.eingNetto, "et le calcul proportionnel retrouve le centime du cas 2541").toBe(2499.36);
  });

  it("le lecteur de nombre de la maison, lui, NE CHANGE PAS pour ses autres appelants", () => {
    //  La condition écrite de l'extension : elle est limitée à l'import du
    //  Rechnungsausgang. `zahlAusZelle` est exporté et lu ailleurs ; sa valeur
    //  de retour reste donc exactement ce qu'elle était.
    expect(zahlAusZelle("2.974,24 EUR"), "hors de cet import, « EUR » reste illisible").toBeNaN();
    expect(zahlAusZelle("2.974,24"), "et ce qu'il lisait, il le lit toujours").toBe(2974.24);
    expect(zahlAusZelle("2.974,24 €")).toBe(2974.24);
  });
});

describe("A18 ⑨ une cellule d'argent NON LUE se nomme, au lieu de valoir zéro en silence", () => {
  it("la ligne porte un drapeau qui nomme la colonne, la cellule et la ligne du classeur", () => {
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2688", null, "Baustelle Nord", "Kunde A", "ca. 2974", 3540, 3540, 0, "bez.", "04.05.2026", "04.05.2026", 2026],
    ])]]));
    expect(r.netto, "la valeur reste 0 — on ne devine pas un montant").toBe(0);
    expect(Array.isArray(r.geldNichtGelesen), "la ligne dit ce qu'elle n'a pas su lire").toBe(true);
    expect(r.geldNichtGelesen.length).toBe(1);
    const d = r.geldNichtGelesen[0];
    expect(d.spalte).toBe("netto");
    //  Bloc KPI (6 lignes) + en-tête (ligne 7) → la première facture est en
    //  ligne 8 du classeur, et « Netto » est la cinquième colonne : E8.
    expect(d.zelle, "nommer la cellule, pour qu'on aille la lire").toBe("E8");
    expect(d.zeile).toBe(8);
    expect(d.roh, "et le texte tel qu'il est écrit, sans l'interpréter").toBe("ca. 2974");
  });

  it("une facture dont tous les montants se lisent ne porte AUCUN drapeau", () => {
    //  Un drapeau qui se lève sur du normal ne serait plus un signal.
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2801", null, "Baustelle Süd", "Kunde B", 500, 595, 595, 0, "bez.", "05.05.2026", "05.05.2026", 2026],
    ])]]));
    expect(r.geldNichtGelesen, "rien à signaler, donc rien de signalé").toBeUndefined();
  });

  it("une colonne d'argent VIDE n'est pas une cellule non lue", () => {
    //  Vide se lit : c'est zéro, et la maison le sait. Le drapeau ne se lève
    //  que sur un texte PRÉSENT qui ne se lit pas.
    const [r] = parseRegister(mappe([["Mai 2026", blatt([
      ["2802", null, "Baustelle Ost", "Kunde C", 300, null, null, null, "offen", "06.05.2026", "06.05.2026", 2026],
    ])]]));
    expect(r.netto).toBe(300);
    expect(r.geldNichtGelesen).toBeUndefined();
  });
});

// ============================================================
//  LES DONNÉES BRUTES DU VRAI CLASSEUR, transmises par la coordination
//  principale (lecture seule de sa part ; ici, fixture SYNTHÉTIQUE qui n'en
//  reprend que les FORMES de date — aucune identité, aucun montant de client).
// ============================================================
describe("A18 ⑩ la facture 2688 est une vraie facture à 0 €, et non une perte", () => {
  it("Netto 0 numérique, « bez. » : elle entre, elle vaut 0, et rien n'est signalé", () => {
    //  Mesure de la principale (feuille August, L14) : Netto t=n v=0 w="0.00",
    //  Brutto 0, Eingegangenes Brutto 0, Offen 0, Status « bez. ». Donc le
    //  chemin ① du doute, et non le chemin ②.
    const [r] = parseRegister(mappe([["August 2026", blatt([
      ["2688", null, "Baustelle Nord", "Kunde A", 0, 0, 0, 0, "bez.", "14.08.2026", "14.08.2026", 2026],
    ])]]));
    expect(r && r.nr, "elle a un numéro, donc elle entre").toBe("2688");
    expect(r.netto).toBe(0);
    expect(r.eingNetto, "zéro encaissé sur zéro dû est juste").toBe(0);
    expect(r.geldNichtGelesen, "un zéro LU n'est pas un zéro illisible : aucun drapeau").toBeUndefined();
  });
});

describe("A18 ⑪ les vingt-cinq formes de période du vrai classeur", () => {
  const jour = (d) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
  const zr = (s) => { const z = parseZeitraum(s); return [jour(z.von), jour(z.bis)]; };

  it("famille ① — le jour (ou jour.mois) à point final, puis le tiret", () => {
    expect(zr("11.10.-15.12.2025"), "deux mois, deux bornes gardées").toEqual(["2025-10-11", "2025-12-15"]);
    expect(zr("19.6.-22.08.2025"), "mois à un chiffre au début").toEqual(["2025-6-19", "2025-8-22"]);
    expect(zr("12.-15.12.2025")).toEqual(["2025-12-12", "2025-12-15"]);
    expect(zr("05.-16.01.2026")).toEqual(["2026-1-5", "2026-1-16"]);
    expect(zr("19.-23.01.2026")).toEqual(["2026-1-19", "2026-1-23"]);
    expect(zr("9.-17.01.2026"), "jour à un chiffre").toEqual(["2026-1-9", "2026-1-17"]);
    expect(zr("09.-23.01.2026")).toEqual(["2026-1-9", "2026-1-23"]);
    expect(zr("12.-25.01.2026")).toEqual(["2026-1-12", "2026-1-25"]);
    expect(zr("09.-16.01.2026")).toEqual(["2026-1-9", "2026-1-16"]);
    expect(zr("11.-17.04.2025")).toEqual(["2025-4-11", "2025-4-17"]);
    expect(zr("17.-26.01.2026")).toEqual(["2026-1-17", "2026-1-26"]);
    expect(zr("19.-27.01.2026")).toEqual(["2026-1-19", "2026-1-27"]);
    expect(zr("05.-22.01.2026")).toEqual(["2026-1-5", "2026-1-22"]);
    expect(zr("19.-31.01.2026")).toEqual(["2026-1-19", "2026-1-31"]);
  });

  it("famille ② — l'année à DEUX chiffres se lit 20xx, et les bornes se gardent", () => {
    expect(zr("28.02-01.03.26"), "deux mois").toEqual(["2026-2-28", "2026-3-1"]);
    expect(zr("04-05.03.26")).toEqual(["2026-3-4", "2026-3-5"]);
    expect(zr("26.02-01.03.26")).toEqual(["2026-2-26", "2026-3-1"]);
    expect(zr("06-07.03.26")).toEqual(["2026-3-6", "2026-3-7"]);
    expect(zr("16.11-31.12.25"), "deux mois sur la même année").toEqual(["2025-11-16", "2025-12-31"]);
    expect(zr("09-11.03.26")).toEqual(["2026-3-9", "2026-3-11"]);
    expect(zr("09.02-08.03.26")).toEqual(["2026-2-9", "2026-3-8"]);
    expect(zr("25.01-20.03.26")).toEqual(["2026-1-25", "2026-3-20"]);
  });

  it("famille ③ — l'espace parasite", () => {
    expect(zr("12 - 15 .06.2026")).toEqual(["2026-6-12", "2026-6-15"]);
  });

  it("famille ④ — les DEUX fautes de frappe d'année restent ILLISIBLES et se nomment", () => {
    //  « 28.01.206 » (trois chiffres) et « 27 -29.03.20226 » (cinq) sont des
    //  fautes de frappe. La règle de la principale : elles doivent rester
    //  illisibles et se signaler — JAMAIS une date inventée. Tronquer « 206 »
    //  en 2006 ou « 20226 » en 2022 serait fabriquer une période.
    expect(parseZeitraum("28.01.206")).toEqual({ von: null, bis: null });
    expect(parseZeitraum("27 -29.03.20226")).toEqual({ von: null, bis: null });
  });

  it("une période illisible NOMME sa cellule, comme une cellule d'argent", () => {
    const [r] = parseRegister(mappe([["Maerz 2026", blatt([
      ["2900", null, "Baustelle Nord", "Kunde A", 500, 595, 0, 595, "offen", "28.01.2026", "28.01.206", 2026],
    ])]]));
    expect(r.von, "aucune date inventée").toBe(null);
    expect(r.bis).toBe(null);
    expect(r.zeitraumNichtGelesen, "la période muette se nomme").toBeTruthy();
    expect(r.zeitraumNichtGelesen.roh).toBe("28.01.206");
    expect(r.zeitraumNichtGelesen.zelle, "onzième colonne, première ligne de facture").toBe("K8");
    expect(r.zeitraumNichtGelesen.zeile).toBe(8);
  });
});

// ============================================================
//  A18 ⑫ · 23.10.2026 — LES DEUX PERIODES ILLISIBLES N'ARRIVAIENT SOUS
//  AUCUN OEIL.
//
//  ORDRE DE WILFRID DU 23.10, 04 h 43 (CONSIGNES-SIM5.md:273, point (14),
//  38267cb2f) : « les 27 periodes du Rechnungsausgang ».
//
//  MESURE D'ABORD, AVANT DE CONSTRUIRE QUOI QUE CE SOIT. Les 27 CELLULES
//  restantes du vrai classeur font 25 chaines distinctes (mesure de la
//  coordination principale, reprise a ABW-RECHNUNGSAUSGANG-V3-IMPORT-01).
//  Le lecteur unique en lit 23. Les deux qui restent sont les deux fautes
//  de frappe d'annee — « 28.01.206 » (trois chiffres) et
//  « 27 -29.03.20226 » (cinq) — et elles sont refusees A DESSEIN : une
//  annee s'ecrit sur deux ou quatre chiffres, et tronquer « 206 » en 2006
//  fabriquerait une periode. IL N'Y A DONC RIEN A AJOUTER AU LECTEUR.
//
//  CE QUI MANQUE EST AILLEURS, et c'est un vrai defaut : la porte nomme
//  deja la cellule fautive (`zeitraumNichtGelesen: { zelle, zeile, roh }`,
//  excel.js:484) et PERSONNE NE LA LIT — un seul endroit l'ecrit, aucun ne
//  la montre (mesure : une occurrence hors bancs dans tout `src/`). Celui
//  qui importe le registre apprend donc « 695 Rechnungen » et jamais
//  « deux periodes non lues, cellule K8 et K14 ». Le drapeau existait pour
//  qu'on aille corriger la cellule : sans lecteur, il ne sert a rien.
// ============================================================
describe("A18 ⑫ la periode illisible arrive sous les yeux de qui peut la corriger", () => {
  const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
  const EXCEL = readFileSync(new URL("../lib/excel.js", import.meta.url), "utf8");
  const I18N = readFileSync(new URL("../i18n.auto.js", import.meta.url), "utf8");
  const PHRASE = "Leistungszeiträume nicht gelesen — bitte in der Datei korrigieren";
  //  Les deux vraies cellules du classeur, celles que `parseZeitraum` refuse.
  const lignes = (n) => Array.from({ length: n }, (_, k) => ({
    zeitraumNichtGelesen: { zelle: "K" + (8 + k), zeile: 8 + k, roh: "28.01.20" + k } }));
  const DEUX = [{ eingNetto: 1 },
    { zeitraumNichtGelesen: { zelle: "K8", zeile: 8, roh: "28.01.206" } },
    { zeitraumNichtGelesen: { zelle: "K14", zeile: 14, roh: "27 -29.03.20226" } }];

  it("rien a dire : le lecteur se TAIT, il n'annonce pas zero probleme", () => {
    expect(zeitraumMeldung([{ eingNetto: 1 }, { eingNetto: 2 }])).toBe("");
    expect(zeitraumMeldung([])).toBe("");
    expect(zeitraumMeldung(null), "un registre absent n'est pas un registre fautif").toBe("");
  });

  it("la cellule fautive est NOMMEE, pas seulement comptee — avec sa chaine brute", () => {
    const txt = zeitraumMeldung(DEUX);
    expect(txt, "le compte").toContain("(2)");
    expect(txt, "la premiere cellule").toContain("K8");
    expect(txt, "et ce qu'elle contient vraiment").toContain("28.01.206");
    expect(txt, "la seconde cellule").toContain("K14");
    expect(txt).toContain("27 -29.03.20226");
  });

  it("l'avis ne devient pas une liste illisible : six cellules au plus, le compte reste juste", () => {
    const txt = zeitraumMeldung(lignes(9));
    expect(txt, "le compte dit NEUF").toContain("(9)");
    expect(txt.split("K").length - 1, "mais six cellules nommees").toBe(6);
  });

  it("la phrase passe par le dictionnaire, elle n'est pas de l'allemand en dur", () => {
    expect(EXCEL, "tt() au point de la phrase").toContain(`tt("${PHRASE}")`);
  });

  it("LA COQUE N'A PAS GROSSI D'UNE LIGNE — l'invariant, garde ici", () => {
    //  POURQUOI CE CAS EXISTE. Ma premiere version de ce correctif INSERAIT
    //  douze lignes dans `src/legacy/App.jsx` (hunk `@@ -17260,7 +17260,19 @@`),
    //  le fichier le plus cite par ligne du depot : 28 262 renvois `App.jsx:N`
    //  dans l'arbre, dont 12 139 APRES 17260 — tous auraient glisse d'un cran,
    //  en silence. La coordination l'a releve, et elle avait raison : le meme
    //  jour, je relevais la meme faute chez un autre lot pour deux lignes.
    //
    //  Le calcul est donc descendu dans le lecteur unique d'A18
    //  (`lib/excel.js`, pose APRES sa derniere ligne : derniere citation 484,
    //  fichier de 523 lignes avant, rien ne bouge), et il ne reste dans la
    //  coque que l'EXTENSION de deux lignes existantes, sur ces memes lignes.
    expect(APP.split("\n").length, "le nombre de lignes de App.jsx").toBe(22594);
    const l = APP.split("\n");
    expect(l[17256], "17257 — l'import du lecteur, etendu sur place")
      .toMatch(/\{leseWorkbook,parseRegister,zeitraumMeldung[,}].*=await import\("\.\.\/lib\/excel\.js"\)/);
    expect(l[17262], "17263 — l'avis, en fin de la ligne du compte des factures")
      .toMatch(/Rechnungen \(vorher \$\{alt\}\).*\);const zm=zeitraumMeldung\(rows\);if\(zm\)toast\(zm,"warn"\);\}$/);
    expect(l.filter((x) => x.includes("zeitraumMeldung")).length,
      "deux lignes touchees dans la coque, pas une de plus").toBe(2);
  });

  it("le libelle existe dans les cinq langues", () => {
    const n = [...I18N.matchAll(new RegExp(`"${PHRASE.replace(/[.*+?^${}()|[\]\\—]/g, "\\$&")}"\\s*:`, "g"))].length;
    expect(n, "fr, en, tr, pl, ro").toBe(5);
  });
});

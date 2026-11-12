// ============================================================
//  05.09.2026 — SCENARIO S66 « Eine Rechnung, eine Baustelle — und der
//  Registerimport », 2e mesure terrain (voie 4).
//
//  CE QUE L'ECRAN A MONTRE. Le mecanisme central a ete JOUE : un
//  Rechnungsausgang de trois lignes importe pour de vrai (« 3 Zeilen
//  geladen »), re-importe sans doublon, et le panneau de rapprochement a
//  confirme la liaison registre <-> A-Nr <-> Baustelle au cent pres. Puis la
//  mesure s'est arretee net sur la DERNIERE cellule du tableau d'impact —
//  « 2 acceptees, 1 refusee » et l'Erloes chiffre qui en depend — parce que
//  le mesureur n'a pas su REVENIR sur la semaine qui portait les cartes :
//  P-4101 vit en KW36, l'ecran etait pose sur KW37.
//
//  CE QUE L'APPLICATION OFFRAIT ALORS. Le panneau construit dans la nuit
//  (`vorschlaegeAndereWochen`) NOMMAIT deja les semaines voisines — « 2
//  Vorschlage warten in ANDEREN Wochen » — et s'arretait la, sur une phrase :
//  « Oben die Woche umschalten ». Nommer un travail qui attend ailleurs sans
//  offrir le chemin, c'est la moitie d'une porte. La maison a deja tranche ce
//  point ailleurs, au deep-link de la cloche (S-082, `LnManagementView` :
//  « la cloche menait a l'ecran, jamais a la ligne ») : ce qui est nomme se
//  rejoint d'un clic. Le Vorschlag nomme se rejoint donc d'un clic lui aussi.
//
//  CE BANC MESURE TROIS CHOSES, dans cet ordre :
//   (1) la DONNEE de la porte — `vorschlaegeAndereWochen` rend bien l'index
//       de semaine `wi`, seule cle qui permette d'y aller sans compter les
//       chevrons a la main ;
//   (2) l'ECRAN — le nom de la semaine voisine est rendu DANS UN BOUTON, et
//       reste un simple texte quand l'ecran hote n'offre pas de `onWoche`
//       (aucune regression du panneau de la nuit) ;
//   (3) la CHAINE D'ARGENT que la cellule non lue attendait — une fois le
//       Vorschlag confirme (`blocks[bi].rechnr` pose, exactement ce qu'ecrit
//       « Bestatigen & RE setzen »), `buildGeld` porte les 14 280,00 EUR sur
//       la BONNE Baustelle, et le Vorschlag cesse d'attendre ailleurs.
//
//  Les chiffres viennent du scenario ecrit (RE-2026-0912 · 14 280,00 EUR ·
//  A-2026-4101 -> P-4101 ; RE-2026-0938 · 9 654,30 EUR · A-2026-4102 ->
//  P-4102), jamais de l'implementation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { setActiveLang } from "../../../i18n.js";
import { rechnungAbgleich, vorschlaegeAndereWochen, vorschlagListe } from "../rechnung.js";
import { buildGeld } from "../../../lib/geld.js";
import RechnungAbgleich from "../components/RechnungAbgleich.jsx";

const MODULES = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MGMT_QUELLE = readFileSync(join(MODULES, "ln/components/LnManagementView.jsx"), "utf8");

// ---------- la troupe P-KETTE, deux semaines, deux A-Nummern ----------
const KW36 = "31.08-06.09.26";
const KW37 = "07.09-13.09.26";
const B4101 = "P-KETTE-4101 Hanau-Nord";
const B4102 = "P-KETTE-4102 Offenbach Sued";

const tag = (o = {}) => ({ uhrzeit: "07:00-15:00", name: "P-R01-VOLLZEIT", status: "",
  anr: o.anr || "", kunde: o.kunde || "DB Netz", re: "", ...o });

/** Une semaine a UN Kasten, un jour ouvre (l'Einsatz nait de `pers[].perDay`). */
function woche(tagId, monday, { titel, anr, rechnr = "", tage = [1, 2] }) {
  return {
    tag: tagId, monday,
    blocks: [{
      titles: [titel], rechnr, addr: "",
      pers: [{ name: "P-R01-VOLLZEIT", perDay: Array.from({ length: 7 }, (_, d) =>
        tage.includes(d) ? { gemeldet: "P-R01-VOLLZEIT" } : {}) }],
      days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? tag({ anr }) : {})),
    }],
  };
}

const stammdaten = { mitarbeiter: [{ name: "P-R01-VOLLZEIT", lohn: 0 }], verbrauch: 8, preis: 1.7, baustellenAdr: {} };

const daten = (rechnr4101 = "") => ({
  stammdaten,
  weeks: [
    woche(KW36, "2026-08-31", { titel: B4101, anr: "A-2026-4101", rechnr: rechnr4101 }),
    woche(KW37, "2026-09-07", { titel: B4102, anr: "A-2026-4102" }),
  ],
});

/** Le Rechnungsausgang du scenario — global, une seule fois pour la maison. */
const REGISTER = { stand: "22.09.2026", rows: [
  { nr: "RE-2026-0912", anr: "A-2026-4101", baustelle: "", kunde: "DB Netz", status: "bez.",
    eingNetto: 14280.00, brutto: 16993.20, offen: 0, von: null, bis: null },
  { nr: "RE-2026-0938", anr: "A-2026-4102", baustelle: "", kunde: "DB Netz", status: "bez.",
    eingNetto: 9654.30, brutto: 11488.62, offen: 0, von: null, bis: null },
] };

beforeEach(() => setActiveLang("de"));

// ============================================================
//  (1) LA DONNEE DE LA PORTE
// ============================================================
describe("S66 ① le Vorschlag d'une AUTRE semaine porte son index de semaine", () => {
  it("pose sur KW37, l'ecran sait que KW36 attend — et sait OU c'est (`wi`)", () => {
    const data = daten();
    // Ce que la semaine affichee montre : le seul Vorschlag de KW37.
    const hier = vorschlagListe(rechnungAbgleich(data.weeks[1], REGISTER, {}, data).eintraege);
    expect(hier.map((e) => e.title)).toEqual([B4102]);

    // Ce qu'elle ne montre pas, et qui doit se NOMMER.
    const anderswo = vorschlaegeAndereWochen(data.weeks, KW37, REGISTER, {});
    expect(anderswo).toHaveLength(1);
    expect(anderswo[0].weekTag).toBe(KW36);
    expect(anderswo[0].anzahl).toBe(1);
    expect(anderswo[0].titel).toEqual([B4101]);
    // La cle du voyage : sans `wi`, on ne peut que compter les chevrons.
    expect(anderswo[0].wi, "l'index de semaine est la porte").toBe(0);
    expect(data.weeks[anderswo[0].wi].tag).toBe(KW36);
  });

  it("une fois la Nr posee sur le Kasten, la semaine voisine n'attend plus", () => {
    const data = daten("RE-2026-0912");   // ce qu'ecrit « Bestatigen & RE setzen »
    expect(vorschlaegeAndereWochen(data.weeks, KW37, REGISTER, {})).toEqual([]);
  });
});

// ============================================================
//  (2) L'ECRAN — le nom se rejoint d'un clic
// ============================================================
const mgmtAttrappe = (data, week) => ({
  rechnung: rechnungAbgleich(week, REGISTER, {}, data),
  rechnungFremdeWochen: vorschlaegeAndereWochen(data.weeks, week.tag, REGISTER, {}),
  rechnungBestaetigen: () => {}, rechnungManuellZuordnen: () => {}, rechnungAufheben: () => {},
  rechnungZeitraumZuordnen: () => {}, rechnungAnrZuordnen: () => {},
  rechnungVorschlagAblehnen: () => {}, rechnungVorschlagWiederherstellen: () => {},
});

const rendre = (onWoche) => {
  const data = daten();
  const week = data.weeks[1];
  return renderToStaticMarkup(createElement(RechnungAbgleich, {
    mgmt: mgmtAttrappe(data, week), rechnreg: REGISTER, week, toast: () => {}, onWoche,
  }));
};

describe("S66 ② la semaine nommee est un BOUTON, pas une phrase", () => {
  it("l'ecran nomme toujours ce qui attend ailleurs (acquis de la nuit, non regresse)", () => {
    const html = rendre(null);
    expect(html).toContain("ANDEREN Wochen");
    expect(html, "la semaine et son chantier sont nommes").toContain(KW36);
    expect(html).toContain(B4101);
  });

  it("avec `onWoche`, le nom de la semaine est rendu DANS un bouton cliquable", () => {
    const html = rendre(() => {});
    expect(html, `aucun bouton ne porte « ${KW36} »`)
      .toMatch(new RegExp(`<button[^>]*>→ ${KW36.replace(/\./g, "\\.")}`));
    expect(html).toContain("1 · " + B4101);
  });

  it("sans `onWoche`, aucun bouton n'est offert — l'ecran hote decide du voyage", () => {
    const html = rendre(null);
    expect(html).not.toMatch(new RegExp(`<button[^>]*>→ ${KW36.replace(/\./g, "\\.")}`));
  });

  it("l'ecran hote branche ce bouton sur la semaine reelle de l'app (`setWi`)", () => {
    // Sans ce fil, le bouton existerait et ne mènerait nulle part.
    expect(MGMT_QUELLE).toMatch(/onWoche=\{props\.setWi/);
  });
});

// ============================================================
//  (3) LA CHAINE D'ARGENT QUE LA CELLULE NON LUE ATTENDAIT
// ============================================================
const parBaustelle = (G, titel) => G.valid.filter((e) => e.baustelle === titel)
  .reduce((s, e) => s + (G.erloes[e.id] || 0), 0);

describe("S66 ③ le Vorschlag confirme porte l'Erloes sur LA BONNE Baustelle", () => {
  it("14 280,00 EUR vont a P-4101, 9 654,30 EUR a P-4102 — chacun chez soi, au cent", () => {
    const data = daten("RE-2026-0912");
    const G = buildGeld(data, null, { rechnreg: REGISTER });
    expect(parBaustelle(G, B4101)).toBeCloseTo(14280.00, 2);
    expect(parBaustelle(G, B4102)).toBeCloseTo(9654.30, 2);
    // Rien d'invente, rien de perdu : le registre entier, pas un cent de plus.
    expect(Object.values(G.erloes).reduce((a, b) => a + b, 0)).toBeCloseTo(23934.30, 2);
  });

  it("le Kasten confirme quitte les Vorschlage et passe en `zugeordnet`, au bon montant", () => {
    const data = daten("RE-2026-0912");
    const { eintraege } = rechnungAbgleich(data.weeks[0], REGISTER, {}, data);
    const e = eintraege.find((x) => x.title === B4101);
    expect(e.klasse).toBe("zugeordnet");
    expect(e.betrag).toBeCloseTo(14280.00, 2);
  });
});

// ============================================================
//  (4) CE QUE LA MESURE A TROUVE ET QUE PERSONNE NE DOIT TRANCHER ICI :
//      L'ARGENT N'ATTEND PAS L'HOMME.
//
//  S66 ecrit la chronologie a la minute : 09 h 05 Ralf ACCEPTE deux
//  Vorschlage et REFUSE le troisieme ; 09 h 20 seulement, « l'Erloes de
//  P-4101 passe de 0,00 EUR a 14 280,00 EUR ». Et sa signature d'echec dit :
//  « une Zuordnung automatique devient definitive sans l'homme ».
//
//  MESURE (ce banc, valeurs ci-dessous) : `buildGeld` etage 2 — « sonst
//  automatische Vermutungen (A-Nummer …) », lib/geld.js — porte deja les
//  23 934,30 EUR sur les deux chantiers AVANT toute decision humaine, et les
//  y laisse APRES un refus explicite du LN-Manager, alors que l'ecran des
//  refus affirme mot pour mot « Nichts wurde zugeordnet ».
//
//  ON NE TRANCHE PAS ICI. Couper la supposition par A-Nummer, ou la faire
//  taire sur un refus, deplacerait de l'argent REEL sur la Rentabilitaet, le
//  GfCockpit et l'export DATEV de toute la maison : c'est une regle de fond,
//  elle revient a le propriétaire (rendue dans `offen`, avec ces chiffres). Le banc
//  n'affirme donc pas que c'est juste — il EPINGLE ce qui se passe, pour que
//  la decision, quand elle viendra, se voie ici en rouge.
// ============================================================
describe("S66 ④ EPINGLE (decision de fond en attente) — l'argent precede la decision", () => {
  it("sans aucune confirmation, la Rentabilitaet porte deja les 23 934,30 EUR du registre", () => {
    const G = buildGeld(daten(), null, { rechnreg: REGISTER });
    expect(parBaustelle(G, B4101), "S66 attend 0,00 EUR avant 09 h 05").toBeCloseTo(14280.00, 2);
    expect(parBaustelle(G, B4102)).toBeCloseTo(9654.30, 2);
  });

  it("un Vorschlag REFUSE laisse quand meme ses 14 280,00 EUR sur le chantier", () => {
    const data = daten();
    const refus = { [`${KW36}|0`]: { abgelehnt: true, abgelehnt_von: "Ralf Kaiser", abgelehnt_am: "2026-09-23T09:05:00.000Z" } };
    // L'ecran du LN-Manager, lui, tient parole : rien n'est attribue au Kasten.
    const e = rechnungAbgleich(data.weeks[0], REGISTER, refus, data).eintraege.find((x) => x.title === B4101);
    expect(e.klasse).toBe("abgelehnt");
    expect(data.weeks[0].blocks[0].rechnr, "aucune Nr posee sur le Kasten").toBe("");
    // La Statistique, elle, n'a jamais entendu parler du refus.
    const G = buildGeld(data, null, { rechnreg: REGISTER });
    expect(parBaustelle(G, B4101), "S66 attend 0,00 EUR apres un refus").toBeCloseTo(14280.00, 2);
  });
});

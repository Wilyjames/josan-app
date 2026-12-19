// ============================================================
//  DÉFAUT n°286 — LE TROISIÈME ÉCRAN ARRONDISSAIT LE CENT
//
//  MESURE EN PRODUCTION (20.08.2026, chunk index-B2n9kXbV.js, profil
//  Geschäftsführung, KW 34 · 17.08-23.08.26, chantier P-TEST17-STORNO) :
//  UNE recette de 250,49 € saisie par la porte « 2 · Manuell — Betrag für
//  Einsatzzeitraum eintragen » de la carte Kosten & Erlöse, puis les trois
//  surfaces lues à la suite, dans l'ordre :
//
//    ① Kosten & Erlöse ▸ carte : ⬇ 250,49 € · ⬆ 88,00 € · GEWINN 162,49 €
//       (1 MIT ERLÖS · 250,49 € ERLÖS DER PERIODE) ;
//    ② Baustellen-Postfach ▸ RECHNUNG : « 🧾 P-N286-C · MANUELL ERFASST ·
//       2026-08-20 · 250,49 € · BEZAHLT · ma-4@example.invalid » ;
//    ③ LN ▸ Rechnungen ▸ ZUGEORDNET (1) : « P-TEST17-STORNO · NR. P-N286-C ·
//       250 € · manuell erfasst · nicht im Register · ma-4@example.invalid ».
//
//  Sur cet écran-là, la chaîne « 250,49 » n'existait NULLE PART : 0 occurrence.
//  Deux fenêtres montraient 250,49 €, la troisième 250 €.
//
//  ET CE N'EST PAS L'OBJET DE TEST QUI SOUFFRE. Le Rechnungsausgang importé,
//  relu au pont de l'application (`state:rechnreg`, stand 2026-08-11) porte
//  **310 lignes à centimes sur 413**. Mesuré ligne à ligne :
//
//      Nr. 2167  eingNetto 1686,63 €  → l'écran LN écrit « 1687 € »
//      Nr. 2174  eingNetto 7898,92 €  → l'écran LN écrit « 7899 € »
//      Nr. 2172  eingNetto 1095,75 €  → l'écran LN écrit « 1096 € »
//
//  Écart maximal par ligne 0,50 € ; sur les 2 117 112,93 € du registre,
//  21,07 € d'écart cumulé entre ce que la maison a encaissé et ce que cet
//  écran annonce. Un écart résolu EN SILENCE — ce que le Wortlaut 155 du
//  19.08 interdit en toutes lettres : « une seule autorité, lue par les
//  TROIS écrans » · « tout écart doit être VISIBLE, jamais résolu en
//  silence ».
//
//  FAMILLE (ii) — une valeur que personne ne relit. Les centimes SONT dans
//  la donnée, deux écrans les lisent, le troisième les jette.
//
//  DÉCISION, avec son motif : le format au cent s'applique à TOUT le
//  composant, pas à la seule ligne du n°279. Motif — 310 des 413 lignes du
//  registre porteraient encore un montant faux si l'on ne corrigeait que la
//  ligne « ZUGEORDNET ». Et ce n'est pas une règle métier inventée : la
//  maison a DÉJÀ son autorité de format (`lib/format.js#euro`, posée au
//  n°90), que la carte et le Postfach emploient. Le module LN en avait
//  recopié une variante privée. On supprime la copie, on garde l'autorité.
//
//  BALAYAGE DE FAMILLE — trois occurrences, toutes du même geste :
//    (a) `modules/ln/components/RechnungAbgleich.jsx` l.33  — `Math.round(+v)`
//    (b) `modules/ln/components/LnManagementView.jsx`  l.971 — idem, sur les
//        Tankbelege : le MÊME Beleg s'écrivait « 7 € » au LN et « 7,00 € »
//        au Baustellen-Postfach (mesuré à l'écran le 20.08) ;
//    (c) `modules/ln/components/LnManagementView.jsx`  l.848 — le nombre BRUT
//        de JavaScript (`b.belegBetrag + " €"`), donc « 7.35 € » au point ;
//    (d) `modules/datencenter/logic.js` l.151 — même nombre brut, même objet,
//        dans le NOM du document remis au Datencenter.
//
//  ET POURQUOI LE GARDE-FOU NE LES A PAS VUES — famille (iii) au niveau du
//  garde : le banc `n91-euro-in-den-texten` porte déjà la règle « aucun euro
//  ne se compose à la main », il est juste, et il est lu. Mais il ne regarde
//  QUE la forme `${…} €` (gabarit) et QUE les fichiers `.js` — jamais la
//  concaténation `+ " €"`, jamais un `.jsx`. Les quatre occurrences ci-dessus
//  passaient donc par les deux trous à la fois. Le § GARDE ci-dessous ferme
//  exactement ce complément.
//
//  LES VALEURS ATTENDUES viennent de la MESURE en production (250,49 saisi ;
//  1686,63 et 7898,92 relus au registre ; « 250,49 € » et « 7,00 € » lus à
//  l'écran sur les deux autres surfaces) et de la règle de format allemand
//  du n°90 — jamais du code corrigé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { euro, euroOderStrich } from "../format.js";
import { MEM, setDemo } from "../storage.js";
import { buildGeld, manuelleRechnungenFuer } from "../geld.js";
import { emptyBlock } from "../woche.js";
import { mitStandardStammdaten } from "../stammdaten.js";
import { rechnungAbgleich, zugeordnetListe } from "../../modules/ln/rechnung.js";

const TAG = "17.08-23.08.26";
const BAUSTELLE = "P-TEST17-STORNO";
const NR = "P-N286-C";
const AKTEUR = "ma-4@example.invalid";
const TAG_ISO = "2026-08-20";
/** Le montant SAISI en production, celui dont l'écran a mangé les centimes. */
const BETRAG = 250.49;
/** Deux `eingNetto` RÉELS du Rechnungsausgang, relus au pont le 20.08. */
const REG_2167 = 1686.63;
const REG_2174 = 7898.92;

/** La formule d'AVANT, gardée ici pour que le rouge se mesure sans git. */
const eurAlt = (v) => (v == null || v === "") ? "—" : (Math.round(+v) + " €");

function woche({ rechnr = "" } = {}) {
  const b = emptyBlock();
  b.titles[3] = BAUSTELLE;
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  b.rechnr = rechnr;
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}
const daten = (o) => ({
  stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
  weeks: [woche(o)],
});
const manuelleZeile = (over = {}) => ({
  id: "man-286", nr: NR, anr: "", baustelle: BAUSTELLE,
  betrag: BETRAG, datum: "2026-08-20", von: TAG_ISO, bis: TAG_ISO, bezahlt: true, ...over });
const registerZeile = (over = {}) => ({
  nr: "2167", anr: "", netto: REG_2167, brutto: 2007.09, eingB: 2007.09, eingNetto: REG_2167,
  offen: 0, status: "bez.", kunde: "DB Fahrwegdienste", baustelle: BAUSTELLE,
  datum: "2026-08-19", jahr: 2026, ...over });

const LEER_REG = { stand: "20.08.26", rows: [] };
const zuordnungSidecar = { [`${TAG}|0`]: { bestaetigt: true, manuell: true, von: AKTEUR, nr: NR, betrag: BETRAG } };
const eintragVon = (erg, titel) => erg.eintraege.find((e) => e.title === titel);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  UNIT — la règle par la surface exportée de `lib/format.js`.
// ============================================================
describe("n°286 · UNIT — un euro s'écrit au cent, et le tiret reste le tiret", () => {
  it("① le montant MESURÉ s'écrit comme les deux autres écrans l'écrivent", () => {
    expect(euroOderStrich(BETRAG), "ce que la carte et le Postfach affichaient déjà").toBe("250,49 €");
  });

  it("② ROUGE-AVANT — la formule d'avant, sur la même valeur, perdait 0,49 €", () => {
    expect(eurAlt(BETRAG), "ce que le LN affichait le 20.08").toBe("250 €");
    expect(eurAlt(BETRAG)).not.toBe(euroOderStrich(BETRAG));
  });

  it("③ les deux lignes RÉELLES du Rechnungsausgang, au cent", () => {
    // 04.11.2026 · AUD-D17-301 : au cent, avec le point de milliers de-DE.
    expect(euroOderStrich(REG_2167)).toBe("1.686,63 €");
    expect(euroOderStrich(REG_2174)).toBe("7.898,92 €");
    // Et ce que l'écran en faisait : un euro de plus ici, un de moins là.
    expect(eurAlt(REG_2167)).toBe("1687 €");
    expect(eurAlt(REG_2174)).toBe("7899 €");
  });

  it("④ « aucun montant connu » n'est PAS « 0,00 € » — le tiret survit", () => {
    expect(euroOderStrich(null)).toBe("—");
    expect(euroOderStrich(undefined)).toBe("—");
    expect(euroOderStrich("")).toBe("—");
    expect(euroOderStrich(0), "zéro euro est un montant, lui").toBe("0,00 €");
  });

  it("⑤ virgule allemande, jamais le point — la règle du n°90 tenue par le format", () => {
    for (const v of [BETRAG, REG_2167, REG_2174, 0.5, 1234.05])
      // 04.11.2026 · AUD-D17-301 : le point de MILLIERS (« 1.686,63 € ») est la forme de-DE ;
      // la règle du n°90 reste entière — jamais de point DÉCIMAL, toujours la virgule.
      expect(euroOderStrich(v), String(v)).toMatch(/^-?\d{1,3}(\.\d{3})*,\d{2} €$/);
    expect(euroOderStrich(BETRAG)).toBe(euro(BETRAG));   // une autorité, pas une copie
  });

  it("⑥ un demi-euro : l'arrondi d'avant INVENTAIT de l'argent, il n'en perdait pas que", () => {
    expect(eurAlt(250.5), "0,50 € apparus de nulle part").toBe("251 €");
    expect(euroOderStrich(250.5)).toBe("250,50 €");
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les DEUX directions.
//    amont : lib/geld.js (l'autorité que la carte et le Postfach lisent)
//            + modules/ln/rechnung.js  →  lib/format.js
//    aval  : lib/format.js  →  la chaîne que l'écran LN rend vraiment
// ============================================================
describe("n°286 · KETTE — l'euro de la carte est, au cent, l'euro du LN", () => {
  it("⑦ AMONT — carte, Postfach et LN partent du MÊME nombre…", () => {
    const d = daten({ rechnr: NR });
    const fin = { rechnungen: [manuelleZeile()] };
    const fuerDieKarte = manuelleRechnungenFuer(fin, { title: BAUSTELLE, anrs: [] });
    expect(fuerDieKarte[0].betrag).toBe(BETRAG);
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, fin), BAUSTELLE);
    expect(e.betrag, "SINGLE_SOURCE : un seul montant, trois fenêtres").toBe(fuerDieKarte[0].betrag);
  });

  it("⑧ AMONT — …et l'écrivent désormais de la MÊME façon", () => {
    const d = daten({ rechnr: NR });
    const fin = { rechnungen: [manuelleZeile()] };
    const fuerDieKarte = manuelleRechnungenFuer(fin, { title: BAUSTELLE, anrs: [] });
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, fin), BAUSTELLE);
    // ce que le Baustellen-Postfach a affiché le 20.08 : « 250,49 € »
    expect(euroOderStrich(fuerDieKarte[0].betrag)).toBe("250,49 €");
    expect(euroOderStrich(e.betrag)).toBe(euroOderStrich(fuerDieKarte[0].betrag));
    // et le rouge-avant : le LN divergeait de ses deux voisins
    expect(eurAlt(e.betrag)).not.toBe(euroOderStrich(fuerDieKarte[0].betrag));
  });

  it("⑨ AMONT — le moteur d'argent (buildGeld) et le LN : le même euro écrit pareil", () => {
    const d = daten({ rechnr: NR });
    const fin = { rechnungen: [manuelleZeile()] };
    const G = buildGeld(d, fin, { rechnreg: LEER_REG });
    const erloes = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloes, "les 250,49 € du ⬇ EINNAHMEN de la carte").toBe(BETRAG);
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, fin), BAUSTELLE);
    expect(euroOderStrich(e.betrag)).toBe(euroOderStrich(erloes));
    // MONEY : aucun centime perdu entre le moteur et l'écran
    expect(euroOderStrich(erloes)).toBe("250,49 €");
  });

  it("⑩ AVAL — la ligne ZUGEORDNET telle que l'écran la compose, au cent", () => {
    const d = daten({ rechnr: NR });
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, { rechnungen: [manuelleZeile()] }), BAUSTELLE);
    const zeile = [
      euroOderStrich(e.betrag) !== "—" ? euroOderStrich(e.betrag) : null,
      e.imRegister ? "im Register" : (e.manuellErfasst ? "manuell erfasst · nicht im Register" : "nicht im Register"),
      e.bestaetigt && e.zrec ? e.zrec.von : null,
    ].filter(Boolean).join(" · ");
    expect(zeile).toBe("250,49 € · manuell erfasst · nicht im Register · " + AKTEUR);
  });

  it("⑪ AVAL — la voie du REGISTRE aussi : Nr. 2167 vaut 1686,63 €, pas 1687 €", () => {
    const d = daten({ rechnr: "2167" });
    const reg = { stand: "20.08.26", rows: [registerZeile()] };
    const erg = rechnungAbgleich(d.weeks[0], reg, {}, d, { rechnungen: [] });
    const e = eintragVon(erg, BAUSTELLE);
    expect(e.betrag, "le netto encaissé, tel qu'il est dans la donnée").toBe(REG_2167);
    expect(euroOderStrich(e.betrag)).toBe("1.686,63 €");   // 04.11.2026 · AUD-D17-301 : point de milliers
    expect(eurAlt(e.betrag), "ROUGE-AVANT sur une facture RÉELLE").toBe("1687 €");
    expect(zugeordnetListe(erg.eintraege).map((x) => x.title)).toEqual([BAUSTELLE]);
  });

  it("⑫ AVAL — rien à lire reste rien à écrire : le tiret ne devient pas « 0,00 € »", () => {
    const d = daten({ rechnr: "99999" });
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, {}, d, { rechnungen: [] }), BAUSTELLE);
    expect(e.betrag).toBe(null);
    expect(euroOderStrich(e.betrag), "un montant inconnu n'est pas un montant nul").toBe("—");
  });
});

// ============================================================
//  GARDE — le complément que le n°91 ne pouvait pas voir.
//
//  n°91 ① interdit déjà `${…} €` composé à la main, mais seulement dans les
//  `.js`. Ce garde-ci prend l'autre forme (la concaténation `+ " €"`) ET les
//  `.jsx`. Sont légitimes les DÉFINITIONS de formateur, reconnues à ce
//  qu'elles imposent elles-mêmes les deux décimales.
// ============================================================
describe("n°286 · GARDE — aucun euro ne se concatène à la main", () => {
  function quellen(dir = "src", out = []) {
    for (const nom of readdirSync(dir)) {
      const p = join(dir, nom);
      if (statSync(p).isDirectory()) { if (nom !== "__tests__") quellen(p, out); }
      else if ((nom.endsWith(".js") || nom.endsWith(".jsx")) && !nom.endsWith(".test.js"))
        out.push(p.replace(/\\/g, "/"));
    }
    return out;
  }

  it("⑬ plus une seule concaténation d'euro dans src/ — `.jsx` compris", () => {
    const coupables = [];
    for (const f of quellen()) {
      if (f.endsWith("lib/format.js")) continue;              // la définition d'euro()
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/\+\s*" €"/g)) {
        const avant = src.slice(Math.max(0, m.index - 200), m.index);
        // un formateur qui impose lui-même les deux décimales est l'autorité,
        // pas une faute — c'est exactement ce que `euro()` fait.
        if (/minimumFractionDigits/.test(avant)) continue;
        const ligne = src.slice(0, m.index).split("\n").length;
        coupables.push(`${f}:${ligne} → ${src.slice(m.index - 40, m.index + 6).replace(/\n/g, "⏎")}`);
      }
    }
    expect(coupables, coupables.join("\n")).toEqual([]);
  });

  it("⑭ et le garde attrape bien la forme qui a échappé au n°91", () => {
    // Preuve que ⑬ n'est pas vert par cécité : la forme exacte des quatre
    // occurrences du 20.08 est reconnue coupable, et un formateur ne l'est pas.
    const coupable = `const eur = (v) => (v == null || v === "") ? "—" : (Math.round(+v) + " €");`;
    const legitime = `const eF = (n) => (n||0).toLocaleString(l, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";`;
    const juge = (src) => [...src.matchAll(/\+\s*" €"/g)]
      .filter((m) => !/minimumFractionDigits/.test(src.slice(Math.max(0, m.index - 200), m.index))).length;
    expect(juge(coupable), "la variante privée du module LN").toBe(1);
    expect(juge(legitime), "une définition de formateur au cent").toBe(0);
  });
});

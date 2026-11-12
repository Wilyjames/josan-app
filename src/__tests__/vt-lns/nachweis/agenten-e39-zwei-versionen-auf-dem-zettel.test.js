import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  DÉCISION 39 DE LE PROPRIÉTAIRE — 06.09.2026, 02 h 30
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md)
//
//      « 39 · Nachweis — mois à cheval sur deux versions de Zuschlag :
//        LES DEUX LIGNES S'IMPRIMENT (125 % · heures · € et 200 % · heures
//        · €), une ligne de Lohnart par majoration au DATEV. Le papier dit
//        ce que la paie a fait. »
//
//  CE QUI SE PASSAIT. La décision 3 (05.09) donne à chaque règle de Zuschlag
//  son « gültig ab » et tranche que deux versions d'une même règle ne se
//  cumulent pas : à un jour donné, la plus récente en vigueur gagne. Le BEFUND
//  LNS-N02 a fait descendre cette date jusqu'au Stundenzettel — le moteur rend
//  depuis, pour chaque majoration, ses `versionen` (taux, heures, euro).
//  Le GABARIT, lui, n'imprimait toujours qu'UNE ligne par majoration, sous le
//  seul taux de la dernière version. Sur un mois à cheval, le document remis au
//  Mitarbeiter annonçait donc un taux qui n'avait pas payé la première moitié
//  du mois, et un euro que ce taux ne rend pas : ni les heures ni le montant ne
//  se refaisaient à la calculette.
//
//  CE BANC MESURE SUR LE MONDE VT-LNS (src/__tests__/vt-lns/welt) — les mêmes
//  Stammdaten, les mêmes Einsätze passés par les vraies portes — auquel on
//  ajoute EXACTEMENT ce que la décision 3 rend possible : une SECONDE VERSION
//  du Feiertagszuschlag, datée au milieu d'octobre, et un second férié pour
//  qu'elle paie. Rien d'autre du monde ne bouge, et le monde d'origine reste
//  mesuré à côté (describe ③) : un mois SANS relais garde son gabarit intact.
//
//  LA MESURE — NW03 Cezary Nowak, octobre 2026, sur ce monde :
//    · 03.10 (férié du monde)  7,5 h à 125 % ...............  142,50 €
//    · 16.10 (férié de ce banc) 7,5 h à 200 % ...............  246,00 €
//    · la ligne de Lohnart du mois, celle que la paie verse .  388,50 €
//      (= DATEV 8102 « Feiertagszuschlag », 15 h · 388,50 €, une seule ligne)
//  AVANT : le panneau imprimait « FZ - 200% · 15 h · 388,50 € » — un taux qui
//  n'a payé que la moitié du mois, sous un euro qu'il ne rend pas.
//  APRÈS : deux lignes, chacune vérifiable, dont la somme EST cette ligne-là.
//  Le panneau passe de 25 à 26 lignes ; le damier ne gagne aucune case.
//
//  AUCUN POURCENTAGE DE LA MAISON N'EST ÉCRIT ICI. Le taux d'avant se LIT dans
//  `sd.zuschlaege.regeln` (comme le veut le §12 du cahier allégé) ; seule la
//  version que ce banc CRÉE porte un nombre, puisque c'est lui qui l'écrit.
//
//  À BLANC : le monde vit dans MEM, aucune sonde, aucun réseau, aucun PDF
//  produit — `damierGitter` est la fonction PURE du rendu, on l'interroge sans
//  ouvrir jsPDF.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normSd, geldLinie, statusWirkung, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, datevZeilen } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten, nachweisMonat, nachweisSaetze } from "../../../modules/lohn/nachweis.js";
import { nachweisVorlageDaten } from "../../../modules/lohn/nachweisVorlage.js";
import { damierGitter } from "../../../modules/lohn/nachweisPdf.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { weltBauen, DATENSATZ } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const MONAT = "2026-10";
/** L'homme du cahier §10 : il travaille le férié du monde (03.10, sa Schicht
 *  entière est dans le jour férié) ET le vendredi que ce banc rend férié. */
const MA_ID = "nw03";
/** Le jour d'entrée en vigueur de la seconde version, et le second férié —
 *  DANS le même mois, de part et d'autre de la date : c'est le « mois à
 *  cheval » de la décision 39, et rien d'autre. */
const AB = "2026-10-12";           // un lundi
const FEIER_2 = "2026-10-16";      // un vendredi ouvré, plein d'Einsätze
const FEIER_1 = "2026-10-03";      // le férié du monde (samedi)
/** Le seul nombre écrit dans ce fichier : le taux de la version que ce banc
 *  crée. Celui d'avant se lit dans la règle du monde. */
const NEU = 200;

const E2 = (x) => Math.round((+x || 0) * 100) / 100;

let W = null;

/** Les Stammdaten du monde, telles que les portes les ont laissées. */
async function rohStammdaten() {
  const [sd, ls] = await Promise.all([
    sGet("app:stammdaten", null), sGet("state:lohnsaetze", null)]);
  return { ...(sd || {}), ...(ls || {}) };
}

/** Le Lohn-Monat du chantier, comme l'écran de la paie le construit. Les
 *  retenues n'entrent pas ici : elles ne touchent aucun Zuschlag, et ce banc
 *  ne mesure que la majoration. */
function lohnMonat(sd) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat: MONAT, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: sd.zuschlaege.feiertage }));
  }
  return berechneLohnMonat({ einsaetze: W.einsaetze, sd, konfig: W.konfig,
    ist: W.ist, monat: MONAT, kategorienJeMa: kats });
}

/** Le Nachweis Baustelle du mois pour CET homme, avec les mêmes catégories que
 *  la paie — l'AZK n'entre pas dans la mesure (aucune assertion ne le lit). */
function nachweis(sd) {
  const ma = sd.mitarbeiter.find((x) => x.id === MA_ID);
  const kategorien = kategorienAusDaten({ monat: MONAT, ma, antraege: W.antraege,
    schulungen: W.schulungen, einsaetze: W.einsaetze,
    feiertage: sd.zuschlaege.feiertage });
  return nachweisMonat({ monat: MONAT, name: ma.name, sd,
    einsaetze: W.einsaetze, kategorien, ist: W.ist });
}

const zeileVon = (res, sd) => {
  const ma = sd.mitarbeiter.find((x) => x.id === MA_ID);
  return res.rows.find((A) => A.maId === MA_ID || A.name === ma.name);
};

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen("2026-10-31");
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const roh = await rohStammdaten();
  const einsWelt = normSd(roh);
  const u = await verwaltungRepository.uebersicht();
  W = {
    einsaetze: allEinsaetze({ weeks, stammdaten: einsWelt })
      .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date),
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    antraege: await sGet("state:antraege", []),
    schulungen: u.schulungen || [],
  };
  // ① le monde tel qu'il est — UNE seule version du Feiertagszuschlag.
  W.sdEin = einsWelt;
  const regel = (einsWelt.zuschlaege.regeln || [])
    .find((r) => r && r.aktiv !== false && r.typ === "feiertag");
  W.ALT = Number(regel.proz);
  // ② le même monde, plus le geste que la décision 3 rend possible : une
  //    SECONDE version du même Zuschlag (même nom, donc même identité, même
  //    numéro de Lohnart), en vigueur au milieu du mois — et un second férié
  //    pour qu'elle paie. Le premier férié reste sous l'ancienne version.
  W.sdZwei = normSd({ ...roh, zuschlaege: {
    regeln: [...(einsWelt.zuschlaege.regeln || []).map((r) => ({ ...r })),
      { ...regel, id: "e39-fz-v2", proz: NEU, gueltigAb: AB }],
    feiertage: [...(einsWelt.zuschlaege.feiertage || []), FEIER_2] } });
  W.resEin = lohnMonat(W.sdEin);
  W.resZwei = lohnMonat(W.sdZwei);
  W.nEin = nachweis(W.sdEin);
  W.nZwei = nachweis(W.sdZwei);
  W.dEin = nachweisVorlageDaten(W.nEin);
  W.dZwei = nachweisVorlageDaten(W.nZwei);
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LE TERRAIN — le mois EST à cheval, et les deux versions ont payé.
// ============================================================
describe("décision 39 · le mois à cheval existe, et la paie l'a fait", () => {
  it("le taux se juge au JOUR : l'ancien avant la date d'effet, le neuf après", () => {
    expect(W.ALT, "le taux de la maison est lu, jamais recopié").toBeGreaterThan(0);
    expect(W.ALT).not.toBe(NEU);
    expect(nachweisSaetze(W.sdZwei, FEIER_1).fz, "le 03.10 · la version d'avant").toBe(W.ALT);
    expect(nachweisSaetze(W.sdZwei, FEIER_2).fz, "le 16.10 · la relayante").toBe(NEU);
  });

  it("les deux fériés ont porté des heures majorées, chacune sous SON taux", () => {
    const teile = (iso) => ((W.nZwei.zeilen.find((z) => z.datum === iso) || {}).zuTeile || [])
      .filter((t) => t.spalte === "fz");
    expect(teile(FEIER_1).map((t) => t.prozent), `${FEIER_1} · l'ancienne`).toEqual([W.ALT]);
    expect(teile(FEIER_2).map((t) => t.prozent), `${FEIER_2} · la relayante`).toEqual([NEU]);
    for (const iso of [FEIER_1, FEIER_2])
      expect(teile(iso)[0].h, `${iso} · des heures réelles`).toBeGreaterThan(0);
  });

  it("le moteur nomme DEUX versions, dans l'ordre — et elles ne se cumulent pas", () => {
    const fz = W.nZwei.lohnkosten.zuschlaege.fz;
    expect(fz.versionen.map((v) => v.prozent)).toEqual([W.ALT, NEU]);
    expect(E2(fz.versionen.reduce((s, v) => s + v.stunden, 0)),
      "les heures des deux versions SONT les heures de la majoration").toBe(fz.stunden);
    // Décision 3 : deux versions du MÊME Zuschlag ne se cumulent jamais sur une
    // même heure — aucune ligne journalière ne peut porter deux taux de FZ.
    for (const z of W.nZwei.zeilen)
      expect((z.zuTeile || []).filter((t) => t.spalte === "fz").length,
        `${z.datum} · une heure de férié n'est payée que par UNE version`).toBeLessThan(2);
  });
});

// ============================================================
//  ② LE PAPIER — la place de la majoration porte UNE LIGNE PAR VERSION.
// ============================================================
describe("décision 39 · le gabarit imprime les deux lignes", () => {
  it("la place réservée à la majoration porte une ligne par version, à SON rang", () => {
    const labels = W.dZwei.lohnkosten.zeilen.map((z) => z.label);
    const nach = labels.slice(labels.indexOf("AZK Ab") + 1);
    const zu = W.nZwei.lohnkosten.zuschlaege;
    expect(nach, "l'ordre du gabarit : ÜZ, NZ, SZ, puis les deux FZ").toEqual([
      `ÜZ - ${zu.uez.prozent}%`, `NZ - ${zu.nz.prozent}%`, `SZ - ${zu.sz.prozent}%`,
      `FZ - ${W.ALT}%`, `FZ - ${NEU}%`,
    ]);
  });

  it("chaque ligne porte SON taux, SES heures et SON euro", () => {
    const fz = W.nZwei.lohnkosten.zuschlaege.fz;
    const gedruckt = W.dZwei.lohnkosten.zeilen.filter((z) => String(z.label).startsWith("FZ - "));
    expect(gedruckt).toHaveLength(2);
    gedruckt.forEach((z, i) => {
      expect(z.total, `ligne ${i + 1} · les heures de sa version`).toBe(fz.versionen[i].stunden);
      expect(z.summe, `ligne ${i + 1} · l'euro de sa version`).toBe(fz.versionen[i].summe);
      expect(z.total, "une ligne imprimée porte des heures").toBeGreaterThan(0);
      expect(z.summe, "…et un euro").toBeGreaterThan(0);
    });
  });

  it("les deux lignes s'additionnent AU CENTIME à l'euro que la paie verse", () => {
    const fz = W.nZwei.lohnkosten.zuschlaege.fz;
    const gedruckt = W.dZwei.lohnkosten.zeilen.filter((z) => String(z.label).startsWith("FZ - "));
    const paie = zeileVon(W.resZwei, W.sdZwei).zuschlaege.Feiertagszuschlag;
    expect(E2(gedruckt.reduce((s, z) => s + z.summe, 0)),
      "ce que le lecteur additionne à la main").toBe(fz.summe);
    expect(fz.summe, "…EST la ligne de Lohnart du mois").toBe(geldLinie(paie.eur));
    // 22.10.2026, ordre de le propriétaire : depuis le Stichtag le versé porte AUSSI le
    // plancher de 8 h (Lohnart 1006) — le document le nomme à part, et imprimé
    // + plancher reste l'euro versé, au centime.
    expect(E2(W.nZwei.lohnkosten.stdUndZulagen + (W.nZwei.lohnkosten.mindest || 0)),
      "et le Brutto du document est celui de la paie")
      .toBe(zeileVon(W.resZwei, W.sdZwei).brutto);
  });

  it("les deux lignes ne sont pas interchangeables : mêmes heures, deux montants", () => {
    // LA MESURE, sur ce monde : 7,5 h le 03.10 sous 125 % → 142,50 € ;
    // 7,5 h le 16.10 sous 200 % → 246,00 € ; ensemble 388,50 €, l'euro versé.
    // Les deux journées ne portent pas la même fonction, donc pas le même taux
    // horaire — c'est pourquoi le rapport des euros n'est PAS celui des taux,
    // et pourquoi une ligne unique sous un seul pourcentage ne se refait à la
    // calculette ni d'un côté ni de l'autre.
    const fz = W.nZwei.lohnkosten.zuschlaege.fz;
    const [a, b] = fz.versionen;
    expect(a.prozent).not.toBe(b.prozent);
    expect(a.stunden, "autant d'heures de part et d'autre de la date d'effet").toBe(b.stunden);
    expect(a.summe, "et pourtant deux montants").not.toBe(b.summe);
    expect(E2(a.summe + b.summe), "une seule ligne en aurait tu un des deux").toBe(fz.summe);
  });

  it("le DATEV, lui, garde UNE ligne de Lohnart par majoration et par mois", () => {
    const A = zeileVon(W.resZwei, W.sdZwei);
    const fz = W.nZwei.lohnkosten.zuschlaege.fz;
    const zeilen = datevZeilen(W.resZwei, W.sdZwei)
      .filter((z) => z.name === A.name && z.bezeichnung === "Feiertagszuschlag");
    expect(zeilen, "deux versions ne font pas deux lignes chez le Steuerberater").toHaveLength(1);
    expect(zeilen[0].betrag, "et cette ligne porte la somme des deux").toBe(fz.summe);
    expect(zeilen[0].stunden).toBe(fz.stunden);
    expect(zeilen[0].monat).toBe(MONAT);
  });
});

// ============================================================
//  ③ CE QUI NE BOUGE PAS — la grille du gabarit, et le mois sans relais.
// ============================================================
describe("décision 39 · le gabarit ne bouge que là où la décision le demande", () => {
  it("le damier reste case pour case celui du monde — aucune version n'y entre", () => {
    expect(W.dZwei.damier.map((c) => c.label)).toEqual(W.dEin.damier.map((c) => c.label));
    expect(damierGitter(W.dZwei.damier)).toEqual(damierGitter(W.dEin.damier));
  });

  it("le panneau ne gagne QUE la ligne de la seconde version — une, pas deux", () => {
    // La composition du panneau, celle que `nachweisPdf.js` annonce dans son
    // commentaire de hauteur : Grundlohn · les codes du catalogue · les cinq
    // catégories · AZK Auf/Ab · les quatre majorations. Le PDF en peint quatre
    // de plus — la ligne vide du gabarit et les trois totaux — et c'est le
    // tableau journalier, à gauche, qui borne la page.
    expect(W.dEin.lohnkosten.zeilen,
      "le gabarit ordinaire").toHaveLength(1 + FUNKTIONS_KATALOG.length + 5 + 2 + 4);
    expect(W.dZwei.lohnkosten.zeilen).toHaveLength(W.dEin.lohnkosten.zeilen.length + 1);
    expect(W.dZwei.tabelle.spalten, "les colonnes du tableau journalier ne bougent pas")
      .toEqual(W.dEin.tabelle.spalten);
  });

  it("le monde tel qu'il est — une seule version — garde ses quatre lignes", () => {
    const labels = W.dEin.lohnkosten.zeilen.map((z) => z.label);
    const zu = W.nEin.lohnkosten.zuschlaege;
    expect(labels.slice(labels.indexOf("AZK Ab") + 1)).toEqual([
      `ÜZ - ${zu.uez.prozent}%`, `NZ - ${zu.nz.prozent}%`,
      `SZ - ${zu.sz.prozent}%`, `FZ - ${W.ALT}%`,
    ]);
    expect(zu.fz.versionen.map((v) => v.prozent), "un seul relais possible : aucun")
      .toEqual([W.ALT]);
    expect(zu.fz.summe, "et l'euro reste celui de la paie")
      .toBe(geldLinie(zeileVon(W.resEin, W.sdEin).zuschlaege.Feiertagszuschlag.eur));
  });

  it("toutes les majorations obéissent à la même règle : une ligne par version, jamais moins", () => {
    for (const d of [W.dEin, W.dZwei]) {
      const n = d === W.dEin ? W.nEin : W.nZwei;
      let attendu = 0;
      for (const k of ["uez", "nz", "sz", "fz"])
        attendu += Math.max(1, (n.lohnkosten.zuschlaege[k].versionen || []).length);
      const gedruckt = d.lohnkosten.zeilen
        .filter((z) => /^(ÜZ|NZ|SZ|FZ) - /.test(String(z.label)));
      expect(gedruckt).toHaveLength(attendu);
      // Aucune ligne imprimée deux fois : un euro compté double serait pire
      // qu'un euro manquant.
      expect(new Set(gedruckt.map((z) => z.label)).size).toBe(gedruckt.length);
    }
  });
});

// ============================================================
//  ④ LES DEUX RELAIS QUE LE MONDE NE PORTE PAS — un fixture PUR.
//
//  Le monde VT-LNS ne connaît qu'un relais qui MONTE (125 → 200) et des durées
//  qui tombent juste. Deux cas que la décision 3 rend pourtant possibles le
//  jour même restent à mesurer, et ils touchent tous deux ce que la décision 39
//  fait NAÎTRE : l'ordre des lignes imprimées, et leur addition.
//
//   (a) UN RELAIS QUI BAISSE LE TAUX. Tant qu'une seule ligne sortait, l'ordre
//       de `versionen` ne se voyait nulle part et le moteur les triait par
//       POURCENTAGE. Sur une baisse, ce tri imprime la version neuve AVANT
//       l'ancienne — l'inverse du tableau journalier qui est juste à côté sur
//       le feuillet — et `prozent`, « le taux du mois », nomme celle qui ne
//       vaut plus. L'ordre est celui du CALENDRIER.
//
//   (b) LE CENTIÈME D'HEURE. Les heures majorées sont EXACTES dans la donnée
//       (n°65) et le gabarit en peint deux décimales. 460 min nettes font
//       7,666… h : deux versions arrondies chacune pour elle-même impriment
//       7,67 + 7,67 = 15,34 sous un pied « Gesamt FZ » qui dit 15,33 — le
//       défaut du n°230, une colonne à gauche. Même mesure pour l'euro :
//       191,67 + 306,67 = 498,34 contre une ligne de Lohnart à 498,33.
//       Les deux restes vont à la dernière version, et la somme des lignes
//       imprimées EST la ligne du mois, aux heures comme aux euros.
//
//  Ce fixture ÉCRIT ses deux pourcentages (c'est lui qui pose les deux
//  versions) et son taux horaire : rien n'y est recopié de la maison.
// ============================================================
const P = "P-E39-RELAIS";
const SATZ = 20;               // €/h — écrit ici parce que ce banc l'écrit
const NETTO = 460;             // min nettes = 7,666… h : l'heure NE tombe pas
                               // sur deux décimales, et c'est tout le propos
const M4 = "2026-11";
const L_ALT = "2026-11-02";    // un lundi, avant la date d'effet
const L_AB = "2026-11-16";     // « gültig ab » de la seconde version
const L_NEU = "2026-11-23";    // un lundi, après

const sdRelais = (proz1, proz2) => normSd({
  mitarbeiter: [{ id: "e39", name: P, vertrag: "vollzeit_168" }],
  loehne: { e39: { std: SATZ } },
  zuschlaege: {
    regeln: [
      ...ZUSCHLAG_DEF.regeln.map((r) => (r.typ === "feiertag" ? { ...r, proz: proz1 } : r)),
      { id: "e39-fz-relais", name: "Feiertagszuschlag", proz: proz2, typ: "feiertag",
        von: "", bis: "", tage: [], aktiv: true, lohnart: 8102, gueltigAb: L_AB },
    ],
    feiertage: [L_ALT, L_NEU],
  },
});
const schicht4 = (iso) => ({
  name: P, monday: new Date(`${iso}T00:00:00.000Z`).toISOString(), tag: 0,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: NETTO, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", date: new Date(`${iso}T00:00:00.000Z`),
});
const relais = (proz1, proz2) => {
  const sd = sdRelais(proz1, proz2);
  const n = nachweisMonat({ monat: M4, name: P, sd,
    einsaetze: [schicht4(L_ALT), schicht4(L_NEU)] });
  return { n, d: nachweisVorlageDaten(n), fz: n.lohnkosten.zuschlaege.fz };
};

describe("décision 39 · l'ordre des lignes est celui du mois, pas celui des taux", () => {
  it("un relais qui BAISSE le taux imprime quand même l'ancienne version en PREMIER", () => {
    const { fz, d } = relais(200, 125);
    expect(fz.versionen.map((v) => v.prozent),
      "l'ordre du calendrier : celle qui a payé le 02.11, puis celle du 23.11")
      .toEqual([200, 125]);
    const labels = d.lohnkosten.zeilen.map((z) => z.label)
      .filter((l) => String(l).startsWith("FZ - "));
    expect(labels, "et le gabarit imprime cet ordre-là").toEqual(["FZ - 200%", "FZ - 125%"]);
    expect(fz.prozent, "« le taux du mois » est celui qui vaut encore à sa fin").toBe(125);
  });

  it("un relais qui MONTE garde le même ordre — le calendrier, pas le tri", () => {
    const { fz, d } = relais(125, 200);
    expect(fz.versionen.map((v) => v.prozent)).toEqual([125, 200]);
    expect(d.lohnkosten.zeilen.map((z) => z.label).filter((l) => String(l).startsWith("FZ - ")))
      .toEqual(["FZ - 125%", "FZ - 200%"]);
    expect(fz.prozent).toBe(200);
  });

  it("les heures imprimées s'additionnent au CENTIÈME au pied du tableau journalier", () => {
    const { n, d, fz } = relais(125, 200);
    // 7,666… h de part et d'autre : les deux versions portent la MÊME durée.
    expect(E2(fz.versionen.reduce((s, v) => s + v.stunden, 0)),
      "ce que le lecteur additionne dans le panneau").toBe(fz.stunden);
    const iFz = d.tabelle.spalten.indexOf("FZ");
    expect(d.tabelle.gesamt[iFz], "…EST le « Gesamt FZ » du tableau journalier")
      .toBe(fz.stunden);
    // Sans la répartition du reste, chaque version arrondie pour elle-même
    // donnerait 7,67 + 7,67 = 15,34 sous un pied qui dit 15,33.
    expect(fz.stunden).toBe(15.33);
    expect(fz.versionen.map((v) => v.stunden)).toEqual([7.67, 7.66]);
    expect(n.lohnkosten.zuschlaege.fz.versionen).toHaveLength(2);
  });

  it("les euros imprimés s'additionnent au CENTIME à la ligne de Lohnart du mois", () => {
    const { d, fz } = relais(125, 200);
    const gedruckt = d.lohnkosten.zeilen.filter((z) => String(z.label).startsWith("FZ - "));
    expect(E2(gedruckt.reduce((s, z) => s + z.summe, 0))).toBe(fz.summe);
    // 7,666… h × 20,00 € × 125 % = 191,666… ; × 200 % = 306,666… ; la ligne du
    // mois, arrondie UNE fois (n°230), vaut 498,33 — pas 498,34.
    expect(fz.summe).toBe(geldLinie(NETTO / 60 * SATZ * 1.25 + NETTO / 60 * SATZ * 2));
    expect(fz.summe).toBe(498.33);
    expect(gedruckt.map((z) => z.summe)).toEqual([191.67, 306.66]);
  });

  it("un mois SANS relais ne bouge pas d'un centième — une ligne, ses heures exactes", () => {
    const sd = normSd({
      mitarbeiter: [{ id: "e39", name: P, vertrag: "vollzeit_168" }],
      loehne: { e39: { std: SATZ } },
      zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })),
        feiertage: [L_ALT, L_NEU] },
    });
    const n = nachweisMonat({ monat: M4, name: P, sd,
      einsaetze: [schicht4(L_ALT), schicht4(L_NEU)] });
    const fz = n.lohnkosten.zuschlaege.fz;
    expect(fz.versionen).toHaveLength(1);
    expect(fz.versionen[0].stunden, "aucun reste à porter : l'arrondi du mois, nu")
      .toBe(fz.stunden);
    expect(fz.versionen[0].summe).toBe(fz.summe);
    const labels = nachweisVorlageDaten(n).lohnkosten.zeilen.map((z) => z.label);
    expect(labels.filter((l) => String(l).startsWith("FZ - "))).toHaveLength(1);
  });
});

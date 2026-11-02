// ============================================================
//  BUGS-947 · L08 · JOSAN-V2-F11 — « LEISTUNGSNACHWEISE FEHLEND »
//  A L'OUVERTURE VALAIT TOUJOURS ZERO.
//
//  CONSTAT (rapport d'audit, 76b259d1c, ln.js l.118) :
//
//    anfang: fehlendAm(tagVon(spanne.von) < spanne.von ? spanne.von : spanne.von)
//            - [...].filter((t) => ... && t.datum === spanne.von).length
//
//  Deux choses s'y ajoutent. D'abord le test ternaire rend `spanne.von` DES
//  DEUX COTES — il ne choisit rien. Ensuite, et c'est la faute de fond :
//  `fehlendAm` ne lit que `jeBs`, et `jeBs` ne porte QUE les jours DE la
//  periode (le filtre `imZeitraum`, l.48). Un compte des jours « <= von »
//  moins les jours « == von » porte donc sur le MEME ensemble : 0, par
//  construction, jamais par mesure. Le livre annoncait « 0 fehlend » a
//  l'ouverture, meme avec des nachweis manquants derriere lui.
//
//  CE BANC : deux semaines, un chantier, quatre jours d'einsatz dont DEUX
//  AVANT la periode documentee et sans LN. L'ouverture doit donc dire 2.
//
//  PORTE REELLE : `lnbuch`, fonction pure. Aucune fonction mockee.
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { periodeSpanne } from "../../../modules/dokumentation/logic.js";
import { lnbuch } from "../../../modules/dokumentation/buecher/ln.js";

const BS = "Musterbahnhof Nord";

/** Une semaine dont les jours `tage` portent un einsatz sur LE chantier.
 *  `monday` est un lundi ; `tage` sont des indices 0..6 (0 = lundi). */
function woche(tag, monday, tage) {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) b.titles[d] = BS;
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Musterkunde", anr: "A-1000", ln: "", re: "" };
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

// Semaine 1 : lundi 01.06.2026 — einsatz le lundi (01.06) et le mardi (02.06).
// Semaine 2 : lundi 08.06.2026 — einsatz le lundi (08.06) et le mardi (09.06).
const WELT = () => ({
  weeks: [
    woche("01.06-07.06.26", new Date(2026, 5, 1), [0, 1]),
    woche("08.06-14.06.26", new Date(2026, 5, 8), [0, 1]),
  ],
  lnState: {}, anfragen: [], klaerung: [], rechnungZuordnung: {}, verlauf: [],
});

// La periode documentee : la SEMAINE DU 08.06. Les deux jours du 01/02.06
// sont donc « avant », et aucun des quatre jours ne porte de LN.
const SPANNE = periodeSpanne({ art: "woche", datum: "2026-06-08" });
const JETZT = new Date(2026, 5, 20, 12); // bien apres : tout est du passe

const eroeffnung = (buch) => buch.eroeffnung.find((e) => /fehlend/i.test(e.posten));

describe("JOSAN-V2-F11 · l'ouverture du LN-Buch compte ce qui manquait DEJA", () => {
  it("premisse : la periode est bien la semaine du 08.06, et les deux jours de juin sont avant elle", () => {
    expect(SPANNE.von).toBe("2026-06-08");
    expect(SPANNE.bis).toBe("2026-06-14");
    expect("2026-06-01" < SPANNE.von).toBe(true);
    expect("2026-06-02" < SPANNE.von).toBe(true);
  });

  it("deux jours sans nachweis avant la periode : l'ouverture dit 2, plus jamais 0", () => {
    const { buch } = lnbuch(WELT(), { spanne: SPANNE, jetzt: JETZT });
    const e = eroeffnung(buch);
    expect(e, "le poste existe").toBeTruthy();
    expect(e.anfang, "les 01.06 et 02.06 manquent tous les deux").toBe(2);
  });

  // Le poste dit « bis dahin » : ses DEUX bornes sont cumulatives. La cloture
  // etait privee des memes jours que l'ouverture — avec l'ouverture reparee
  // seule, le livre aurait dit « 2 a l'ouverture, 2 a la cloture » alors que
  // deux nachweis de plus manquent entre les deux.
  it("la cloture est cumulative aussi : les QUATRE jours manquent au soir du 14.06", () => {
    const { buch } = lnbuch(WELT(), { spanne: SPANNE, jetzt: JETZT });
    expect(eroeffnung(buch).ende).toBe(4);
  });

  it("et l'ecart entre les deux bornes est ce que la periode a vraiment ajoute", () => {
    const { buch } = lnbuch(WELT(), { spanne: SPANNE, jetzt: JETZT });
    const e = eroeffnung(buch);
    expect(e.ende - e.anfang, "les 08.06 et 09.06").toBe(2);
  });

  it("un jour d'avant QUI PORTE son nachweis ne compte pas a l'ouverture", () => {
    const welt = WELT();
    // Le 01.06 recoit son LN, accepte : il ne manque plus.
    welt.lnState["01.06-07.06.26|0|0"] = { fileId: "file:ln-1", fname: "LN 01.06.pdf", st: "akzeptiert" };
    const { buch } = lnbuch(welt, { spanne: SPANNE, jetzt: JETZT });
    expect(eroeffnung(buch).anfang, "il ne reste que le 02.06").toBe(1);
  });

  it("un jour d'avant ANNULE ne compte pas non plus — personne n'y est alle", () => {
    const welt = WELT();
    welt.weeks[0].blocks[0].days[1] = { ...welt.weeks[0].blocks[0].days[1], status: "Storniert" };
    const { buch } = lnbuch(welt, { spanne: SPANNE, jetzt: JETZT });
    expect(eroeffnung(buch).anfang, "il ne reste que le 01.06").toBe(1);
  });

  it("sans AUCUN jour avant la periode, l'ouverture est bien zero — et c'est alors une mesure", () => {
    const welt = { ...WELT(), weeks: [woche("08.06-14.06.26", new Date(2026, 5, 8), [0, 1])] };
    const { buch } = lnbuch(welt, { spanne: SPANNE, jetzt: JETZT });
    expect(eroeffnung(buch).anfang).toBe(0);
  });

  it("le fokus vaut aussi pour l'ouverture : un autre chantier n'y entre pas", () => {
    const { buch } = lnbuch(WELT(), { spanne: SPANNE, jetzt: JETZT, fokus: "Musterbahnhof" });
    expect(eroeffnung(buch).anfang, "le fokus porte sur CE chantier, il garde ses deux jours").toBe(2);
    const { buch: autre } = lnbuch(WELT(), { spanne: SPANNE, jetzt: JETZT, fokus: "Nirgendwo" });
    expect(autre.eroeffnung.length ? eroeffnung(autre).anfang : 0,
      "un fokus qui ne retient rien n'ouvre sur rien").toBe(0);
  });
});

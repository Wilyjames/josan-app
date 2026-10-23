// ============================================================
//  SIM5 · RÈGLE DOPPELBELEGUNG — UNE PERSONNE NE S'INSCRIT PAS DEUX FOIS
//  DANS LA MÊME SCHICHT. (Campagne SIM5, ligne O1, la coque.)
//
//  LA RÈGLE, ET D'OÙ ELLE VIENT. Wilfrid, 22.10.2026 18 h 35, ses mots :
//  « deux nom sur la meme personne le meme schicht a la meme heure ».
//  Portée par CONSIGNES-SIM5 §0 bis : la MÊME personne ne s'inscrit pas
//  DEUX FOIS sur la MÊME Schicht au même horaire — deux lignes du même
//  Kasten, le même jour → REFUSÉ avant l'écriture, motif à l'écran, à
//  toutes les portes d'écriture du plan. **Deux personnes différentes sur
//  la même Schicht restent une ÉQUIPE normale**, et c'est le témoin le plus
//  important de ce banc : une garde qui ferme l'équipe fermerait l'écran.
//
//  LA PRÉCONDITION A ÉTÉ LEVÉE AVANT D'ÉCRIRE, comme la coordination le
//  demandait. Deux mesures :
//   · `zweitfunktion` est un CHAMP DE LA CELLULE (`pd.zweitfunktion`, lu par
//     `darfEingeplantWerden` à côté de `funktion` pour UNE cellule), pas une
//     seconde ligne : « une personne qui tient deux fonctions le même jour »
//     (décision de Wilfrid du 17.09) ne produit donc AUCUN doublon de ligne ;
//   · `blocks[bi].days[d].uhrzeit` est UNIQUE pour tout le Kasten-jour.
//     « Même Schicht à la même heure » ≡ « même Kasten, même jour ». Il n'y
//     a pas de créneau plus fin à juger, et il n'y en avait donc pas à
//     inventer.
//
//  LA RÈGLE DU JOUR NE BOUGE PAS. `schonEingeplantAmTag`
//  (`src/modules/antraege/logic.js:670`, décision du 05.09, terrain S03)
//  refuse le même homme deux fois le même JOUR, à travers les Baustellen,
//  horaires ignorés — et elle couvre donc DÉJÀ ce cas-ci pour les deux
//  portes qui la consultent (le Tausch et l'assistant `planTuer`). Ce geste
//  n'étend ni ne retire cette règle : il ferme la porte qui ne consultait
//  RIEN, celle du plan À LA MAIN (`setP`), avec la maille que Wilfrid a
//  nommée. Le bloc ⑥ tient ce témoin, pour qu'on ne croie pas ce geste plus
//  large qu'il n'est.
//
//  LA PERSONNE SE LIT COMME PARTOUT AILLEURS : EFFECTIVE. La coordination
//  écrivait « le même nom (gemeldet ou abgerechnet) ». Lu comme « les deux
//  colonnes, chacune pour soi », cela refuserait d'écrire Adel à côté d'une
//  ligne où Adel n'est que le nom ANNONCÉ et où quelqu'un d'autre est
//  décompté — donc à côté d'une ligne où Adel N'EST PAS. Or la maison a
//  tranché l'inverse, deux fois et par écrit : Wilfrid le 09.10 (« c'est le
//  nom abgerechnet als qui va tatsächlich au chantier […] il n'y a pas
//  d'alternative ») et les deux autorités existantes de cette question —
//  `schonEingeplantAmTag` lit `abgerechnet || gemeldet` (« sinon un homme
//  décompté sous un autre nom passerait au travers ») et le registre de
//  notification d'`App.jsx` lit `effektiveZelle` (« la comparaison se fait
//  sur la personne effective de ces lignes, PAS sur leur colonne gemeldet
//  als »). On juge donc la personne EFFECTIVE.
//  ENTRE SOUS-REFUSER ET SUR-REFUSER, LA MAISON PREND LE MOINS DESTRUCTEUR :
//  sous-refuser laisse un cas étroit passer, sur-refuser CASSE UNE ÉCRITURE
//  LÉGITIME. Le bloc ③ épingle ce choix NOMMÉMENT — si Wilfrid veut les deux
//  colonnes chacune pour soi, c'est une ligne à changer et le banc le dira.
//
//  ET LE NOM SE COMPARE PAR LA LOI DE LA MAISON (`gleicherName`, n°319/321),
//  jamais à l'octet : un espace surnuméraire dans un champ libre à datalist
//  ne doit pas ouvrir la porte au doublon.
//
//  CE QUE CE BANC NE PROUVE PAS : `PlanEdit` n'est pas exportée (même
//  doctrine de maison que les gestes A à G de X04). Il joue la RÈGLE avec
//  les vraies autorités de la maison, et tient le branchement à la source,
//  commentaires ÔTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { effektiveZelle } from "../lib/woche.js";
import { gleicherName, namensSchluessel, clean } from "../lib/format.js";
import { TAUSCH_REFUS_TEXT } from "../modules/antraege/logic.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const I18N = fs.readFileSync(path.resolve(process.cwd(), "src/i18n.auto.js"), "utf8");

const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

const APP = ohneKommentar(SRC);

/** Le corps d'une fonction de premier niveau (`async function` compris). */
function corps(nom) {
  const debut = SRC.search(new RegExp(`^(?:async )?function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |(?:async )?function |const [A-Za-z_$])/m);
  return ohneKommentar(suite < 0 ? reste : reste.slice(0, suite));
}

/** Un bloc d'un composant, désigné par ses deux bornes — la façon de viser
 *  qu'`agenten-plan-spur-und-wiederholung` s'est déjà donnée pour ce même
 *  écran : par le CONTENU, jamais par la position. */
function bloc(debutMarq, endeMarq) {
  const a = APP.indexOf(debutMarq);
  if (a < 0) return "";
  const b = APP.indexOf(endeMarq, a);
  return b < 0 ? APP.slice(a) : APP.slice(a, b);
}

const SETP = bloc("const setP=(bi,pi,d,f,v)=>{", "const delP=(bi,pi,d)=>{");
const PRUEFEN = bloc("const zellePruefen=(bi,pi,d,feld,wert)=>{", "const setP=(bi,pi,d,f,v)=>{");

const ADEL = "Adel Mansour";
const SINAN = "Sinan Yilmaz";

/** La règle, telle que la coque doit la tenir : dans le MÊME Kasten, le même
 *  jour, une autre ligne porte-t-elle la MÊME personne EFFECTIVE ? */
const regle = (pers, pi, d, wert) => {
  const n = clean(wert);
  if (!n) return "";
  for (let j = 0; j < pers.length; j++) {
    if (j === pi) continue;
    const eff = effektiveZelle((pers[j] || {}).perDay ? pers[j].perDay[d] : null);
    if (!eff || !clean(eff.name)) continue;
    if (gleicherName(eff.name, n)) return clean(eff.name);
  }
  return "";
};

const z = (o) => ({ funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "", ...o });
const zeile = (tag3, o) => { const perDay = [null, null, null, null, null, null, null]; perDay[tag3] = z(o); return { perDay }; };

describe("SIM5 · Doppelbelegung — une personne ne s'inscrit pas deux fois dans la même Schicht", () => {
  // ---------------------------------------------------------- ①
  describe("① la règle, jouée pour de vrai sur les autorités de la maison", () => {
    it("le même homme sur une AUTRE ligne du même Kasten, le même jour : trouvé", () => {
      const pers = [zeile(3, { gemeldet: ADEL }), zeile(3, { gemeldet: "" })];
      expect(regle(pers, 1, 3, ADEL)).toBe(ADEL);
    });
    it("TÉMOIN CAPITAL — deux personnes DIFFÉRENTES sur la même Schicht : une ÉQUIPE, rien à refuser", () => {
      const pers = [zeile(3, { gemeldet: ADEL }), zeile(3, { gemeldet: "" })];
      expect(regle(pers, 1, 3, SINAN)).toBe("");
    });
    it("la ligne qu'on écrit est sautée : s'y retrouver soi-même n'est pas un doublon", () => {
      const pers = [zeile(3, { gemeldet: ADEL })];
      expect(regle(pers, 0, 3, ADEL)).toBe("");
    });
    it("un AUTRE jour du même Kasten ne fait pas un doublon de Schicht", () => {
      const pers = [zeile(3, { gemeldet: ADEL }), zeile(4, { gemeldet: "" })];
      expect(regle(pers, 1, 4, ADEL)).toBe("");
    });
    it("vider une case ne se refuse jamais : une règle ne retient pas un retrait", () => {
      const pers = [zeile(3, { gemeldet: ADEL }), zeile(3, { gemeldet: ADEL })];
      expect(regle(pers, 1, 3, "")).toBe("");
    });
    it("et le nom se compare par la loi de la maison, pas à l'octet", () => {
      const pers = [zeile(3, { gemeldet: "adel  mansour" }), zeile(3, {})];
      expect(regle(pers, 1, 3, "Adel Mansour")).not.toBe("");
      expect(namensSchluessel("adel  mansour")).toBe(namensSchluessel("Adel Mansour"));
    });
  });

  // ---------------------------------------------------------- ②
  describe("② la précondition levée avant d'écrire : la structure de l'écran", () => {
    it("`zweitfunktion` est un CHAMP de la cellule, pas une seconde ligne", () => {
      expect(SRC).toMatch(/zelle\.zweitfunktion|pd\.zweitfunktion/);
      // la porte le reçoit À CÔTÉ de `funktion`, pour UNE cellule
      expect(SRC).toMatch(/zweitfunktion:zelle\.zweitfunktion/);
    });
    it("l'horaire est UNIQUE pour tout le Kasten-jour — pas de créneau plus fin", () => {
      const woche = fs.readFileSync(path.resolve(process.cwd(), "src/lib/woche.js"), "utf8");
      expect(woche).toMatch(/splitUhrzeit\(D\.uhrzeit\)/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ la personne jugée est l'EFFECTIVE — le choix est nommé, pas subi", () => {
    it("une ligne substituée est occupée par CELUI QUI EST DÉCOMPTÉ", () => {
      expect(effektiveZelle({ gemeldet: ADEL, abgerechnet: SINAN, abMaId: "s" }).name).toBe(SINAN);
    });
    it("donc Adel, seulement ANNONCÉ sur l'autre ligne, n'y EST PAS : écrire Adel passe", () => {
      // C'est le choix de ce geste : sous-refuser ce cas étroit plutôt que
      // sur-refuser et casser une écriture légitime. Si Wilfrid veut les deux
      // colonnes chacune pour soi, c'est UNE ligne à changer — et cette
      // clause-ci le dira, ce qui est tout l'objet de l'épingler.
      const pers = [zeile(3, { gemeldet: ADEL, abgerechnet: SINAN }), zeile(3, {})];
      expect(regle(pers, 1, 3, ADEL)).toBe("");
    });
    it("et celui qui EST décompté est bien gardé, lui", () => {
      const pers = [zeile(3, { gemeldet: ADEL, abgerechnet: SINAN }), zeile(3, {})];
      expect(regle(pers, 1, 3, SINAN)).toBe(SINAN);
    });
    it("la maison a tranché cette lecture deux fois, par écrit", () => {
      const antraege = fs.readFileSync(path.resolve(process.cwd(), "src/modules/antraege/logic.js"), "utf8");
      expect(antraege).toContain("name = abgerechnet || gemeldet");
      // le commentaire d'App.jsx court sur deux lignes : on cite ses deux moitiés
      expect(SRC).toContain("sur la personne effective de ces lignes");
      expect(SRC).toContain("leur colonne « gemeldet als »");
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ UNE seule autorité dans la coque, et elle lit la personne effective", () => {
    it("la règle a UNE maison, nommée", () => {
      expect(corps("doppelteZeileInSchicht")).not.toBe("");
      expect(SRC).toMatch(/^function doppelteZeileInSchicht\s*\(/m);
    });
    it("elle lit la personne EFFECTIVE et compare par la loi de la maison", () => {
      const r = corps("doppelteZeileInSchicht");
      expect(r).toContain("effektiveZelle(");
      expect(r).toContain("gleicherName(");
      expect(r).not.toMatch(/===\s*n\b/);
    });
    it("elle saute la ligne qu'on écrit, et ne refuse jamais un retrait", () => {
      const r = corps("doppelteZeileInSchicht");
      expect(r).toMatch(/j===pi\)continue|j!==pi/);
      expect(r).toMatch(/if\(!n\)return\s*""/);
    });
    it("et elle ne tient AUCUNE seconde liste de doublons", () => {
      const r = corps("doppelteZeileInSchicht");
      expect(r).not.toContain("dayCount");
      expect(r).not.toContain("schonEingeplantAmTag");
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ le branchement : les deux portes du plan à la main refusent AVANT d'écrire", () => {
    it("`setP` demande la règle, et seulement sur les deux colonnes de NOM", () => {
      expect(SETP).not.toBe("");
      expect(SETP).toMatch(/f==="gemeldet"\|\|f==="abgerechnet"/);
      expect(SETP).toContain("doppelteZeileInSchicht(week,bi,pi,d,v,data.stammdaten)");
    });
    it("et il refuse AVANT l'écriture ET avant la simulation", () => {
      const refus = SETP.indexOf("doppelteZeileInSchicht");
      const simulation = SETP.indexOf("if(sim&&!simAus.current)");
      const ecriture = SETP.indexOf("zellenEntscheidung({zelle");
      expect(refus).toBeGreaterThan(-1);
      expect(simulation).toBeGreaterThan(refus);
      expect(ecriture).toBeGreaterThan(refus);
    });
    it("l'essai à blanc de `NamensWahl` rend LE MÊME verdict, par la même règle", () => {
      expect(PRUEFEN).not.toBe("");
      expect(PRUEFEN).toContain("doppelteZeileInSchicht(week,bi,pi,d,wert,data.stammdaten)");
      expect(PRUEFEN).toMatch(/erlaubt:false/);
    });
    it("le motif est à l'écran, en ERREUR, et c'est une phrase DÉJÀ traduite", () => {
      expect(SETP).toMatch(/toast\(tt\(TAUSCH_REFUS_TEXT\.doppelt\),"err"\)/);
      expect(TAUSCH_REFUS_TEXT.doppelt).toBe("Dieser Kollege ist an diesem Tag bereits eingeplant");
      expect(I18N).toContain(`"${TAUSCH_REFUS_TEXT.doppelt}":`);
    });
    it("et aucun mot neuf n'est inventé pour ce refus", () => {
      const neufs = [...(SETP + PRUEFEN).matchAll(/tt\("([^"]+)"\)/g)].map((m) => m[1]);
      for (const ph of neufs) expect(I18N, `phrase non traduite : ${ph}`).toContain(`"${ph}":`);
      // et le motif ne se RÉÉCRIT pas ici : il vient de sa maison, le module
      // `antraege`, qui le porte déjà pour le Tausch. Deux portes, un mot.
      expect(SETP + PRUEFEN).not.toContain("bereits eingeplant");
      expect(SETP + PRUEFEN).not.toContain("schon eingeplant");
      expect(SETP).toContain("TAUSCH_REFUS_TEXT.doppelt");
      expect(PRUEFEN).toContain("TAUSCH_REFUS_TEXT.doppelt");
    });
  });

  // ---------------------------------------------------------- ⑥
  describe("⑥ TÉMOIN — la règle du JOUR ne bouge pas, et elle couvrait déjà les deux autres portes", () => {
    it("`schonEingeplantAmTag` reste la porte du JOUR, horaires ignorés", () => {
      const antraege = fs.readFileSync(path.resolve(process.cwd(), "src/modules/antraege/logic.js"), "utf8");
      expect(antraege).toContain("elle ne juge que le JOUR, jamais les horaires");
      expect(antraege).toMatch(/export function schonEingeplantAmTag\(week, ref, name\)/);
    });
    it("le Tausch et l'assistant la consultent toujours — ce geste n'y touche pas", () => {
      const antraege = fs.readFileSync(path.resolve(process.cwd(), "src/modules/antraege/logic.js"), "utf8");
      const tuer = fs.readFileSync(path.resolve(process.cwd(), "src/lib/assistent/planTuer.js"), "utf8");
      expect(antraege).toContain("const schonWo = schonEingeplantAmTag(week, r, name);");
      expect(tuer).toContain("schonEingeplantAmTag(week,");
    });
    it("et la coque ne duplique pas cette règle-là", () => {
      expect(APP).not.toContain("schonEingeplantAmTag");
    });
  });

  // ---------------------------------------------------------- ⑦
  describe("⑦ on AJOUTE, on ne remplace pas", () => {
    it("le verrou du mois reste le premier de `setP`", () => {
      const mois = SETP.indexOf("if(monatSperrt(d))return false;");
      const refus = SETP.indexOf("doppelteZeileInSchicht");
      expect(mois).toBeGreaterThan(-1);
      expect(refus).toBeGreaterThan(mois);
    });
    it("et le verdict du mois reste le premier de l'essai à blanc", () => {
      const mois = PRUEFEN.indexOf("const sperre=monatUrteil(d);");
      const refus = PRUEFEN.indexOf("doppelteZeileInSchicht");
      expect(mois).toBeGreaterThan(-1);
      expect(refus).toBeGreaterThan(mois);
    });
    it("TÉMOIN — tout ce que les deux portes portaient est toujours là", () => {
      expect(SETP).toContain("zellenEntscheidung({zelle");
      expect(SETP).toContain("empfaengerWechsel(");
      expect(SETP).toContain("zuweisNotifFreigeben(");
      expect(PRUEFEN).toContain("zellenEntscheidung({zelle");
      expect(PRUEFEN).toContain("zellenRefusText(");
    });
  });
});

// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ④ — L'ÉTAT DE TRAJET PRIS POUR UNE PRÉSENCE.
//
//  CE QU'UN AUTRE LOT A LU DANS LE CODE. `src/modules/zeitbefund/adapter.js`,
//  l.183-186 : la branche ③ du Zeitbefund recopie `aw.st` — la valeur brute de
//  `state:anwesen` — dans `zb.praesenz.status`, sans demander si ce mot est
//  une présence. Or trois valeurs qui vivent dans cette même clé ne sont PAS
//  des présences : `unterwegs`, `vorort`, `feierabend` — l'état de
//  DÉPLACEMENT du téléphone, nommé `FAHRT_STATUS`
//  (modules/zeitbefund/einbindung.js:58) et exclu de `PRAESENZ_STATUS`
//  (logic.js:68 : anwesend · abwesend · offen). Le risque annoncé : « la
//  pastille de présence dit présent quelqu'un qui est seulement en route. »
//
//  CE QUE L'EXÉCUTION ÉTABLIT, ET OÙ ELLE CORRIGE LE CONSTAT (clause 546).
//   · La pastille du Zeitbefund NE dit PAS « présent » : `praesenzMeta`
//     (logic.js:331) retombe sur `offen` et affiche « noch offen », teinte
//     slate. Cette moitié du constat est RÉFUTÉE, et c'est écrit comme tel.
//   · Le trou est AILLEURS, et il est plus coûteux : `wasFehlt` (logic.js:336)
//     ne réclame la présence que si le statut vaut exactement « offen ».
//     Avec « unterwegs », la journée passe pour RENSEIGNÉE : la clôture du
//     mois (`abschlussHindernis`, zeiterfassung.js:531) ne voit plus
//     d'obstacle, l'homme ne figure plus dans `offeneNamen`, et ses heures
//     réelles ne sont plus réclamées. L'écran dit « noch offen » pendant que
//     la clôture dit « rien ne manque » : deux lecteurs du même champ se
//     contredisent.
//   · ET IL EXISTE BIEN UNE PASTILLE QUI DIT VERT : le jeton du Cockpit
//     « HEUTE IM EINSATZ » (src/legacy/App.jsx:6308-6314 aujourd'hui, 6287
//     à l'écriture de ce banc — App.jsx bouge souvent, et clause 546 : la
//     ligne citée est celle du jour ; le banc, lui, cherche le TEXTE du bloc
//     et non son numéro, précisément pour ne pas rougir à chaque fusion) rend
//     `<span className="wchip green">` SANS CONDITION, et nomme « 🏁
//     Feierabend » tout ce qui n'est ni `vorort` ni `unterwegs` — donc un
//     `abwesend` constaté s'affiche en VERT sous le mot « Feierabend ».
//     App.jsx ne monte pas dans un banc (plus de 20 000 lignes) : ce bloc est
//     donc LU À LA SOURCE, comme le fait le banc de la ronde 7
//     (`agenten-bau7-app-monatsschloss-und-rueckwege.test.js`), et c'est dit.
//
//  MÉTHODE. `zeitbefundAus` (adapter.js:237) est pur : on lui donne une
//  semaine vivante et un `state:anwesen` porteur d'un état de trajet, et on
//  relit le Zeitbefund produit, sa pastille, ce qui lui manque et ce que la
//  clôture en conclut. Chaque règle a son témoin contraire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { zeitbefundAus } from "../../modules/zeitbefund/adapter.js";
import { PRAESENZ_STATUS, praesenzMeta, wasFehlt, offeneNamen,
  anwesenJeton } from "../../modules/zeitbefund/logic.js";
import { FAHRT_STATUS, OHNE_ZEITBEFUND_STATUS, anwesenAuftrag } from "../../modules/zeitbefund/einbindung.js";
import { abschlussHindernis } from "../../modules/zeitbefund/zeiterfassung.js";

const ADAPTER = readFileSync(new URL("../../modules/zeitbefund/adapter.js", import.meta.url), "utf8");
const LOGIK = readFileSync(new URL("../../modules/zeitbefund/logic.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const WEEKTAG = "23.11-29.11.26";
const NAME = "Hasan Yildiz";
const BAUSTELLE = "B01 Mainz";

/** Une semaine vivante : mercredi 25.11, une personne, 07:00–15:00. */
function woche() {
  const b = emptyBlock();
  b.titles[2] = BAUSTELLE;
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "DB Netz" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag: WEEKTAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [b] };
}

/** La clé de `state:anwesen` pour cette case — celle que l'adapter lit
 *  (l.182 : `clean(e.id)` quand l'Einsatz la porte). */
function schluessel(w) {
  const e = weekEinsaetze(w).find((x) => x && x.name === NAME);
  expect(e, "l'Einsatz de la fixture").toBeTruthy();
  return e.id;
}

/** Le Zeitbefund de cette case, avec l'état de présence donné. */
function befund(st) {
  const w = woche();
  const anwesen = st == null ? {} : { [schluessel(w)]: { st, ts: "2026-11-25T06:40:00.000Z" } };
  const liste = zeitbefundAus({ week: w, anwesen });
  const zb = liste.find((x) => x.person && x.person.name === NAME);
  expect(zb, "le Zeitbefund de " + NAME).toBeTruthy();
  return zb;
}

// ------------------------------------------------------------
//  14.10.2026 · D1 A CORRIGÉ LA CAUSE (branche `l4c-d1`, correction prescrite
//  par le champ `reparatur` de ce constat même). CE BANC RESTE LE BANC DE
//  MESURE DE M4 : son texte, ses témoins et sa méthode ne bougent pas. Les
//  CINQ clauses qui mesuraient le défaut PRÉSENT mesurent désormais, au même
//  endroit et sur la même fixture, le défaut CORRIGÉ — sinon elles rougiraient
//  en disant une chose fausse (« l'app recopie encore »), et la règle de
//  Wilfrid ne laisse aucun rouge au-delà du train suivant. Chaque clause
//  convertie porte, en une ligne, ce qu'elle mesurait avant.
//  La moitié RÉFUTÉE du constat (③, la pastille) est INCHANGÉE.
//  Le jeton du Cockpit (⑤) l'était aussi tant qu'App.jsx attendait son jeton
//  d'écriture ; il a été ACCORDÉ le 14.10.2026, la ligne est corrigée, et les
//  trois clauses du ⑤ sont converties de la même façon que les cinq autres.
//  Les bancs de la correction, avec leurs propres témoins contraires :
//  `d1-01-fahrtstatus-ist-keine-praesenz.test.js` (la garde de lecture) et
//  `d1-02-cockpit-jeton-kein-falsches-gruen.test.js` (le jeton et son câblage).
// ------------------------------------------------------------
// ------------------------------------------------------------
//  ① LES LIGNES D'AUJOURD'HUI
// ------------------------------------------------------------
describe("① Les lignes citées, relues dans le code d'aujourd'hui", () => {
  it("l'adapter FILTRE désormais `aw.st` : seule une présence entre dans `praesenz`", () => {
    // AVANT LA CORRECTION, cette clause mesurait l'inverse : la branche ③
    // était écrite sur place, `if (aw && aw.st) {` recopiait `aw.st` tel quel
    // dans `praesenz.status`, et le fichier ne connaissait pas
    // `PRAESENZ_STATUS`.
    // La branche ③ passe maintenant par DEUX fonctions pures, une par fait.
    expect(ADAPTER).toContain("zb.praesenz = praesenzBrancheVon(A[k]);");
    expect(ADAPTER).toContain("zb.fahrt = fahrtBrancheVon(A[k]);");
    // LISTE BLANCHE, et NOMMÉE : seuls les mots de `PRAESENZ_STATUS` entrent
    // dans la présence ; la liste est importée de `logic.js`, jamais recopiée.
    expect(ADAPTER).toMatch(/import \{[^}]*PRAESENZ_STATUS/s);
    expect(ADAPTER).toContain("if (!PRAESENZ_STATUS.includes(st))");
    expect(ADAPTER).toContain("if (!st || PRAESENZ_STATUS.includes(st)) return null;");
  });

  it("les trois états de trajet sont nommés, et exclus des présences", () => {
    expect(FAHRT_STATUS).toEqual(["unterwegs", "vorort", "feierabend"]);
    expect(PRAESENZ_STATUS).toEqual(["anwesend", "abwesend", "offen"]);
    for (const s of FAHRT_STATUS) expect(PRAESENZ_STATUS).not.toContain(s);
    expect(LOGIK.split("\n")[67]).toContain('export const PRAESENZ_STATUS = ["anwesend", "abwesend", "offen"]');
  });

  it("la porte de Z1 REFUSE d'écrire un état de trajet — il vient de l'ancienne plume", () => {
    const w = woche();
    for (const st of FAHRT_STATUS) {
      const a = anwesenAuftrag({ wochen: [w], id: schluessel(w), wert: { st } });
      expect(a.fehlt, st).toBe(OHNE_ZEITBEFUND_STATUS);
    }
    // TÉMOIN CONTRAIRE : une vraie présence passe par la porte.
    const ok = anwesenAuftrag({ wochen: [w], id: schluessel(w), wert: { st: "anwesend" } });
    expect(ok.fehlt).toBeFalsy();
    expect(ok.befehl).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ② L'ADAPTER JOUÉ — CE QUI ENTRE DANS LE ZEITBEFUND
// ------------------------------------------------------------
describe("② Le Zeitbefund d'un homme « unterwegs »", () => {
  it("ne porte PLUS un statut de présence qui n'est pas une présence", () => {
    // AVANT LA CORRECTION : `zb.praesenz.status` valait « unterwegs », un mot
    // absent de `PRAESENZ_STATUS`.
    const zb = befund("unterwegs");
    expect(zb.praesenz.status).toBe("offen");
    expect(PRAESENZ_STATUS).toContain(zb.praesenz.status);
    // L'état de trajet voyage sous son propre nom.
    expect(zb.fahrt && zb.fahrt.status).toBe("unterwegs");
  });

  it("TÉMOIN CONTRAIRE : magasin muet ⇒ `offen`, jamais `anwesend`", () => {
    expect(befund(null).praesenz.status).toBe("offen");
  });
});

// ------------------------------------------------------------
//  ③ LA PASTILLE DU ZEITBEFUND — LA MOITIÉ RÉFUTÉE DU CONSTAT
// ------------------------------------------------------------
describe("③ La pastille ne dit PAS « présent » (constat réfuté sur ce point)", () => {
  it("les trois états de trajet retombent sur « noch offen », teinte slate", () => {
    for (const s of FAHRT_STATUS) {
      expect(praesenzMeta(s).wort, s).toBe("noch offen");
      expect(praesenzMeta(s).chip, s).toBe("slate");
    }
    // Donc aucun vert, et aucun mot « anwesend » : la pastille du Zeitbefund
    // ne mentit pas.
    expect(praesenzMeta("anwesend").chip).toBe("green");
    expect(praesenzMeta("abwesend").chip).toBe("red");
  });
});

// ------------------------------------------------------------
//  ④ LE TROU RÉEL — LA CLÔTURE CROIT LA JOURNÉE RENSEIGNÉE
// ------------------------------------------------------------
describe("④ « unterwegs » fait passer la journée pour renseignée", () => {
  it("`wasFehlt` réclame de nouveau la présence", () => {
    // AVANT LA CORRECTION : `fehlt` valait `["durchfuehrung"]` — la présence
    // était réputée connue alors que personne ne l'avait constatée, et les
    // heures réelles n'étaient plus réclamées.
    const zb = befund("unterwegs");
    const fehlt = wasFehlt(zb);
    expect(fehlt).toContain("praesenz");
    expect(fehlt).toEqual(["praesenz", "durchfuehrung"]);
  });

  it("TÉMOIN CONTRAIRE : avec « offen », la présence EST réclamée", () => {
    expect(wasFehlt(befund(null))).toContain("praesenz");
  });

  it("TÉMOIN CONTRAIRE : avec « anwesend » sans heures, l'Ist EST réclamé", () => {
    expect(wasFehlt(befund("anwesend"))).toContain("ist");
  });

  it("et la clôture du mois voit de nouveau l'obstacle, et nomme l'homme", () => {
    const zbU = befund("unterwegs");
    const zbO = befund(null);
    // La durchfuehrung manque dans les deux cas : on juge donc la PRÉSENCE
    // par `offeneNamen` sur un Zeitbefund dont le constat est déjà posé.
    const posé = (zb) => ({ ...zb,
      durchfuehrung: { ...zb.durchfuehrung, status: "durchgefuehrt" } });

    // AVANT LA CORRECTION : `erlaubt` valait true, `namen` était vide et
    // `anzahl` valait 0 — le mois se clôturait sur une présence que personne
    // n'avait constatée. Le « unterwegs » bloque désormais comme un « offen ».
    const hU = abschlussHindernis({ zeitbefunde: [posé(zbU)], monat: "2026-11" });
    expect(hU.erlaubt).toBe(false);
    expect(hU.namen).toEqual([NAME]);
    expect(hU.anzahl).toBe(1);

    const hO = abschlussHindernis({ zeitbefunde: [posé(zbO)], monat: "2026-11" });
    expect(hO.erlaubt).toBe(false);       // tandis qu'un « offen » bloque
    expect(hO.namen).toEqual([NAME]);
    expect(offeneNamen([posé(zbO)])).toEqual([NAME]);
  });

  it("LA CONTRADICTION EST FERMÉE : l'écran dit « noch offen », la clôture aussi", () => {
    // AVANT LA CORRECTION, c'était LA mesure du défaut : la pastille disait
    // « noch offen » pendant que `wasFehlt` ne réclamait plus la présence.
    const zb = befund("unterwegs");
    expect(praesenzMeta(zb.praesenz.status).wort).toBe("noch offen");
    expect(wasFehlt(zb)).toContain("praesenz");
  });
});

// ------------------------------------------------------------
//  ⑤ LA PASTILLE QUI, ELLE, DIT VERT — LUE À LA SOURCE
// ------------------------------------------------------------
describe("⑤ Le jeton du Cockpit « HEUTE IM EINSATZ » ne dit plus vert pour tout", () => {
  // App.jsx ne monte pas dans un banc : le câblage est lu à la source, comme
  // le fait le banc de la ronde 7. C'est une LECTURE, et elle est annoncée.
  //
  // L'EXTRAIT SE CALCULE DANS CHAQUE CLAUSE, et plus au corps du `describe` :
  // une recherche qui échoue là-haut fait tomber le FICHIER ENTIER avec
  // « no tests », et les onze autres clauses ne disent plus rien. C'est ce
  // qui est arrivé à la correction du câblage, et un banc doit nommer ce qui
  // manque au lieu de se taire.
  const bloc = () => {
    // Le jeton EXACTEMENT : de la fonction fléchée qui lit `state:anwesen`
    // jusqu'à sa fermeture. Pas un caractère de plus — le jeton « kritisch »
    // qui suit porte un `wchip red` qui n'a rien à voir avec la présence, et
    // un extrait trop large aurait fait dire au banc le contraire du vrai.
    const i = APP.indexOf("{(()=>{const j=anwesenJeton(");
    expect(i, "le bloc du jeton de présence").toBeGreaterThan(0);
    const j = APP.indexOf("})()}", i);
    expect(j).toBeGreaterThan(i);
    return APP.slice(i, j + 5);
  };

  it("il lit toujours `state:anwesen` par la clé de l'Einsatz, comme l'adapter", () => {
    // AVANT LA CORRECTION, la même mesure sur `const a=(anwesen||{})[e.id]` :
    // la clé n'a pas changé, seule la suite l'a fait.
    expect(bloc()).toContain("anwesenJeton((anwesen||{})[e.id])");
  });

  it("la teinte vient de l'ÉTAT — plus un seul vert en dur", () => {
    // AVANT LA CORRECTION, cette clause mesurait l'inverse : le bloc portait
    // `return<span className="wchip green">{tt(l)}</span>`, un vert SANS
    // CONDITION sur l'état, et aucune autre teinte n'y était possible.
    expect(bloc()).toMatch(/className=\{"wchip "\+j\.chip\}/);
    expect(bloc()).not.toMatch(/wchip (green|red|slate|amber|orange)/);
  });

  it("et plus aucun état n'est nommé « Feierabend » par défaut", () => {
    // AVANT LA CORRECTION, le ternaire
    // `a.st==="vorort"?…:a.st==="unterwegs"?…:"🏁 Feierabend"` attrapait TOUT
    // dans sa dernière branche : un `abwesend` constaté par la porte de
    // présence s'affichait « 🏁 Feierabend », en vert.
    expect(bloc()).toContain("{tt(j.wort)}");
    expect(bloc()).not.toMatch(/a\.st===/);
    expect(bloc()).not.toContain('"🏁 Feierabend"');
    // ET LA TABLE DE VÉRITÉ, REFAITE SUR LA RÈGLE D'AUJOURD'HUI : les deux
    // constats de présence portent leur propre mot et leur propre teinte, et
    // c'est `abwesend` qui prouve la correction — rouge, pas vert.
    expect(anwesenJeton({ st: "abwesend" })).toEqual({ wort: "abwesend", chip: "red" });
    expect(anwesenJeton({ st: "anwesend" })).toEqual({ wort: "anwesend", chip: "green" });
    expect(anwesenJeton({ st: "unterwegs" }).wort).toBe("🚗 unterwegs");
    // Et ce qui ne se montre pas ne se peint pas.
    expect(anwesenJeton({ st: "offen" })).toBeNull();
  });
});

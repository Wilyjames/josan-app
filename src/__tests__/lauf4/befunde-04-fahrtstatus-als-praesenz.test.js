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
import { PRAESENZ_STATUS, praesenzMeta, wasFehlt, offeneNamen } from "../../modules/zeitbefund/logic.js";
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
//  ① LES LIGNES D'AUJOURD'HUI
// ------------------------------------------------------------
describe("① Les lignes citées, relues dans le code d'aujourd'hui", () => {
  it("adapter.js:183-186 recopie `aw.st` tel quel dans `praesenz.status`", () => {
    const l = ADAPTER.split("\n");
    //  16.10, a la fonte (regle de L04 et L11, interdit de L13) : l ancre cite
    //  la PROPRIETE, jamais le numero de ligne - un commit etranger deplacait
    //  l adresse sans toucher le geste, et chaque fonte payait a la main.
    expect(l.findIndex((zPropre) => zPropre.includes("const aw = anwesenLesen(A[k]);")),
      "le geste a disparu du fichier : " + "const aw = anwesenLesen(A[k]);").toBeGreaterThanOrEqual(0);
    expect(l.findIndex((zPropre) => zPropre.includes("if (aw && aw.st) {")),
      "le geste a disparu du fichier : " + "if (aw && aw.st) {").toBeGreaterThanOrEqual(0);
    expect(l.findIndex((zPropre) => zPropre.includes("zb.praesenz = { status: aw.st,")),
      "le geste a disparu du fichier : " + "zb.praesenz = { status: aw.st,").toBeGreaterThanOrEqual(0);
    // Aucun filtre : la ligne ne connaît ni PRAESENZ_STATUS ni FAHRT_STATUS.
    // T41 · P1 P19 (M3.rech) : la correction D1 vit à côté, sous read_from["zeit:schicht_fahrt_nachtrag"]
    // (AUS par défaut) ; le geste cité ci-dessus reste celui d'AUS, et c'est LUI qui ne filtre rien.
    const debut = l.findIndex((zPropre) => zPropre.includes("const aw = anwesenLesen(A[k]);"));
    const fin = l.findIndex((zPropre, i) => i > debut && zPropre.includes("zb.praesenz = { status: \"offen\","));
    expect(fin, "le bloc du geste d'aujourd'hui").toBeGreaterThan(debut);
    expect(l.slice(debut, fin + 2).join("\n")).not.toMatch(/PRAESENZ_STATUS|FAHRT_STATUS/);
  });

  it("les trois états de trajet sont nommés, et exclus des présences", () => {
    expect(FAHRT_STATUS).toEqual(["unterwegs", "vorort", "feierabend"]);
    expect(PRAESENZ_STATUS).toEqual(["anwesend", "abwesend", "offen"]);
    for (const s of FAHRT_STATUS) expect(PRAESENZ_STATUS).not.toContain(s);
    expect(LOGIK.split("\n").findIndex((zPropre) => zPropre.includes('export const PRAESENZ_STATUS = ["anwesend", "abwesend", "offen"]')),
      "le geste a disparu du fichier : " + 'export const PRAESENZ_STATUS = ["anwesend", "abwesend", "offen"]').toBeGreaterThanOrEqual(0);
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
  it("porte un statut de présence qui n'est pas une présence", () => {
    const zb = befund("unterwegs");
    expect(zb.praesenz.status).toBe("unterwegs");
    expect(PRAESENZ_STATUS).not.toContain(zb.praesenz.status);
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
  it("`wasFehlt` ne réclame plus la présence — ni les heures réelles", () => {
    const zb = befund("unterwegs");
    const fehlt = wasFehlt(zb);
    expect(fehlt).not.toContain("praesenz");
    expect(fehlt).not.toContain("ist");
    // Seul le constat de réalisation reste réclamé : la présence, elle, est
    // réputée connue alors que personne ne l'a constatée.
    expect(fehlt).toEqual(["durchfuehrung"]);
  });

  it("TÉMOIN CONTRAIRE : avec « offen », la présence EST réclamée", () => {
    expect(wasFehlt(befund(null))).toContain("praesenz");
  });

  it("TÉMOIN CONTRAIRE : avec « anwesend » sans heures, l'Ist EST réclamé", () => {
    expect(wasFehlt(befund("anwesend"))).toContain("ist");
  });

  it("et la clôture du mois ne voit plus d'obstacle de présence", () => {
    const zbU = befund("unterwegs");
    const zbO = befund(null);
    // La durchfuehrung manque dans les deux cas : on juge donc la PRÉSENCE
    // par `offeneNamen` sur un Zeitbefund dont le constat est déjà posé.
    const posé = (zb) => ({ ...zb,
      durchfuehrung: { ...zb.durchfuehrung, status: "durchgefuehrt" } });

    const hU = abschlussHindernis({ zeitbefunde: [posé(zbU)], monat: "2026-11" });
    expect(hU.erlaubt).toBe(true);        // le mois se clôt
    expect(hU.namen).toEqual([]);         // et personne n'est nommé
    expect(hU.anzahl).toBe(0);

    const hO = abschlussHindernis({ zeitbefunde: [posé(zbO)], monat: "2026-11" });
    expect(hO.erlaubt).toBe(false);       // tandis qu'un « offen » bloque
    expect(hO.namen).toEqual([NAME]);
    expect(offeneNamen([posé(zbO)])).toEqual([NAME]);
  });

  it("LA CONTRADICTION, en une mesure : l'écran dit « noch offen », la clôture dit « rien ne manque »", () => {
    const zb = befund("unterwegs");
    expect(praesenzMeta(zb.praesenz.status).wort).toBe("noch offen");
    expect(wasFehlt(zb)).not.toContain("praesenz");
  });
});

// ------------------------------------------------------------
//  ⑤ LA PASTILLE QUI, ELLE, DIT VERT — LUE À LA SOURCE
// ------------------------------------------------------------
describe("⑤ Le jeton du Cockpit « HEUTE IM EINSATZ » (App.jsx:6308) est vert pour tout", () => {
  // App.jsx ne monte pas dans un banc : le câblage est lu à la source, comme
  // le fait le banc de la ronde 7. C'est une LECTURE, et elle est annoncée.
  // ------------------------------------------------------------
  //  15.10.2026 · CORRECTION DE FORME, ET ELLE M'A ÉTÉ SIGNALÉE PAR D1.
  //  Cet extrait se calculait AU CORPS DU `describe`, dans un
  //  `(() => { … })()` immédiat, avec ses `expect` dedans. Le jour où le jeton
  //  du Cockpit change de forme — et D1 l'a corrigé sur sa branche, la chaîne
  //  n'y est plus — cet `expect` lève À LA COLLECTE : le fichier ne rend plus
  //  « trois rouges », il rend QUATORZE CLAUSES MUETTES (EXIT=1, « no tests »),
  //  y compris les onze qui n'ont rien à voir avec App.jsx.
  //  UN BANC MUET EST PIRE QU'UN BANC ROUGE : il ne mesure plus rien, et il a
  //  l'air de se taire par discrétion. L'extrait se calcule donc DANS chaque
  //  clause, et son absence ne rougit QUE la clause qui le cherche.
  // ------------------------------------------------------------
  /** Le jeton EXACTEMENT : de la fonction fléchée qui lit `state:anwesen`
   *  jusqu'à sa fermeture. Pas un caractère de plus — le jeton « kritisch »
   *  qui suit porte un `wchip red` qui n'a rien à voir avec la présence, et un
   *  extrait trop large aurait fait dire au banc le contraire du vrai. */
  const blocLesen = () => {
    const i = APP.indexOf("{(()=>{const a=(anwesen||{})[e.id];");
    expect(i, "le bloc du jeton de présence dans src/legacy/App.jsx").toBeGreaterThan(0);
    const j = APP.indexOf("})()}", i);
    expect(j).toBeGreaterThan(i);
    return APP.slice(i, j + 5);
  };

  it("il lit `state:anwesen` par la clé de l'Einsatz, comme l'adapter", () => {
    const bloc = blocLesen();
    expect(bloc).toMatch(/const a=\(anwesen\|\|\{\}\)\[e\.id\]/);
  });

  it("le jeton est `wchip green` SANS CONDITION sur l'état", () => {
    const bloc = blocLesen();
    expect(bloc).toMatch(/return<span className="wchip green">\{tt\(l\)\}<\/span>/);
    // Aucune autre teinte n'est possible dans ce bloc.
    expect(bloc).not.toMatch(/wchip (red|slate|amber|orange)/);
  });

  it("et tout état qui n'est ni `vorort` ni `unterwegs` est nommé « Feierabend »", () => {
    const bloc = blocLesen();
    expect(bloc).toMatch(/a\.st==="vorort"\?"🟢 Vor Ort":a\.st==="unterwegs"\?"🚗 Unterwegs":"🏁 Feierabend"/);
    // Conséquence, par la table de vérité de ce ternaire : un `abwesend`
    // constaté par la porte de présence s'affiche « 🏁 Feierabend » en vert.
    const libelle = (st) => (st === "vorort" ? "🟢 Vor Ort"
      : st === "unterwegs" ? "🚗 Unterwegs" : "🏁 Feierabend");
    expect(libelle("abwesend")).toBe("🏁 Feierabend");
    expect(libelle("anwesend")).toBe("🏁 Feierabend");
    expect(libelle("unterwegs")).toBe("🚗 Unterwegs");   // 17.11.2026 · HF11 (suite, jeton M6) : la majuscule, comme au téléphone
  });
});

// ============================================================
//  ROLLEN · DEUX PROFILS NÉS LE 08.08 NE SONT JAMAIS ENTRÉS DANS LE
//  CATALOGUE DES SUJETS — ET LE REPLI LEUR DONNE LES SIX.
//
//  CE QUI L'A FAIT NAÎTRE. `ROLE_TOPICS` (src/lib/roles.js l.491) dit, pour
//  chaque profil, les sujets de Mitteilungen qu'il a le droit de voir. Ce
//  n'est pas de l'affichage : c'est la PORTE. L'écran filtre dessus
//  (src/legacy/App.jsx l.1386) :
//
//      const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS);
//      const unread=msgs.filter(m=>…&&topics.includes(msgTopic(m))).length;
//
//  Le banc `audit.themen-leer.test.js` (④) bénit ce repli — mais pour « un
//  rôle ABSENT du catalogue », qu'il illustre avec
//  `ROLE_TOPICS.rolle_die_es_nicht_gibt`. « C'est le seul cas légitime »,
//  dit son titre. Il n'a jamais compté combien de rôles RÉELS sont absents.
//
//  CE QUI EST MESURÉ ICI : les clés de `ROLE_TOPICS` contre celles de
//  `DISPO_ALLOW`. Deux profils manquent — `unterkunft` et
//  `fahrgemeinschaft` — ceux que la décision de Wilfrid du 08.08 a fait
//  passer d'ÉCRANS partagés à MÉTIERS à part entière. Les onze autres, plus
//  le master, sont là. Et les deux portent bien `msgs` dans `DISPO_ALLOW` :
//  ils ouvrent l'écran des Mitteilungen.
//
//  LE SCÉNARIO. La personne qui tient les logements ouvre les
//  Mitteilungen. `ROLE_TOPICS.unterkunft` est `undefined` → repli
//  `Object.keys(TOPICS)` → les six sujets, `lohn` compris. Elle lit les
//  Mitteilungen de PAIE de tous les salariés, et sa cloche les décompte.
//  L'Einsatzleitung, qui planifie tout, n'en a que deux (allgemein,
//  problem) ; le Statistiker, à qui le 08.08 a justement OUVERT `msgs`, en
//  a zéro par décision écrite. Le seul profil de l'app qui voit les six
//  sujets sans que personne l'ait décidé est celui des lits.
//
//  RÈGLE MÉTIER — combien de sujets pour l'Unterkunft et la
//  Fahrgemeinschaft, c'est Wilfrid qui tranche (deux comme
//  l'Einsatzleitung ? zéro comme le Statistiker ?). Ce banc ne mesure que
//  ce qui n'est pas une opinion : un profil réel de la matrice doit être
//  NOMMÉ dans le catalogue, et le repli des inconnus ne peut pas être « la
//  porte grande ouverte » pour quelqu'un qui existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ROLE_TOPICS, TOPICS, DISPO_ALLOW } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Ce que l'écran calcule, recopié de la l.1386 mesurée. */
const themenFuer = (drole) => ROLE_TOPICS[drole] || Object.keys(TOPICS);

/** Les profils qui ouvrent l'écran des Mitteilungen. */
const SIEHT_MSGS = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("msgs"));

describe("ROLLEN · garde-fou du banc — la porte est bien celle-là", () => {
  it("la ligne mesurée existe encore telle quelle dans App.jsx", () => {
    expect(APP).toContain("const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS);");
    expect(APP).toContain("topics.includes(msgTopic(m))");
  });

  it("SAIN — les deux profils du 08.08 ouvrent bien l'écran des Mitteilungen", () => {
    expect(DISPO_ALLOW.unterkunft).toContain("msgs");
    expect(DISPO_ALLOW.fahrgemeinschaft).toContain("msgs");
  });

  it("SAIN — les décisions déjà prises tiennent : zéro pour le Statistiker, deux pour l'Einsatzleitung", () => {
    expect(ROLE_TOPICS.statistiker).toEqual([]);
    expect(ROLE_TOPICS.einsatzleiter).toEqual(["allgemein", "problem"]);
    expect(ROLE_TOPICS.lohn).toEqual(["lohn"]);
  });
});

describe("ROLLEN · le catalogue des sujets, profil par profil", () => {
  it.fails("① tout profil qui ouvre les Mitteilungen est nommé dans le catalogue", () => {
    const ohneEintrag = SIEHT_MSGS.filter((d) => !ROLE_TOPICS[d]);
    expect(ohneEintrag).toEqual([]);
  });

  it.fails("② les lits et les trajets ne lisent pas la paie de toute la maison", () => {
    expect(themenFuer("unterkunft")).not.toContain("lohn");
    expect(themenFuer("fahrgemeinschaft")).not.toContain("lohn");
  });

  it.fails("③ personne ne voit PLUS de sujets que la direction ne l'a décidé", () => {
    // La direction (master/chefin/teamleiter) a les six par décision écrite.
    const direktion = new Set(["master", "chefin", "teamleiter"]);
    const zuBreit = SIEHT_MSGS.filter(
      (d) => !direktion.has(d) && themenFuer(d).length === Object.keys(TOPICS).length
    );
    expect(zuBreit).toEqual([]);
  });
});

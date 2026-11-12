// ============================================================
//  ROLLEN · DEUX PROFILS NÉS LE 08.08 N'ÉTAIENT JAMAIS ENTRÉS DANS LE
//  CATALOGUE DES SUJETS — ET LE REPLI LEUR DONNAIT LES SIX.
//  MESURÉ LE 02.09 · RÉPARÉ LE 03.09 (roles.js#ROLE_TOPICS).
//
//  CE QUI L'A FAIT NAÎTRE. `ROLE_TOPICS` (src/lib/roles.js, aujourd'hui l.613)
//  dit, pour chaque profil, les sujets de Mitteilungen qu'il a le droit de
//  voir. Ce n'est pas de l'affichage : c'est la PORTE. L'écran filtre dessus
//  (src/legacy/App.jsx l.1463 pour la cloche, `MsgsView` pour le fil) :
//
//      const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS);
//      const unread=msgs.filter(m=>…&&topics.includes(msgTopic(m))).length;
//
//  Le banc `audit.themen-leer.test.js` (④) bénit ce repli — mais pour « un
//  rôle ABSENT du catalogue », qu'il illustre avec
//  `ROLE_TOPICS.rolle_die_es_nicht_gibt`. « C'est le seul cas légitime »,
//  dit son titre. Il n'avait jamais compté combien de rôles RÉELS sont absents.
//
//  CE QUI A ÉTÉ MESURÉ ICI (02.09) : les clés de `ROLE_TOPICS` contre celles de
//  `DISPO_ALLOW`. Quatorze profils portent `msgs` ; douze seulement étaient
//  nommés au catalogue. Deux manquaient — `unterkunft` et `fahrgemeinschaft` —
//  ceux que la décision de le propriétaire du 08.08 a fait passer d'ÉCRANS partagés à
//  MÉTIERS à part entière.
//
//  LE SCÉNARIO MESURÉ. La personne qui tient les logements ouvrait les
//  Mitteilungen. `ROLE_TOPICS.unterkunft` valait `undefined` → repli
//  `Object.keys(TOPICS)` → les six sujets, `lohn` compris. Elle lisait les
//  Mitteilungen de PAIE de tous les salariés, et sa cloche les décomptait.
//  L'Einsatzleitung, qui planifie tout, n'en a que deux (allgemein, problem) ;
//  le Statistiker, à qui le 08.08 a justement OUVERT `msgs`, en a zéro par
//  décision écrite. Les deux seuls profils de l'app qui voyaient les six sujets
//  sans que personne l'ait décidé étaient ceux des lits et des trajets.
//
//  CE QUI A ÉTÉ FAIT LE 03.09. Les deux profils sont NOMMÉS au catalogue, avec
//  les deux sujets de l'Einsatzleitung — `["allgemein","problem"]` — parce que
//  le commentaire du 08.08 (au-dessus de `DROLE_ORDER`) les appelle « ses deux
//  satellites d'exploitation » : ils parlent aux salariés (un lit cassé, un
//  covoiturage manqué), et ne touchent ni la paie, ni le carburant, ni le
//  matériel, ni les LN. Le repli n'a PAS bougé : il reste réservé au rôle
//  inconnu, comme `audit.themen-leer` ④ l'exige.
//
//  LA PART QUI RESTE À LE PROPRIÉTAIRE — et elle seule : DEUX sujets (comme
//  l'Einsatzleitung) ou ZÉRO (comme le Statistiker) ? Le banc ne mesure que ce
//  qui n'est pas une opinion : un profil réel de la matrice doit être NOMMÉ au
//  catalogue, et le repli des inconnus ne peut pas être « la porte grande
//  ouverte » pour quelqu'un qui existe. Passer de deux à zéro se fait en un mot
//  dans roles.js et ne casse aucun des tests ci-dessous.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ROLE_TOPICS, TOPICS, DISPO_ALLOW } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Ce que l'écran calcule, recopié de la ligne mesurée. */
const themenFuer = (drole) => ROLE_TOPICS[drole] || Object.keys(TOPICS);

/** Les profils qui ouvrent l'écran des Mitteilungen. */
const SIEHT_MSGS = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("msgs"));

describe("ROLLEN · garde-fou du banc — la porte est bien celle-là", () => {
  it("la ligne mesurée existe encore telle quelle dans App.jsx", () => {
    // W4 · 27.10.2026 : la ligne lit les thèmes VIVANTS (`lesen.thema.<t>`, themenVon) ; le repli « profil inconnu » de la ligne mesurée est gardé tel quel.
    expect(APP).toContain("const topics=ROLE_TOPICS[drole]?themenVon(drole):Object.keys(TOPICS);");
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
  it("① RÉPARÉ — tout profil qui ouvre les Mitteilungen est nommé dans le catalogue", () => {
    const ohneEintrag = SIEHT_MSGS.filter((d) => !ROLE_TOPICS[d]);
    expect(ohneEintrag).toEqual([]);
    // Le 02.09 cette liste valait ["unterkunft","fahrgemeinschaft"] : 12 nommés
    // sur 14. Le compte est écrit ici pour qu'un quinzième profil ajouté à
    // DISPO_ALLOW sans entrée au catalogue rougisse au lieu de tomber au repli.
    // 01.10.2026 : quinze profils depuis le Qualitatsmanagement (Wortlaut 286).
    expect(SIEHT_MSGS.length).toBe(15);
  });

  it("② RÉPARÉ — les lits et les trajets ne lisent pas la paie de toute la maison", () => {
    expect(themenFuer("unterkunft")).not.toContain("lohn");
    expect(themenFuer("fahrgemeinschaft")).not.toContain("lohn");
    // …ni les trois autres sujets qui ne sont pas leur métier.
    for (const d of ["unterkunft", "fahrgemeinschaft"])
      for (const t of ["lohn", "kraftstoff", "material", "ln"])
        expect(themenFuer(d), `${d} ne répond pas de « ${t} »`).not.toContain(t);
  });

  it("③ RÉPARÉ — personne ne voit PLUS de sujets que la direction ne l'a décidé", () => {
    // La direction (master/chefin/teamleiter) a les six par décision écrite.
    const direktion = new Set(["master", "chefin", "teamleiter"]);
    const zuBreit = SIEHT_MSGS.filter(
      (d) => !direktion.has(d) && themenFuer(d).length === Object.keys(TOPICS).length
    );
    expect(zuBreit).toEqual([]);
  });

  it("④ ce que les deux profils reçoivent — les sujets de l'Einsatzleitung, dont ils sont les satellites", () => {
    expect(ROLE_TOPICS.unterkunft).toEqual(["allgemein", "problem"]);
    expect(ROLE_TOPICS.fahrgemeinschaft).toEqual(["allgemein", "problem"]);
  });

  it("⑤ le repli n'a pas bougé — il reste réservé au rôle INCONNU (audit.themen-leer ④)", () => {
    expect(themenFuer("rolle_die_es_nicht_gibt")).toEqual(Object.keys(TOPICS));
    // La correction est un NOM ajouté au catalogue, pas un repli resserré :
    // l'écran calcule toujours la même chose, la ligne d'App.jsx est intacte.
    // W4 · 27.10.2026 : la ligne lit les thèmes VIVANTS (`lesen.thema.<t>`, themenVon) ; le repli « profil inconnu » de la ligne mesurée est gardé tel quel.
    expect(APP).toContain("const topics=ROLE_TOPICS[drole]?themenVon(drole):Object.keys(TOPICS);");
  });

  it("⑥ la porte, pas l'affichage — un fil de paie ne traverse plus l'écran des logements", () => {
    const erlaubt = themenFuer("unterkunft");
    const fil = [
      { topic: "lohn", text: "Lohnabrechnung August" },
      { topic: "problem", text: "Heizung im Zimmer 4 defekt" },
      { topic: "allgemein", text: "Umzug ins andere Haus am Montag" },
      { topic: "material", text: "Warnweste fehlt" },
    ];
    expect(fil.filter((m) => erlaubt.includes(m.topic)).map((m) => m.topic))
      .toEqual(["problem", "allgemein"]);
  });
});

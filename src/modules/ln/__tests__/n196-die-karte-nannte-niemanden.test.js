// ============================================================
//  16.08 · TEST 30 · DÉFAUT n°196 — LA BOX ANNONÇAIT UNE CIBLE
//  QUE L'ACTE NE VISAIT PAS, ET NE NOMMAIT PERSONNE.
//
//  Le TEST 30 : « Teste le canal SAKRA de bout en bout : annonce, réception,
//  réponse, délai, trace — et qui de l'équipe est SAKRA ce jour-là. »
//
//  Le Wortlaut §114, mot pour mot :
//      « pour le baustelle ohne LN c est au sakra de la team que le baustelle
//        Manager doit ecrire.. il ecrit a la ganze team si et seulement si dans
//        la team du baustelle il ya pas de Sakra »
//
//  MESURÉ EN PRODUCTION, Leistungsnachweise > KW 34 > « Ohne LN (Zeitraum) ».
//  Les QUATRE Baustellenboxen de la semaine affichaient, mot pour mot :
//
//      🛠 T18-BAU-KRANK        Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
//      🛠 Baustelle 4          Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
//      🛠 P-TEST17-STORNO      Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
//      🛠 T18-BAU-NACH-KRANK   Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
//
//  Sur la MÊME carte : « il n'y a pas de Sakra » — puis un bouton qui dit
//  « écrire au Sakra ». Et la mention « ganzes Team » ne nommait PERSONNE : le
//  LN-Manager déclenchait un envoi à toute une équipe sans savoir à qui.
//
//  ET LE BANC A TROUVÉ PIRE QUE CE QUE L'ÉCRAN MONTRAIT. En rejouant le cas sur
//  une VRAIE box (`lnBaustellenboxen`), les trois premières assertions de
//  l'étage KETTE sont tombées : la box ne porte **ni `team` ni `teamFns`** —
//  seulement `sakra`, un unique porteur désigné. Or `sakraZiele` lit `teamFns`,
//  puis se rabat sur `team`. Sur une box sans Sakra, elle rendait donc :
//
//      { ziele: [], sakras: [], anTeam: true }
//
//  …c'est-à-dire **AUCUN destinataire**. `sendMitteilung` bouclait sur une
//  liste vide, `sakraAnschreiben` recevait 0 et répondait
//  « Kein Mitarbeiter gefunden ». **La branche « ganze Team » du Wortlaut §114
//  — le « si et seulement si » que ce TEST vient précisément vérifier —
//  n'écrivait à personne.** Le bouton n'était pas seulement mal nommé : sur
//  ces quatre boxes, il était mort.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit, et cette fois une
//  valeur jamais TRANSMISE. L'équipe existe dans la semaine ; `lnManagementListe`
//  l'extrait pour ses entrées par jour (`team` + `teamFns`, l. 159-160) ;
//  `lnBaustellenboxen` la parcourt même déjà — trois lignes plus haut, pour y
//  chercher le Sakra — puis la jette. La box tendait donc à `sakraZiele` un
//  objet auquel cette fonction ne pouvait pas répondre.
//  QUATORZIÈME défaut d'adressage de cette campagne (n°177, 180, 182, 183, 185,
//  186, 188, 189, 190, 192, 193, 194, 195).
//
//  LEÇON — l'écran a montré le symptôme (« Kein Sakra — ganzes Team », un
//  bouton qui dit « Sakra »), le banc a montré la cause. Ni l'un ni l'autre
//  seul ne suffisait : l'écran ne pouvait pas dire que la liste était vide,
//  et un banc écrit sans la mesure d'écran n'aurait jamais visé cette box.
//
//  LA SŒUR AVAIT RAISON. Trois lignes plus haut dans le même fichier, la carte
//  `EintragCard` (la file « par jour ») fait exactement ce qu'il faut : elle
//  calcule `sakraZiele`, nomme l'équipe, adapte son libellé (`Team anschreiben`
//  / `Sakra anschreiben`), porte le tout en `title`, et ouvre un panneau qui
//  affiche « 📨 Nachricht an ganze Team (kein Sakra): X, Y » AVANT d'envoyer.
//  On aligne donc la box sur la convention de la maison — DECIDE étape 2 —
//  et non sur une règle inventée. Aucune chaîne d'UI nouvelle : « Team
//  anschreiben » et « an ganze Team (kein Sakra) » existent déjà dans les six
//  langues.
//
//  CE QUI N'EST PAS TOUCHÉ, ET POURQUOI : le ROUTAGE était déjà juste — le
//  « si et seulement si » du Wortlaut est respecté par `sakraZiele` depuis le
//  début, et le toast d'après-envoi disait déjà la vérité. On corrige ce que la
//  carte MONTRE AVANT la décision, pas où part le message.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { sakraZiele, lnBaustellenboxen } from "../management.js";
import { traegtLn } from "../logic.js";
import { lmvQuelle } from "./_ln-struktur-a.js"; import { vorM13 } from "./_ln-format-m13.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
// M13 (04.12) format LN, ordre propriétaire (cahier DESIGN-PROJEKTE-LN-1204 règles 8/9), décision M3 : les emoji des boutons
// (📨 ⭐) sont devenus les icônes du module. vorM13 défait EXACTEMENT ce format, paire par paire (et lève si une paire manque) :
// ⑩ et ⑪ gardent leurs chaînes à l'octet — sans lui, ⑪ (« toBe(false) ») passerait à vide.
const VUE = strip(vorM13(lmvQuelle()));
const HOOKS = strip(readFileSync(new URL("../hooks.js", import.meta.url), "utf8"));

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine à DEUX boxes : l'une sans porteur de LN (le cas mesuré),
 *  l'autre avec un Sakra 150 — c'est la paire qui sépare les deux branches. */
function mkWeek() {
  const ohne = emptyBlock();               // aucun 150/175/325/350 : « ganzes Team »
  ohne.titles[3] = "P-TEST17-STORNO";
  ohne.days[3] = { ...ohne.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  ohne.pers = [mkPers(), mkPers()];
  ohne.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
  ohne.pers[1].perDay[3] = { funktion: "100 SI", gemeldet: "T14-MA-B", abgerechnet: "", auto: "" };

  const mit = emptyBlock();                // un 150 SA : « an Sakra »
  mit.titles[3] = "MIT-SAKRA";
  mit.days[3] = { ...mit.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  mit.pers = [mkPers(), mkPers()];
  mit.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  mit.pers[1].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };

  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [ohne, mit] };
}
const SD = { mitarbeiter: [
  { id: "s1", name: "T4-MA-STORNO" }, { id: "s2", name: "T14-MA-B" },
  { id: "a", name: "Anna" }, { id: "b", name: "Ben" },
] };

/** Le libellé que la carte rend — reproduit à l'identique des deux côtés. */
const empfLabel = (zz) => (zz.anTeam
  ? `an ganze Team (kein Sakra): ${zz.ziele.join(", ") || "—"}`
  : `an Sakra: ${zz.ziele.join(", ")}`);

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le verdict que `sakraZiele` rend déjà, et que la box
//  ignorait. Sa surface exportée, seule.
// ------------------------------------------------------------
describe("n°196 · UNIT — qui reçoit, et le « si et seulement si »", () => {
  it("① ⭐ le cas mesuré : aucun porteur de LN → toute l'équipe, NOMMÉE", () => {
    const e = { teamFns: [
      { name: "T4-MA-STORNO", funktion: "100 SI" }, { name: "T14-MA-B", funktion: "100 SI" },
    ], team: ["T4-MA-STORNO", "T14-MA-B"] };
    const z = sakraZiele(e);
    expect(z.anTeam, "c'est la branche ganze Team").toBe(true);
    expect(z.sakras).toEqual([]);
    expect(z.ziele, "et les noms EXISTENT — la box ne les affichait pas")
      .toEqual(["T4-MA-STORNO", "T14-MA-B"]);
  });

  it("② ⭐ un seul Sakra dans l'équipe → l'équipe n'est PAS écrite (§114)", () => {
    const z = sakraZiele({ teamFns: [
      { name: "Anna", funktion: "100 SI" }, { name: "Ben", funktion: "150 SA" },
    ], team: ["Anna", "Ben"] });
    expect(z.anTeam).toBe(false);
    expect(z.ziele, "seulement le Sakra, pas Anna").toEqual(["Ben"]);
  });

  it("③ ⭐ le BÜP porte le LN comme le Sakra — 325/350 ferment la branche", () => {
    for (const fn of ["325 BÜP", "350 HBÜP", "150 SA", "175 SA W"]) {
      expect(traegtLn(fn), fn).toBe(true);
      const z = sakraZiele({ teamFns: [{ name: "X", funktion: fn }, { name: "Y", funktion: "100 SI" }],
        team: ["X", "Y"] });
      expect(z.anTeam, `${fn} : l'équipe entière ne doit PAS être écrite`).toBe(false);
      expect(z.ziele).toEqual(["X"]);
    }
    expect(traegtLn("100 SI"), "un SiPo ne porte pas le LN").toBe(false);
    expect(traegtLn("300 SAS"), "le SAS se sécurise lui-même — pas le Sakra du chantier").toBe(false);
  });

  it("④ TOUS les porteurs sont visés, pas le premier venu", () => {
    const z = sakraZiele({ teamFns: [
      { name: "Ben", funktion: "150 SA" }, { name: "Carl", funktion: "325 BÜP" },
      { name: "Anna", funktion: "100 SI" },
    ], team: ["Anna", "Ben", "Carl"] });
    expect(z.ziele).toEqual(["Ben", "Carl"]);
  });

  it("⑤ une équipe vide ne fabrique pas un destinataire fantôme", () => {
    for (const e of [{}, { teamFns: [], team: [] }, { teamFns: null, team: null }]) {
      const z = sakraZiele(e);
      expect(z.ziele).toEqual([]);
      expect(z.anTeam).toBe(true);
    }
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la vraie chaîne, avec les vrais voisins.
//  Sens 1 (semaine → box → sakraZiele) : la box doit VRAIMENT porter de quoi
//    répondre — si `teamFns` n'arrivait pas jusqu'ici, le calcul serait aveugle
//    et la carte « corrigée » mentirait autrement.
//  Sens 2 (sakraZiele → carte ET action) : le libellé affiché et les
//    destinataires de l'envoi viennent de la MÊME source, donc ne peuvent plus
//    diverger — c'est exactement ce qui avait divergé.
// ------------------------------------------------------------
describe("n°196 · KETTE — la carte et l'acte lisent la même source", () => {
  const boxen = lnBaustellenboxen(mkWeek(), {}, SD);
  const sans = boxen.find((b) => b.title === "P-TEST17-STORNO");
  const avec = boxen.find((b) => b.title === "MIT-SAKRA");

  it("⑥ ⭐ LA VRAIE CAUSE : la box porte enfin son équipe", () => {
    expect(sans, "la semaine produit bien la box mesurée").toBeTruthy();
    expect(Array.isArray(sans.teamFns) && sans.teamFns.length,
      "c'est CETTE donnée qui manquait — la box la jetait").toBeTruthy();
    expect(sans.teamFns.map((m) => m.funktion)).toEqual(["100 SI", "100 SI"]);
    expect(sans.team).toEqual(["T4-MA-STORNO", "T14-MA-B"]);
  });

  it("⑥bis ⭐ LE DÉFAUT D'ORIGINE, REJOUÉ : sans équipe, l'envoi ne visait "
    + "PERSONNE — le bouton était mort, pas seulement mal nommé", () => {
    // La box telle qu'elle était construite avant le correctif.
    const { team, teamFns, ...avant } = sans;
    expect(team.length, "les noms existaient bel et bien").toBe(2);
    expect(teamFns.every((m) => m.funktion === "100 SI"),
      "et aucun d'eux ne porte le LN — d'où la branche « ganze Team »").toBe(true);
    expect(avant.sakra, "et aucun Sakra désigné pour sauver la mise").toBeFalsy();
    const z = sakraZiele(avant);
    expect(z.anTeam, "l'app croyait écrire à toute l'équipe…").toBe(true);
    expect(z.ziele, "…et n'écrivait à personne").toEqual([]);
    // `sendMitteilung` boucle sur `ziele` : 0 destinataire = 0 message,
    // et `sakraAnschreiben` répond alors « Kein Mitarbeiter gefunden ».
    expect(sakraZiele(sans).ziele.length, "après le correctif : deux").toBe(2);
  });

  it("⑦ ⭐ le cas mesuré en production, rejoué sur une vraie box", () => {
    const z = sakraZiele(sans);
    expect(z.anTeam).toBe(true);
    expect(z.ziele).toEqual(["T4-MA-STORNO", "T14-MA-B"]);
    expect(sans.sakra, "le champ brut que la box lisait : VIDE").toBeFalsy();
    // Voilà le défaut : `box.sakra` est vide, donc la carte disait « ganzes
    // Team » sans nom — alors que `ziele` nommait deux personnes.
    expect(z.ziele.length, "deux noms disponibles, zéro affiché").toBe(2);
  });

  it("⑧ ⭐ DIFFÉRENTIEL — la box voisine, elle, a un Sakra : les deux branches "
    + "se séparent sur la même semaine", () => {
    const zSans = sakraZiele(sans), zAvec = sakraZiele(avec);
    expect(zSans.anTeam).toBe(true);
    expect(zAvec.anTeam).toBe(false);
    expect(empfLabel(zSans)).toBe("an ganze Team (kein Sakra): T4-MA-STORNO, T14-MA-B");
    expect(empfLabel(zAvec)).toBe("an Sakra: Ben");
  });

  it("⑨ ⭐ le libellé de la carte et les destinataires de l'ENVOI coïncident — "
    + "c'est précisément ce qui divergeait", () => {
    for (const box of [sans, avec]) {
      const z = sakraZiele(box);                       // ce que la carte affiche
      const envoi = sakraZiele(box).ziele;             // ce que l'action expédie
      expect(empfLabel(z)).toContain(envoi.join(", "));
      expect(envoi.length, "un envoi sans destinataire n'a pas lieu").toBeGreaterThan(0);
    }
  });

  it("⑩ ⭐ la BOX consulte désormais `sakraZiele` dans le source de la vue", () => {
    expect(VUE.includes("const bz = sakraZiele(box);"),
      "le calcul manquant, celui de tout le defaut").toBe(true);
    expect(VUE.includes("bz.anTeam ? `📨 ${tt(\"Team anschreiben\")}` : `⭐ ${tt(\"Sakra anschreiben\")}`"),
      "le bouton lit la branche au lieu de l'affirmer").toBe(true);
    expect(VUE.includes("{tt(\"Kein Sakra — ganzes Team\")}: {bz.ziele.join(\", \") || \"—\"}"),
      "et l'equipe est enfin nommee").toBe(true);
  });

  it("⑪ ⭐ et les DEUX formes fautives ont disparu", () => {
    expect(VUE.includes(": <span className=\"fns\">{tt(\"Kein Sakra — ganzes Team\")}</span>}"),
      "la mention qui ne nommait personne").toBe(false);
    expect(VUE.includes(">⭐ {tt(\"Sakra anschreiben\")}</button>"),
      "le bouton qui affirmait un Sakra inexistant").toBe(false);
  });

  it("⑫ ⭐ la carte-sœur n'a pas été abîmée — elle faisait déjà juste", () => {
    expect(VUE.includes("zz.anTeam ? tt(\"Team anschreiben\") : tt(\"Sakra anschreiben\")")).toBe(true);
    expect(VUE.includes("const zz = sakraZiele(e);")).toBe(true);
  });

  it("⑬ ⭐ l'ACTION continue de router par la même fonction — le « si et "
    + "seulement si » du Wortlaut n'est pas touché", () => {
    expect(HOOKS.includes("const { ziele } = sakraZiele(e);"),
      "l'envoi derive ses destinataires de sakraZiele").toBe(true);
    expect(HOOKS.includes("const { ziele, sakras, anTeam } = sakraZiele(e);"),
      "et la trace aussi").toBe(true);
  });
});

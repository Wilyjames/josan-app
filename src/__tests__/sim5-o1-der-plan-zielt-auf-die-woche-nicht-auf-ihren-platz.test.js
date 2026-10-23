// ===========================================================================
//  SIM5 O1 · LE PLAN VISE LA SEMAINE, PLUS SA PLACE DANS LA LISTE.
//  23.10.2026 — version 2, apres la relecture du lot B
//  (`sim5/integration-batch-b`, cc508dc2d).
//
//  POURQUOI C EST JUSTE. L updater de `setData` recoit l etat LE PLUS RECENT,
//  pas celui du rendu. Viser par PLACE, c est viser un rang dans une liste que
//  l app recharge : la place peut etre vide (la saisie est avalee) ou, bien
//  pire, prise par une AUTRE semaine (la saisie part dans la mauvaise, et
//  personne ne le sait). Viser par TAG supprime le second cas et rend le
//  premier VISIBLE (App.jsx:2422 parle desormais).
//
//  TROIS REPROCHES DU LOT B, TOUS JUSTES, ET CE QUE J EN AI FAIT :
//
//  ① « Il reste TREIZE ecritures par position, et pas deux. »  VRAI, et mon
//     « deux » etait un SOUS-COMPTAGE : mon cliquet ne cherchait que la forme
//     `updateWeek(wi,fn)` et ne voyait pas `updateWeek(wi,w=>{…})`. Les treize
//     sont passees au tag, chacune remplacee 1:1 :
//       Dispo 5233 · PlanEdit 8723, 12201, 12254 · LNView 14426, 14528, 14569,
//       14575, 14583, 14611, 14662 · MaterialView 15622 (deux sur la ligne).
//     DEUX D ENTRE ELLES MERITENT LEUR NOM :
//       · 8723 lisait `w.tag` sur SA PROPRE LIGNE puis ecrivait par `i`, dans
//         une boucle sur PLUSIEURS semaines — un decalage en corrompait
//         plusieurs d un coup. C est le pire des treize, et le lot B l a vu
//         avant moi.
//       · 5233 avait `r.weekTag` sur la ligne du dessus (l.5230, l ecriture de
//         la confirmation) et visait quand meme la place.
//     Les indices ETRANGERS au rendu courant restent des places, et c est
//     voulu : `r.wi`, `e.wi`, `v.wi`, `+wiK`, `nw.wi2` portent un rang qui a
//     son propre sens, et le tag n est pas sous leur main.
//
//  ② « Le cliquet ne compte qu une seule forme. »  VRAI — la mutation du lot B
//     est restee verte. Il compte desormais par EXPRESSION (clause ⑨), et il
//     ignore les commentaires : deux notes d histoire (App.jsx:5168 et 11317)
//     citent l ancienne forme, et reecrire l histoire pour verdir un banc
//     serait pire que le defaut.
//
//  ③ « La clause ⑧ doit reproduire le cas reel, pas un findIndex sur des
//     litteraux. »  VRAI. La regle est donc SORTIE d App.jsx dans une fonction
//     pure — `src/modules/schale/wochenziel.js`, mon perimetre — que l ecran
//     ET le banc lisent. La clause ⑧ joue le geste sur la VRAIE fonction, avec
//     une liste qui bouge entre le geste et l updater.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";
import { wochenIndex } from "../modules/schale/wochenziel.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const WEG = "Diese Woche ist nicht mehr geladen — die Eingabe wurde nicht gespeichert. Woche neu öffnen und erneut eintragen.";

/** Le corps d une fonction, borne par la PROCHAINE declaration de meme
 *  indentation — jamais une fenetre de taille fixe. */
const corpsDe = (src, entete) => {
  const i = src.indexOf(entete);
  if (i < 0) return "";
  const creux = (entete.match(/^\s*/) || [""])[0];
  const re = new RegExp("^" + creux + "\\S", "m");
  const reste = src.slice(i + entete.length);
  const j = reste.search(re);
  return j < 0 ? reste : reste.slice(0, j);
};

/** Le fichier SANS ses commentaires. Grossier (il mange aussi un `//` dans une
 *  chaine), et c est assez pour COMPTER des appels : ce qu on veut, c est ne
 *  pas confondre une note d histoire avec du code vivant. */
const sansKommentare = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "");

describe("le plan vise la semaine, plus sa place dans la liste", () => {
  it("① PREUVE DE LECTURE — les aides d ecriture et le garde-fou sont lisibles", () => {
    expect(APP, "mut existe").toMatch(/const mut=\(fn\)=>\{if\(nurLesen\)return;updateWeek\(/);
    expect(APP, "mutAuto existe").toMatch(/const mutAuto=\(fn\)=>\{if\(nurLesen&&!kannAuto\)return;updateWeek\(/);
    expect(APP, "et le garde-fou de la semaine introuvable existe").toContain("if(!weeks[ix])");
  });

  it("② LES TROIS AIDES DE PlanEdit VISENT L IDENTITE", () => {
    expect(APP, "mut").toContain("const mut=(fn)=>{if(nurLesen)return;updateWeek(weekTag,fn);};");
    expect(APP, "mutAuto — le jumeau n est pas laisse sur la position")
      .toContain("const mutAuto=(fn)=>{if(nurLesen&&!kannAuto)return;updateWeek(weekTag,fn);};");
    const mm = corpsDe(APP, "  const mutMat=(fn,tagWert)=>{if(!kannMaterial)return;");
    expect(mm, "le corps de mutMat a bien ete lu").toBeTruthy();
    expect(mm, "et la colonne Material aussi").toContain("updateWeek(weekTag,fn);");
  });

  it("③ LES DIX AUTRES AUSSI — nommees une par une", () => {
    const L = APP.split("\n");
    const visee = (n) => L[n - 1] || "";
    //  Dispo : le tag etait DEJA sur la ligne du dessus.
    expect(visee(5230), "la confirmation lit bien r.weekTag").toContain("tag:r.weekTag");
    expect(visee(5233), "donc l ecriture le vise aussi").toContain("props.updateWeek(r.weekTag,");
    //  LE PIRE DES TREIZE : une boucle sur plusieurs semaines.
    expect(visee(8723), "elle lit w.tag et elle ecrit w.tag").toContain("updateWeek(w.tag,nw=>");
    expect(visee(8723), "et c est bien une boucle sur toutes les semaines")
      .toContain("data.weeks.forEach((w)=>");
    //  La boucle n a meme plus de place a offrir : son `i` est mort avec la
    //  faute, et la maison l a dit elle-meme (eslint, no-unused-vars) — comme
    //  les deux props `wi` de LNView et de MaterialView.
    expect(visee(14339), "LNView ne recoit plus la place").not.toContain(",wi,updateWeek,");
    expect(visee(15446), "MaterialView non plus").not.toContain(",wi,updateWeek,");
    for (const n of [12201, 12254]) {
      expect(visee(n), "PlanEdit " + n).toContain("updateWeek(weekTag,");
    }
    for (const n of [14426, 14528, 14569, 14575, 14583, 14611, 14662]) {
      expect(visee(n), "LNView " + n).toContain("updateWeek(weekTag,");
    }
    expect((visee(15622).match(/updateWeek\(weekTag,fn\)/g) || []).length,
      "MaterialView : les DEUX ecritures de la ligne").toBe(2);
    //  Et chaque composant lit une identite GARDEE, jamais un `week.tag` nu
    //  qui jetterait sans semaine.
    expect(APP, "PlanEdit").toContain("const weekTag=week&&week.tag;");
    expect(visee(14345), "LNView").toContain("const weekTag=week&&week.tag;");
    expect(visee(15622), "MaterialView").toContain("const weekTag=week&&week.tag;");
  });

  it("④ LA SORTIE NE SE TAIT PLUS — elle parle AVANT de rendre d", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    expect(corps, "le corps d updateWeek a bien ete lu").toBeTruthy();
    const iToast = corps.indexOf("toast(");
    const iRetour = corps.indexOf("return d;");
    expect(iToast, "la sortie dit la phrase").toBeGreaterThan(-1);
    expect(iToast, "et elle la dit AVANT de rendre d").toBeLessThan(iRetour);
    expect(corps, "en rouge").toContain('"err"');
  });

  it("⑤ LA PHRASE PARLE LES CINQ LANGUES, et elle nomme le fait ET le remede", () => {
    expect(APP, "la phrase est dans le fichier").toContain(WEG);
    const manque = LANGUES.filter((l) => !auto[l] || !auto[l][WEG]);
    expect(manque, "langues manquantes").toEqual([]);
    for (const l of LANGUES) expect(auto[l][WEG], "non traduite en " + l).not.toBe(WEG);
    expect(WEG, "elle dit que la saisie n est PAS enregistree").toContain("nicht gespeichert");
  });

  it("⑥ LA REGLE EST SORTIE DU FICHIER, ET L ECRAN LIT CELLE-LA", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    expect(corps, "l ecran appelle la fonction pure").toContain("wochenIndex(weeks,i)");
    expect(corps, "et il ne refait plus la resolution lui-meme")
      .not.toContain('typeof i==="string"');
    expect(APP, "elle arrive du module de la coque")
      .toContain('import { wochenIndex } from "../modules/schale/wochenziel.js";');
  });

  it("⑦ LE GARDE-FOU GARDE SON ROLE — l ecran blanc du 23.07 ne revient pas", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    const iGarde = corps.indexOf("if(!weeks[ix])");
    const iParse = corps.indexOf("JSON.parse(JSON.stringify(weeks[ix]))");
    expect(iGarde, "le garde-fou est la").toBeGreaterThan(-1);
    expect(iGarde, "et il passe AVANT la copie — JSON.parse(undefined) jamais atteint")
      .toBeLessThan(iParse);
  });

  it("⑧ LE CAS REEL — la liste bouge entre le geste et l updater", () => {
    //  Joue sur la VRAIE fonction que l ecran appelle, et non sur une copie :
    //  c est pour cela qu elle a quitte App.jsx.
    const avant = [{ tag: "2026-W43" }, { tag: "2026-W45" }, { tag: "2026-W46" }];
    const place = 1;                                   // la place de W45 au rendu
    expect(avant[place].tag).toBe("2026-W45");

    //  Le geste part. Entre-temps la liste perd sa premiere semaine
    //  (rechargement, purge, tri) — c est l etat que l updater recevra.
    const apres = avant.slice(1);

    //  PAR LA PLACE : l updater ecrirait dans une AUTRE semaine.
    const parPlace = wochenIndex(apres, place);
    expect(apres[parPlace].tag, "la place designe maintenant W46").toBe("2026-W46");

    //  PAR L IDENTITE : il ecrit dans la bonne.
    const parTag = wochenIndex(apres, "2026-W45");
    expect(apres[parTag].tag, "l identite retrouve W45").toBe("2026-W45");

    //  ET QUAND LA SEMAINE A DISPARU : -1, donc `weeks[-1]` est `undefined`,
    //  donc le garde-fou PARLE (clause ④) au lieu d avaler la saisie.
    const disparue = wochenIndex(apres, "2026-W43");
    expect(disparue, "disparue : -1").toBe(-1);
    expect(apres[disparue], "et -1 ne designe rien").toBeUndefined();

    //  LE CAS DE LA BOUCLE (App.jsx:8723), celui qui corrompait PLUSIEURS
    //  semaines d un coup : deux semaines visees par leur place apres un
    //  decalage touchent deux fois la mauvaise ; par leur tag, jamais.
    const cibles = ["2026-W45", "2026-W46"];
    const places = [1, 2];
    expect(places.map((x) => (apres[wochenIndex(apres, x)] || {}).tag),
      "par la place : deux fois faux").toEqual(["2026-W46", undefined]);
    expect(cibles.map((t) => apres[wochenIndex(apres, t)].tag),
      "par le tag : deux fois juste").toEqual(cibles);
  });

  it("⑨ CLIQUET — plus aucune ecriture ne vise une place issue du rendu", () => {
    //  Compte par EXPRESSION, pas par une seule forme litterale : c est le
    //  reproche ② du lot B, et il etait juste. Les commentaires sont retires
    //  parce que deux notes d histoire (App.jsx:5168 et 11317) citent
    //  l ancienne forme, et reecrire l histoire pour verdir un banc serait
    //  pire que le defaut.
    const code = sansKommentare(APP);
    const places = code.match(/updateWeek\(\s*(?:wi|i|idx|index)\s*,/g) || [];
    expect(places, "une ecriture par place issue du rendu est revenue : " + places.join(" · "))
      .toHaveLength(0);
    //  Et le cliquet sait COMPTER : la forme qu il cherche existe bien dans le
    //  depot — sinon il prouverait seulement qu il ne sait pas lire.
    expect((sansKommentare("updateWeek(wi,fn);updateWeek( i ,w=>{});")
      .match(/updateWeek\(\s*(?:wi|i|idx|index)\s*,/g) || []).length,
      "le cliquet attrape bien les deux formes").toBe(2);
  });

  it("⑩ LES INDICES ETRANGERS AU RENDU RESTENT DES PLACES, et c est voulu", () => {
    const L = APP.split("\n");
    expect(L[8308], "nw.wi2").toContain("updateWeek(nw.wi2,");
    expect(L[8335], "e.wi").toContain("updateWeek(e.wi,");
    expect(L[17181], "+wiK").toContain("updateWeek(+wiK,");
    expect(L[17360], "r.wi").toContain("updateWeek(r.wi,");
    //  La fonction pure accepte donc les DEUX formes, et le banc le prouve.
    expect(wochenIndex([{ tag: "A" }, { tag: "B" }], 1), "une place reste une place").toBe(1);
    expect(wochenIndex([{ tag: "A" }, { tag: "B" }], "B"), "un tag reste un tag").toBe(1);
  });
});

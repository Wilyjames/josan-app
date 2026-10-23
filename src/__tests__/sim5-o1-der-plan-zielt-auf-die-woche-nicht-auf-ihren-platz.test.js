// ===========================================================================
//  SIM5 O1 · ABW-PLAN-CHAMPS-PERDUS-01, LE CORRECTIF — LE PLAN VISE LA
//  SEMAINE, PLUS SA PLACE DANS LA LISTE. 23.10.2026.
//
//  DECISION DELEGUEE (coordination, 23.10) : « sans attendre la lecture de
//  l Ausstand, ecris le correctif. Il est juste quelle que soit la cause.
//  (a) `mut` vise la semaine par son TAG et non par son INDICE ; updateWeek
//  sait deja lire un tag. (b) La sortie App.jsx:2422 ne se tait plus. »
//
//  POURQUOI C EST JUSTE MEME SANS LA CAUSE. L updater de `setData` recoit le
//  `d` LE PLUS RECENT, pas celui du rendu. Viser par INDICE, c est donc viser
//  une PLACE dans une liste que l app recharge — et une place ne designe pas
//  une semaine. Deux consequences, et la seconde est pire que la premiere :
//   · la place est vide -> la saisie est avalee sans un mot (la sortie (b)) ;
//   · la place est prise par une AUTRE semaine -> la saisie part dans la
//     mauvaise semaine, et personne ne le sait.
//  Viser par TAG supprime la seconde entierement et rend la premiere VISIBLE.
//
//  CE QUE JE CORRIGE, ET JE LE DIS EN ENTIER. `PlanEdit` a TROIS aides
//  d ecriture, pas une — `mut` (App.jsx:8074), `mutAuto` (8075) et `mutMat`
//  (8133) — et les trois ecrivent LA MEME semaine par la MEME place. N en
//  corriger qu une laisserait deux ecritures sur la position : ce n est pas
//  un elargissement, c est la meme faute au meme endroit.
//  ET L IDENTITE N EST PAS ECRITE DEUX FOIS : `PlanEdit` porte DEJA
//  `const weekTag=week&&week.tag;` (App.jsx:7079), garde comprise. Les trois
//  aides visent CELLE-LA. Sans semaine, `weekTag` est `undefined`, la place
//  ne designe rien, et le garde-fou PARLE au lieu d avaler — jamais un
//  `week.tag` qui jette.
//
//  LES AUTRES APPELANTS DU FICHIER GARDENT LEUR INDICE (`r.wi`, `e.wi`,
//  `v.wi`, `+wiK`, `nw.wi2`…) : leur indice ne vient pas du rendu courant et
//  le tag n est pas toujours sous leur main. La double signature d
//  `updateWeek` RESTE donc intacte — clause ⑥ — et ces appelants sont
//  nommes a la coordination, pas corriges en passant.
//
//  ET LE GARDE-FOU GARDE SON ROLE. `if(!weeks[ix])return d;` existe pour une
//  raison ecrite ailleurs dans le depot : « updateWeek(undefined) ->
//  JSON.parse(undefined) -> ecran blanc, audit 23.07 »
//  (modules/material/components/MaterialAktionSheet.jsx:184). Il rend donc
//  TOUJOURS `d` ; ce qui change, c est qu il PARLE avant (clause ⑦).
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const WEG = "Diese Woche ist nicht mehr geladen — die Eingabe wurde nicht gespeichert. Woche neu öffnen und erneut eintragen.";

/** Le corps d une fonction, borne par la PROCHAINE declaration de meme
 *  indentation — jamais une fenetre de taille fixe (« chantier des
 *  fenetres », 17.10 : `SRC.slice(i, i + 900)` est la forme malade). */
const corpsDe = (src, entete) => {
  const i = src.indexOf(entete);
  if (i < 0) return "";
  const creux = (entete.match(/^\s*/) || [""])[0];
  const re = new RegExp("^" + creux + "\\S", "m");
  const reste = src.slice(i + entete.length);
  const j = reste.search(re);
  return j < 0 ? reste : reste.slice(0, j);
};

describe("le plan vise la semaine, plus sa place dans la liste", () => {
  it("① PREUVE DE LECTURE — les trois aides d ecriture et le garde-fou sont lisibles", () => {
    expect(APP, "mut existe").toMatch(/const mut=\(fn\)=>\{if\(nurLesen\)return;updateWeek\(/);
    expect(APP, "mutAuto existe").toMatch(/const mutAuto=\(fn\)=>\{if\(nurLesen&&!kannAuto\)return;updateWeek\(/);
    expect(APP, "mutMat existe").toMatch(/updateWeek\([^)]*,fn\);\};\n  const scrollDetail/);
    expect(APP, "et le garde-fou de la semaine introuvable existe").toContain("if(!weeks[ix])");
  });

  it("② (a) LES TROIS VISEES DE PlanEdit PORTENT LE TAG", () => {
    expect(APP, "mut vise la semaine par son identite")
      .toContain("const mut=(fn)=>{if(nurLesen)return;updateWeek(weekTag,fn);};");
    expect(APP, "mutAuto aussi — le jumeau n est pas laisse sur la position")
      .toContain("const mutAuto=(fn)=>{if(nurLesen&&!kannAuto)return;updateWeek(weekTag,fn);};");
    const mm = corpsDe(APP, "  const mutMat=(fn,tagWert)=>{if(!kannMaterial)return;");
    expect(mm, "le corps de mutMat a bien ete lu").toBeTruthy();
    expect(mm, "et la colonne Material aussi").toContain("updateWeek(weekTag,fn);");
  });

  it("③ et plus aucune de ces trois ne vise une PLACE", () => {
    for (const aide of [
      "const mut=(fn)=>{if(nurLesen)return;updateWeek(wi,fn);};",
      "const mutAuto=(fn)=>{if(nurLesen&&!kannAuto)return;updateWeek(wi,fn);};",
    ]) expect(APP, "visee par indice restee en place : " + aide).not.toContain(aide);
    const mm = corpsDe(APP, "  const mutMat=(fn,tagWert)=>{if(!kannMaterial)return;");
    expect(mm, "mutMat ne vise plus la place").not.toContain("updateWeek(wi,fn);");
  });

  it("④ (b) LA SORTIE NE SE TAIT PLUS — elle parle AVANT de rendre d", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    expect(corps, "le corps d updateWeek a bien ete lu").toBeTruthy();
    const iToast = corps.indexOf("toast(");
    const iRetour = corps.indexOf("return d;");
    expect(iToast, "la sortie dit la phrase").toBeGreaterThan(-1);
    expect(iRetour, "et elle rend toujours d").toBeGreaterThan(-1);
    expect(iToast, "la phrase part AVANT le retour — sinon elle ne partirait jamais")
      .toBeLessThan(iRetour);
    expect(corps, "et c est bien un rouge, pas une note").toContain('"err"');
  });

  it("⑤ LA PHRASE PARLE LES CINQ LANGUES, et elle nomme le fait ET le remede", () => {
    expect(APP, "la phrase est dans le fichier").toContain(WEG);
    const manque = LANGUES.filter((l) => !auto[l] || !auto[l][WEG]);
    expect(manque, "langues manquantes").toEqual([]);
    for (const l of LANGUES) expect(auto[l][WEG], "non traduite en " + l).not.toBe(WEG);
    expect(WEG, "elle dit que la saisie n est PAS enregistree").toContain("nicht gespeichert");
  });

  it("⑥ LA DOUBLE SIGNATURE SURVIT — d autres appelants visent encore par indice", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    expect(corps, "la branche TAG").toContain('typeof i==="string"');
    expect(corps, "et la branche INDICE, pour les appelants dont l indice ne vient pas du rendu")
      .toContain("weeks.findIndex(w=>w&&w.tag===i):i");
  });

  it("⑦ LE GARDE-FOU GARDE SON ROLE — l ecran blanc du 23.07 ne revient pas", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    const iGarde = corps.indexOf("if(!weeks[ix])");
    const iParse = corps.indexOf("JSON.parse(JSON.stringify(weeks[ix]))");
    expect(iGarde, "le garde-fou est la").toBeGreaterThan(-1);
    expect(iParse, "la copie profonde est la").toBeGreaterThan(-1);
    expect(iGarde, "et le garde-fou passe AVANT la copie — JSON.parse(undefined) jamais atteint")
      .toBeLessThan(iParse);
  });

  it("⑧ CE QUE LA LISTE QUI BOUGE FAIT AUX DEUX VISEES", () => {
    //  La demonstration tourne sur la forme reelle d une liste de semaines ;
    //  le PIN, lui, est sur la source (clause ②). Je ne pretends pas executer
    //  `updateWeek` : il n est pas exporte, et aucun banc de cette maison n
    //  importe App.jsx.
    const avant = [{ tag: "2026-W43" }, { tag: "2026-W45" }, { tag: "2026-W46" }];
    const geste = 1;                                    // la place de W45 au rendu
    expect(avant[geste].tag, "au rendu, la place 1 est bien W45").toBe("2026-W45");
    //  Entre le geste et le traitement de la file, la liste perd sa premiere
    //  semaine (rechargement, purge, tri) :
    const apres = avant.slice(1);
    expect(apres[geste] && apres[geste].tag, "la MEME place designe maintenant une AUTRE semaine")
      .toBe("2026-W46");
    const parTag = apres.findIndex((w) => w && w.tag === "2026-W45");
    expect(parTag, "l identite, elle, retrouve la bonne semaine").toBe(0);
    //  Et quand la semaine a vraiment disparu, l identite rend -1 — donc
    //  `weeks[-1]` est `undefined`, donc le garde-fou PARLE (clause ④) au
    //  lieu d avaler la saisie.
    expect(apres.findIndex((w) => w && w.tag === "2026-W43"), "disparue : -1").toBe(-1);
    expect(apres[-1], "et -1 ne designe rien").toBeUndefined();
  });
  it("⑨ CLIQUET — ce qui vise encore une PLACE est COMPTE, et on n en ajoute pas", () => {
    //  Il reste DEUX ecritures visant la position, toutes deux sur la MEME
    //  ligne compactee de `MaterialView` (App.jsx:15622), un composant que je
    //  n ai PAS mesure et qui ne porte pas d identite gardee dans son scope.
    //  Je ne l elargis pas en passant : je le NOMME a la coordination, et ce
    //  cliquet interdit d en ajouter. Il COMPTE, il ne GELE pas — une
    //  reparation fait BAISSER le nombre et laisse la clause verte.
    const n = APP.split("updateWeek(wi,fn)").length - 1;
    expect(n, "aucune ecriture visant la position ne doit s ajouter").toBeLessThanOrEqual(2);
  });
});

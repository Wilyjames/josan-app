// ===========================================================================
//  SIM5 O1 · ABW-PLAN-CHAMPS-PERDUS-01 — LE DECLENCHEUR. 23.10.2026.
//  MESURE, PAS CORRECTIF (l ordre le dit, et la principale decide qui repare).
//
//  LES FAITS NEUFS DE S1-PLANUNG (04366541c, 59574d8ad) ECARTENT MES DEUX
//  CAUSES PRECEDENTES, ET JE L ECRIS AVANT TOUT LE RESTE :
//   · `backend = tables`, charge AVANT le geste -> ce n est PAS la fenetre
//     asynchrone du drapeau (ma cause « affinee » du matin : ECARTEE).
//   · `sync_fehler` vide, et AUCUN `plan_woche_lesen` dans la fenetre du
//     geste alors que la meme RPC marche 11 fois au chargement. Or la porte
//     fusionnante RELIT le serveur avant d ecrire : pas de lecture = la porte
//     n a jamais tourne. Donc la sortie `unveraendert` (planung.js:860) n a
//     pas pu etre prise non plus (ma premiere cause : ECARTEE).
//  La rupture est donc STRICTEMENT EN AMONT de `schreiben(tag, w)`.
//
//  CE QUE J AI MESURE DE LA CHAINE, ET CE QUI EST SAIN :
//   App.jsx:9810  `setP` -> `(f==="auto"?mutAuto:mut)(...)`
//   App.jsx:8074  `mut` -> `if(nurLesen)return;` puis `updateWeek(wi, fn)`
//   App.jsx:2421  `updateWeek` -> `setData(d=>{ ... saveWeekDebounced(w) ... })`
//   App.jsx:2390  `saveWeekDebounced` -> `saveT.current.plane(w.tag, w)`
//   schreibfile.js:146 `plane` : AUCUNE garde. Pose la valeur, arme 400 ms.
//   App.jsx:2409  le dernier souffle passe TOUJOURS `null` comme clef, donc
//                 toute la file (et non la clef « false ») : SAIN.
//  Les lignes 2376-2400 que la coordination designe sont donc saines : si
//  `plane` est atteint, une ecriture part — au repos, ou au dernier souffle.
//
//  TROIS SORTIES MUETTES EXISTENT EN AMONT, ET DEUX SONT ECARTEES PAR LES
//  FAITS :
//   ① App.jsx:9691 `if(monatSperrt(d))return false;` — muette (la clause
//      voisine de la MEME ligne, elle, parle). ECARTEE : la cloche
//      `glocke_senden` est partie, or elle vit APRES cette ligne.
//   ② App.jsx:8074 `if(nurLesen)return;` — muette. ECARTEE : la case du nom
//      porte `disabled={nurLesen}` (App.jsx:10850), un profil en lecture n
//      aurait pas pu taper le nom « accepte sans refus ».
//   ③ App.jsx:2421 `if(!weeks[ix])return d;` — MUETTE, et la seule qui reste.
//
//  ET VOICI L ASYMETRIE QUI COLLE EXACTEMENT A LA TRACE. De tout le geste,
//  UN SEUL acte vit DANS le corps de l updater de `setData` : la sauvegarde.
//  La cloche et `uebMerken` sont DEHORS — et ce sont precisement eux qu on a
//  vus partir (POST glocke_senden, 4 PATCH app_state), pendant que la
//  sauvegarde, seule a l interieur, n a laisse aucune trace.
//
//  LA CIBLE EST UN INDICE, PAS UNE IDENTITE. `mut` passe `wi` quand
//  `updateWeek` sait lire un TAG (`typeof i === "string"`). L updater recoit
//  le `d` LE PLUS RECENT, pas celui du rendu : si `data.weeks` a change entre
//  le geste et le traitement de la file, `weeks[wi]` peut etre une AUTRE
//  semaine — ou rien, et alors la sortie ③ avale le geste sans un mot.
//
//  LA MESURE QUI SEPARE CE QUI RESTE, ET ELLE COUTE UNE LECTURE : l Ausstand
//  (file hors-ligne) pour `plan:week:<tag>` du geste. Une entree => `plane` a
//  bien tourne et c est le REJEU qu il faut suivre ; AUCUNE entree => `plane`
//  n a jamais ete atteint, et c est la sortie ③.
//
//  AUCUNE CLAUSE ICI NE GELE LA SILENCE DES SORTIES : ce banc fixe la CHAINE
//  et la saine inconditionnalite de `plane`. Le jour ou une de ces sorties
//  apprend a parler, ce banc reste vert.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { wochenIndex } from "../modules/schale/wochenziel.js";
import path from "node:path";
import { schreibFile } from "../lib/schreibfile.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const FILE = fs.readFileSync(path.resolve("src/lib/schreibfile.js"), "utf8");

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

describe("ABW-PLAN-CHAMPS-PERDUS-01 · le declencheur", () => {
  it("① PREUVE DE LECTURE — la chaine du geste existe, maillon par maillon", () => {
    expect(APP, "setP appelle la mutation").toContain('(f==="auto"?mutAuto:mut)(w=>{');
    expect(APP, "mut gele en silence, puis appelle updateWeek")
      .toMatch(/const mut=\(fn\)=>\{if\(nurLesen\)return;updateWeek\(/);
    expect(APP, "saveWeekDebounced pose la semaine sous son TAG")
      .toContain("const saveWeekDebounced=(w)=>saveT.current.plane(w.tag,w);");
    expect(APP, "et la case du nom est bien fermee aux profils en lecture")
      .toContain("platzhalter={tt(\"Name …\")} disabled={nurLesen}");
  });

  it("② `plane` N A AUCUNE GARDE — s il est atteint, une ecriture part", async () => {
    const vus = [];
    const f = schreibFile({ schreiben: async (k, v) => { vus.push([k, v]); }, verzoegerung: 1 });
    f.plane("2026-W45", { tag: "2026-W45", x: 1 });
    expect(f.hatOffene("2026-W45"), "la valeur attend sous sa clef").toBe(true);
    const partis = await f.spuelen();
    expect(partis, "et elle part").toBe(1);
    expect(vus, "avec sa clef et sa valeur").toEqual([["2026-W45", { tag: "2026-W45", x: 1 }]]);
    //  Et la source le dit aussi : le corps de `plane` ne porte aucun `if`.
    const corps = corpsDe(FILE, "    plane(schluessel, wert) {");
    expect(corps, "le corps de `plane` a bien ete lu").toBeTruthy();
    expect(corps.includes("if"), "aucune condition dans `plane`").toBe(false);
  });

  it("③ LE DERNIER SOUFFLE VIDE TOUTE LA FILE — il passe `null`, pas un drapeau", () => {
    //  Lu de pres parce que `spuelen(false)` se lit mal : le `spuelen` LOCAL
    //  d App.jsx prend `letzterAtem`, et passe TOUJOURS `null` comme clef.
    expect(APP, "la clef est toujours nulle, donc toutes les clefs")
      .toContain("saveT.current.spuelen(null,letzterAtem?{letzterAtem:true}:null)");
    //  Et cote file : une clef nommee ne vide qu elle, `null` vide tout.
    expect(FILE, "le contrat de `spuelen`")
      .toContain("const keys = schluessel != null ? [String(schluessel)] : [...wartend.keys()];");
  });

  it("④ UN SEUL ACTE DU GESTE VIT DANS L UPDATER : LA SAUVEGARDE", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    expect(corps, "le corps d updateWeek a bien ete lu").toBeTruthy();
    expect(corps, "la sauvegarde est posee DANS l updater").toContain("saveWeekDebounced(w)");
    //  Alors que les deux actes qu on a VUS partir sont dehors : dans `setP`,
    //  la cloche et `uebMerken` precedent l appel de `mut`.
    const sp = corpsDe(APP, "  const setP=(bi,pi,d,f,v)=>{");
    expect(sp, "le corps de setP a bien ete lu").toBeTruthy();
    const iUeb = sp.indexOf('uebMerken(bi,d,"person:"+pi)');
    const iMut = sp.indexOf('(f==="auto"?mutAuto:mut)(');
    expect(iUeb, "uebMerken est dans setP").toBeGreaterThan(-1);
    expect(iMut, "l appel de mut est dans setP").toBeGreaterThan(-1);
    expect(iUeb, "et il PRECEDE la mutation — donc il part meme si elle ne part pas")
      .toBeLessThan(iMut);
  });

  it("⑤ LA CIBLE DE L ECRITURE EST UN INDICE, QUAND LA PORTE SAIT LIRE UNE IDENTITE", () => {
    const corps = corpsDe(APP, "  const updateWeek=useCallback((i,mut)=>{setData(d=>{");
    expect(corps, "updateWeek sait viser par TAG").toContain("wochenIndex(weeks,i)");
    expect(wochenIndex([{ tag: "2026-W45" }], "2026-W45"), "et la regle lit bien un tag").toBe(0);
    //  Mais l appelant du plan passe l indice, le MEME que celui du rendu
    //  (`const week=data.weeks[wi]`) — donc une liste qui bouge entre le
    //  geste et le traitement de la file deplace la cible.
    expect(APP, "l ecran lit la semaine par indice").toContain("const week=data.weeks[wi];");
    //  CORRIGE LE 23.10 APRES LE CORRECTIF : cette clause epinglait la CIBLE
    //  FAUTIVE (`updateWeek(wi,fn)`), donc elle aurait rougi quand la faute
    //  serait reparee — un banc ne gele pas un defaut. Elle epingle desormais
    //  ce qui doit RESTER vrai : la porte sait viser par identite, et le plan
    //  le fait (le detail est au banc `...der-plan-zielt-auf-die-woche...`).
    expect(APP, "et le plan vise desormais l identite de la semaine")
      .toContain("const mut=(fn)=>{if(nurLesen)return;updateWeek(weekTag,fn);};");
  });
});

// ============================================================
//  S77 (scénarios terrain, 05.09.2026) — LE KASTEN QUI RESTAIT LÀ
//  PENDANT QUE LA MAISON LE SUPPRIMAIT.
//
//  CE QUE L'ŒIL A MESURÉ. Le mesureur a semé un Kasten léger
//  `P-KETTE-S77 Testkaskade` sur le Wochenplan, a ouvert la boîte de
//  suppression, l'a lue MOT POUR MOT (« 1 Baustellenkasten · Material/QR ·
//  Rückgaben · LN · Dateien · Zuordnungen · Benachrichtigungen »), l'a
//  ANNULÉE une première fois — bord (1) du récit, rien ne bouge — puis a
//  saisi `LÖSCHEN` et confirmé. 1,5 s plus tard, le corps de page portait
//  ENCORE « P-KETTE-S77 ». Verdict rendu : ROUGE.
//
//  CE N'ÉTAIT PAS UNE SONDE QUI LIT MAL. `delB` ne retire le Kasten des
//  `weeks` qu'APRÈS `baustelleSidecarsLoeschen` — et cette porte lit puis
//  écrit une cinquantaine de magasins KV, binaires et lignes d'index
//  compris. Pendant tout cet intervalle, deux choses étaient fausses à
//  l'écran :
//
//    · le Kasten s'affichait INTACT, comme si le clic n'avait rien fait —
//      un écran muet sur un acte irréversible en cours ;
//    · son « × » restait CLIQUABLE : un second clic rouvrait la boîte et
//      pouvait lancer une DEUXIÈME cascade sur le même plan. Le récit
//      l'interdit nommément, bord (2) : « double clic sur Löschen
//      bestätigen → une seule cascade, pas deux ».
//
//  LE REMÈDE EST CELUI DE LA MAISON, PAS UN NOUVEAU. Le n°118 l'a déjà
//  écrit pour les Bestätigungen (`bstLaufend`, App.jsx) : un `useState`
//  s'arme au rendu SUIVANT, et les deux clics d'une rafale partent dans le
//  MÊME tick — un verrou qui s'arme trop tard ne garde rien. Le verrou est
//  donc un `useRef`, posé avant le premier `await` ; l'état visible, lui,
//  est un `useState` (`loeschtBi`), et il n'a pas d'autre métier que de
//  dire que la maison travaille.
//
//  CE QUE CE BANC NE FAIT PAS. Il ne rejoue pas la cascade elle-même
//  (`lib/__tests__/` la tient déjà, n°121/n°326/R08). Il ne traitait pas non
//  plus la question de FOND que S77 pose au Datencenter — « les pièces
//  classées passent `archiviert`, elles ne sont pas détruites » — parce que
//  le Wortlaut 40, réaffirmé le 04.08 et cité dans `delB` même, semblait dire
//  le contraire ; le désaccord était parti à le propriétaire.
//  05.09.2026, 16 h — IL EST TRANCHÉ, ET DANS LE SENS DU TABLEAU D'IMPACT :
//  « les pièces d'un chantier supprimé passent `archiviert` au Datencenter ».
//  Wortlaut 40 n'est pas contredit — ce qui survit n'est pas une donnée de
//  chantier, c'est une PIÈCE, et son origine dit d'où elle vient. La moitié
//  DOCUMENTS de la cascade a donc son banc à elle, sur ses vraies portes :
//  `modules/dateien/__tests__/agenten-phase2-s77-die-akten-der-geloeschten-baustelle`
//  (huit pièces, statut `archiviert`, aucune suppression, origine lisible).
//
//  Le dépôt n'a ni jsdom ni testing-library : ①–④ se prouvent sur la
//  SOURCE (comme n°297, n°301, n°303, et comme le banc S28 juste à côté) ;
//  ⑤ se joue sur la vraie machine du plan.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { baustellenLoeschplan } from "../lib/baustelleCascade.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.resolve(SRC, "legacy", "App.jsx"), "utf8");

// Le corps de `delB`, borné par son voisin immédiat `setTitle` — on ne
// mesure jamais l'ordre d'un geste sur le fichier entier.
const delBQuelle = (() => {
  const a = APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{");
  const b = APP.indexOf("const setTitle=(bi,val)=>{", a);
  expect(a, "delB doit exister dans App.jsx").toBeGreaterThan(0);
  expect(b, "setTitle doit suivre delB").toBeGreaterThan(a);
  return APP.slice(a, b);
})();

describe("S77 · la cascade qui travaille doit se voir et ne repartir qu'une fois", () => {
  // ------------------------------------------------------------
  //  ① LE VERROU EXISTE, ET IL EST SYNCHRONE.
  //  Un `useRef` — pas un `useState`, dont l'effet n'arrive qu'au rendu
  //  suivant, c'est-à-dire APRÈS le second clic d'une rafale (n°118).
  // ------------------------------------------------------------
  it("① le verrou de suppression est un useRef, pas un état de rendu", () => {
    expect(APP).toContain("const loeschLaeuft=useRef(new Set());");
    expect(delBQuelle).toContain("loeschLaeuft.current.has(loeschSchluessel)");
    expect(delBQuelle).toContain("loeschLaeuft.current.add(loeschSchluessel)");
  });

  // ------------------------------------------------------------
  //  ② L'ORDRE — c'est lui, et lui seul, qui tient le bord (2).
  //  Le refus d'un second geste est lu AVANT la boîte ; le verrou s'arme
  //  APRÈS le mot `LÖSCHEN` et AVANT le premier `await` de la cascade.
  // ------------------------------------------------------------
  it("② le refus précède la boîte, l'armement suit la confirmation et précède la cascade", () => {
    const iRefus = delBQuelle.indexOf("if(loeschLaeuft.current.has(loeschSchluessel))return;");
    const iFrage = delBQuelle.indexOf("await frage({titel:tt(\"Baustelle wirklich vollständig löschen?\")");
    const iArm = delBQuelle.indexOf("loeschLaeuft.current.add(loeschSchluessel)");
    const iKaskade = delBQuelle.indexOf("await baustelleSidecarsLoeschen(");
    expect(iRefus).toBeGreaterThan(-1);
    expect(iFrage).toBeGreaterThan(-1);
    expect(iArm).toBeGreaterThan(-1);
    expect(iKaskade).toBeGreaterThan(-1);
    // Le refus se lit avant qu'on ne dérange l'utilisateur avec une boîte.
    expect(iRefus).toBeLessThan(iFrage);
    // Bord (1) du récit : « Abbrechen » n'arme rien — l'armement est
    // physiquement APRÈS le `return` du refus de la boîte.
    expect(iArm).toBeGreaterThan(iFrage);
    // …et AVANT la cascade : un verrou posé après le premier `await`
    // laisserait justement passer le clic qu'il doit arrêter.
    expect(iArm).toBeLessThan(iKaskade);
  });

  // ------------------------------------------------------------
  //  ③ LE VERROU SE REND DANS TOUS LES CAS.
  //  Une cascade qui échoue (collision KV, refus de droit) laisse un
  //  Kasten qu'il faut pouvoir reprendre : `finally`, pas fin de `try`.
  // ------------------------------------------------------------
  it("③ le verrou et l'état visible sont rendus dans un finally", () => {
    expect(delBQuelle).toMatch(/finally\{loeschLaeuft\.current\.delete\(loeschSchluessel\);setLoeschtBi\(null\);\}/);
    // Et le `catch` d'avant n'a pas été désarmé au passage.
    expect(delBQuelle).toContain("schreibFehlerText(e)");
  });

  // ------------------------------------------------------------
  //  ④ L'ÉCRAN LE DIT. Le bouton qui a lancé la cascade ne peut plus la
  //  relancer, et il ne se tait pas : il porte « wird gelöscht … ».
  // ------------------------------------------------------------
  it("④ le bouton « × » du Kasten se désarme et s'explique pendant sa cascade", () => {
    // Wortlaut 435 : deux boutons, deux portees (la ligne de cette semaine,
    // la Baustelle partout). Chacun se desarme et s'explique.
    const knoepfe = APP.match(/<button className="k2-mini danger"[\s\S]{0,360}?<\/button>/g) || [];
    const zeile = knoepfe.find((k) => k.includes("onClick={()=>delB(bi,{nurZeile:true})}"));
    const ganz = knoepfe.find((k) => k.includes("onClick={()=>delB(bi)}"));
    expect(zeile, "le bouton « Zeile » du Kasten doit exister").toBeTruthy();
    expect(ganz, "le bouton « × » du Kasten doit exister").toBeTruthy();
    for (const txt of [zeile, ganz]) {
      expect(txt).toContain("disabled={loeschtBi===bi}");
      expect(txt).toContain("tt(\"wird gelöscht …\")");
    }
    // L'état visible est bien un état de rendu — le verrou seul ne
    // repeindrait rien.
    expect(APP).toContain("const[loeschtBi,setLoeschtBi]=useState(null);");
  });

  // ------------------------------------------------------------
  //  ⑤ CE QUE LA BOÎTE ANNONCE EST VRAI — le récit exige « la liste de ce
  //  que la suppression emporte, affichée avant le clic ». Le chiffre
  //  qu'elle montre vient du plan ; on le mesure sur la vraie machine, avec
  //  deux Kästen du même nom sur deux semaines (le cas qui a nommé le
  //  n°326) et un voisin qui ne doit pas être compté.
  // ------------------------------------------------------------
  it("⑤ le nombre de Kästen annoncé avant le clic est celui que le plan emporte", () => {
    const kasten = (titel) => ({ titles: [titel], days: [], pers: [] });
    const weeks = [
      { tag: "2026-KW37", blocks: [kasten("P-KETTE-S77"), kasten("P-KETTE-NACHBAR")] },
      { tag: "2026-KW38", blocks: [kasten("P-KETTE-S77")] },
    ];
    const plan = baustellenLoeschplan(weeks, { weekTag: "2026-KW38", bi: 0, baustelle: "P-KETTE-S77" });
    // Le « N Baustellenkasten » de la boîte est `plan.refs.length`.
    expect(plan.refs.length).toBe(2);
    expect(plan.refs.map((r) => r.weekTag).sort()).toEqual(["2026-KW37", "2026-KW38"]);
    // Le voisin n'est ni compté ni emporté.
    expect(plan.refs.some((r) => r.titel === "P-KETTE-NACHBAR")).toBe(false);
    const kw37 = plan.weeks.find((w) => w.tag === "2026-KW37");
    expect(kw37.blocks.map((b) => b.titles[0])).toEqual(["P-KETTE-NACHBAR"]);
    expect(plan.weeks.find((w) => w.tag === "2026-KW38").blocks).toHaveLength(0);
  });
});

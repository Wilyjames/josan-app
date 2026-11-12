// ============================================================
//  BUGS-947 · L01 · LOT 8 — UN INDICE QUI A VIEILLI, DEUX FUITES,
//  UN ORDRE D'ECRITURE, ET DEUX LECTURES NON FAITES.
//
//  S022-3, S024-1, S024-2, S013-7, S020-8, S023-1, S028-2.
//
//  LE FIL COMMUN DES DEUX PREMIERS : `data.weeks` est un TABLEAU, et un
//  indice dans ce tableau n'est pas une identite. Qu'une semaine soit
//  inseree ou retiree entre le moment ou l'indice est calcule et celui
//  ou il est utilise, et l'ecriture part dans la mauvaise semaine. Le
//  `tag` d'une semaine, lui, la designe pour de bon.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import fs from "node:fs";
import { wochenIndex } from "../../../modules/schale/wochenziel.js"; // SIM5 T4 : la regle sortie d App.jsx par 0c3febb74
import { quelle } from "../../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const ligneAvec = (motif) => (APP.match(motif) || [""])[0];

describe("S022-3 — l'ecriture se designe par le TAG, pas par un indice perime", () => {
  // SIM5 T4 · PREMISSE REECRITE AVEC SA SOURCE — 0c3febb74 (O1, « plan par
  // tag complet ») a SORTI la regle de l'updateur dans une fonction pure,
  // `wochenIndex` (src/modules/schale/wochenziel.js), pour qu'un banc la
  // mesure au lieu de sa copie ; 52df8f6bb (O1) a fait PARLER la cible
  // introuvable (toast, App.jsx:2422) au lieu de se taire. Le comportement
  // epingle ici ne change pas : un tag est resolu DANS l'updateur, un nombre
  // reste une place, une cible introuvable rend `d` sans rien ecrire.
  it("updateWeek accepte un tag et resout l'indice DANS l'updateur", () => {
    const l = ligneAvec(/^.*const updateWeek=useCallback.*$/m);
    expect(l).toContain("setData(d=>{const weeks=d.weeks.slice();const ix=wochenIndex(weeks,i);");
    expect(APP).toContain('import { wochenIndex } from "../modules/schale/wochenziel.js";');
    // La regle elle-meme, mesuree sur la SEULE implementation (0c3febb74).
    expect(wochenIndex([{ tag: "A" }, null, { tag: "B" }], "B")).toBe(2);
    expect(wochenIndex([{ tag: "A" }, { tag: "B" }], 1)).toBe(1);
    expect(wochenIndex([{ tag: "A" }], "Z")).toBe(-1);
  });

  it("et une cible introuvable ne jette plus : elle ne change rien", () => {
    const suite = APP.slice(APP.indexOf("const updateWeek=useCallback"),
      APP.indexOf("const updateWeek=useCallback") + 420);
    // 52df8f6bb : la sortie dit sa perte (toast) puis rend `d` — toujours AVANT la copie profonde.
    expect(suite).toContain("if(!weeks[ix]){toast(");
    expect(suite).toContain("\"err\");return d;}const w=wocheAendern(weeks[ix],mut);");   // PERF 03.11 : copie structurelle, toujours APRÈS la garde
    // L'ancienne forme jetait : JSON.parse(JSON.stringify(undefined)).
    expect(() => JSON.parse(JSON.stringify(undefined))).toThrow();
  });

  it("l'appelant d'apres le dialogue passe le tag", () => {
    const i = APP.indexOf("for(const e of planFolgen.entfernen){");
    const bloc = koerperAb(APP, i);
    expect(bloc).toContain("const tag2=e.weekTag||\"\";");
    expect(bloc).toContain("if(!tag2)continue;");
    expect(bloc).toContain("updateWeek(tag2,w=>{austrittZelleLeeren(w,e);});");
    expect(bloc).not.toContain("(data.weeks||[]).findIndex(w=>w.tag===e.weekTag)");
  });

  it("la resolution par tag trouve la bonne semaine meme apres une insertion", () => {
    // La regle de updateWeek, jouee a la main sur le cas du defaut.
    const resoudre = (weeks, i) => (typeof i === "string"
      ? weeks.findIndex((w) => w && w.tag === i) : i);
    const avant = [{ tag: "A" }, { tag: "B" }, { tag: "C" }];
    const iB = resoudre(avant, "B");
    const apres = [{ tag: "Z" }, ...avant];              // une semaine inseree
    expect(apres[resoudre(apres, "B")].tag).toBe("B");   // le tag suit
    expect(apres[iB].tag).toBe("A");                      // l'indice, non
  });

  it("les appels par indice continuent de marcher", () => {
    const resoudre = (weeks, i) => (typeof i === "string"
      ? weeks.findIndex((w) => w && w.tag === i) : i);
    expect(resoudre([{ tag: "A" }, { tag: "B" }], 1)).toBe(1);
  });
});

describe("S024-1 — une vieille notification sans weekTag ne vise plus au hasard", () => {
  it("le repli sur z.wi est parti — AUX TROIS SITES, pas seulement celui du rapport", () => {
    // Le rapport ne nomme que la l.19800. Le meme repli vivait a deux
    // autres endroits du fichier (l.4769 et l.19850) : c'est le meme
    // defaut, donc il part aux trois.
    expect(APP).not.toContain("z.wi!=null?z.wi:-1");
    expect(APP.split("const idx=z.weekTag?data.weeks.findIndex(w=>w.tag===z.weekTag):-1;").length - 1)
      .toBe(2);
    expect(APP).toContain("      :-1);");
  });

  it("UN QUATRIEME SITE RESTE, et il n'est pas reparable d'ici", () => {
    // l.20012 : la recherche du salarie (`MaSearch`) ne rend QUE `{wi,...}`.
    // L'indice y est frais — il vient du rendu courant — et l'existence de
    // la semaine est verifiee, donc ce n'est pas le defaut du rapport. Mais
    // il ne peut pas etre resolu par tag tant que la charge utile n'en
    // porte pas, et `src/components/MaSearch.jsx` est hors de mon
    // perimetre. Ce banc GARDE l'etat des lieux pour la coordination : si
    // MaSearch gagne un weekTag, ce cas rougit et le geste se fait ici.
    expect(APP).toContain("if(z.wi!=null&&data.weeks[z.wi])setWi(z.wi);");
    const ms = fs.readFileSync(
      new URL("../../../components/MaSearch.jsx", import.meta.url), "utf8");
    expect(ms).toContain("\"plan\", { wi, block: e.block, tag: e.tag });");
    expect(ms).not.toContain("weekTag");
  });

  it("et l'homme recoit un mot juste au lieu d'une mauvaise semaine", () => {
    // Le site du rapport, designe par son voisinage propre.
    const i = APP.indexOf("if(z.block==null||z.tag==null)return true;");
    expect(i).toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("return false;}", i) + 14);
    expect(bloc).toContain("const w=idx>=0?data.weeks[idx]:null;");
    expect(bloc).toContain("Diese Schicht steht nicht mehr im Plan.");
  });
});

// EXT-02 · 28.10.2026 — ASSERTION DEPLACEE, PAS AFFAIBLIE. Le signalement ne
// vit plus dans l'ecran : `mitfahrtAbsagen` le pose ELLE-MEME, apres avoir
// ecrit l'annulation (un seul appel par geste — l'ecran en faisait deux, d'ou
// deux cloches par profil Dispo et un cas qui pouvait manquer seul). L'ordre
// S024-2 se lit donc dans la porte : annulation ecrite et attendue, PUIS cas.
// Banc du comportement : fahrgemeinschaft/__tests__/ext02-eine-geste-ein-schreiben.test.js.
describe("S024-2 — on ne depose plus un signalement pour une annulation qui n'a pas eu lieu", () => {
  const REPO = fs.readFileSync(
    new URL("../../../modules/fahrgemeinschaft/repository.js", import.meta.url), "utf8");
  const tuer = REPO.slice(REPO.indexOf("async mitfahrtAbsagen("), REPO.indexOf("async stornoKaskade("));
  const i = APP.indexOf("fahrgemeinschaftenRepository.mitfahrtAbsagen(f.id");
  const bloc = APP.slice(i - 600, i + 600);

  it("l'annulation passe AVANT le signalement", () => {
    expect(tuer.indexOf("await sSet(FAHRGN_KEY")).toBeGreaterThan(0);
    expect(tuer.indexOf("await sSet(FAHRGN_KEY"))
      .toBeLessThan(tuer.indexOf("await fgProblemRepository.melden({ fgId: id, typ: \"passagier_offen\""));
  });

  it("les deux sont attendus, dans cet ordre — et l'ecran n'en refait pas un second", () => {
    expect(bloc).toContain("await fahrgemeinschaftenRepository.mitfahrtAbsagen(f.id,{maId:me?.id,name},text,name);");
    expect(tuer).toContain("await fgProblemRepository.melden({ fgId: id, typ: \"passagier_offen\"");
    expect(bloc).not.toContain("fgProblemRepository.melden({fgId:f.id,typ:\"passagier_offen\",");
  });
});

describe("S013-7 — la derniere image du plan est rendue au navigateur", () => {
  const i = APP.indexOf("planBildBlob(curModell,T,document,{monatsName})");
  const bloc = APP.slice(i - 400, i + 700);

  it("l'URL creee est retenue par l'effet qui l'a creee", () => {
    expect(bloc).toContain("let weg=false,meineUrl=null;");
    expect(bloc).toContain("meineUrl=URL.createObjectURL(blob);return{fuer:bildFuer,blob,url:meineUrl};");
  });

  it("et le menage la libere, au demontage comme au changement", () => {
    expect(bloc).toContain("return()=>{weg=true;if(meineUrl)URL.revokeObjectURL(meineUrl);};");
    expect(bloc).not.toContain("return()=>{weg=true;};");
  });

  it("l'ancienne image reste liberee par l'arrivee de la neuve", () => {
    // Les deux voies ne se genent pas : revoquer deux fois est sans effet.
    expect(bloc).toContain("setBild(alt=>{if(alt&&alt.url)URL.revokeObjectURL(alt.url);");
  });
});

describe("S020-8 — la facture n'est plus posee deux fois, ni comptee une fois de trop", () => {
  it("le verdict de setKasten est lu : un refus arrete le geste", () => {
    expect(APP).toContain("onClick={()=>{if(!setKasten(r,v0.nr))return;");
    expect(APP).not.toContain("onClick={()=>{setKasten(r,v0.nr);");
  });

  it("le Kasten de depart est exclu de la propagation", () => {
    expect(APP).toContain("const n=propagateNr(v0.nr,v0.anr,v0.von,v0.bis,r.title,{ausser:{wi:r.wi,bi:r.bi}});");
    const l = ligneAvec(/^.*const offen=ziele\.filter.*$/m);
    expect(l).toContain("if(opt&&opt.ausser&&z.wi===opt.ausser.wi&&z.bi===opt.ausser.bi)return false;");
  });

  it("donc le compte annonce est juste, et n+1 cesse d'etre un de trop", () => {
    // Le filtre, joue a la main. Avant : la cible de depart etait dans
    // `offen`, donc ecrite et auditee DEUX fois, et « n+1 » la comptait
    // une troisieme. Apres : n = les AUTRES, et n+1 = tout, exactement.
    const ziele = [{ wi: 0, bi: 1 }, { wi: 0, bi: 2 }, { wi: 1, bi: 0 }];
    const ausser = { wi: 0, bi: 1 };
    const offen = ziele.filter((z) => !(z.wi === ausser.wi && z.bi === ausser.bi));
    expect(offen.length).toBe(2);
    expect(offen.length + 1).toBe(ziele.length);
    // Sans le filtre, le total annonce depassait le nombre de Kasten :
    expect(ziele.length + 1).toBeGreaterThan(ziele.length);
  });

  it("l'exclusion ne gene pas l'autre appelant, qui ne la passe pas", () => {
    const autre = ligneAvec(/^.*reduce\(\(s,an\)=>s\+propagateNr\(m\.nr.*$/m);
    expect(autre).not.toContain("ausser");
  });
});

describe("S023-1 — l'horizon de prevision n'avale plus n'importe quoi", () => {
  const l = ligneAvec(/^.*vorschauHorizontTage:VORSCHAU_HORIZONT_STANDARD.*$/m);

  it("un champ vide revient au standard, et seule une valeur dans les bornes est rangee", () => {
    expect(l).toContain("if(s===\"\"){setStammdaten({...sd,vorschauHorizontTage:VORSCHAU_HORIZONT_STANDARD});return;}");
    expect(l).toContain("if(!Number.isFinite(n)||n<VORSCHAU_HORIZONT_MIN||n>VORSCHAU_HORIZONT_MAX)return;");
    expect(l).toContain("setStammdaten({...sd,vorschauHorizontTage:n});");
  });

  it("plus de valeur hors bornes rangee dans les Stammdaten", () => {
    expect(APP).not.toContain("vorschauHorizontTage:Math.trunc(+e.target.value)||VORSCHAU_HORIZONT_STANDARD");
  });

  it("la regle, jouee sur les saisies qui faisaient le defaut", () => {
    const MIN = 1, MAX = 365, STD = 30;
    const garde = (brut, ancien) => {
      const s = String(brut).trim();
      if (s === "") return STD;
      const n = Math.trunc(+s);
      if (!Number.isFinite(n) || n < MIN || n > MAX) return ancien;
      return n;
    };
    expect(garde("", 14)).toBe(STD);
    expect(garde("0", 14)).toBe(14);        // avant : 0 devenait 30 et etait RANGE
    expect(garde("-5", 14)).toBe(14);
    expect(garde("400", 14)).toBe(14);
    expect(garde("abc", 14)).toBe(14);
    expect(garde("45", 14)).toBe(45);
    expect(garde("45.7", 14)).toBe(45);
    // L'ancienne regle rangeait du rebut que la lecture jetait ensuite :
    const ancienne = (brut) => Math.trunc(+brut) || STD;
    expect(ancienne("0")).toBe(STD);
    expect(ancienne("-5")).toBe(-5);        // range, puis ignore a la lecture
    expect(ancienne("400")).toBe(400);
  });
});

describe("S028-2 — une file vide n'est plus confondue avec une file non lue", () => {
  it("la sortie hative regarde la LECTURE, pas la longueur", () => {
    expect(APP).toContain("if(!Array.isArray(gespeichert)||!menueWelt)return;");
    expect(APP).not.toContain("if(!Array.isArray(gespeichert)||!ids.length)return;");
  });

  it("donc un dossier supprime recoit enfin son mot", () => {
    const i = APP.indexOf("if(!Array.isArray(gespeichert)||!menueWelt)return;");
    const bloc = APP.slice(i, APP.indexOf("};", i) + 2);
    expect(bloc).toContain("Nicht mehr vorhanden");
  });

  it("les deux cas, joues a la main", () => {
    const sortir = (gespeichert, menueWelt) => !Array.isArray(gespeichert) || !menueWelt;
    expect(sortir([], null)).toBe(true);        // monde pas lu -> on attend
    expect(sortir([], { a: 1 })).toBe(false);   // file lue et vide -> on parle
    expect(sortir(null, { a: 1 })).toBe(true);
    // L'ancienne regle se taisait dans le deuxieme cas, pour toujours :
    const ancienne = (gespeichert, ids) => !Array.isArray(gespeichert) || !ids.length;
    expect(ancienne([], [])).toBe(true);
  });
});

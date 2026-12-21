// ============================================================
//  BUGS-947 · L01 · RELECTURE ADVERSE DE MON PROPRE DIFF.
//
//  Deux questions sont venues de deux autres lots, et toutes deux ont
//  paye.
//
//  ① DE L02, QUI S'EST PRIS LUI-MEME EN DEFAUT. Il avait ajoute
//     `setWelt(null); weltRef.current = null;` « PAR SYMETRIE » avec trois
//     autres endroits du meme fichier — et la porte venait justement
//     d'ECRIRE cet etat. Mesure : un compte sans droit Disposition passait
//     de REFUSE a ADMIS EN SILENCE. Sa lecon : LA SYMETRIE APPARENTE EST
//     UN MAUVAIS GUIDE.
//
//     J'ai compte mes propres oublis d'etat : 20 sur mes lignes ajoutees,
//     dont 15 sont PORTES TELS QUELS (ils etaient sur la ligne d'avant,
//     que je remplacais) et **cinq sont NEUFS**. Je les ai rejoues un par
//     un. Quatre sont le MECANISME de la correction, pas une symetrie —
//     et ce banc garde la raison de chacun. Le cinquieme etait un vrai
//     defaut de moi, repare ici.
//
//  ② MON DEFAUT, TROUVE PAR LA QUESTION DE L02. Dans `MaChat`, la touche
//     « OK » qui enregistre la modification d'un message n'avait AUCUNE
//     garde sur la base : elle ecrivait depuis une fermeture perimee
//     (`msgs.map`). J'ai pose la mise a jour fonctionnelle — et, avec
//     elle, une garde :
//
//         if(nurLesen||new Date()-new Date(m.ts)>=30*60000){setEdD(null);return;}
//
//     Elle FERMAIT L'EDITEUR ET JETAIT LE TEXTE TAPE, sans un mot. L'homme
//     corrige son message, appuie sur OK, la fenetre se ferme : il croit
//     avoir enregistre. « Un refus muet vaut une panne » est ecrit dans ce
//     fichier meme (S38). Le refus parle maintenant, avec le mot de la
//     maison pour la lecture seule (`sperrHinweis`), et l'editeur RESTE
//     OUVERT : le texte tape ne se perd plus.
//
//  ③ DE L08 : « as-tu introduit un identifiant avec un accent ou un
//     umlaut ? » Mesure : AUCUN, ni dans mes 13 fichiers neufs de
//     `src/lib/bugs947/`, ni sur une seule ligne ajoutee a `App.jsx`, ni
//     dans mes 46 bancs. Les umlauts n'apparaissent que dans des CHAINES
//     allemandes, ce qui est la norme de la maison. Ce banc garde le fait.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { appMitMsgsView } from "../../t36/appMitMsgsView.js";

const RACINE = new URL("../../../", import.meta.url);
const APP = appMitMsgsView();   // T36 W3 : MsgsView vit dans modules/mitteilungen ; App.jsx lu avec MsgsView remis à sa place (réécriture déclarée)

/** Le texte d'un fichier, prive de ses commentaires et de ses chaines :
 *  ce qui reste est du CODE, donc des identifiants. */
const nurCode = (s) => s
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/(^|[^:])\/\/[^\n]*/g, "$1 ")
  .replace(/"(?:[^"\\]|\\.)*"/g, ' "" ')
  .replace(/'(?:[^'\\]|\\.)*'/g, " '' ")
  .replace(/`(?:[^`\\]|\\.)*`/g, " `` ");

/** Les identifiants non-ASCII d'un fichier dont je possede TOUT le texte. */
const identsNonAscii = (s) =>
  nurCode(s).match(/[A-Za-z_$][\w$]*[\u0080-\uFFFF][\w$]*/g) || [];

/** Les NOMS DECLARES d'un fichier — `const X`, `let X`, `function X`,
 *  `class X`, `const[X,setX]`. Derivable meme dans un fichier JSX, ou le
 *  texte des balises n'est NI une chaine NI un commentaire et rend donc le
 *  balayage du fichier entier impossible (« RÜCKFAHRT » n'est pas un
 *  identifiant, mais rien dans le texte ne le distingue d'un). Un
 *  identifiant a umlaut, lui, doit bien etre DECLARE quelque part. */
const nomsDeclares = (s) => {
  const out = [];
  const re = /\b(?:const|let|var|function|class)\s*\[?\s*([A-Za-z_$\u0080-\uFFFF][\w$\u0080-\uFFFF]*)/g;
  let m;
  while ((m = re.exec(s)) !== null) out.push(m[1]);
  return out;
};

describe("② le refus de modifier un message n'est plus muet", () => {
  const l = (APP.match(/^.*const t=clean\(edT\);.*$/m) || [""])[0];

  it("la lecture seule parle avec le mot de la maison", () => {
    expect(l).not.toBe("");
    expect(l).toContain("if(nurLesen)return sperrHinweis();");
    expect(APP).toContain("const sperrHinweis=()=>toast(tt(MA_ANSICHT_SPERRWORT),\"warn\");");
  });

  it("la fenetre de trente minutes dit POURQUOI, et laisse le texte", () => {
    expect(l).toMatch(/if\(new Date\(\)-new Date\(m\.ts\)>=30\*60000\)return toast\(/);
    expect(l).toContain("Dein Text bleibt stehen.");
    // LE FAIT QUI COMPTE : plus aucun chemin ne ferme l'editeur sans ecrire.
    expect(l, "le refus referme encore l'editeur et jette la frappe")
      .not.toMatch(/\{setEdD\(null\);return;\}/);
    // le seul `setEdD(null)` de cette touche est celui qui SUIT l'ecriture :
    const iSet = l.indexOf("setMsgs(");
    const iZu = l.lastIndexOf("setEdD(null)");
    expect(iSet).toBeGreaterThan(-1);
    expect(iZu).toBeGreaterThan(iSet);
  });

  it("et l'ecriture reste fonctionnelle — la fermeture perimee ne revient pas", () => {
    expect(l).toContain("setMsgs(p=>(p||[]).map(x=>x.id===m.id?");
    expect(APP).not.toContain("setMsgs(msgs.map(x=>x.id===m.id?");
  });

  it("la regle, jouee sur les trois cas", () => {
    const JETZT = new Date("2026-10-16T08:00:00Z");
    const ok = (ts, nurLesen) => {
      if (nurLesen) return "gesperrt";
      if (JETZT - new Date(ts) >= 30 * 60000) return "zu alt";
      return "geschrieben";
    };
    expect(ok("2026-10-16T07:50:00Z", false)).toBe("geschrieben");
    expect(ok("2026-10-16T07:20:00Z", false)).toBe("zu alt");
    expect(ok("2026-10-16T07:50:00Z", true)).toBe("gesperrt");
    // AVANT : les deux refus rendaient la meme chose que le succes —
    // rien a l'ecran, et le texte perdu.
    const alt = () => "fenster zu, ohne ein wort";
    expect(alt()).not.toBe("geschrieben");
    expect(alt()).not.toContain("wort:");
  });
});

describe("① les quatre oublis d'etat neufs sont un MECANISME, pas une symetrie", () => {
  it("`busy.current=false` LIBERE le verrou que le defaut n°21 laissait pris", () => {
    // Le nœud de n°21 : `busy` empechait le calcul de la semaine NEUVE de
    // demarrer tant que celui de l'ancienne courait. La liberation est donc
    // la correction elle-meme. Et elle precede l'acquisition dans le MEME
    // bloc synchrone : rien ne peut s'intercaler.
    const i = APP.indexOf("useEffect(()=>{kmLauf.current++;");
    const bloc = koerperAb(APP, i);
    expect(bloc).toContain("kmLauf.current++;busy.current=false;");
    expect(bloc.indexOf("busy.current=false"))
      .toBeLessThan(bloc.indexOf("calc(true)"));
    // le seul ecrivain de ce verrou est `calc`, et il l'acquiert :
    expect(APP).toContain("if(busy.current||!autos.length)return;busy.current=true;");
    // et un calcul perime n'y touche plus, puisqu'il sort AVANT :
    expect(APP).toContain("if(lauf!==kmLauf.current)return;setFail(f);setRun(false);busy.current=false;");
  });

  it("`planFolgerWartet.current=false` est une CONSOMMATION sous garde, pas une remise a zero", () => {
    const l = (APP.match(/^.*planFolgerLauf\.current=false;if\(planFolgerWartet\.current\).*$/m) || [""])[0];
    expect(l).not.toBe("");
    // on lit, on consomme, on relance — dans le meme bloc synchrone.
    expect(l).toContain("if(planFolgerWartet.current){planFolgerWartet.current=false;setPlanFolgerAnstoss(x=>x+1);}");
    // et le drapeau n'est POSE que pendant un tour (`Lauf` vrai) :
    expect(APP).toContain("if(planFolgerLauf.current){planFolgerWartet.current=true;return;}");
    // l'ordre interdit le reveil perdu : `Lauf` retombe AVANT la lecture,
    // donc un declencheur d'apres court au lieu de poser un drapeau mort.
    expect(l.indexOf("planFolgerLauf.current=false"))
      .toBeLessThan(l.indexOf("if(planFolgerWartet.current)"));
  });

  it("`setSrc(null)` empeche la photo du PRECEDENT de rester sur un avatar sans identite", () => {
    const i = APP.indexOf("function Avatar({id,name,size=44}){");
    const corps = koerperAb(APP, APP.indexOf("){", i) + 1);
    expect(corps).toContain("if(!id){setSrc(null);return;}");
    // il vient APRES la lecture du cache : une photo connue gagne toujours.
    expect(corps.indexOf("if(FOTO[id]!==undefined){setSrc(FOTO[id]);return;}"))
      .toBeLessThan(corps.indexOf("if(!id){setSrc(null);return;}"));
    // et il empeche la requete qui cachait sous une clef « undefined » :
    // (26.10.2026, PERF WP3 : la lecture passe par le chargeur groupé `fotoHolen`)
    expect(corps.indexOf("if(!id)")).toBeLessThan(corps.indexOf("fotoHolen(id)"));
  });

  it("les deux `setModal(null)` du depot d'une demande sont une IDEMPOTENCE — la demande EXISTE", () => {
    // Distinction qui compte : ils ne jettent aucun travail. Le refus qui en
    // jetterait, lui, parle (`Nicht gespeichert`), et les deux refus qui
    // doivent laisser le modal OUVERT le laissent ouvert.
    // ma-audit-fix-1208 (f62359f0df, B1/G1) : submit rend désormais un verdict
    // ({ok,doppelt} / {ok:false,fehler}) — l'idempotence ferme toujours le modal,
    // le refus parle toujours ; sous FIX4 (G1, clé) il laisse la feuille OUVERTE,
    // AUS il la ferme comme avant.
    expect(APP).toContain("if(antraege.some(x=>x&&x.id===antragId)){setModal(null);return{ok:true,doppelt:true};}");
    expect(APP).toContain("if(!tor.ok){toast(tt(\"Nicht gespeichert\"),\"err\");if(!FIX4())setModal(null);return{ok:false,fehler:tt(\"Nicht gespeichert\")};}");
    const l = (APP.match(/^.*if\(tor\.datumFehler\)\{const t=datumFehlerWort\(tor\.datumFehler\);toast\(t,"err"\);return\{ok:false,fehler:t\};\}.*$/m) || [""])[0];
    expect(l).not.toBe("");
    expect(l).not.toContain("setModal(null)");   // n°124 : le modal reste ouvert
    const k = (APP.match(/^.*if\(tor\.konflikt\)$/m) || [""])[0];
    expect(k).not.toBe("");
  });
});

describe("③ aucun identifiant accentue — ni dans App.jsx, ni dans mes fichiers neufs", () => {
  it("sur aucun NOM DECLARE de `App.jsx` — et ils sont plus de deux mille sept cents", () => {
    // sur le CODE : la prose francaise des commentaires dit « une const
    // etendue », et le mot-clef y est suivi d'un mot accentue qui n'est pas
    // un identifiant. On enleve donc commentaires et chaines d'abord.
    const noms = nomsDeclares(nurCode(APP));
    expect(noms.length, "le balayage ne voit plus le fichier").toBeGreaterThan(2500);
    expect(noms.filter((n) => /[\u0080-\uFFFF]/.test(n))).toEqual([]);
    // la mesure vaut pour le fichier entier, pas seulement pour mes lignes :
    // s'il en existait un seul, de qui qu'il vienne, ce cas tomberait.
  });

  it("dans aucun de mes fichiers de `src/lib/bugs947/`", () => {
    const dir = new URL("lib/bugs947/", RACINE);
    const fichiers = fs.readdirSync(dir).filter((f) => f.endsWith(".js"));
    expect(fichiers.length).toBeGreaterThanOrEqual(13);
    for (const f of fichiers) {
      const s = fs.readFileSync(new URL(f, dir), "utf8");
      expect(identsNonAscii(s), `${f} porte un identifiant accentue`).toEqual([]);
    }
  });

  it("ni dans aucun de mes bancs — ils lisent le TEXTE des sources", () => {
    // 16.10 (fenetre) : sous Windows, URL.pathname rend « /C:/... » et scandir
    // fabriquait « C:\C:\... ». fileURLToPath est la seule lecture juste.
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const fichiers = fs.readdirSync(dir).filter((f) => f.endsWith(".test.js"));
    expect(fichiers.length).toBeGreaterThanOrEqual(46);
    for (const f of fichiers) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(identsNonAscii(s), `${f} porte un identifiant accentue`).toEqual([]);
    }
  });

  it("mais les umlauts vivent bien dans les CHAINES allemandes, et c'est la norme", () => {
    expect(APP).toContain("Dein Text bleibt stehen.");
    expect(APP).toMatch(/Älter als 30 Minuten/);
  });
});

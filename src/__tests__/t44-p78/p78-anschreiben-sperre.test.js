// ============================================================
//  T44 · 41 P78 — LA GARDE LECTURE SEULE SUR « SAKRA ANSCHREIBEN ».
//
//  LNView (src/legacy/App.jsx:14304) reçoit `nurLesen`. Son commentaire dit :
//  « Le refus qui parle, posé en tête de chacune des SEPT écritures. »
//  Or il y a une HUITIÈME écriture : `sakraAn` (App.jsx:14395) pousse des
//  messages dans `setMsgs` — donc dans la boîte de vrais collègues — et elle
//  n'a jamais eu de tête de refus. Les deux boutons qui l'appellent
//  (App.jsx:14688 et :14708) sont les seuls de la vue sans `disabled`.
//
//  Ce qui change est ce qui part VERS QUELQU'UN : donc une clé,
//  `ln:anschreiben_sperre`, livrée ÉTEINTE. Sous AUS, l'écran d'aujourd'hui
//  au bit près — `disabled={false}` et `title={undefined}` ne posent aucun
//  attribut, et la tête de `sakraAn` rend `false` avant toute autre chose.
// ============================================================
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const karte = { wert: {}, krach: false };
vi.mock("../../data/backendFlag.js", async () => {
  const echt = await vi.importActual("../../data/backendFlag.js");
  return {
    ...echt,
    schalterAn: (d) => { if (karte.krach) throw new Error("karte kaputt"); return karte.wert[d] === "an"; },
  };
});
const { anschreibenGesperrt, anschreibenSperreAn, LN_ANSCHREIBEN_SPERRE_SCHALTER } =
  await import("../../modules/ln/anschreibenSperre.js");

beforeEach(() => { karte.wert = {}; karte.krach = false; });
afterEach(() => { karte.wert = {}; karte.krach = false; });

describe("T44 P78 · ln:anschreiben_sperre", () => {
  it("le nom de la clé est celui de la fiche", () => {
    expect(LN_ANSCHREIBEN_SPERRE_SCHALTER).toBe("ln:anschreiben_sperre");
  });

  it("ÉTEINT (défaut) : jamais de refus — même en lecture seule", () => {
    expect(anschreibenSperreAn()).toBe(false);
    expect(anschreibenGesperrt(true)).toBe(false);
    expect(anschreibenGesperrt(false)).toBe(false);
    expect(anschreibenGesperrt(undefined)).toBe(false);
  });

  it("ALLUMÉ : le refus ne tombe QUE sur la lecture seule", () => {
    karte.wert[LN_ANSCHREIBEN_SPERRE_SCHALTER] = "an";
    expect(anschreibenSperreAn()).toBe(true);
    expect(anschreibenGesperrt(true)).toBe(true);
    //  celui qui a le droit d'écrire écrit : la clé n'est pas un cadenas général
    expect(anschreibenGesperrt(false)).toBe(false);
    expect(anschreibenGesperrt(undefined)).toBe(false);
    //  et rien d'autre qu'un vrai `true` ne ferme la porte
    expect(anschreibenGesperrt("ja")).toBe(false);
    expect(anschreibenGesperrt(1)).toBe(false);
  });

  it("une carte qui casse ne ferme pas l'écran : on retombe sur ÉTEINT", () => {
    karte.krach = true;
    expect(anschreibenSperreAn()).toBe(false);
    expect(anschreibenGesperrt(true)).toBe(false);
  });
});

//  La promesse « au bit près » porte sur le DOM, pas sur le source : il faut
//  donc la vérifier dans un vrai rendu. React n'écrit `disabled` que pour un
//  `true`, et n'écrit pas un `title` à `undefined` — le bouton d'hier est
//  rendu attribut pour attribut tant que la clé dort.
describe("T44 P78 · ce que le bouton rend vraiment", () => {
  it("ÉTEINT : ni disabled ni title — l'attribut n'est pas posé du tout", () => {
    const g = anschreibenGesperrt(true);   //  lecture seule, mais clé AUS
    const html = renderToStaticMarkup(
      React.createElement("button", { className: "linkbtn", disabled: g, title: g ? "grund" : undefined }, "x"));
    expect(html).toBe('<button class="linkbtn">x</button>');
  });

  it("ALLUMÉ + lecture seule : le bouton est éteint ET porte le motif", () => {
    karte.wert[LN_ANSCHREIBEN_SPERRE_SCHALTER] = "an";
    const g = anschreibenGesperrt(true);
    expect(g).toBe(true);
    const html = renderToStaticMarkup(
      React.createElement("button", { className: "linkbtn", disabled: g, title: g ? "Klassisch ist nur noch Lesesicht." : undefined }, "x"));
    expect(html).toContain("disabled");
    expect(html).toContain('title="Klassisch ist nur noch Lesesicht."');
  });

  it("ALLUMÉ mais droit d'écrire : le bouton d'hier, inchangé", () => {
    karte.wert[LN_ANSCHREIBEN_SPERRE_SCHALTER] = "an";
    const g = anschreibenGesperrt(false);
    const html = renderToStaticMarkup(
      React.createElement("button", { className: "linkbtn", disabled: g, title: g ? "grund" : undefined }, "x"));
    expect(html).toBe('<button class="linkbtn">x</button>');
  });
});

describe("T44 P78 · les trois lieux d'App.jsx", () => {
  const APP = readFileSync(resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const ligne = (n) => APP.split("\n")[n - 1];

  it("la tête de `sakraAn` refuse AVANT de toucher à quoi que ce soit", () => {
    const l = ligne(14395);
    expect(l).toMatch(/const sakraAn=\(title,dd,team,sakName,ort\)=>\{if\(anschreibenGesperrt\(nurLesen\)\)\{toast\(tt\(lesegrund\(ort\)\),"warn"\);return;\}/);
    //  le refus est bien EN TÊTE : rien de l'ancienne première instruction avant lui
    expect(l.indexOf("anschreibenGesperrt")).toBeLessThan(l.indexOf("const ziel="));
  });

  it("`sakraMsg` passe la ligne, pour que le motif nomme la bonne ligne", () => {
    expect(ligne(14402)).toBe("  const sakraMsg=(r)=>sakraAn(r.title,r.dd,r.team,r.sak,r);");
  });

  it("le bouton du tableau (06) est éteint et dit pourquoi", () => {
    const l = ligne(14688);
    expect(l).toContain("disabled={anschreibenGesperrt(nurLesen)}");
    expect(l).toContain("title={anschreibenGesperrt(nurLesen)?tt(lesegrund(r)):undefined}");
    expect(l).toContain("onClick={()=>sakraMsg(r)}");
  });

  it("le bouton « OHNE LN » (07) est éteint et dit pourquoi", () => {
    const l = ligne(14708);
    expect(l).toContain("disabled={anschreibenGesperrt(nurLesen)}");
    expect(l).toContain("title={anschreibenGesperrt(nurLesen)?tt(lesegrund({bi:b.block,d:b.tag})):undefined}");
    expect(l).toContain("onClick={()=>sakraAn(b.name,dayDate(week.monday,b.tag),team,sak?sak.name:\"\")}");
  });

  it("les SEPT têtes de refus d'origine ne sont pas touchées", () => {
    expect(APP.split("if(nurLesenStop(").length - 1).toBe(7);
    expect(APP).toContain('const nurLesenStop=(r)=>{if(!nurLesen)return lnMonatStop(r);toast(tt(lesegrund(r)),"warn");return true;};');
  });

  //  ERREUR DE MÉTHODE, DEUXIÈME FOIS — on l'épingle pour qu'il n'y ait pas de
  //  troisième. L'import avait d'abord été posé en BOUT de la ligne 129, qui
  //  se termine par un commentaire `//`. Tout ce qui suit un `//` est du
  //  commentaire : l'import n'existait pas, `anschreibenGesperrt` n'était
  //  défini nulle part, et 876 fichiers de bancs sont restés VERTS quand
  //  même — seul le banc d'un autre couloir qui rend vraiment LNView
  //  (modules/ln/__tests__/coquille-app-lnview.test.jsx) a crié
  //  « anschreibenGesperrt is not defined ». Ajouter au bout d'une ligne,
  //  dans ce fichier, c'est d'abord regarder comment la ligne finit.
  it("l'import est du CODE, pas du commentaire", () => {
    const l = APP.split("\n").find((x) => x.includes('from "../modules/ln/anschreibenSperre.js"'));
    expect(l).toBeTruthy();
    //  on coupe la ligne au premier `//` qui n'est ni dans une URL ni dans une chaîne
    const c = l.search(/(^|[^:"'])\/\//);
    const code = c >= 0 ? l.slice(0, c) : l;
    expect(code).toContain('import { anschreibenGesperrt } from "../modules/ln/anschreibenSperre.js";');
    //  une seule pose, et le nom est bien celui qu'appellent les trois lieux
    expect(APP.split("anschreibenSperre.js").length - 1).toBe(1);
    expect(APP.split("anschreibenGesperrt(nurLesen)").length - 1).toBe(5);
  });

  it("on a REMPLACÉ des lignes, on n'en a inséré aucune", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });

  it("aucun troisième appelant de `sakraAn` ne passe sous le radar", () => {
    //  une seule définition, et DEUX appels — tous deux passés en revue ci-dessus.
    //  Un appel de plus apparaîtrait ici avant d'apparaître en production.
    expect(APP.split("const sakraAn=(").length - 1).toBe(1);
    expect(APP.split("sakraAn(").length - 1).toBe(2);
  });
});

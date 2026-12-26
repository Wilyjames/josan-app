// ============================================================
//  V10 · LA FENETRE DE CHARGEMENT DE LA SENTINELLE SE FERME PAR UN VRAI
//  GESTE DE L INSTRUMENT, SUR UN FOND INERTE, OU PAS DU TOUT.
//
//  LE CONSTAT (fenetre Gate Sweep, 24.09.2026) : 200 constats S1
//  « schreiben_beim_laden » au journal. `bewaffneLadewache`
//  (src/lib/sentinelle.js l.86-96) ferme sa fenetre de huit secondes au
//  premier pointerdown ou keydown (l.91-92) ; les recettes cliquent par
//  `element.click()`, qui n en dispatche aucun : la fenetre expirait au lieu
//  de se fermer, et ce que l instrument faisait ecrire passait pour une app
//  qui ecrit seule.
//
//  CE QUE CE BANC TIENT, SANS NAVIGATEUR (un faux DOM et une page simulee ;
//  le code de page est RECONSTRUIT depuis son texte, comme puppeteer le
//  serialise, et la VRAIE Sentinelle est armee sur le faux document) :
//   ① le geste choisit un fond inerte (`.content`), fait move/down/up a ce
//     point, et la vraie fenetre de la Sentinelle se ferme : une ecriture
//     avant le geste est constatee, une ecriture apres ne l est plus ;
//   ② un point sur un bouton, dans un bouton, sous un gestionnaire React,
//     sous tabindex, role, label, texte ou barre de defilement est refuse ;
//     l `onclick` VIDE que React 19 pose sur `#root` (et sur body sous un
//     portail) ne compte pas — sans cette distinction, AUCUN point de la
//     vraie page n etait accepte ;
//   ③ aucun point sur (tout est bouton, ou une fenetre est ouverte) : AUCUN
//     clic, et la mesure le dit ; sans souris, aucun clic non plus ;
//   ④ la cible change entre la recherche et le geste : la garde arrete le
//     geste, l app ne voit rien, la fenetre reste ouverte et c est dit ;
//   ⑤ une fois par document : les appels suivants ne cliquent plus, un
//     document neuf est refermé et mesure `ladewache_geschlossen_2` ;
//   ⑥ le geste est appele apres `anfang`, apres `nachDemNeuladen`, dans
//     `naviZu`, et par la page de garde avant le choix du profil — toujours
//     AVANT le premier acte de l instrument ;
//   ⑦ les ecouteurs globaux de l app sur le pointeur sont ceux qui ont ete
//     verifies — la liste epinglee plus bas, QUATORZE fichiers au 14.11.2026 :
//     un nouveau fera rougir ce banc, et il faudra reverifier que le fond
//     reste neutre. (« trois lignes » datait de la premiere version ; la liste
//     en comptait treize quand je l ai lue, et c est elle qui fait foi, pas ce
//     nombre-ci : chaque entree porte sa date et son banc de fond neutre.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { ladewacheImFenster, ladewacheSchliessen } from "../../scripts/v10/schirm/ladewache.mjs";
import { anfang, nachDemNeuladen } from "../../scripts/v10/schirm/proben/_vt2609-gemeinsam.mjs";
import { naviZu } from "../../scripts/v10/schirm/proben/_a9-navi.mjs";
import { bewaffneLadewache, istLadeSchreiben, beobachteSchreiben, liesKonstate } from "../lib/sentinelle.js";
import { setDemo } from "../lib/storage.js";
import { istPaieName } from "./_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...t) => readFileSync(join(RACINE, ...t), "utf8");
const ohneKommentar = (s) => s.replace(/^[ \t]*[/][/].*$/gm, "");
const HREF = "https://staging.beispiel.test/#access_token=GEHEIM";

// Le code de page tel que puppeteer l envoie : son TEXTE, reevalue hors du
// module. S il referencait quoi que ce soit du module, ceci jetterait.
const IM_FENSTER = new Function(`return (${ladewacheImFenster.toString()});`)();

// ------------------------------------------------------------
//  Le faux DOM : des boites, un ordre d empilement (le dernier pose est
//  au-dessus), des ecouteurs en capture sur window et sur le document.
// ------------------------------------------------------------
function welt({ breite = 1280, hoehe = 900 } = {}) {
  const alle = [];
  const winHoerer = [];
  const dokHoerer = [];
  const reactAufrufe = [];
  const ereignisse = [];
  const mk = (tag, { cls = "", id = "", attrs = {}, rect = [0, 0, 0, 0], parent = null, react = null, stil = {} } = {}) => {
    const r = { left: rect[0], top: rect[1], width: rect[2], height: rect[3], right: rect[0] + rect[2], bottom: rect[1] + rect[3] };
    const e = {
      nodeType: 1, tagName: tag.toUpperCase(), className: cls, id, parentElement: parent, childNodes: [],
      classList: { contains: (k) => cls.split(/\s+/).includes(k) },
      getAttribute: (a) => (Object.prototype.hasOwnProperty.call(attrs, a) ? attrs[a] : null),
      hasAttribute: (a) => Object.prototype.hasOwnProperty.call(attrs, a),
      getBoundingClientRect: () => r,
      getClientRects: () => (r.width && r.height ? [r] : []),
      clientLeft: 0, clientTop: 0,
      clientWidth: stil.clientWidth != null ? stil.clientWidth : r.width,
      clientHeight: stil.clientHeight != null ? stil.clientHeight : r.height,
      _stil: { position: "static", cursor: "auto", ...stil },
    };
    if (react) e["__reactProps$banc"] = react;
    alle.push(e);
    return e;
  };
  const passt = (e, s) => {
    let m;
    s = s.trim();
    if ((m = /^\.([\w-]+)$/.exec(s))) return e.classList.contains(m[1]);
    if ((m = /^#([\w-]+)$/.exec(s))) return e.id === m[1];
    if ((m = /^\[([\w-]+)=([\w-]+)\]$/.exec(s))) return e.getAttribute(m[1]) === m[2];
    if ((m = /^([a-z]+)\[([\w-]+)\]$/.exec(s))) return e.tagName === m[1].toUpperCase() && e.hasAttribute(m[2]);
    return false;
  };
  const html = mk("html", { rect: [0, 0, breite, hoehe] });
  const body = mk("body", { rect: [0, 0, breite, hoehe], parent: html });
  const doc = {
    documentElement: html, body, activeElement: body,
    elementFromPoint: (x, y) => {
      for (let i = alle.length - 1; i >= 0; i--) {
        const e = alle[i];
        if (e._weg || e._stil.pointerEvents === "none") continue;
        const r = e.getBoundingClientRect();
        if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) return e;
      }
      return null;
    },
    querySelectorAll: (sel) => alle.filter((e) => !e._weg && sel.split(",").some((s) => passt(e, s))),
    querySelector: (sel) => doc.querySelectorAll(sel)[0] || null,
    addEventListener: (t, h, opt) => dokHoerer.push({ t, h, once: !!(opt && opt.once) }),
    createRange: () => ({ k: null, selectNodeContents(k) { this.k = k; }, getClientRects() { return this.k && this.k._rect ? [this.k._rect] : []; } }),
  };
  const win = {
    innerWidth: breite, innerHeight: hoehe,
    performance: { now: () => 2400 },
    location: { href: HREF },
    getComputedStyle: (e) => e._stil,
    addEventListener: (t, h, cap) => winHoerer.push({ t, h, cap }),
    removeEventListener: (t, h) => { const i = winHoerer.findIndex((x) => x.t === t && x.h === h); if (i >= 0) winHoerer.splice(i, 1); },
  };
  // Un evenement de confiance : window en capture, puis le document en
  // capture (la Sentinelle), puis les gestionnaires React du chemin.
  const REACT = { click: "onClick", pointerdown: "onPointerDown", mousedown: "onMouseDown", pointerup: "onPointerUp", mouseup: "onMouseUp" };
  const feuere = (type, x, y) => {
    const target = doc.elementFromPoint(x, y);
    let gestoppt = false, verhindert = false;
    const ev = { type, target, clientX: x, clientY: y, isTrusted: true,
      stopImmediatePropagation() { gestoppt = true; }, stopPropagation() { gestoppt = true; }, preventDefault() { verhindert = true; } };
    for (const l of [...winHoerer]) { if (l.t === type) { l.h(ev); if (gestoppt) break; } }
    if (!gestoppt) {
      for (const l of [...dokHoerer]) {
        if (l.t !== type) continue;
        l.h(ev);
        if (l.once) dokHoerer.splice(dokHoerer.indexOf(l), 1);
      }
      const name = REACT[type];
      for (let n = target; name && n; n = n.parentElement) {
        const p = n["__reactProps$banc"];
        if (p && typeof p[name] === "function") { reactAufrufe.push(`${name}@${n.className}`); p[name](ev); }
      }
    }
    ereignisse.push({ type, ziel: target ? `${target.tagName}.${target.className}` : null, gestoppt, verhindert });
  };
  const protokoll = [];
  const maus = { pos: [0, 0], vorDruck: null };
  maus.move = async (x, y) => { maus.pos = [x, y]; protokoll.push(["move", x, y]); for (const t of ["pointermove", "mousemove", "pointerover", "mouseover"]) feuere(t, x, y); };
  maus.down = async () => { protokoll.push(["down"]); if (maus.vorDruck) maus.vorDruck(); feuere("pointerdown", ...maus.pos); feuere("mousedown", ...maus.pos); };
  maus.up = async () => { protokoll.push(["up"]); for (const t of ["pointerup", "mouseup", "click"]) feuere(t, ...maus.pos); };
  const imFenster = (arg) => {
    const alt = { w: globalThis.window, d: globalThis.document };
    globalThis.window = win; globalThis.document = doc;
    try { return JSON.parse(JSON.stringify(IM_FENSTER(arg))); }
    finally { globalThis.window = alt.w; globalThis.document = alt.d; }
  };
  return { mk, html, body, doc, win, winHoerer, dokHoerer, reactAufrufe, ereignisse, maus, protokoll, imFenster };
}

/** La coquille de la Disposition a 1280 px : barre laterale, barre du
 *  haut, `.content` et une carte cliquable (gestionnaire React). */
function disposition(opts = {}) {
  const w = welt(opts);
  const { mk, body } = w;
  const root = mk("div", { id: "root", rect: [0, 0, 1280, 900], parent: body });
  // React 19 (createRoot) pose un `onclick` VIDE sur son conteneur, et sur
  // body quand un portail y monte : le faux DOM le porte comme le vrai.
  root.onclick = function noop$1() {};
  body.onclick = function Mh() {};
  const appBg = mk("div", { cls: "app-bg", rect: [0, 0, 1280, 900], parent: root });
  const shell = mk("div", { cls: "shell", rect: [0, 0, 1280, 900], parent: appBg });
  const side = mk("aside", { cls: "side no-print", rect: [0, 0, 236, 900], parent: shell });
  mk("button", { cls: "side-btn", rect: [10, 200, 216, 40], parent: side, react: { onClick: () => {} } });
  const main = mk("main", { cls: "main", rect: [236, 0, 1044, 900], parent: shell });
  const header = mk("header", { cls: "mainbar no-print", rect: [236, 0, 1044, 68], parent: main, stil: { position: "sticky" } });
  mk("button", { cls: "burger", rect: [250, 12, 44, 44], parent: header, react: { onClick: () => {} } });
  const content = mk("div", { cls: "content", rect: [236, 68, 1044, 832], parent: main, ...(opts.content || {}) });
  const karte = mk("div", { cls: "kpi", rect: [262, 90, 992, 600], parent: content, react: { onClick: () => { w.karteGeklickt = true; } } });
  return { ...w, root, appBg, shell, main, header, content, karte };
}

/** La page simulee : le code de page passe par le faux DOM ; le reste des
 *  lectures de l instrument est route par `antworten`. */
function seite(w, antworten = () => null, journal = []) {
  return {
    mouse: w.maus,
    goto: async () => { journal.push("goto"); },
    evaluate: async (fn, ...args) => {
      if (fn === ladewacheImFenster) { journal.push(`ladewache:${args[0] && args[0].phase}`); return w.imFenster(args[0]); }
      const r = antworten(String(fn), args, journal);
      return r;
    },
  };
}
const oFaux = () => {
  const mesures = [];
  const oks = [];
  return { base: "https://staging.beispiel.test/", mesures, oks,
    mesure: (k, v) => mesures.push([k, v]), ok: (c, p) => oks.push([!!c, p]), attendre: async () => {} };
};

beforeEach(() => { setDemo(true); });

describe("① le geste choisit un fond inerte et ferme la VRAIE fenetre de la Sentinelle", () => {
  it("move/down/up sur le fond de .content ; la carte cliquable n est pas touchee ; la fenetre est fermee", async () => {
    const w = disposition();
    const fenster = bewaffneLadewache(w.doc);
    expect(istLadeSchreiben({ key: "state:x", gestartetUm: fenster.gestartetUm, jetzt: Date.now(), ersteGeste: fenster.ersteGeste })).toBe(true);

    const o = oFaux();
    const r = await ladewacheSchliessen(seite(w), o, { wo: "banc" });
    expect(r.geschlossen).toBe(true);
    expect(r.ziel).toBe("DIV.content");
    expect(w.doc.elementFromPoint(r.x, r.y)).toBe(w.content);
    expect(w.protokoll).toEqual([["move", r.x, r.y], ["down"], ["up"]]);

    // La vraie Sentinelle : son ecouteur (capture, once) a recu le pointerdown.
    expect(fenster.ersteGeste).toBe(true);
    expect(istLadeSchreiben({ key: "state:x", gestartetUm: fenster.gestartetUm, jetzt: Date.now(), ersteGeste: fenster.ersteGeste })).toBe(false);

    // Rien de l app n a bouge : aucun gestionnaire React appele, aucun
    // evenement arrete ; le mousedown seul est annule (ni focus, ni selection).
    expect(w.reactAufrufe).toEqual([]);
    expect(w.karteGeklickt).toBeUndefined();
    expect(w.ereignisse.every((e) => !e.gestoppt)).toBe(true);
    expect(w.ereignisse.find((e) => e.type === "mousedown").verhindert).toBe(true);
    expect(w.ereignisse.find((e) => e.type === "pointerdown").verhindert).toBe(false);
    // La garde est retiree.
    expect(w.winHoerer).toEqual([]);

    const [cle, wert] = o.mesures[0];
    expect(cle).toBe("ladewache_geschlossen");
    expect(wert).toMatchObject({ x: r.x, y: r.y, ziel: "DIV.content", wo: "banc", druck_auf: "DIV.content" });
    expect(wert.unveraendert).toEqual({ adresse: true, fokus: true, fenster: true });
    // Jamais l adresse de la page (un jeton peut y vivre), jamais un identifiant.
    expect(JSON.stringify(o.mesures)).not.toMatch(/GEHEIM|access_token|staging\.beispiel/);
  });

  it("KETTE : une ecriture avant le geste est constatee, une ecriture apres ne l est plus", async () => {
    const w = disposition();
    bewaffneLadewache(w.doc);
    beobachteSchreiben("state:banc-ladewache-vorher");
    await ladewacheSchliessen(seite(w), oFaux(), { wo: "banc" });
    beobachteSchreiben("state:banc-ladewache-nachher");
    await new Promise((res) => setTimeout(res, 30));
    const schluessel = (await liesKonstate()).filter((k) => k.art === "schreiben_beim_laden").map((k) => k.schluessel);
    expect(schluessel).toContain("state:banc-ladewache-vorher");
    expect(schluessel).not.toContain("state:banc-ladewache-nachher");
  });
});

describe("② un point interactif est refuse, quel que soit le chemin", () => {
  const punkt = (w, x, y) => w.imFenster({ phase: "punkt", x, y });
  it("le fond de .content est accepte", () => {
    expect(punkt(disposition(), 242, 74)).toMatchObject({ ok: true, ziel: "DIV.content" });
  });
  it("un bouton, et ce qui est DANS un bouton, sont refuses", () => {
    const w = disposition();
    expect(punkt(w, 100, 210)).toMatchObject({ ok: false, ziel: "BUTTON.side-btn" });
    const b = w.mk("button", { cls: "gross", rect: [600, 750, 200, 60], parent: w.content });
    w.mk("span", { cls: "content", rect: [610, 760, 100, 30], parent: b });   // un « fond » pris dans un bouton
    const r = punkt(w, 620, 770);
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/BUTTON\.gross : balise interactive/);
  });
  it("un ancetre porteur d un gestionnaire React, de tabindex, de role, un label : refuses", () => {
    const cas = [
      [{ react: { onPointerDown: () => {} } }, /gestionnaire React onPointerDown/],
      [{ attrs: { tabindex: "0" } }, /tabindex/],
      [{ attrs: { role: "button" } }, /role=button/],
      [{ attrs: { onclick: "x()" } }, /onclick/],
      [{ stil: { cursor: "pointer" } }, /curseur main/],
    ];
    for (const [content, motif] of cas) {
      const r = punkt(disposition({ content }), 242, 74);
      expect(r.ok, String(motif)).toBe(false);
      expect(r.grund).toMatch(motif);
    }
    const w = disposition();
    // Le label n a pas de boite propre ici : c est son DESCENDANT qui est sous
    // le point, et le chemin doit le trouver.
    w.content.parentElement = w.mk("label", { cls: "wrap", rect: [0, 0, 0, 0], parent: w.main });
    expect(punkt(w, 242, 74).grund).toMatch(/LABEL\.wrap : balise interactive/);
  });
  it("l onclick VIDE que React 19 pose sur #root et body ne compte pas ; un onclick qui AGIT compte", () => {
    // Le fait est dans React lui-meme : `appendChildToContainer` ecrit
    // `onclick = noop` sur un conteneur sans `_reactRootContainer` (createRoot).
    // 01.10.2026 · QM3 — LE CHEMIN ÉTAIT ÉCRIT À LA MAIN, ET UN ARBRE DE
    //  TRAVAIL N'A PAS DE `node_modules`. Ce point lisait
    //  `<racine>/node_modules/react-dom/...` ; dans un worktree, le dossier
    //  n'existe pas (Node remonte jusqu'au dépôt principal pour le résoudre),
    //  et le banc mourait sur un ENOENT — un rouge qui ne parlait pas de React
    //  mais de l'atelier. On demande donc le chemin au RÉSOLVEUR, qui remonte
    //  comme Node le fait pour l'application elle-même.
    //  Le paquet ferme ses sous-chemins par `exports` : on demande donc son
    //  `package.json`, qui est le seul point d'entrée toujours ouvert, et le
    //  fichier se prend à côté.
    const paquet = createRequire(import.meta.url).resolve("react-dom/package.json");
    const react = readFileSync(
      join(dirname(paquet), "cjs", "react-dom-client.production.js"), "utf8");
    expect(react).toMatch(/_reactRootContainer\)[\s\S]{0,160}\.onclick = noop\$1\)/);
    const w = disposition();
    expect(typeof w.root.onclick).toBe("function");
    expect(punkt(w, 242, 74)).toMatchObject({ ok: true, ziel: "DIV.content" });
    let zaehler = 0;
    w.shell.onclick = () => { zaehler++; };
    const r = punkt(w, 242, 74);
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/DIV\.shell : onclick/);
    expect(zaehler).toBe(0);
  });
  it("la barre de defilement de .content et le texte sous le point : refuses", () => {
    const w = disposition({ content: { stil: { clientWidth: 1032 } } });
    expect(punkt(w, 1274, 800).grund).toMatch(/barre de defilement/);
    w.content.childNodes.push({ nodeType: 3, textContent: "Hallo", _rect: { left: 236, top: 68, right: 400, bottom: 88 } });
    expect(punkt(w, 242, 74).grund).toMatch(/texte sous le point/);
  });
  it("le texte sous le premier point n empeche pas le geste : un autre point de fond est pris", async () => {
    const w = disposition();
    w.content.childNodes.push({ nodeType: 3, textContent: "Hallo", _rect: { left: 236, top: 68, right: 400, bottom: 88 } });
    const r = await ladewacheSchliessen(seite(w), oFaux(), { wo: "banc" });
    expect(r.geschlossen).toBe(true);
    expect(r.y).toBeGreaterThan(88);
  });
});

describe("③ aucun point sur : aucun clic, et la mesure le dit", () => {
  it("un bouton transparent couvre tout l ecran : aucun clic, la fenetre reste ouverte", async () => {
    const w = disposition();
    w.mk("button", { cls: "fab", rect: [0, 0, 1280, 900], parent: w.body, stil: { position: "fixed" } });
    const fenster = bewaffneLadewache(w.doc);
    const o = oFaux();
    const r = await ladewacheSchliessen(seite(w), o, { wo: "banc" });
    expect(r.geschlossen).toBe(false);
    expect(w.protokoll).toEqual([]);
    expect(fenster.ersteGeste).toBe(false);
    const [cle, wert] = o.mesures[0];
    expect(cle).toBe("ladewache_offen");
    expect(wert.grund).toMatch(/aucun point de fond inerte parmi \d+ points essayes : aucun clic/);
    expect(wert.abgelehnt.some((a) => a.ziel === "BUTTON.fab")).toBe(true);
    expect(w.winHoerer).toEqual([]);
  });
  it("une modale ou le panneau de la cloche est ouvert : aucun clic (un clic hors d eux les fermerait)", async () => {
    for (const cls of ["modal-bg", "nbell-panel", "side-ov side-schleier"]) {
      const w = disposition();
      w.mk("div", { cls, rect: [900, 70, 360, 400], parent: w.body });
      const o = oFaux();
      const r = await ladewacheSchliessen(seite(w), o, { wo: "banc" });
      expect(r.geschlossen, cls).toBe(false);
      expect(w.protokoll, cls).toEqual([]);
      expect(o.mesures[0][1].grund).toMatch(/une fenetre ou un voile est ouvert/);
    }
  });
  it("une page sans souris : aucun clic, la garde est retiree", async () => {
    const w = disposition();
    const p = seite(w);
    delete p.mouse;
    const r = await ladewacheSchliessen(p, oFaux(), { wo: "banc" });
    expect(r.geschlossen).toBe(false);
    expect(r.grund).toMatch(/aucune souris/);
    expect(w.winHoerer).toEqual([]);
  });
  it("une page qui ne repond pas (page simulee des autres bancs) : aucun clic, un motif", async () => {
    const o = oFaux();
    const r = await ladewacheSchliessen({ evaluate: async () => ({ cle: "sb-x-auth-token" }) }, o, { wo: "banc" });
    expect(r.geschlossen).toBe(false);
    expect(o.mesures[0][0]).toBe("ladewache_offen");
  });
});

describe("④ la cible change entre la recherche et le geste : la garde arrete tout", () => {
  it("un voile cliquable apparait sous le pointeur : son onClick n est pas appele, la fenetre reste ouverte, c est dit", async () => {
    const w = disposition();
    const fenster = bewaffneLadewache(w.doc);
    let voileFerme = false;
    w.maus.vorDruck = () => {
      w.mk("div", { cls: "modal-bg", attrs: { role: "dialog" }, rect: [0, 0, 1280, 900], parent: w.body, react: { onClick: () => { voileFerme = true; } } });
    };
    const o = oFaux();
    const r = await ladewacheSchliessen(seite(w), o, { wo: "banc" });
    expect(voileFerme).toBe(false);
    expect(w.reactAufrufe).toEqual([]);
    expect(fenster.ersteGeste).toBe(false);
    expect(r.geschlossen).toBe(false);
    expect(r.grund).toMatch(/la garde a arrete le geste/);
    expect(r.blockiert.map((b) => b.typ)).toEqual(expect.arrayContaining(["pointerdown", "mousedown", "click"]));
    expect(o.mesures[0][0]).toBe("ladewache_offen");
    expect(w.winHoerer).toEqual([]);
  });
});

describe("⑤ une fois par document", () => {
  it("le second appel ne clique plus ; un document neuf est referme et mesure sous _2", async () => {
    const w = disposition();
    const p = seite(w);
    const o = oFaux();
    await ladewacheSchliessen(p, o, { wo: "anfang" });
    const r2 = await ladewacheSchliessen(p, o, { wo: "navi" });
    expect(r2).toEqual({ geschlossen: true, schon: true, wo: "navi" });
    expect(w.protokoll.filter((x) => x[0] === "down")).toHaveLength(1);
    expect(o.mesures.map(([k]) => k)).toEqual(["ladewache_geschlossen"]);
    // Le rechargement : une fenetre neuve, sans marque.
    delete w.win.__rzLadewache;
    const fenster = bewaffneLadewache(w.doc);
    await ladewacheSchliessen(p, o, { wo: "nach_dem_neuladen" });
    expect(fenster.ersteGeste).toBe(true);
    expect(o.mesures.map(([k]) => k)).toEqual(["ladewache_geschlossen", "ladewache_geschlossen_2"]);
    expect(o.mesures[1][1].wo).toBe("nach_dem_neuladen");
  });
  it("deux essais sans point sur, puis plus rien sur ce document", async () => {
    const w = disposition();
    w.mk("button", { cls: "fab", rect: [0, 0, 1280, 900], parent: w.body });
    const p = seite(w);
    const o = oFaux();
    for (let i = 0; i < 4; i++) await ladewacheSchliessen(p, o, { wo: "navi" });
    expect(o.mesures.map(([k]) => k)).toEqual(["ladewache_offen", "ladewache_offen_2"]);
    expect(w.protokoll).toEqual([]);
  });
});

// La page simulee des lectures de l instrument : chaque lecture se reconnait
// a son code, et le journal garde leur ORDRE avec les gestes de la souris.
function instrument(w, { zustand = "angemeldet" } = {}) {
  const journal = [];
  const p = seite(w, (src, args, j) => {
    // `schirmLesen` passe les phrases de l impasse (un tableau) : il se
    // reconnait a son argument, avant tout motif de texte (son code porte
    // « profilwahl: »).
    if (Array.isArray(args[0])) {
      j.push("schirm");
      return { seitenleiste: zustand === "angemeldet", maApp: false, maOhneAkte: false, profilwahl: zustand === "profilwahl",
        anmeldeformular: false, neuesPasswort: false, keinZugang: false, keinNetz: false, titel: "Guten Morgen" };
    }
    if (src.includes("data-view")) { j.push("navi:klick"); return { wo: "gruppe", imGruppe: 3, imMenu: 20 }; }
    if (src.includes("button.on")) { j.push("navi:aktiv"); return "Ziele"; }
    if (src.includes("nextElementSibling")) { j.push("navi:gruppe"); return true; }
    if (src.includes("koepfe")) { j.push("navi:menu"); return { menu: true, koepfe: 4, form: false, maApp: false, laden: false, ecran: "" }; }
    if (src.includes("serviceWorker")) { j.push("sw"); return { seite: null, marke: "m1", servi: null, sw: "ohne" }; }
    if (src.includes("bascule:")) { j.push("profil"); return { nav: true, maApp: false, protokoll: true, bascule: true }; }
    if (src.includes("PROTOKOLL")) { j.push("administrator"); return true; }
    if (src.includes(".off-leiste")) { j.push("warteschlange"); return null; }
    if (src.includes("wahl:")) { j.push("maison"); return { form: false, nav: true, maApp: false, wahl: false }; }
    if (src.includes("auth-token")) { j.push("magazin"); return { cle: null, jeton_da: false, uhr: null }; }
    j.push("?");
    return null;
  }, journal);
  const druecken = w.maus.down;
  w.maus.down = async () => { journal.push("maus:down"); return druecken(); };
  return { p, journal };
}

describe("⑥ le geste est appele apres chaque chargement de l instrument, avant son premier acte", () => {
  it("anfang : apres la maison et le service worker, AVANT le choix de l Administrator et l envoi de la file", async () => {
    const w = disposition();
    const fenster = bewaffneLadewache(w.doc);
    const { p, journal } = instrument(w);
    const o = oFaux();
    expect(await anfang(p, o)).toBe(true);
    expect(o.oks.every(([ok]) => ok)).toBe(true);
    const i = (x) => journal.indexOf(x);
    expect(i("maus:down")).toBeGreaterThan(i("sw"));
    expect(i("maus:down")).toBeGreaterThan(i("maison"));
    expect(i("maus:down")).toBeLessThan(i("profil"));
    expect(i("maus:down")).toBeLessThan(i("administrator"));
    expect(i("maus:down")).toBeLessThan(i("warteschlange"));
    expect(fenster.ersteGeste).toBe(true);
    expect(o.mesures.find(([k]) => k === "ladewache_geschlossen")[1]).toMatchObject({ wo: "anfang", ziel: "DIV.content" });
  });
  it("nachDemNeuladen : sur la barre, et sur « Profil wählen » AVANT le choix du profil", async () => {
    for (const zustand of ["angemeldet", "profilwahl"]) {
      const w = disposition();
      const fenster = bewaffneLadewache(w.doc);
      const { p, journal } = instrument(w, { zustand });
      const o = oFaux();
      const r = await nachDemNeuladen(p, o, { sekunden: 5 });
      expect(r.ok, zustand).toBe(true);
      expect(fenster.ersteGeste, zustand).toBe(true);
      expect(o.mesures.find(([k]) => k === "ladewache_geschlossen")[1].wo).toBe("nach_dem_neuladen");
      if (zustand === "profilwahl") expect(journal.indexOf("maus:down")).toBeLessThan(journal.indexOf("administrator"));
    }
  });
  it("naviZu : la barre attendue, le geste, PUIS le clic de script ; au second appel, plus de geste", async () => {
    const w = disposition();
    const fenster = bewaffneLadewache(w.doc);
    const { p, journal } = instrument(w);
    const o = oFaux();
    const r = await naviZu(p, o, "KOORDINATION", "Ziele");
    expect(r.ok).toBe(true);
    expect(fenster.ersteGeste).toBe(true);
    expect(journal.indexOf("maus:down")).toBeGreaterThan(journal.indexOf("navi:menu"));
    expect(journal.indexOf("maus:down")).toBeLessThan(journal.indexOf("navi:gruppe"));
    expect(journal.indexOf("maus:down")).toBeLessThan(journal.indexOf("navi:klick"));
    await naviZu(p, o, "KOORDINATION", "Ziele");
    expect(journal.filter((x) => x === "maus:down")).toHaveLength(1);
  });
  it("le cablage se lit dans les fichiers : anfang, nachDemNeuladen, naviZu, la page de garde", () => {
    const g = ohneKommentar(lies("scripts", "v10", "schirm", "proben", "_vt2609-gemeinsam.mjs"));
    const anf = g.slice(g.indexOf("export async function anfang"), g.indexOf("export async function sitzungsLage"));
    const geste = anf.indexOf('ladewacheSchliessen(page, o, { wo: "anfang" })');
    expect(geste).toBeGreaterThan(anf.indexOf("if (!maison.ok) return false;"));
    expect(geste).toBeGreaterThan(anf.indexOf("swRuhe(page, o)"));
    expect(geste).toBeLessThan(anf.indexOf("assurerAdministrator(page, o)"));
    expect(geste).toBeLessThan(anf.indexOf("warteschlangeLeeren(page, o)"));
    const neu = g.slice(g.indexOf("export async function nachDemNeuladen"), g.indexOf("export async function warteschlangeLeeren"));
    expect(neu.indexOf('ladewacheSchliessen(page, o, { wo: "nach_dem_neuladen" })')).toBeGreaterThan(0);
    expect(neu.indexOf('ladewacheSchliessen(page, o, { wo: "nach_dem_neuladen" })')).toBeLessThan(neu.indexOf("assurerAdministrator(page, o)"));

    const n = ohneKommentar(lies("scripts", "v10", "schirm", "proben", "_a9-navi.mjs"));
    const navi = n.slice(n.indexOf("export async function naviZu("), n.indexOf("async function naviZuEinmal"));
    expect(navi.indexOf('ladewacheSchliessen(page, o, { wo: "navi" })')).toBeGreaterThan(navi.indexOf("menuAbwarten(page, o"));
    expect(navi.indexOf('ladewacheSchliessen(page, o, { wo: "navi" })')).toBeLessThan(navi.indexOf("naviZuEinmal(page, o"));

    const s = ohneKommentar(lies("scripts", "v10", "schirm", "schirm.mjs"));
    const garde = s.slice(s.indexOf("const durchDieProfilwahl"), s.indexOf("return profilwahlGeklickt;"));
    expect(garde.indexOf('ladewacheSchliessen(page, null, { wo: "page_de_garde" })')).toBeGreaterThan(0);
    expect(garde.indexOf('ladewacheSchliessen(page, null, { wo: "page_de_garde" })')).toBeLessThan(garde.indexOf("klickText(page, PROFIL_NAME)"));
    expect(s).toMatch(/ladewache: gardeLadewache,/);
  });
  it("le module ne clique jamais par script : ni element.click(), ni dispatchEvent", () => {
    const m = ohneKommentar(lies("scripts", "v10", "schirm", "ladewache.mjs"));
    expect(m).not.toMatch(/\.click\(\)/);
    expect(m).not.toMatch(/dispatchEvent/);
    expect(m).toMatch(/await maus\.move\(x, y\);\s*await maus\.down\(\);/);
  });
});

describe("⑦ les ecouteurs globaux de l app sur le pointeur sont ceux qui ont ete verifies", () => {
  it("trois fichiers, et rien d autre : un nouveau venu impose de reverifier le fond neutre", () => {
    const SRC = join(RACINE, "src");
    const fichiers = [];
    const parcours = (d) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (istPaieName(relative(RACINE, p))) continue;   // C3 K-BANCS-ATTRAPE 19.12 : paie écartée par le NOM, ni parcourue ni lue (un écouteur posé par la paie : NON PROUVÉ)
        if (statSync(p).isDirectory()) { if (f !== "__tests__") parcours(p); continue; }
        if (/\.(js|jsx|mjs)$/.test(f)) fichiers.push(p);
      }
    };
    parcours(SRC);
    const RE = /addEventListener\(\s*["'](pointerdown|pointerup|pointerover|pointermove|mousedown|mouseup|mouseover|mousemove|click|dblclick|auxclick|contextmenu|touchstart|touchend)["']/g;
    const gefunden = {};
    for (const p of fichiers) {
      const n = [...readFileSync(p, "utf8").matchAll(RE)].map((m) => m[1]);
      if (n.length) gefunden[relative(SRC, p).split(sep).join("/")] = n.sort();
    }
    expect(gefunden).toEqual({
      // 23.12.2026 · K1 : la ville du Planspiel et l entrée de sa page. Chacun écoute UN élément de la ville (racine, carte, bouton),
      // jamais window ni document ; certains arrêtent le clic, mais seulement là. La ville n existe qu une fois l app ouverte,
      // donc après la fenetre de chargement : le fond neutre n en croise aucun. Relus un par un.
      "modules/planspielFassung/einstieg/Direkt.jsx": ["click"],
      "modules/planspiel1215/host/rueckweg1222.js": ["click", "click"],
      "modules/planspiel1215/host/versucheWenn1222.js": ["click"],
      "modules/planspiel1215/host/plan1222/ville-entscheidungen/teil.js": ["click"],
      "modules/planspiel1215/host/plan1222/ablaeufe/stadt.jsx": ["click"],
      "modules/planspiel1215/host/plan1222/ville-terrain/karte.js": ["click", "pointerdown"],
      "modules/planspiel1215/host/plan1222/design/anpassen.js": ["click", "pointerdown", "pointermove"],
      "modules/planspiel1215/host/plan1222/ville-chiffres/stadt.js": ["click"],
      "modules/planspiel1215/host/plan1222/ville-passation/stadt.js": ["click", "click"],
      "modules/planspiel1215/host/plan1222/ville-propagation/stadt.js": ["click"],
      "modules/planspiel1215/host/versucheAusfall1222.js": ["click"],
      // Celui qu on veut declencher (la fenetre de chargement).
      "lib/sentinelle.js": ["pointerdown"],
      // 05.11.2026 · AUD-E5 : tirer pour actualiser, seulement dans l app installée ; écouteurs { passive: true },
      // aucun preventDefault, aucun stopPropagation : il LIT le toucher et n en arrête aucun. Fond neutre relu.
      "modules/pwa/ziehenZumAktualisieren.js": ["touchend", "touchstart"],
      // 11.11.2026 · MOD-PWA 3 : la garde d activité (`aktivitaetBewachen`, posée une fois au démarrage) LIT aussi le
      // `click` sur un champ `type=file` — la prise de photo retient le rechargement d une nouvelle version. Capture
      // passive sur window ; elle ne lit que `tagName`/`type` de la cible : aucun preventDefault, aucun stopPropagation.
      // Fond neutre relu : src/__tests__/mod-pwa-1111/mod-pwa-3-kamera-ist-arbeit.test.js (dernier it).
      "modules/pwa/neue-version.js": ["click"],
      // Pose seulement cloche ouverte ; le geste refuse quand `.nbell-panel` est la.
      "modules/notifications/components/NotificationBell.jsx": ["pointerdown"],
      // 15.12.2026 · PLANSPIEL 1215 (concept:planspiel_1215, AUS : le module n est même pas chargé, chunk paresseux) : la ville
      // générée (docs/planspiel-1215/plan/p*.js et stadt/*.js → app-bauen.mjs). Ses écouteurs de pointeur sont posés sur SES
      // nœuds (svg de la carte, calque des étiquettes 3D, feuille, visite, page de la ville), sauf UN : un `click` en capture
      // sur document (stadt/schicht-zeit.js : syncHook) qui LIT la cible (.zw-chip) et recale la vue 3D — aucun preventDefault, aucun
      // stopPropagation. preventDefault seulement sur le contextmenu du calque 3D et la molette / les flèches DANS la carte.
      // Fond neutre relu.
      // 18.12.2026 · PLANSPIEL BAUSTELLEN 1218 (planspiel:baustellen_1218, AUS : rien n est posé) : un `click` de plus, sur la
      // RACINE de la ville (window.PL_WURZEL, son propre nœud, docs/planspiel-1215/plan/p8-baustellen.js) : il LIT la cible
      // ([data-bau], [data-bauwoche]) et ouvre la fiche ou change la KW de la ville — aucun preventDefault, aucun stopPropagation,
      // rien sur window ni document. Fond neutre relu.
      // 23.12.2026 · K1 : neuf `click` de plus. Huit sur ses propres nœuds (la légende du flux et la racine de la ville : p. ex. [data-inv-schirm]), un en capture
      // sur document (details.pl-herkunft) qui LIT la cible. Relus : rien n arrête un clic hors de la ville.
      "modules/planspiel1215/host/planspiel.gen.js": ["click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "click", "contextmenu", "dblclick", "pointerdown", "pointerdown", "pointerdown", "pointerdown", "pointermove", "pointermove", "pointermove", "pointerup", "pointerup"],
      // Poses seulement pendant le glisser de la poignee de la mosaique.
      "legacy/App.jsx": ["mousemove", "mouseup", "touchend"],
      // 14.11.2026 · couloir RAPPELS, FEHLER 14 (K3-PRUEFER-G #36 6525197971) : la tour des
      // Fristerinnerungen ecrivait AU MONTAGE (glocke_senden, state:aufgabenerinnerung, Verlauf),
      // avant que personne n ait rien fait. Comme le cache geo de lib/geo.js ci-dessus, elle attend
      // desormais la premiere vraie geste DANS le contenu (`aufErsteGeste`). Capture sur `document`,
      // posee a la premiere mise en attente, RETIREE par `fristErinnerungGeste` des que la geste
      // compte ; elle LIT `isTrusted` et `closest("main.main")` (le menu ne compte pas) et ne fait
      // que liberer la file : aucun preventDefault, aucun stopPropagation, aucun stopImmediate.
      // Bornee : posee UNE fois (la pose est gardee par `!gesteHoerer.size`), et si le dernier
      // abonne part avant toute geste les ecouteurs restent VOLONTAIREMENT (une geste de cet
      // intervalle doit compter pour la page) — une nouvelle pose passe la MEME fonction et la meme
      // capture, que le DOM ignore : au pire un couple, jamais deux. Fond neutre relu ET MESURE :
      // src/__tests__/rappels-1114/l4-g27-fristerinnerung-genau-einmal.test.js, dernier describe
      // (8 clauses : capture, pose unique, pas de fuite, retrait a la geste, geste refusee,
      // fond neutre, hors navigateur).
      "modules/todo/erinnerungsWaechter.js": ["pointerdown"],
      // 02.10.2026 · Wortlaut 347 : pose seulement pendant qu un chapitre du
      // Tutorial joue, dans le monde d exercice ; il LIT le toucher (phase de
      // capture, aucun preventDefault, aucun stopPropagation) et n en arrete aucun.
      "modules/tutorial/TutorialSpieler.jsx": ["click"],
      // 08.10.2026 · Wortlaut 459 : la liste maison (JosanWahl). Pose seulement
      // quand sa feuille est ouverte ; il LIT la cible du clic pour refermer la
      // feuille, aucun preventDefault, aucun stopPropagation. Fond neutre relu.
      "modules/gemeinsam/JosanWahl.jsx": ["mousedown"],
      // 20.11.2026 · HOTFIX PLANUNG NACH VERTRAG (clé planung:vertrag_kontingent_durchgehend_1120, AUS) :
      // le panneau du quota (KontingentPanel), même forme que JosanWahl. Posé seulement panneau ouvert
      // (après un clic sous la clé AN), retiré à sa fermeture ; il LIT la cible du clic pour refermer
      // le panneau, aucun preventDefault, aucun stopPropagation. Fond neutre relu.
      "modules/einsatzsteuerung/components/KontingentPanel.jsx": ["mousedown"],
      // 28.10.2026 · R3.5.1 : la barre hors ligne posait ici un `pointerdown` (la reprise
      // des cascades attendait le premier geste). HOTFIX 06.11.2026 (incident staging) :
      // RETIRÉ — un geste ne lance plus aucune reprise (lib/kaskadeNachholen.js inerte ;
      // banc src/lib/__tests__/r351-kaskade-nachholen-geste.test.js ⑤ ⑥).
      // 28.10.2026 · train-r355 (EXT-14) — R3.5.5 EXT-25 f4cbd1a9b : le cache geo
      // n ecrit plus a l ouverture, il attend le premier vrai geste DANS le contenu
      // (lib/geo.js `gesteHorchen`). Capture sur `document`, pose a la premiere mise
      // en attente ; `geoCacheGeste` LIT `isTrusted` et `closest("main.main")` (le
      // menu ne compte pas), vide la file d attente et n en arrete aucun : aucun
      // preventDefault, aucun stopPropagation — relu ci-dessous. Fond neutre relu :
      // src/__tests__/r355-geo-cache-erst-mit-geste.test.js.
      "lib/geo.js": ["pointerdown"],
      // 31.10.2026 · Hotfix 4 (#43), fix/signatur-pad-layout 2552117ad : la garde du pad
      // de signature (`padImBlick`). Posee seulement pendant que le pad est ouvert
      // (DokumentAnsicht.jsx:353), retiree par `stopp` ; `pointerdown` sur le PAD (pas
      // global), `touchstart` en capture passive, `pointerup` n agit qu apres un trait
      // commence dans `.signatur-wrap`. Elle ne fait que se taire ou reposer le champ
      // dans la bande : aucun preventDefault, aucun stopPropagation — relu ci-dessous.
      "components/padInSicht.js": ["pointerdown", "pointerup", "touchstart"],
      // 07.11.2026 · Team-Chat, Reaktionen (useReaktionen) : la barre d emojis est une coque fixe ;
      // un toucher ailleurs la ferme. Posé SEULEMENT pendant que la barre est ouverte (effet gardé par
      // `offen`), retiré à la fermeture ; `weg` LIT `e.target` (`closest(".rk-leiste")`) et ne fait que
      // fermer la barre : aucun preventDefault, aucun stopPropagation — relu ci-dessous.
      "modules/chat/useReaktionen.js": ["pointerdown"],
      // 10.11.2026 · KOMM-12 hotfix (2) d634317c92 : le menu d une bulle de Team (BlasenMenue) se ferme d un toucher
      // dehors. Posé SEULEMENT pendant que le menu est monté (ouvert), retiré au démontage ; `dehors` LIT `e.target`
      // (`contains`, `closest(".chev, .react-btn")`) et ne fait que fermer : aucun preventDefault, aucun stopPropagation.
      "modules/dispoteam/komm/BlasenMenue.jsx": ["pointerdown"],
      // 10.11.2026 · KOMM-12 hotfix (7) 4b21ef05ea : la grille d émojis de la saisie MA (WaEmoji). Posé SEULEMENT
      // grille ouverte (effet gardé par `auf`), retiré à la fermeture ; `dehors` LIT `e.target` et ne fait que fermer.
      "modules/chat/components/WaEmoji.jsx": ["pointerdown"],
      // 04.12.2026 · M9 : MOBIL-B (M3) + lot g-2 (M9 01.12). <Hinweis> pose, SEULEMENT bulle ouverte (effet gardé par
      // `z.offen`), un `pointerdown` en capture (`aussen` : un toucher dehors ferme) ; et au pointerdown SUR la puce, un
      // `pointerup`/`pointercancel` qui se retire lui-même au premier passage (`los` : oublie le pointerType au tour
      // suivant). Ni l un ni l autre n arrête quoi que ce soit — relu ci-dessous.
      "components/Hinweis.jsx": ["pointerdown", "pointerup"],
      // 04.12.2026 · M9 : MOBIL-B (M3), HinweisTippHost, monté une fois. `runter` (pointerdown) LIT pointerType et la
      // cible et n arrête rien. `klick` (click, capture) n arrête QUE le tap doigt/stylet sur une icône du plan à
      // `title` (TIPP_HINWEIS_WAHL, hors bouton/lien/champ) : le tap est pour l information (bancs mobil-b). La souris
      // et tout autre clic passent. Le pointerdown de la sentinelle n est jamais touché — relu ci-dessous.
      "components/HinweisTippHost.jsx": ["click", "pointerdown"],
      // 26.12.2026 · MA-TELEFON : onze fichiers arrivés entre le 23 et le 25.12, relus un à un. Dix LISENT seulement le geste (l heure du
      // dernier clic, la cible, un minuteur) et n arrêtent rien — relu ci-dessous. Fond neutre relu.
      "data/leseBremse.js": ["click"], "lib/boxMehr.js": ["click"], "lib/entwurfTelefon.js": ["click"], "lib/planung/planWirkung.js": ["click"], "lib/reiterOben.js": ["click"],
      "lib/tastatur1223.js": ["pointerdown"], "lib/zurueckTelefon.js": ["click", "click", "pointerdown"], "modules/maHeute/knoepfe1224.js": ["pointerdown"],
      "modules/verlauf/frisch.js": ["pointerdown"], "modules/wilyPlattform1224/karteFolgt.js": ["click"],
      // Le onzième retient le clic sur un ONGLET (NAV_ZIELE) jusqu à l image suivante, puis le rejoue : l onglet se marque tout de suite. Jamais un
      // pointerdown (la sentinelle le voit toujours), jamais un clic ailleurs : le fond neutre n est pas un onglet — relu ci-dessous.
      "lib/navSofort1223.js": ["click"],
    });
    for (const rel of ["data/leseBremse.js", "lib/boxMehr.js", "lib/entwurfTelefon.js", "lib/planung/planWirkung.js", "lib/reiterOben.js", "modules/maHeute/knoepfe1224.js", "modules/verlauf/frisch.js", "modules/wilyPlattform1224/karteFolgt.js"])
      expect(readFileSync(join(SRC, ...rel.split("/")), "utf8"), rel).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
    //  ces deux-là arrêtent une TOUCHE (Tab dans une feuille) ou le retour du téléphone (popstate), jamais un toucher ni un clic
    const tast = readFileSync(join(SRC, "lib", "tastatur1223.js"), "utf8"), zur = readFileSync(join(SRC, "lib", "zurueckTelefon.js"), "utf8"), ARRET = /preventDefault|stopPropagation|stopImmediatePropagation/;
    expect(tast.slice(tast.indexOf("const druck = "), tast.indexOf("const taste = "))).toMatch(/zuletzt = b/); expect(tast.replace(tast.slice(tast.indexOf("const taste = "), tast.indexOf("doc.addEventListener(\"focusin\", fokus")), "")).not.toMatch(ARRET);
    expect(zur.slice(zur.indexOf("win.addEventListener(\"popstate\", zurueck, true)"))).not.toMatch(ARRET); expect(zur.match(/stopImmediatePropagation|preventDefault|stopPropagation/g)).toEqual(["stopImmediatePropagation"]);
    const nav = readFileSync(join(SRC, "lib", "navSofort1223.js"), "utf8"), navKlick = nav.slice(nav.indexOf("const klick = "), nav.indexOf("win.addEventListener(\"click\", klick, true)"));
    expect(navKlick.search(ARRET)).toBeGreaterThan(navKlick.indexOf("if (!treffer || treffer[0].disabled")); expect(navKlick.indexOf("if (!treffer || treffer[0].disabled")).toBeGreaterThan(0); expect(nav.replace(navKlick, "")).not.toMatch(ARRET);
    for (const rel of [["modules", "dispoteam", "komm", "BlasenMenue.jsx"], ["modules", "chat", "components", "WaEmoji.jsx"]]) {
      const t = readFileSync(join(SRC, ...rel), "utf8");
      const dehors = t.slice(t.indexOf("const dehors = "), t.indexOf("document.addEventListener(\"pointerdown\", dehors"));   // l écouteur de pointeur seul (la touche Échap a le sien)
      expect(dehors.length, rel.join("/")).toBeGreaterThan(20);
      expect(dehors, rel.join("/")).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
      expect(t, rel.join("/")).toMatch(/removeEventListener\("pointerdown", dehors, true\)/);
    }
    const rk = readFileSync(join(SRC, "modules", "chat", "useReaktionen.js"), "utf8");
    const weg = rk.slice(rk.indexOf("const weg = "), rk.indexOf("document.addEventListener(\"pointerdown\", weg"));
    expect(weg).toContain('closest(".rk-leiste")');
    expect(weg).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
    expect(rk.slice(rk.indexOf("if (!offen) return undefined;"))).toMatch(/removeEventListener\("pointerdown", weg, true\)/);
    const hw = readFileSync(join(SRC, "components", "Hinweis.jsx"), "utf8");
    const aussen = hw.slice(hw.indexOf("const aussen = "), hw.indexOf("const taste = "));
    expect(aussen.length).toBeGreaterThan(20);
    expect(aussen).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
    expect(hw).toMatch(/if \(!z\.offen[^\n]*return undefined;/);
    expect(hw).toMatch(/removeEventListener\("pointerdown", aussen, true\)/);
    const los = hw.slice(hw.indexOf("const los = "), hw.indexOf("document.addEventListener(\"pointerup\", los"));
    expect(los).toMatch(/removeEventListener\("pointerup", los, true\)/);
    expect(los).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
    const th = readFileSync(join(SRC, "components", "HinweisTippHost.jsx"), "utf8");
    const runter = th.slice(th.indexOf("const runter = "), th.indexOf("const fokus = "));
    expect(runter.length).toBeGreaterThan(20);
    expect(runter).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
    const klick = th.slice(th.indexOf("const klick = "), th.indexOf("const taste = "));
    //  l arrêt n arrive qu après la garde du doigt/stylet ET d une icône à title
    expect(klick).toMatch(/^const klick = \(e\) => \{\s*if \(!tippen \|\|/);
    expect(klick.indexOf("if (!el || !text) return;")).toBeGreaterThan(0);
    expect(klick.indexOf("e.stopPropagation()")).toBeGreaterThan(klick.indexOf("if (!el || !text) return;"));
    expect(th).toMatch(/removeEventListener\("click", klick, true\)/);
    const pad = readFileSync(join(SRC, "components", "padInSicht.js"), "utf8");
    const garde = pad.slice(pad.indexOf("export function padImBlick("));
    expect(garde).toMatch(/addEventListener\("touchstart", beruehrt, \{ capture: true, passive: true \}\)/);
    expect(garde).toMatch(/pad\.addEventListener\("pointerdown"/);
    //  Ce qui rend le `pointerup` GLOBAL inoffensif : rien sans trait commence dans le champ.
    expect(garde).toMatch(/if \(!zeichnet\) return;/);
    expect(garde).toMatch(/closest\("\.signatur-wrap"\)/);
    expect(pad, "tout le fichier, pas seulement la garde").not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
    const geo = readFileSync(join(SRC, "lib", "geo.js"), "utf8");
    const geste = geo.slice(geo.indexOf("export function geoCacheGeste("), geo.indexOf("return l.length; }", geo.indexOf("export function geoCacheGeste(")));
    expect(geste).toMatch(/ev\.isTrusted === false/);
    expect(geste).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
  });
});

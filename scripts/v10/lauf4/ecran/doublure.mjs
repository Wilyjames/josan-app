// ============================================================
//  LAUF 4 · K9 · LA DOUBLURE DU NAVIGATEUR, POUR LES BANCS PURS (Wortlaut 540, Wortlaut 541).
//
//  Aucun Chrome, aucun réseau : un navigateur, des contextes, des pages et
//  des localisateurs qui imitent ce que le joueur demande à Playwright, sur
//  une « scène » (l'écran d'un compte) décrite par le banc. Les fonctions que
//  le joueur envoie à la page (page.evaluate, addInitScript) s'exécutent ICI
//  PAR LEUR TEXTE, dans un bac à sable `vm` qui n'a que window, document,
//  location, localStorage et history : une fonction qui lirait une variable
//  du module tomberait, exactement comme dans Chrome.
//
//  Le moteur de sélecteurs est minimal (comme hauswahl-doublure-dom.js) :
//  listes à virgules, balise, #id, .classe, [attr], [attr=v], [attr="v"],
//  [attr$="v"], [attr^="v"], la descendance « A B », et (05.11.2026, pour
//  jouer rz-el-schicht tel qu'il est écrit) `:not(<sel>)` et `:has(<sel>)`
//  (descendant). Tout autre sélecteur lève : la doublure ne prétend pas
//  savoir ce qu'elle ne sait pas.
// ============================================================
import vm from "node:vm";

// ------------------------------------------------------------
//  LE DOM MINIMAL
// ------------------------------------------------------------
export class Elt {
  constructor(tag, { attrs = {}, klassen = [], text = "", sichtbar = true, kinder = [], disabled = false, value = undefined, onClick = null, onFill = null, onWahl = null, stil = {} } = {}) {
    this.tagName = String(tag).toUpperCase();
    this.attrs = { ...attrs };
    this.klassen = new Set(klassen);
    this.eigenText = text;
    this.stil = { ...stil };          // ce que `getComputedStyle` rendra (cursor, pour l'essentiel)
    this.sichtbar = sichtbar;
    this.children = [];
    this.parentElement = null;
    this.disabled = disabled;
    if (value !== undefined) this.value = value;
    this.onClick = onClick;
    this.onFill = onFill;             // ce que l'app fait d'un champ rempli puis quitté (onBlur)
    this.onWahl = onWahl;             // ce que l'app fait d'une option choisie (onChange d'un <select>)
    this.nodeType = 1;
    for (const k of kinder) this.anfuegen(k);
    const self = this;
    this.classList = { contains: (c) => self.klassen.has(c), add: (c) => self.klassen.add(c), remove: (c) => self.klassen.delete(c) };
  }
  get className() { return [...this.klassen].join(" "); }
  /** Les options d'un <select> (ses enfants <option>), comme le DOM. */
  get options() { return this.children.filter((c) => c.tagName === "OPTION"); }
  get id() { return this.attrs.id || ""; }
  getAttribute(n) { return Object.prototype.hasOwnProperty.call(this.attrs, n) ? String(this.attrs[n]) : null; }
  setAttribute(n, v) { this.attrs[n] = String(v); }
  hasAttribute(n) { return Object.prototype.hasOwnProperty.call(this.attrs, n); }
  removeAttribute(n) { delete this.attrs[n]; }
  anfuegen(k) { k.parentElement = this; this.children.push(k); return k; }
  entfernen() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((x) => x !== this); this.parentElement = null; }
  get textContent() { return [this.eigenText, ...this.children.map((c) => c.textContent)].filter(Boolean).join(" "); }
  set textContent(t) { this.eigenText = t; this.children = []; }
  get innerText() { return this.sichtbar ? this.textContent : ""; }
  getClientRects() { return this.sichtbarIm() ? [{ width: 10, height: 10 }] : []; }
  getBoundingClientRect() { return this.sichtbarIm() ? { left: 0, top: 0, width: 100, height: 30 } : { left: 0, top: 0, width: 0, height: 0 }; }
  sichtbarIm() { let e = this; while (e) { if (!e.sichtbar) return false; e = e.parentElement; } return true; }
  contains(x) { while (x) { if (x === this) return true; x = x.parentElement; } return false; }
  alle() { return this.children.flatMap((c) => [c, ...c.alle()]); }
  // L'API DU DOM (ce que le code évalué DANS la page appelle) : un vrai
  // navigateur ne connaît que le CSS. `:has-text`, `:text`, `:visible`,
  // `>>`… y lèvent une SyntaxError (relecture adverse de 435cd262e : la
  // doublure les apprenait ici et masquait un faux « archive repliée »).
  matches(sel) { return passt(this, domSelektor(sel)); }
  querySelectorAll(sel) { domSelektor(sel); return this.alle().filter((e) => passt(e, sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) { domSelektor(sel); let e = this; while (e) { if (passt(e, sel)) return e; e = e.parentElement; } return null; }
  /** Ce que voit un LOCALISATEUR Playwright (moteur élargi : `:has-text`). */
  pwAlle(sel) { return this.alle().filter((e) => passt(e, sel)); }
}

/**
 * Le garde du DOM : un sélecteur qui porte une syntaxe propre à Playwright
 * (pseudo-classes `:has-text`, `:text`, `:text-is`, `:text-matches`,
 * `:visible`, `:nth-match`, `:left-of`… ou la chaîne `>>`, ou un moteur
 * préfixé `text=`/`css=`/`xpath=`/`internal:`) lève comme `document.querySelectorAll`
 * le ferait. Rend le sélecteur sinon.
 */
const PW_PSEUDO = /:(?:has-text|text|text-is|text-matches|visible|nth-match|left-of|right-of|above|below|near)(?![-\w])/;
export function domSelektor(sel) {
  const s = String(sel);
  // hors guillemets seulement
  const nackt = s.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  if (PW_PSEUDO.test(nackt) || nackt.includes(">>") || /^\s*(?:text|css|xpath|id|data-testid|internal:[\w-]+)=/.test(nackt) || /^\s*\/\//.test(nackt)) {
    const e = new SyntaxError(`Failed to execute 'querySelectorAll' on 'Document': '${s}' is not a valid selector.`);
    throw e;
  }
  return s;
}

/** Sépare `:not(…)` / `:has(…)` du reste d'un sélecteur simple. */
function pseudosAbtrennen(s) {
  const pseudos = [];
  let rest = "", q = null, eckig = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { rest += ch; if (ch === "\\") { rest += s[++i] || ""; continue; } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; rest += ch; continue; }
    if (ch === "[") eckig++;
    if (ch === "]") eckig--;
    const m = eckig === 0 ? /^:(not|has-text|has)\(/.exec(s.slice(i)) : null;
    if (m) {
      let tiefe = 1, j = i + m[0].length, iq = null;
      for (; j < s.length && tiefe; j++) {
        const c = s[j];
        if (iq) { if (c === "\\") { j++; continue; } if (c === iq) iq = null; continue; }
        if (c === '"' || c === "'") iq = c;
        else if (c === "(") tiefe++;
        else if (c === ")") tiefe--;
      }
      if (tiefe) throw new Error(`parenthèse non fermée dans « ${s} »`);
      pseudos.push({ art: m[1], innen: s.slice(i + m[0].length, j - 1) });
      i = j - 1;
      continue;
    }
    rest += ch;
  }
  return { rest, pseudos };
}

function einfachPasst(el, roh) {
  const { rest: s, pseudos } = pseudosAbtrennen(roh);
  for (const p of pseudos) {
    if (p.art === "not" && passt(el, p.innen)) return false;
    if (p.art === "has" && !el.alle().some((d) => passt(d, p.innen))) return false;
    // `:has-text("…")` de Playwright : le texte de l'élément CONTIENT la chaîne
    if (p.art === "has-text" && !String(el.textContent || "").includes(p.innen.trim().replace(/^["']|["']$/g, ""))) return false;
  }
  if (!s.trim()) { if (pseudos.length) return true; throw new Error(`sélecteur vide : « ${roh} »`); }
  const re = /^([a-zA-Z][a-zA-Z0-9-]*)?((?:[.#][A-Za-z0-9_\\.:-]+|\[[^\]]+\])*)$/;
  const m = re.exec(s.trim());
  if (!m) throw new Error(`sélecteur hors du périmètre de la doublure : « ${s} »`);
  if (m[1] && el.tagName !== m[1].toUpperCase()) return false;
  const rest = m[2] || "";
  for (const t of rest.match(/[.#](?:\\.|[A-Za-z0-9_:-])+|\[[^\]]+\]/g) || []) {
    if (t[0] === ".") { if (!el.klassen.has(t.slice(1))) return false; continue; }
    if (t[0] === "#") { if (el.attrs.id !== t.slice(1).replace(/\\(.)/g, "$1")) return false; continue; }
    const a = /^\[([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:([$^]?=)\s*(?:"((?:[^"\\]|\\.)*)"|([^\]"]*)))?\]$/.exec(t);
    if (!a) throw new Error(`attribut hors du périmètre de la doublure : « ${t} »`);
    const v = el.getAttribute(a[1]);
    if (!a[2]) { if (v === null) return false; continue; }
    const soll = (a[3] !== undefined ? a[3] : a[4]).replace(/\\(.)/g, "$1");
    if (v === null) return false;
    if (a[2] === "=" && v !== soll) return false;
    if (a[2] === "$=" && !v.endsWith(soll)) return false;
    if (a[2] === "^=" && !v.startsWith(soll)) return false;
  }
  return true;
}
/** Coupe `sel` sur `trenner` (une expression d'UN caractère) hors guillemets, crochets et parenthèses. */
function schneiden(sel, trenner) {
  const out = []; let tiefe = 0, cur = "", q = null;
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i];
    if (q) { cur += ch; if (ch === "\\") { cur += sel[++i] || ""; continue; } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === "[" || ch === "(") tiefe++;
    if (ch === "]" || ch === ")") tiefe--;
    if (tiefe === 0 && trenner.test(ch)) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}
const teilen = (sel) => schneiden(sel, /,/);
export function passt(el, sel) {
  return teilen(String(sel)).some((s) => {
    const kette = schneiden(s, /\s/);
    if (kette.length === 1) return einfachPasst(el, s);
    // descendance simple « A B »
    if (!einfachPasst(el, kette[kette.length - 1])) return false;
    let e = el.parentElement;
    for (let i = kette.length - 2; i >= 0; i--) { while (e && !einfachPasst(e, kette[i])) e = e.parentElement; if (!e) return false; e = e.parentElement; }
    return true;
  });
}

// ------------------------------------------------------------
//  LA SCÈNE : l'écran d'un compte
// ------------------------------------------------------------
/**
 * Une scène = { haus, maApp, profilwahl, formular, laedt, jeton, menue:[vues],
 *   anker: { nom: [{ text, wert, sichtbar, aus, titel, attrs, onClick(szene, page) }] },
 *   jw: { nom: { optionen: [{ wert, text, gesperrt }], wert } },
 *   navigation(pfad) → true|false, projekt, apikey }
 * Le banc la modifie entre deux gestes pour mimer ce que l'app ferait.
 */
export function neueSzene(s = {}) {
  return {
    haus: true, maApp: false, profilwahl: false, tiles: 0, formular: false, laedt: false, jeton: true, warteschlange: false,
    menue: [], anker: {}, jw: {}, navigation: () => true, projekt: "https://abcdefgh.supabase.co", apikey: "publishable-doublure",
    toasts: [], refusAnker: null, blattOffen: null, inFlight: 0, ...s,
  };
}

/**
 * Un enfant d'ancre, décrit comme une ancre ({ anker, tag, text, attrs,
 * value, kinder, onClick, onFill, onWahl… }). RÉCURSIF depuis le 05.11.2026 :
 * une carte du jour d'un Kasten porte des lignes, qui portent des champs.
 */
function kindBauen(k) {
  return new Elt(k.tag || "button", {
    attrs: { ...(k.anker ? { "data-anker": k.anker } : {}), ...(k.attrs || {}), ...(k.titel ? { title: k.titel } : {}) },
    klassen: k.klassen || [], text: k.text || "", sichtbar: k.sichtbar !== false, disabled: !!k.aus,
    value: k.value, onClick: k.onClick || null, onFill: k.onFill || null, onWahl: k.onWahl || null, stil: k.stil || {},
    kinder: (k.kinder || []).map(kindBauen),
  });
}

/** Le document d'une scène, reconstruit à chaque lecture (l'app « re-rend »). */
function dokumentBauen(szene, page) {
  const body = new Elt("body");
  if (szene.haus) body.anfuegen(new Elt("nav", { klassen: ["side-nav"], kinder: (szene.menue || []).map((v) => new Elt("button", { attrs: { "data-view": v, "data-anker": `menue-eintrag-${v}` }, sichtbar: false })) }));
  if (szene.maApp) body.anfuegen(new Elt("div", { klassen: ["maapp"] }));
  if (szene.profilwahl) {
    body.anfuegen(new Elt("h1", { klassen: ["pw-h1"], text: "Profil wählen" }));
    for (let i = 0; i < szene.tiles; i++) body.anfuegen(new Elt("button", { klassen: ["pw-tile"], text: `Profil ${i}`, onClick: (sz) => { sz.profilwahl = false; sz.haus = true; } }));
  }
  if (szene.formular) body.anfuegen(new Elt("form", { kinder: [new Elt("input", { attrs: { type: "email" } }), new Elt("input", { attrs: { type: "password" } })] }));
  if (szene.laedt) body.anfuegen(new Elt("div", { attrs: { id: "boot0" } }));
  if (szene.warteschlange) body.anfuegen(new Elt("div", { klassen: ["off-leiste"] }));
  // Une fenêtre par-dessus l'écran. `szene.modal` est son titre ; sous la
  // forme { titel, frage, mitX } elle porte aussi sa boîte de question et son
  // « × » de fermeture, pour que la fermeture se joue comme dans l'app
  // (`.frage-box` ne se ferme pas, son « × » annulerait la demande).
  if (szene.modal) {
    const m = typeof szene.modal === "string" ? { titel: szene.modal, frage: false, mitX: false } : szene.modal;
    const kopf = new Elt("div", { klassen: ["modal-h"], kinder: [new Elt("b", { text: m.titel || "" })], text: "" });
    if (m.mitX) {
      kopf.anfuegen(new Elt("button", {
        klassen: ["m-x"], text: "×",
        onClick: (sz) => { if (m.schliesst !== false) sz.modal = null; },
      }));
    }
    const innen = new Elt("div", { klassen: m.frage ? ["modal", "frage-box"] : ["modal"], kinder: [kopf] });
    // 15.10.2026 · LA BOÎTE DE QUESTION COMPLÈTE. Elle n'avait que son titre,
    // donc la doublure savait montrer une question mais pas la laisser
    // RÉPONDRE — et `bestaetigen` (spielen.mjs) exige le mot demandé et le
    // bouton principal. Un bac à sable qui ouvre une question sans donner de
    // quoi y répondre apprend au joueur à la refermer, ce que l'app interdit
    // (`seite.mjs:842` : son « × » ANNULE la demande).
    if (m.frage) {
      if (m.wort) {
        innen.anfuegen(new Elt("div", { klassen: ["frage-lbl"], kinder: [new Elt("b", { text: m.wort })] }));
        innen.anfuegen(new Elt("input", { klassen: ["frage-voll"], attrs: { placeholder: m.wort }, value: "" }));
      }
      innen.anfuegen(new Elt("div", {
        klassen: ["m-actions"],
        kinder: [new Elt("button", {
          klassen: ["btn-prim"], text: m.knopf || "Ja", disabled: !!m.knopfAus, attrs: m.knopfTitel ? { title: m.knopfTitel } : {},
          onClick: (sz) => { if (typeof m.antwort === "function") m.antwort(sz); else sz.modal = null; },
        })],
      }));
    }
    body.anfuegen(new Elt("div", { klassen: ["modal-bg"], kinder: [innen] }));
  }
  for (const [name, els] of Object.entries(szene.anker || {})) {
    for (const d of els) {
      const el = new Elt(d.tag || "button", {
        attrs: { "data-anker": name, ...(d.attrs || {}), ...(d.wert != null ? { "data-wert": d.wert } : {}), ...(d.titel ? { title: d.titel } : {}) },
        klassen: d.klassen || [], text: d.text || "", sichtbar: d.sichtbar !== false, disabled: !!d.aus,
        value: d.value, onClick: d.onClick || null, stil: d.stil || {},
        // LES ENFANTS, parce qu'une ancre de porte est souvent un CONTENEUR
        // dont le geste est un enfant (`assistent.reiter` est un `nav`,
        // AssistentFrage.jsx:600-603). Chaque enfant se décrit comme une
        // ancre : { anker, tag, text, stil, attrs… }.
        kinder: (d.kinder || []).map(kindBauen),
        onFill: d.onFill || null, onWahl: d.onWahl || null,
      });
      body.anfuegen(el);
    }
  }
  for (const [name, w] of Object.entries(szene.jw || {})) {
    const gewaehlt = (w.optionen || []).find((o) => o.wert === w.wert);
    const knopf = new Elt("button", {
      attrs: { "data-anker": name, "aria-haspopup": "listbox", "aria-expanded": szene.blattOffen === name ? "true" : "false" },
      klassen: ["jw-knopf"], disabled: !!w.aus,
      kinder: [new Elt("span", { klassen: ["jw-wert"], text: gewaehlt ? gewaehlt.text : "— wählen —" })],
      onClick: (sz) => { sz.blattOffen = sz.blattOffen === name ? null : name; },
    });
    body.anfuegen(new Elt("div", { klassen: ["jw"], kinder: [knopf] }));
    if (szene.blattOffen === name) {
      body.anfuegen(new Elt("div", {
        klassen: ["jw-blatt"], attrs: { role: "listbox", "data-anker": `${name}.blatt` },
        kinder: (w.optionen || []).map((o) => new Elt("button", {
          attrs: { role: "option", "data-wert": o.wert, "aria-selected": String(o.wert === w.wert) }, klassen: ["jw-zeile"], disabled: !!o.gesperrt,
          kinder: [new Elt("span", { klassen: ["jw-zeile-t"], text: o.text })],
          onClick: (sz) => { sz.jw[name].wert = o.wert; sz.blattOffen = null; },
        })),
      }));
    }
  }
  for (const t of szene.toastsJetzt || []) body.anfuegen(new Elt("div", { attrs: { "data-testid": "toast", "data-typ": t.typ }, text: t.text }));
  if (szene.refusAnker) body.anfuegen(new Elt("span", { attrs: { "data-anker": szene.refusAnker.anker }, text: szene.refusAnker.text }));
  const html = new Elt("html", { kinder: [new Elt("head", { kinder: [new Elt("script", { attrs: { type: "module", src: `${page.origin}/assets/index-DOUBLURE.js` } })] }), body] });
  return {
    documentElement: html, body,
    querySelectorAll: (sel) => html.querySelectorAll(sel),
    querySelector: (sel) => html.querySelector(sel),
    pwAlle: (sel) => html.pwAlle(sel),
    addEventListener: () => {},
    createElement: (t) => new Elt(t),
  };
}

// ------------------------------------------------------------
//  LA PAGE, LE LOCALISATEUR, LE CONTEXTE, LE NAVIGATEUR
// ------------------------------------------------------------
export class FakePage {
  constructor(context, szene) {
    this.context_ = context;
    this.szene = szene;
    this.journal = context.journal;
    this.origin = context.origin;
    this.pfad = "/";
    this.vmCtx = null;
    this.keyboard = { press: async (k) => { this.journal.push({ konto: context.konto, tat: "taste", k }); this.praesenz(); } };
  }
  context() { return this.context_; }
  url() { return `${this.origin}${this.pfad}`; }

  /** Un document neuf : les scripts d'init y sont joués par leur texte. */
  neuesDokument() {
    const page = this;
    const store = new Map();
    const session = new Map();
    if (this.szene.jeton) store.set("sb-abcdefgh-auth-token", JSON.stringify({ access_token: "jeton-doublure", refresh_token: "r", expires_at: 4102444800 }));
    const fenster = new EventTarget();
    const sandbox = {
      Date, Error, String, Number, Math, JSON, Object, Array, Set, Map, Promise, RegExp, Event, EventTarget, console,
      setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0,
      MutationObserver: class { observe() {} },
      // Le curseur est le test fiable d'un geste quand la balise ne dit rien
      // (une case du raster est un `div` à curseur pointeur) : la doublure le
      // rend depuis `stil`, et « auto » par défaut.
      getComputedStyle: (e) => ({ cursor: (e && e.stil && e.stil.cursor) || "auto" }),
      PopStateEvent: class extends Event { constructor(t, i) { super(t); this.state = i && i.state; } },
      localStorage: { get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null, getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
      sessionStorage: { getItem: (k) => (session.has(k) ? session.get(k) : null), setItem: (k, v) => session.set(k, String(v)) },
    };
    Object.defineProperty(sandbox, "document", { get: () => dokumentBauen(page.szene, page) });
    sandbox.__JOSAN_WELT__ = Object.freeze({ umgebung: "staging", projekt: this.szene.projekt });
    sandbox.location = { get pathname() { return page.pfad; }, get search() { return ""; }, get href() { return page.url(); } };
    sandbox.history = { pushState: (_s, _t, url) => { page.pfad = String(url).split("?")[0]; }, replaceState: (_s, _t, url) => { page.pfad = String(url).split("?")[0]; } };
    // 15.10.2026 · WEBCRYPTO DANS LE BAC À SABLE. Le joueur pose un témoin
    // `crypto.subtle` à l'arrivée (méthode de D1 : « une garde désarmée passe
    // aussi bien qu'une garde qui tient »), et la doublure répondait NON — elle
    // prétendait donc être un navigateur sans WebCrypto, ce qu'aucun navigateur
    // du jeu n'est. Un bac à sable qui mentirait ainsi apprendrait au joueur à
    // se méfier d'un monde sain. Elle porte donc le même objet que Chrome, et
    // c'est le `crypto` de Node qui le lui prête.
    sandbox.crypto = globalThis.crypto;
    this.vmCtx = vm.createContext(sandbox);
    vm.runInContext("var window = this; var self = this;", this.vmCtx);
    // Les écouteurs posés sur window par l'app : la doublure retient le pointerdown (la présence).
    this.vmCtx.addEventListener = (t, f) => fenster.addEventListener(t, f);
    this.vmCtx.dispatchEvent = (ev) => {
      if (ev && ev.type === "pointerdown") this.praesenz();
      if (ev && ev.type === "popstate") {
        // L'app relit l'adresse ; un refus garde l'écran courant (la doublure dit lequel).
        const ok = this.szene.navigation(this.pfad);
        if (!ok) {
          this.szene.toastsJetzt = [{ typ: "err", text: "Nicht freigegeben" }];
          if (Array.isArray(this.vmCtx.__rzToasts)) this.vmCtx.__rzToasts.push({ typ: "err", text: "Nicht freigegeben" });
          this.pfad = this.vorher || "/";
        }
      }
      return fenster.dispatchEvent(ev);
    };
    for (const s of this.context_.initScripts) vm.runInContext(s, this.vmCtx);
  }

  praesenz() { this.journal.push({ konto: this.context_.konto, tat: "praesenz" }); }

  // LE PLANTAGE (journal du 26.11) : une scène `absturz: true` fait planter la
  // page au chargement, comme Chrome sous ERR_INSUFFICIENT_RESOURCES ; la page
  // morte lève « Target crashed » à chaque évaluation, et l'événement « crash »
  // part une fois.
  on(ev, f) { (this.hoerer = this.hoerer || {})[ev] = ((this.hoerer || {})[ev] || []).concat(f); }
  isClosed() { return !!this.tot; }
  abstuerzen() { if (this.tot) return; this.tot = true; for (const f of ((this.hoerer || {}).crash || [])) f(this); }

  async goto(url) {
    if (this.szene.absturz) { this.abstuerzen(); throw new Error("page.goto: Page crashed"); }
    this.pfad = new URL(url).pathname;
    // Une adresse n'est pas un droit : l'app rabat sur l'écran courant et
    // montre un toast (App.jsx, `go`). La doublure fait de même.
    if (this.pfad !== "/" && !this.szene.navigation(this.pfad)) {
      this.szene.toastsJetzt = [{ typ: "err", text: "Nicht freigegeben" }];
      this.pfad = this.szene.rabattAuf || "/plan/kw48-2026";
    }
    this.journal.push({ konto: this.context_.konto, tat: "goto", pfad: this.pfad });
    this.neuesDokument();
    this.context_.feuern("request", { url: () => `${this.szene.projekt}/rest/v1/app_state?select=*`, method: () => "GET", headers: () => ({ apikey: this.szene.apikey }) });
  }

  async evaluate(fn, arg) {
    if (this.tot) throw new Error("page.evaluate: Target crashed");
    if (!this.vmCtx) this.neuesDokument();
    if (typeof fn === "string") return vm.runInContext(fn, this.vmCtx);
    this.vorher = this.pfad;
    this.vmCtx.__arg = arg;
    const r = vm.runInContext(`(${fn.toString()})(__arg)`, this.vmCtx);
    return r && typeof r.then === "function" ? await r : JSON.parse(JSON.stringify(r === undefined ? null : r));
  }

  locator(sel) { return new FakeLocator(this, sel); }
}

export class FakeLocator {
  constructor(page, sel, index = null, wurzel = null, hatText = null) { this.page = page; this.sel = sel; this.index = index; this.wurzel = wurzel; this.hatText = hatText; }
  elemente() {
    if (!this.page.vmCtx) this.page.neuesDokument();
    const doc = vm.runInContext("document", this.page.vmCtx);
    // le moteur élargi de Playwright (`:has-text`), pas l'API du DOM
    let basis = this.wurzel ? this.wurzel.elemente().slice(0, 1).flatMap((w) => w.pwAlle(this.sel)) : doc.pwAlle(this.sel);
    if (this.hatText) basis = basis.filter((e) => String(e.textContent || "").includes(this.hatText));
    return this.index === null ? basis : basis.slice(this.index, this.index + 1);
  }
  /** `locator.filter({ hasText })` de Playwright, pour une chaîne. */
  filter({ hasText = null } = {}) { return new FakeLocator(this.page, this.sel, null, this.wurzel, hasText); }
  first() { return new FakeLocator(this.page, this.sel, 0, this.wurzel, this.hatText); }
  nth(i) { return new FakeLocator(this.page, this.sel, i, this.wurzel, this.hatText); }
  locator(sub) { return new FakeLocator(this.page, sub, null, this); }
  async count() { return this.elemente().length; }
  async waitFor({ state = "visible" } = {}) {
    const e = this.elemente()[0];
    if (!e || (state === "visible" && !e.sichtbarIm())) throw new Error(`doublure : ${this.sel} absent (${state})`);
  }
  async isVisible() { const e = this.elemente()[0]; return !!e && e.sichtbarIm(); }
  async isDisabled() { const e = this.elemente()[0]; return !!e && (!!e.disabled || e.getAttribute("aria-disabled") === "true"); }
  async getAttribute(n) { const e = this.elemente()[0]; return e ? e.getAttribute(n) : null; }
  async evaluate(fn) {
    const e = this.elemente()[0];
    if (!e) throw new Error(`doublure : ${this.sel} absent`);
    this.page.vmCtx.__el = e;
    return JSON.parse(JSON.stringify(vm.runInContext(`(${fn.toString()})(__el)`, this.page.vmCtx) ?? null));
  }
  async evaluateAll(fn, arg) {
    this.page.vmCtx.__els = this.elemente();
    this.page.vmCtx.__arg = arg;
    return JSON.parse(JSON.stringify(vm.runInContext(`(${fn.toString()})(__els, __arg)`, this.page.vmCtx) ?? null));
  }
  tat(art, extra = {}) {
    const e = this.elemente()[0];
    if (!e) throw new Error(`doublure : ${art} sur ${this.sel} absent`);
    if (!e.sichtbarIm()) throw new Error(`doublure : ${art} sur ${this.sel} invisible`);
    this.page.journal.push({ konto: this.page.context_.konto, tat: art, anker: e.getAttribute("data-anker") || this.sel, ...extra });
    this.page.praesenz();
    return e;
  }
  async click() { const e = this.tat("click"); if (e.onClick && !e.disabled) e.onClick(this.page.szene, this.page); }
  async dblclick() { const e = this.tat("dblclick"); if (e.onClick && !e.disabled) { e.onClick(this.page.szene, this.page); e.onClick(this.page.szene, this.page); } }
  async fill(v) { const e = this.tat("fill", { wert: v }); e.value = v; const a = e.getAttribute("data-anker"); if (a && this.page.szene.felder) this.page.szene.felder[a] = v; if (typeof e.onFill === "function") e.onFill(this.page.szene, v, this.page); }
  async blur() { this.page.journal.push({ konto: this.page.context_.konto, tat: "blur", anker: this.sel }); }
  async selectOption({ index }) { const e = this.tat("select", { index }); if (typeof e.onWahl === "function") e.onWahl(this.page.szene, index, this.page); }
}

export class FakeContext {
  constructor(browser, konto, state) {
    this.browser = browser;
    this.konto = konto;
    this.state = state;
    this.origin = browser.origin;
    this.journal = browser.journal;
    this.initScripts = [];
    this.routen = [];
    this.hoerer = {};
    this.szene = browser.szenen[konto] || neueSzene();
    browser.szenen[konto] = this.szene;
    this.seiten = [];
    this.geschlossen = false;
    const ctx = this;
    this.tracing = {
      start: async () => { ctx.journal.push({ konto, tat: "trace-start" }); },
      startChunk: async () => { ctx.journal.push({ konto, tat: "trace-chunk" }); },
      stopChunk: async (o = {}) => { ctx.journal.push({ konto, tat: "trace-stop", path: o.path || null }); },
    };
  }
  async addInitScript(s) { this.initScripts.push(typeof s === "function" ? `(${s.toString()})()` : String(s)); }
  /** La garde réseau du jeu à blanc : on retient le filtre et son gardien. */
  async route(filtre, gardien) { this.routen.push({ filtre, gardien }); }
  /**
   * Joue une requête à travers les gardes posées, comme le ferait le
   * navigateur. Rend "continue", "abort" ou "sans-garde", et fait comme le
   * vrai : une requête servie FINIT (`requestfinished`), une requête
   * abandonnée ÉCHOUE (`requestfailed`). C'est par là que le joueur mesure ce
   * qui est sorti malgré la garde.
   */
  async anfrageSpielen(methode, url) {
    const u = new URL(url);
    const anfrage = { url: () => url, method: () => methode, headers: () => ({}) };
    let aus = null;
    for (const { filtre, gardien } of this.routen) {
      const passt = typeof filtre === "function" ? filtre(u)
        : String(filtre) === "**/*" ? true
          : String(url).includes(String(filtre));
      if (!passt) continue;
      await gardien({
        request: () => anfrage,
        continue: async () => { aus = "continue"; },
        abort: async () => { aus = "abort"; },
      });
      if (aus) break;
    }
    const sortie = aus || "sans-garde";
    this.feuern(sortie === "abort" ? "requestfailed" : "requestfinished", anfrage);
    return sortie;
  }
  on(ev, f) { (this.hoerer[ev] = this.hoerer[ev] || []).push(f); }
  feuern(ev, x) { for (const f of this.hoerer[ev] || []) f(x); }
  async newPage() { const p = new FakePage(this, this.szene); this.seiten.push(p); return p; }
  pages() { return this.seiten; }
  async storageState() {
    const ls = this.szene.jeton ? [{ name: "sb-abcdefgh-auth-token", value: JSON.stringify({ access_token: "jeton-doublure", refresh_token: "r2", expires_at: 4102444800 }) }] : [];
    return { konto: this.konto, cookies: [], origins: [{ origin: this.origin, localStorage: ls }] };
  }
  async setStorageState(s) { this.state = s; }
  async grantPermissions() {}
  async close() { this.geschlossen = true; this.journal.push({ konto: this.konto, tat: "close" }); }
}

export class FakeBrowser {
  constructor({ origin = "http://lauf4.staging.localhost:4609", szenen = {} } = {}) {
    this.origin = origin;
    this.szenen = szenen;
    this.journal = [];
    this.kontexte = [];
  }
  async newContext({ storageState, ...opts } = {}) {
    // Un contexte SANS état part anonyme, et c'est le cas réel de la
    // connexion (anmelden.mjs) : elle ouvre justement la session qui manque.
    // Un état PRÉSENT mais sans compte, lui, reste une faute : c'est le
    // joueur qui se tromperait de dossier d'états.
    const konto = storageState === undefined ? "(sans session)" : storageState && storageState.konto;
    if (!konto) throw new Error("doublure : état sans compte");
    const c = new FakeContext(this, konto, storageState);
    c.opts = opts;                        // le banc y lit serviceWorkers « block »
    this.kontexte.push(c);
    this.journal.push({ konto, tat: "newContext" });
    return c;
  }
  offen() { return this.kontexte.filter((c) => !c.geschlossen).map((c) => c.konto); }
}

/** Un état de session de doublure pour un compte (avec ou sans session). */
export function fakeState(konto, { origin = "http://lauf4.staging.localhost:4609", mitSitzung = true } = {}) {
  return {
    konto, cookies: [],
    origins: [{ origin, localStorage: mitSitzung ? [{ name: "sb-abcdefgh-auth-token", value: JSON.stringify({ access_token: "jeton-doublure", refresh_token: "r", expires_at: 4102444800 }) }] : [] }],
  };
}

/** Le système de fichiers des états, en mémoire. */
export function fakeStateFs(states) {
  const geschrieben = [];
  return {
    geschrieben,
    existiert: (p) => Object.keys(states).some((k) => p.endsWith(`${k}.json`)),
    lesen: (p) => JSON.stringify(states[Object.keys(states).find((k) => p.endsWith(`${k}.json`))]),
    stateSchreiben: (pfad, state) => { const lebt = (state.origins || []).some((o) => (o.localStorage || []).length); if (lebt) geschrieben.push(pfad); return { geschrieben: lebt, grund: lebt ? "ok" : "sans session" }; },
  };
}

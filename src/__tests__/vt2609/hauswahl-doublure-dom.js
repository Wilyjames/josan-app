// ============================================================
//  LA DOUBLURE DOM DES DEUX FORMES DE LISTE DE CHOIX — l'atelier du banc
//  de `scripts/v10/schirm/proben/_hauswahl.mjs` (LAUF 3, 08.10.2026).
//
//  POURQUOI UNE DOUBLURE, ET PAS UN NAVIGATEUR. Le sélecteur de la maison
//  décide : quelle FORME est cet élément, quelle option correspond, et ce
//  qu'il refuse. Tout cela est pur, et une loi pure se juge au banc
//  ([[banc-nest-pas-navigateur]]). Le navigateur, lui, ne dirait rien de
//  plus sur la décision, et il dirait beaucoup sur l'état du staging.
//
//  CE QU'ELLE IMITE, ET RIEN DE PLUS : les sélecteurs que le module ÉCRIT
//  LUI-MÊME (`[data-anker="…"]`, `[data-testid="…"]`, `#id`, `select`,
//  `.jw-knopf`, `[role="option"]`, `.jw-wert`, `.jw-zeile-t`,
//  `.jw-leer-text`, `optgroup`, et un chemin `body > tag:nth-of-type(n)`),
//  la famille `HTMLSelectElement.prototype.value`, `elementFromPoint`, et un
//  `page` qui exécute la fonction du module avec ces globales posées.
//
//  LA DOUBLURE N'EST PAS UNE COMPLAISANCE. Les deux formes se comportent
//  comme l'app : un `<select>` porte ses options tout le temps ; une
//  JosanWahl ne crée les lignes de sa feuille QU'À L'OUVERTURE, pose la
//  feuille dans `body` (clause 511) et non sous son bouton, et lui donne
//  `data-anker="<ancre>.blatt"`. Un banc qui laisserait les options d'une
//  hauswahl visibles feuille fermée rendrait vert exactement le défaut du
//  08.10.
// ============================================================

let zaehler = 0;

class Elt {
  constructor(tag, attrs = {}) {
    this.tagName = String(tag).toUpperCase();
    this.attrs = { ...attrs };
    this.children = [];
    this.parentElement = null;
    this.eigenText = "";
    this.disabled = !!attrs.disabled;
    this.boite = { left: 10, top: 10, width: 200, height: 44 };
    this.getroffen = [];
    this.id = attrs.id || "";
    delete this.attrs.disabled;
    this._nr = ++zaehler;
  }

  get classList() {
    const liste = String(this.attrs.class || "").split(/\s+/).filter(Boolean);
    return {
      contains: (c) => liste.includes(c),
      add: (c) => { if (!liste.includes(c)) this.attrs.class = [...liste, c].join(" "); },
      remove: (c) => { this.attrs.class = liste.filter((x) => x !== c).join(" "); },
    };
  }

  get className() { return this.attrs.class || ""; }

  getAttribute(nom) {
    if (nom === "id") return this.id || null;
    const v = this.attrs[nom];
    return v === undefined ? null : String(v);
  }

  setAttribute(nom, v) { if (nom === "id") this.id = String(v); else this.attrs[nom] = String(v); }

  anfuegen(...kinder) {
    for (const k of kinder) { k.parentElement = this; this.children.push(k); }
    return this;
  }

  entfernen() {
    if (!this.parentElement) return;
    this.parentElement.children = this.parentElement.children.filter((x) => x !== this);
    this.parentElement = null;
  }

  get textContent() {
    return this.eigenText + this.children.map((k) => k.textContent).join("");
  }

  set textContent(t) { this.children = []; this.eigenText = String(t); }

  nachkommen() {
    const aus = [];
    for (const k of this.children) { aus.push(k); aus.push(...k.nachkommen()); }
    return aus;
  }

  contains(e) { return e === this || this.nachkommen().includes(e); }

  matches(sel) { return passt(this, sel); }

  querySelectorAll(sel) { return this.nachkommen().filter((e) => passt(e, sel)); }

  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }

  getBoundingClientRect() {
    const b = this.boite;
    return { left: b.left, top: b.top, width: b.width, height: b.height, right: b.left + b.width, bottom: b.top + b.height };
  }

  scrollIntoView() { this.getroffen.push("scrollIntoView"); }

  focus() { this.getroffen.push("focus"); }

  blur() { this.getroffen.push("blur"); }

  dispatchEvent(ev) { this.getroffen.push("event:" + ev.type); return true; }

  click() { this.getroffen.push("click"); if (typeof this.aufKlick === "function" && !this.disabled) this.aufKlick(this); }
}

// ------------------------------------------------------------
//  LE MOTEUR DE SÉLECTEURS — seulement les formes que le module écrit.
// ------------------------------------------------------------
const einfachPasst = (e, teil) => {
  const re = /^([a-zA-Z*]*)((?:[#.][^#.[:]+|\[[^\]]+\]|:nth-of-type\(\d+\))*)$/;
  const m = teil.match(re);
  if (!m) throw new Error(`doublure : sélecteur « ${teil} » hors du périmètre imité`);
  const [, tag, rest] = m;
  if (tag && tag !== "*" && e.tagName !== tag.toUpperCase()) return false;
  const stuecke = rest.match(/[#.][^#.[:]+|\[[^\]]+\]|:nth-of-type\(\d+\)/g) || [];
  for (const s of stuecke) {
    if (s.startsWith("#")) {
      if (e.id !== s.slice(1).replace(/\\(.)/g, "$1")) return false;
    } else if (s.startsWith(".")) {
      if (!e.classList.contains(s.slice(1).replace(/\\(.)/g, "$1"))) return false;
    } else if (s.startsWith(":nth-of-type(")) {
      const nr = Number(s.match(/\((\d+)\)/)[1]);
      if (!e.parentElement) return false;
      const gleiche = e.parentElement.children.filter((x) => x.tagName === e.tagName);
      if (gleiche.indexOf(e) + 1 !== nr) return false;
    } else {
      const a = s.slice(1, -1).match(/^([^=]+)(?:=["']?([^"']*)["']?)?$/);
      if (!a) return false;
      const wert = e.getAttribute(a[1]);
      if (a[2] === undefined) { if (wert === null) return false; }
      else if (wert !== a[2].replace(/\\(.)/g, "$1")) return false;
    }
  }
  return true;
};

/** `passt(e, sel)` : virgules, chaînes `A > B`, et descendance `A B`. */
export function passt(e, sel) {
  for (const alt of String(sel).split(",").map((x) => x.trim()).filter(Boolean)) {
    if (altPasst(e, alt)) return true;
  }
  return false;
}

function altPasst(e, alt) {
  // Les bouts, de droite à gauche, avec le combinateur qui les relie.
  const bouts = alt.split(/\s*>\s*/).map((x) => x.trim()).filter(Boolean);
  // Chaque bout peut encore porter des espaces (descendance) : on les étale.
  const kette = [];
  for (let i = 0; i < bouts.length; i++) {
    const teile = bouts[i].split(/\s+/).filter(Boolean);
    for (let j = 0; j < teile.length; j++) {
      kette.push({ teil: teile[j], direkt: i > 0 && j === 0 });
    }
  }
  let e2 = e;
  for (let i = kette.length - 1; i >= 0; i--) {
    const { teil, direkt } = kette[i];
    if (teil === "body") {
      // la racine imitée s'appelle BODY
      if (i === 0) { if (!e2 || e2.tagName !== "BODY") return false; continue; }
      return false;
    }
    if (i === kette.length - 1) {
      if (!e2 || !einfachPasst(e2, teil)) return false;
      e2 = e2.parentElement;
      continue;
    }
    if (direkt) {
      if (!e2 || !einfachPasst(e2, teil)) return false;
      e2 = e2.parentElement;
    } else {
      let p = e2;
      while (p && !einfachPasst(p, teil)) p = p.parentElement;
      if (!p) return false;
      e2 = p.parentElement;
    }
  }
  return true;
}

// ------------------------------------------------------------
//  LES DEUX FORMES.
// ------------------------------------------------------------

/** Un `<select>` natif : ses options vivent dans le DOM en permanence, et sa
 *  valeur se pose par le setter du prototype (ce que font les sondes). */
export function nativSelect({ anker, optionen, wert = "", disabled = false, multiple = false, gruppen = 0, id = "" } = {}) {
  const s = new Elt("select", { "data-anker": anker, disabled, id });
  s.multiple = multiple;
  s._wert = wert;
  s.optionsListe = optionen.map((o) => {
    const e = new Elt("option", { value: o.wert, disabled: !!o.gesperrt });
    e.eigenText = o.text;
    e.value = o.wert;
    // `HTMLOptionElement.text` existe dans un vrai DOM, et les sondes le
    // lisent plus souvent que `textContent` : une doublure qui ne l aurait pas
    // rendrait vert un code qui lit "" partout.
    Object.defineProperty(e, 'text', { get() { return e.textContent; }, configurable: true });
    return e;
  });
  s.anfuegen(...s.optionsListe);
  for (let i = 0; i < gruppen; i++) s.anfuegen(new Elt("optgroup"));
  Object.defineProperty(s, "options", { get() { return s.optionsListe; } });
  Object.defineProperty(s, "selectedIndex", { get() { return s.optionsListe.findIndex((o) => o.value === s._wert); } });
  Object.defineProperty(s, "value", {
    get() { return s._wert; },
    set(v) { s._wert = String(v); },
    configurable: true,
  });
  return s;
}

/** Une JosanWahl : enveloppe `.jw`, bouton `.jw-knopf` qui porte l'ancre, et
 *  une feuille qui NAÎT au clic, dans `body`, avec `data-anker="<ancre>.blatt"`.
 *  Exactement ce que fait le composant — options absentes feuille fermée. */
export function hauswahl({ anker, testid, optionen, wert = "", platzhalter = "— wählen —", disabled = false, ohneAnker = false, ariaControls = null } = {}) {
  const hülle = new Elt("div", { class: "jw" });
  const knopf = new Elt("button", {
    class: "jw-knopf", disabled,
    "data-anker": ohneAnker ? undefined : anker,
    "data-testid": testid,
    "aria-haspopup": "listbox", "aria-expanded": "false",
  });
  if (ohneAnker) delete knopf.attrs["data-anker"];
  if (!testid) delete knopf.attrs["data-testid"];
  const gewaehlt = optionen.find((o) => o.wert === wert);
  const spanne = new Elt("span", { class: "jw-wert" + (gewaehlt ? "" : " jw-leer") });
  spanne.eigenText = gewaehlt ? gewaehlt.text : platzhalter;
  const pfeil = new Elt("span", { class: "jw-pfeil" });
  pfeil.eigenText = "▾";
  knopf.anfuegen(spanne, pfeil);
  hülle.anfuegen(knopf);
  knopf._optionen = optionen;
  knopf._spanne = spanne;
  knopf._ariaControls = ariaControls;
  knopf._anker = ohneAnker ? null : anker;
  knopf.aufKlick = () => {
    if (knopf.getAttribute("aria-expanded") === "true") { schliessenBlatt(knopf); return; }
    oeffnenBlatt(knopf);
  };
  return { hülle, knopf, spanne };
}

function oeffnenBlatt(knopf) {
  const blatt = new Elt("div", {
    class: "jw-blatt jw-schwebt", role: "listbox",
    "data-anker": knopf._anker ? knopf._anker + ".blatt" : undefined,
    id: knopf._ariaControls || "",
  });
  if (!knopf._anker) delete blatt.attrs["data-anker"];
  if (knopf._ariaControls) knopf.setAttribute("aria-controls", knopf._ariaControls);
  if (knopf._optionen.length === 0) {
    const p = new Elt("p", { class: "jw-leer-text" });
    p.eigenText = "Nichts zur Auswahl.";
    blatt.anfuegen(p);
  } else {
    knopf._optionen.forEach((o, i) => {
      const z = new Elt("button", { class: "jw-zeile", role: "option", disabled: !!o.gesperrt, "aria-selected": "false" });
      const t = new Elt("span", { class: "jw-zeile-t" });
      t.eigenText = o.text;
      z.anfuegen(t);
      z.boite = { left: 20, top: 100 + i * 44, width: 220, height: 44 };
      z.aufKlick = () => {
        knopf._spanne.eigenText = o.text;
        knopf._spanne.classList.remove("jw-leer");
        schliessenBlatt(knopf);
      };
      blatt.anfuegen(z);
    });
  }
  knopf.setAttribute("aria-expanded", "true");
  knopf._blatt = blatt;
  // Clause 511 : la feuille vit dans le CORPS, pas sous son bouton. Le corps
  // est celui de L'ATELIER de ce bouton, jamais un corps global : deux
  // ateliers dans le même fichier de banc poseraient sinon leurs feuilles au
  // même endroit, et le second rendrait vert ce que le premier a cassé.
  knopf._dok.body.anfuegen(blatt);
}

function schliessenBlatt(knopf) {
  if (knopf._blatt) knopf._blatt.entfernen();
  knopf._blatt = null;
  knopf.setAttribute("aria-expanded", "false");
  knopf.attrs["aria-controls"] = undefined;
  delete knopf.attrs["aria-controls"];
}

// ------------------------------------------------------------
//  LE `page` DU BANC — il exécute la fonction DU MODULE, avec ces globales.
// ------------------------------------------------------------

/** Monte un document imité dont `body` porte `kinder`, et rend
 *  `{ page, document, escapes }`. `escapes` compte les `keyboard.press`
 *  (une feuille refermée est un FAIT du contrat, pas un détail). */
export function atelier(kinder, { punktRendert = null } = {}) {
  const body = new Elt("body");
  body.anfuegen(...kinder);
  const dok = {
    body,
    querySelector: (s) => (passt(body, s) ? body : body.querySelector(s)),
    querySelectorAll: (s) => (passt(body, s) ? [body, ...body.querySelectorAll(s)] : body.querySelectorAll(s)),
    elementFromPoint: (x, y) => {
      if (punktRendert) return punktRendert(x, y, body);
      // Par défaut : la ligne dont la boîte contient le point — le cas sain.
      const tous = body.nachkommen();
      for (let i = tous.length - 1; i >= 0; i--) {
        const q = tous[i].getBoundingClientRect();
        if (x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) return tous[i];
      }
      return null;
    },
  };
  for (const k of body.nachkommen()) if (k.classList.contains("jw-knopf")) k._dok = dok;
  const escapes = [];
  const page = {
    async evaluate(fn, ...args) {
      const alt = {
        document: globalThis.document, window: globalThis.window,
        HTMLSelectElement: globalThis.HTMLSelectElement, Event: globalThis.Event,
        HTMLInputElement: globalThis.HTMLInputElement, HTMLTextAreaElement: globalThis.HTMLTextAreaElement,
        FocusEvent: globalThis.FocusEvent,
      };
      globalThis.document = dok;
      globalThis.window = { innerHeight: 900, innerWidth: 1280, getComputedStyle: () => ({ fontSize: "14px", fontFamily: "system-ui" }) };
      // Les trois prototypes que les sondes emploient. Chacun ECRIT la
      // valeur de l'element ; c'est l'evenement qui previent React.
      globalThis.HTMLSelectElement = class HTMLSelectElement {};
      globalThis.HTMLInputElement = class HTMLInputElement {};
      globalThis.HTMLTextAreaElement = class HTMLTextAreaElement {};
      for (const K of [globalThis.HTMLInputElement, globalThis.HTMLTextAreaElement]) {
        Object.defineProperty(K.prototype, "value", {
          set(v) { this._wert = String(v); }, get() { return this._wert; }, configurable: true,
        });
      }
      // Le setter du prototype, comme dans un navigateur : il écrit la valeur
      // de l'élément, et c'est l'événement `change` qui prévient React.
      Object.defineProperty(globalThis.HTMLSelectElement.prototype, "value", {
        set(v) { this._wert = String(v); }, get() { return this._wert; }, configurable: true,
      });
      globalThis.Event = class Event { constructor(type) { this.type = type; } };
      globalThis.FocusEvent = globalThis.Event;
      try { return await fn(...args); }
      finally { Object.assign(globalThis, alt); }
    },
    // 09.10.2026 (audit lot 9) : Échap NE REFERME RIEN ici, comme dans l'app.
    // JosanWahl n'écoute la touche que sur son bouton et sa feuille, et une
    // sonde qui ouvre par `element.click()` ne leur donne jamais le focus : la
    // touche part vers `body`. La doublure d'avant refermait toutes les
    // feuilles sur Échap, et rendait vert un module qui laissait la feuille
    // ouverte dans le vrai navigateur.
    keyboard: { press: async (k) => { escapes.push(k); } },
  };
  return { page, document: dok, body, escapes };
}

export { Elt };

// ============================================================
//  24.09.2026 — LA FENETRE DE CHARGEMENT DE LA SENTINELLE SE FERME PAR UN
//  VRAI GESTE, JAMAIS PAR UN `element.click()`.
//
//  CE QUE L APP FAIT, LU DANS LE CODE (jamais suppose) :
//   · `bewaffneLadewache` (src/lib/sentinelle.js l.86-96), armee a chaque
//     chargement par src/main.jsx l.151, ouvre une fenetre de huit secondes
//     (`LADEFENSTER_MS`, sentinelle.js l.78) ;
//   · elle se ferme au PREMIER `pointerdown` ou `keydown` qui atteint le
//     DOCUMENT en capture (sentinelle.js l.91-92, `{ once, capture }`) ;
//   · toute ecriture du storage dans cette fenetre (`sSet` appelle
//     `beobachteSchreiben`, src/lib/storage.js l.463) est inscrite au journal
//     sous « schreiben_beim_laden » (S1, sentinelle.js l.101-109).
//
//  LE DEFAUT DE L INSTRUMENT. Les recettes cliquent par `element.click()`
//  dans `page.evaluate` (mitarbeiter-1.mjs en porte seize, `klickText` de
//  gemeinsam.mjs l.796 aussi). Un tel clic ne dispatche ni pointerdown ni
//  keydown : sous l instrument, la fenetre ne se FERMAIT jamais, elle
//  EXPIRAIT. Tout ce que l instrument faisait ecrire dans ses huit premieres
//  secondes (le choix du profil de la page de garde, `assurerAdministrator`,
//  le premier `naviZu`, l envoi de la file) se lisait donc comme une app qui
//  ecrit sans qu on l ait touchee. Le journal de S1 (200 constats, sa borne)
//  mesurait pour une part inconnue la campagne, pas l app.
//
//  LE GESTE. Juste AVANT le premier acte de l instrument sur un document
//  neuf — jamais plus tot : ce que l app ecrit d elle-meme avant ce moment
//  reste un constat vrai, et c est exactement ce qu un humain aurait laisse
//  voir — un vrai geste de souris (`page.mouse.move`, `down`, `up`) sur un
//  point de FOND prouve inerte :
//   1. l element sous le point (`document.elementFromPoint`) est une surface
//      de fond CONNUE de la coquille (`.content`, `.main`, `.shell`,
//      `.maapp`, `.app-bg`, `.pw-root`, `.pw-bg1`, `.pw-bg2`, `#root`, body,
//      html) ;
//   2. ni lui ni AUCUN de ses ancetres n est interactif : ni balise
//      (button, a, input, select, textarea, label…), ni role, ni tabindex,
//      ni contenteditable, ni attribut on*, ni propriete on* qui a un CORPS
//      (React 19 pose un `onclick` vide sur `#root`, voir `leer`), ni
//      GESTIONNAIRE REACT (React 19 delegue a la racine : les gestionnaires
//      vivent dans les `__reactProps$*` des noeuds du chemin, on les lit
//      tous), ni voile ou modale (classe, aria-modal, calque fixe qui couvre
//      l ecran), ni curseur main ;
//   3. le point est dans la boite de client de l element (jamais sur une
//      barre de defilement : un clic sur sa piste FAIT defiler) et aucun
//      texte n est dessous (aucune selection posee) ;
//   4. aucune fenetre n est ouverte dans la page (modale, voile du tiroir,
//      panneau de la cloche) : un clic hors d elle la fermerait.
//  Aucun point sur : AUCUN clic, et la mesure le dit (`ladewache_offen`).
//
//  LES ECOUTEURS GLOBAUX DE L APP, VERIFIES (grep de `addEventListener` sur
//  pointerdown, pointerup, mousedown, mouseup, click, touchstart, touchend
//  dans src/, 24.09.2026 — trois lignes en tout) :
//   · sentinelle.js l.91 : celui qu on veut declencher, rien d autre ;
//   · NotificationBell.jsx l.48 : `pointerdown` en capture sur le document,
//     pose SEULEMENT quand la cloche est ouverte, il la ferme sur un clic hors
//     d elle — d ou le refus quand `.nbell-panel` est a l ecran ;
//   · legacy/App.jsx l.4834 : `mousemove`, `mouseup`, `touchmove` et
//     `touchend` sur window, poses seulement PENDANT le glisser de la poignee
//     de la mosaique (par son onMouseDown) : absents apres un chargement.
//  Le banc v10.ladewache-echter-geste ⑦ tient cette liste : un nouvel
//  ecouteur le fait rougir, et il faut alors reverifier le fond neutre.
//
//  LA GARDE DU GESTE (la course entre la recherche et le clic). Entre le
//  choix du point et l arrivee du geste, l ecran peut bouger. Une garde en
//  capture sur `window` (qui passe AVANT le document) relit la cible de
//  chaque evenement de CONFIANCE du geste : cible devenue interactive ou
//  voilee → l evenement est arrete et annule (la fenetre reste ouverte, et
//  la mesure le dit : mieux vaut un constat de trop qu une action de l app) ;
//  cible inerte → il passe, et le `mousedown` seul est annule (ni focus
//  deplace, ni selection). La garde se retire des la relecture ; filet :
//  quinze secondes.
//
//  UNE FOIS PAR DOCUMENT. La marque `window.__rzLadewache` dit que CE
//  document est deja ferme : les appels suivants (chaque `naviZu`) coutent
//  une lecture et ne cliquent plus. Un rechargement pose une fenetre neuve,
//  sans marque : le geste revient. Deux essais au plus par document.
//
//  LA MESURE. `o.mesure("ladewache_geschlossen", { x, y, ziel, … })` —
//  `ziel` = balise.classe de l element touche, jamais un identifiant de
//  session, jamais l adresse de la page. Les documents suivants de la meme
//  page portent `ladewache_geschlossen_2`, `_3`… ; l echec,
//  `ladewache_offen` avec son motif. `seit_navigation_ms` dit ou en etait
//  la fenetre (la Sentinelle s arme peu apres le debut de la navigation).
// ============================================================

/** CODE DE PAGE, serialise par `page.evaluate` : il ne reference RIEN du
 *  module (le banc le reconstruit depuis son texte pour le prouver).
 *  `auftrag.phase` : « suchen » (cherche le point et pose la garde),
 *  « pruefen » (retire la garde et dit ce qu elle a vu), « abbauen »
 *  (retire la garde sans rien conclure), « punkt » (juge un point donne,
 *  sans rien poser — lecture pour le banc et le diagnostic). */
export function ladewacheImFenster(auftrag) {
  const phase = auftrag && auftrag.phase;
  const W = window, D = document;
  const MARKE = "__rzLadewache", WACHE = "__rzLadewacheWache";
  // Les surfaces de fond de la coquille (legacy/App.jsx : `.app-bg` l.1892,
  // `.shell` l.3109, `.main` l.3264, `.content` l.3339, `.maapp` l.13677,
  // `.pw-root`/`.pw-bg1`/`.pw-bg2` l.2176-2177), dans l ordre ou on y cherche.
  const SCHALE = ["content", "main", "shell", "maapp", "app-bg", "pw-root", "pw-bg1", "pw-bg2"];
  const QUELLEN = [".content", ".maapp", ".pw-bg2", ".pw-bg1", ".pw-root", ".main", ".shell", ".app-bg", "#root"];
  const OFFEN_SEL = ".modal-bg, .modal, .datei-vorschau-bg, [role=dialog], [role=alertdialog], [aria-modal=true], dialog[open], .side-ov, .drp-ov, .nbell-panel";
  const TAGS = ["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA", "LABEL", "OPTION", "OPTGROUP", "SUMMARY", "DETAILS",
    "IFRAME", "VIDEO", "AUDIO", "CANVAS", "EMBED", "OBJECT", "DIALOG", "AREA", "MAP"];
  const ATTRIBUTE = ["onclick", "ondblclick", "onmousedown", "onmouseup", "onpointerdown", "onpointerup", "ontouchstart", "ontouchend"];
  const ROLLEN = /^(button|link|checkbox|radio|switch|tab|menuitem|menuitemcheckbox|menuitemradio|option|slider|spinbutton|textbox|combobox|searchbox|dialog|alertdialog|listbox|menu|menubar|tablist|tree|treeitem|gridcell|scrollbar)$/i;
  const HANDLER = /^on(Click|DoubleClick|ContextMenu|AuxClick|Mouse|Pointer|Touch|Focus|Blur|Drag|Drop)/;
  const VOILE = /(^|[\s_-])(modal|overlay|backdrop|voile|schleier|dialog|drawer|popover|popup|dropdown|lightbox|ov)([\s_-]|$)/i;
  // Les evenements que le geste fait naitre SUR l element vise. Ni
  // `mouseenter` ni `pointerenter` : ils sont rendus a chaque ANCETRE
  // traverse, React ne les ecoute pas (il suit mouseover/mouseout) et aucun
  // ecouteur de src/ ne les pose.
  const TYPEN = ["pointerover", "mouseover", "pointermove", "mousemove",
    "pointerdown", "mousedown", "pointerup", "mouseup", "click", "auxclick", "dblclick", "contextmenu"];
  const DRUCK = ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "auxclick", "dblclick", "contextmenu"];

  const klasse = (el) => {
    if (!el) return "";
    const c = el.className;
    if (typeof c === "string") return c.trim();
    return c && typeof c.baseVal === "string" ? c.baseVal.trim() : "";
  };
  const kurz = (el) => {
    if (!el) return null;
    const k = klasse(el).split(/\s+/).filter(Boolean).slice(0, 3).join(".");
    return (String(el.tagName || "?").toUpperCase() + (k ? "." + k : "")).slice(0, 80);
  };
  const hatKlasse = (el, k) => !!(el && el.classList && typeof el.classList.contains === "function" && el.classList.contains(k));
  const istSchale = (el) => !!el && (el === D.body || el === D.documentElement
    || (el.id === "root" && el.parentElement === D.body) || SCHALE.some((k) => hatKlasse(el, k)));
  const vw = () => (D.documentElement && D.documentElement.clientWidth) || W.innerWidth || 0;
  const vh = () => (D.documentElement && D.documentElement.clientHeight) || W.innerHeight || 0;
  const stil = (el) => { try { return W.getComputedStyle(el); } catch { return null; } };
  const seit = () => { try { return Math.round(W.performance.now()); } catch { return null; } };
  const reactProps = (el) => {
    try { for (const k of Object.keys(el)) if (k.indexOf("__reactProps$") === 0) return el[k]; } catch { /* aucun */ }
    return null;
  };
  // REACT 19 POSE UN `onclick` VIDE SUR SON CONTENEUR. `appendChildToContainer`
  // (node_modules/react-dom/cjs/react-dom-client.production.js l.8781-8784)
  // ecrit `onclick = noop` sur tout conteneur qui n est pas une racine
  // HERITEE (`_reactRootContainer` absent : c est le cas de `createRoot`,
  // src/main.jsx l.118) — donc sur `#root`, et sur `body` des qu un portail y
  // monte (DateiVorschau.jsx l.115). C est le correctif de Safari mobile
  // (react#11918) : une fonction sans corps, qui ne peut rien faire. Compter
  // chaque `onclick` comme un geste de l app aurait refuse TOUS les points de
  // la page. On ne compte donc que le gestionnaire qui a un corps.
  const leer = (fn) => {
    try {
      const s = Function.prototype.toString.call(fn).replace(/\s+/g, "");
      return /^function[\w$]*\(\)\{\}$/.test(s) || /^\(\)=>\{\}$/.test(s);
    } catch { return false; }
  };

  // Le chemin de l element jusqu a la racine : le premier noeud interactif
  // ou voile rend le motif du refus ; null = inerte.
  const warumNicht = (el) => {
    let n = el;
    for (let tiefe = 0; n && n.nodeType === 1 && tiefe < 80; n = n.parentElement, tiefe++) {
      const ga = (a) => (typeof n.getAttribute === "function" ? n.getAttribute(a) : null);
      const ha = (a) => (typeof n.hasAttribute === "function" ? n.hasAttribute(a) : ga(a) != null);
      const tag = String(n.tagName || "").toUpperCase();
      if (TAGS.includes(tag)) return `${kurz(n)} : balise interactive`;
      for (const a of ATTRIBUTE) {
        if (ha(a) || (typeof n[a] === "function" && !leer(n[a]))) return `${kurz(n)} : ${a}`;
      }
      if (ha("tabindex")) return `${kurz(n)} : tabindex`;
      const rolle = ga("role");
      if (rolle && ROLLEN.test(String(rolle).trim())) return `${kurz(n)} : role=${rolle}`;
      const ce = ga("contenteditable");
      if (n.isContentEditable === true || (ce != null && String(ce).toLowerCase() !== "false")) return `${kurz(n)} : contenteditable`;
      if (String(ga("aria-modal")) === "true") return `${kurz(n)} : aria-modal (voile ou modale)`;
      const schale = istSchale(n);
      if (!schale && VOILE.test(klasse(n))) return `${kurz(n)} : voile ou modale`;
      const p = reactProps(n);
      if (p) {
        const h = Object.keys(p).find((k) => HANDLER.test(k) && typeof p[k] === "function");
        if (h) return `${kurz(n)} : gestionnaire React ${h}`;
      }
      if (!schale) {
        const s = stil(n);
        if (s && s.position === "fixed") {
          const r = n.getBoundingClientRect();
          if (r && r.width * r.height >= 0.3 * vw() * vh()) return `${kurz(n)} : calque fixe qui couvre l ecran (voile)`;
        }
      }
    }
    return null;
  };

  const imKlientenfeld = (el, x, y) => {
    if (el === D.documentElement) return x >= 0 && y >= 0 && x < vw() && y < vh();
    const r = el.getBoundingClientRect();
    if (!r) return false;
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
    const l = r.left + (el.clientLeft || 0), t = r.top + (el.clientTop || 0);
    return x >= l && x < l + w && y >= t && y < t + h;
  };
  const textDrunter = (el, x, y) => {
    try {
      for (const k of Array.from(el.childNodes || [])) {
        if (!k || k.nodeType !== 3 || !String(k.textContent || "").trim()) continue;
        const r = D.createRange();
        r.selectNodeContents(k);
        for (const q of Array.from(r.getClientRects())) {
          if (x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) return true;
        }
      }
      return false;
    } catch { return true; }   // un doute vaut un refus
  };

  // `punktGenau` : le choix du point et les evenements de pression jugent
  // aussi le POINT (barre de defilement, texte dessous) ; le survol
  // (over, move) ne juge que l element.
  const pruefeZiel = (el, x, y, punktGenau) => {
    if (!el) return { ok: false, ziel: null, grund: "aucun element sous le point" };
    if (!istSchale(el)) return { ok: false, ziel: kurz(el), grund: "pas une surface de fond connue de la coquille" };
    const w = warumNicht(el);
    if (w) return { ok: false, ziel: kurz(el), grund: w };
    const s = stil(el);
    if (s && s.cursor === "pointer") return { ok: false, ziel: kurz(el), grund: `${kurz(el)} : curseur main (cliquable)` };
    if (punktGenau) {
      if (!imKlientenfeld(el, x, y)) return { ok: false, ziel: kurz(el), grund: "point sur une barre de defilement ou hors de la boite de client" };
      if (textDrunter(el, x, y)) return { ok: false, ziel: kurz(el), grund: "texte sous le point (une selection s y poserait)" };
    }
    return { ok: true, ziel: kurz(el) };
  };
  const pruefePunkt = (x, y) => {
    if (!(x >= 1 && y >= 1 && x < vw() - 1 && y < vh() - 1)) return { ok: false, ziel: null, grund: "hors de la fenetre" };
    let el;
    try { el = D.elementFromPoint(x, y); } catch { el = null; }
    return pruefeZiel(el, x, y, true);
  };
  const offenesFenster = () => {
    try {
      for (const e of Array.from(D.querySelectorAll(OFFEN_SEL))) {
        if (e && typeof e.getClientRects === "function" && e.getClientRects().length) return kurz(e);
      }
    } catch { return "lecture impossible des fenetres ouvertes"; }
    return null;
  };
  const kandidaten = () => {
    const X = vw(), Y = vh(), pts = [];
    const els = [];
    for (const s of QUELLEN) { try { const e = D.querySelector(s); if (e) els.push(e); } catch { /* selecteur */ } }
    els.push(D.body, D.documentElement);
    for (const el of els) {
      if (!el) continue;
      const r = el === D.documentElement ? { left: 0, top: 0, right: X, bottom: Y } : el.getBoundingClientRect();
      if (!r) continue;
      const l = Math.max(r.left, 0), t = Math.max(r.top, 0), rr = Math.min(r.right, X), b = Math.min(r.bottom, Y);
      if (rr - l < 8 || b - t < 8) continue;
      const mx = (l + rr) / 2, my = (t + b) / 2;
      for (const d of [6, 12]) {
        pts.push([l + d, t + d], [l + d, my], [l + d, b - d], [rr - d, t + d], [rr - d, my], [rr - d, b - d], [mx, t + d], [mx, b - d]);
      }
      pts.push([mx, my]);
    }
    for (let i = 1; i < 8; i++) for (let j = 1; j < 6; j++) pts.push([(X * i) / 8, (Y * j) / 6]);
    const vu = new Set();
    return pts.map(([x, y]) => [Math.round(x), Math.round(y)]).filter(([x, y]) => {
      const k = x + "," + y;
      if (vu.has(k)) return false;
      vu.add(k);
      return true;
    });
  };
  const lage = () => ({
    adresse: String((W.location && W.location.href) || ""),
    fokus: kurz(D.activeElement) || null,
    offen: offenesFenster(),
  });
  const wacheAb = () => {
    const w = W[WACHE];
    if (!w) return null;
    for (const t of TYPEN) { try { W.removeEventListener(t, w.h, true); } catch { /* deja partie */ } }
    try { clearTimeout(w.bis); } catch { /* filet deja tombe */ }
    try { delete W[WACHE]; } catch { W[WACHE] = undefined; }
    return w;
  };
  const wacheAuf = () => {
    wacheAb();
    const stand = { druck: null, blockiert: [] };
    const h = (e) => {
      if (!e || e.isTrusted === false) return;   // un evenement de script n est pas le geste
      const genau = DRUCK.includes(e.type);
      const r = pruefeZiel(e.target, e.clientX, e.clientY, genau);
      if (!r.ok) {
        try { e.stopImmediatePropagation(); } catch { /* garde */ }
        try { e.preventDefault(); } catch { /* garde */ }
        if (stand.blockiert.length < 12) stand.blockiert.push({ typ: e.type, ziel: r.ziel, grund: r.grund });
        return;
      }
      if (e.type === "mousedown") { try { e.preventDefault(); } catch { /* garde */ } }
      if (e.type === "pointerdown" && !stand.druck) {
        stand.druck = { ziel: r.ziel, x: Math.round(e.clientX), y: Math.round(e.clientY) };
      }
    };
    for (const t of TYPEN) W.addEventListener(t, h, true);
    const vorher = lage();
    const w = { h, stand, vorher, bis: null };
    // Filet : la garde tombe seule si la relecture ne vient jamais ; ce
    // qu elle a vu reste lisible.
    w.bis = setTimeout(() => {
      for (const t of TYPEN) { try { W.removeEventListener(t, h, true); } catch { /* deja partie */ } }
      w.abgelaufen = true;
    }, 15000);
    W[WACHE] = w;
  };

  if (phase === "punkt") {
    const r = pruefePunkt(Number(auftrag.x), Number(auftrag.y));
    return { ladewache: 1, ok: r.ok, ziel: r.ziel, grund: r.grund || null, offen: offenesFenster() };
  }
  if (phase === "suchen") {
    const m = W[MARKE];
    if (m && m.geschlossen) return { ladewache: 1, schon: true };
    if (m && m.versuche >= 2) return { ladewache: 1, schon: true, aufgegeben: true };
    W[MARKE] = { geschlossen: false, versuche: (m && m.versuche ? m.versuche : 0) + 1 };
    const basis = { ladewache: 1, seit_navigation_ms: seit() };
    const offen = offenesFenster();
    if (offen) {
      return { ...basis, punkt: null, geprueft: 0, abgelehnt: [],
        grund: `une fenetre ou un voile est ouvert (${offen}) : un clic hors d elle la fermerait, aucun clic` };
    }
    let geprueft = 0;
    const abgelehnt = [];
    for (const [x, y] of kandidaten()) {
      geprueft++;
      const r = pruefePunkt(x, y);
      if (r.ok) {
        wacheAuf();
        return { ...basis, punkt: { x, y, ziel: r.ziel }, geprueft, abgelehnt };
      }
      if (abgelehnt.length < 6 && !abgelehnt.some((a) => a.ziel === r.ziel && a.grund === r.grund)) {
        abgelehnt.push({ x, y, ziel: r.ziel, grund: r.grund });
      }
    }
    return { ...basis, punkt: null, geprueft, abgelehnt,
      grund: `aucun point de fond inerte parmi ${geprueft} points essayes : aucun clic` };
  }
  if (phase === "abbauen") return { ladewache: 1, abgebaut: !!wacheAb() };
  if (phase === "pruefen") {
    const w = wacheAb();
    if (!w) return { ladewache: 1, geschlossen: false, grund: "la garde du geste avait disparu (la page a ete renaviguee)" };
    const nachher = lage();
    const geschlossen = !!w.stand.druck;
    if (geschlossen) W[MARKE] = { ...(W[MARKE] || {}), geschlossen: true };
    return {
      ladewache: 1, geschlossen,
      druck: w.stand.druck,
      blockiert: w.stand.blockiert.slice(0, 6),
      // L adresse se compare DANS la page : elle ne sort jamais (un jeton
      // peut y vivre, apres un lien de connexion).
      unveraendert: {
        adresse: nachher.adresse === w.vorher.adresse,
        fokus: nachher.fokus === w.vorher.fokus,
        fenster: nachher.offen === w.vorher.offen,
      },
      garde_expiree: !!w.abgelaufen,
      ...(geschlossen ? {} : { grund: w.stand.blockiert.length
        ? "la garde a arrete le geste : sa cible avait change (voir blockiert)"
        : "aucun pointerdown de confiance n a atteint la page" }),
    };
  }
  return { ladewache: 1, fehler: `phase inconnue « ${phase} »` };
}

const nummern = new WeakMap();

/** Ferme la fenetre de chargement de la Sentinelle par un vrai geste neutre,
 *  une fois par document. Ne jette jamais. Rend
 *  `{ geschlossen, wo, x?, y?, ziel?, schon?, grund? }` et consigne la
 *  mesure dans `o` (quand `o.mesure` existe). */
export async function ladewacheSchliessen(page, o, { wo = null } = {}) {
  const melde = (k, v) => {
    try { if (o && typeof o.mesure === "function") o.mesure(k, v); } catch { /* un temoin ne casse pas la recette */ }
  };
  const nummer = () => {
    const n = (nummern.get(page) || 0) + 1;
    try { nummern.set(page, n); } catch { /* page non objet */ }
    return n === 1 ? "" : `_${n}`;
  };
  const lies = async (auftrag) => {
    try { return await page.evaluate(ladewacheImFenster, auftrag); }
    catch (e) { return { fehler: String((e && e.message) || e).slice(0, 120) }; }
  };

  const such = await lies({ phase: "suchen" });
  if (!such || such.ladewache !== 1) {
    const r = { geschlossen: false, wo,
      grund: `la page n a pas repondu a la recherche du point${such && such.fehler ? ` : ${such.fehler}` : ""} : aucun clic` };
    melde(`ladewache_offen${nummer()}`, r);
    return r;
  }
  if (such.schon) return { geschlossen: !such.aufgegeben, schon: true, wo };

  const suffix = nummer();
  const basis = { wo, seit_navigation_ms: such.seit_navigation_ms, geprueft: such.geprueft };
  if (!such.punkt) {
    const r = { geschlossen: false, ...basis, grund: such.grund, abgelehnt: such.abgelehnt };
    melde(`ladewache_offen${suffix}`, r);
    return r;
  }

  const { x, y, ziel } = such.punkt;
  const maus = page && page.mouse;
  if (!maus || typeof maus.move !== "function" || typeof maus.down !== "function" || typeof maus.up !== "function") {
    await lies({ phase: "abbauen" });
    const r = { geschlossen: false, ...basis, x, y, ziel, grund: "aucune souris sur cette page : pas de vrai geste possible, aucun clic" };
    melde(`ladewache_offen${suffix}`, r);
    return r;
  }
  let gestFehler = null, gedrueckt = false;
  try {
    await maus.move(x, y);
    await maus.down();
    gedrueckt = true;
    await maus.up();
    gedrueckt = false;
  } catch (e) {
    gestFehler = `le geste de souris a echoue : ${String((e && e.message) || e).slice(0, 120)}`;
    if (gedrueckt) { try { await maus.up(); } catch { /* la relecture tranche */ } }
  }
  const nach = await lies({ phase: "pruefen" });
  const ok = !!(nach && nach.ladewache === 1 && nach.geschlossen);
  const r = {
    geschlossen: ok, ...basis, x, y, ziel,
    ...(nach && nach.druck ? { druck_auf: nach.druck.ziel } : {}),
    ...(nach && nach.unveraendert ? { unveraendert: nach.unveraendert } : {}),
    ...(nach && Array.isArray(nach.blockiert) && nach.blockiert.length ? { blockiert: nach.blockiert } : {}),
    ...(ok ? {} : { grund: gestFehler || (nach && (nach.grund || nach.fehler)) || "relecture impossible apres le geste" }),
  };
  melde(`${ok ? "ladewache_geschlossen" : "ladewache_offen"}${suffix}`, r);
  return r;
}

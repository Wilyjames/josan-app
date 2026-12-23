// ============================================================
//  M3-UI · 08.12.2026 — L'IPHONE 17 (PRO MAX), clé client `ui:iphone17_1208`, livrée pour être allumée (règle du 08.12) ; absente ou « aus » = le rendu d'hier.
//  Fiche : docs/schalter/ui-iphone17-1208.md. Banc : src/__tests__/m3-iphone17-1208/.
//
//  Mesuré (Chromium, 440×956 DPR 3, insets de l'iPhone simulés, app de démo ?demo=ma / ?dev=dispo) :
//   ① 440 px > 430 px : les 82 règles « téléphone » des feuilles de la maison (@media (max-width:430px) ; plus 7
//      `min-width:431px`) ne s'appliquent PAS
//      à l'iPhone 16/17 Pro Max (440 px CSS). Le bouton J (« Josan öffnen ») flotte alors SOUS la barre du bas
//      (aucun doigt ne l'atteint) et dans la zone de la barre d'accueil ; la Lage réserve 64 px vides à droite.
//      Sous la clé : la borne de ces règles passe de 430 à 440 px (et `min-width:431px` à 441 px), sur la règle même,
//      à sa place dans la cascade — l'iPhone Pro Max prend le rendu du téléphone. ≤ 430 px et ≥ 441 px : rien ne bouge.
//   ② La barre du haut du bureau (.mainbar) ignorait env(safe-area-inset-top) : app installée (écran d'accueil,
//      barre d'état translucide), le menu, la cloche et la recherche passaient sous la Dynamic Island.
//   ③ Paysage : env(safe-area-inset-left/right) ignorés (app MA et bureau) — boutons sous l'île et les coins arrondis.
//   (App MA : les boutons dessinés sous 44 px — Team, chat, « Schließen » — ont déjà leur zone de toucher 44 × 44
//    (::after) : mesurés au doigt, aucun défaut ; rien n'est changé là.)
//   ⑤ Téléphone (≤ 620 px, donc aussi l'iPhone 17 Pro) : la carte « Neue Benachrichtigung » du bureau sortait par le haut
//      de l'écran (bloc conteneur = .mainbar) — invisible.
//   ⑥ Thème sombre : la carte « Wird geladen … » (écrans chargés à la demande : Koordination, Josan-Assistent…) restait
//      blanche, texte à 2,9:1.
//  AUS (absente, « aus », toute autre valeur, carte illisible) : rien n'est posé — ni attribut, ni feuille, ni copie.
//  Ce fichier ne touche à aucun calcul ; il ne lit que la carte des clés.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const IPHONE17_SCHALTER = "ui:iphone17_1208";
export const IPHONE17_ATTR = "data-ui-iphone17";
export const IPHONE17_STIL_ID = "ui-iphone17-stil";
/** La largeur CSS de l'iPhone 16/17 Pro Max en portrait. */
export const PRO_MAX_BREITE = 440;

/** « true » si la clé est allumée. Une lecture qui jette = AUS. */
export function iphone17An() {
  try { return schalterAn(IPHONE17_SCHALTER) === true; } catch { return false; }
}

const H = `html[${IPHONE17_ATTR}]`;

export const IPHONE17_CSS = `
/* ② la barre du haut du bureau (.mainbar) sous la Dynamic Island (app installée), au téléphone (≤ 620 px).
   Son rembourrage d'aujourd'hui, mesuré : 8 px jusqu'à 560 px, 10 px de 561 à 620 px ; on y ajoute la zone sûre (0 sans
   encoche : rien ne bouge). Au-delà de 620 px, la règle de refonte/kopf.js (.shell .main>.mainbar) l'emporte : non touché. */
@media (max-width:560px){
${H} .mainbar{padding-top:calc(8px + env(safe-area-inset-top,0px))}
${H} .demoact .mainbar{padding-top:8px}
}
@media (min-width:561px) and (max-width:620px){
${H} .mainbar{padding-top:calc(10px + env(safe-area-inset-top,0px))}
${H} .demoact .mainbar{padding-top:10px}
}
/* ①bis 431–440 px : la barre du bas garde, comme à 430 px, deux entrées + « Mehr » + le bouton J (le choix des entrées est
   fait en JS à « max-width:430px », App.jsx : à 440 px il en vient trois ; avec J dans la barre (①), chacune n'aurait
   plus que 97 px et les libellés se couperaient au milieu du mot) — la 3e se retire, jamais la vue ouverte (elle vient toujours en premier, lib/menue.js mobbarAnsichten). */
@media (min-width:431px) and (max-width:440px){
${H} nav.mobbar>button[data-view]:nth-of-type(3):not([aria-current=page]){display:none}
}
/* ②bis au téléphone la carte « Neue Benachrichtigung » (.nbell-ruf, position:fixed) prend .mainbar pour bloc conteneur
   (backdrop-filter) : « bottom » la poussait AU-DESSUS de l'écran (top −100 px à 402 et 440 px). Elle se pose sous la barre. */
@media (max-width:620px){
${H} .mainbar .nbell-ruf{top:calc(100% + var(--sp-2));bottom:auto}
}
/* ⑥ thème sombre : la carte d'attente « Wird geladen … » (.skel-karte, fond C.card = blanc écrit en dur dans
   styles.js) restait BLANCHE, son texte gris clair à 2,9:1. Elle prend la surface des cartes voisines (--flaeche) et le
   texte discret de la maison (--tx-muted) : 6,4:1. */
${H}[data-theme=dark] .skel-karte{background:var(--flaeche)}
${H}[data-theme=dark] .skel-lade .fns{color:var(--tx-muted)}
/* ③ paysage : l'île et les coins arrondis (env() vaut 0 en portrait et sur tout écran sans encoche : aucun effet) */
${H} .app-bg{padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
${H} .jd-knopf,${H} .mx-team-fab,${H} .chat-fab{margin-right:env(safe-area-inset-right,0px)}
`;

// ---- ① le pont 431–440 px : les bornes « téléphone » déplacées de 430 à 440 px ----
//  Chaque @media qui dit `max-width:430px` dit `max-width:440px`, chaque `min-width:431px` dit `min-width:441px` — sur
//  la règle même (CSSMediaRule.media), à sa place dans la cascade : aucune règle copiée, aucune ajoutée.
const RE_MAX = /max-width:\s*430px/g;
const RE_MIN = /min-width:\s*431px/g;
const gesehen = new WeakSet();   // feuilles déjà traitées (une feuille remplacée est un objet neuf : traitée à nouveau)

/** La condition déplacée, ou null si elle ne parle pas de la borne 430/431. */
export function bedingungVerschoben(text) {
  if (typeof text !== "string" || !/(max-width:\s*430px|min-width:\s*431px)/.test(text)) return null;
  return text.replace(RE_MAX, `max-width: ${PRO_MAX_BREITE}px`).replace(RE_MIN, `min-width: ${PRO_MAX_BREITE + 1}px`);
}

/** Déplace la borne dans un groupe de règles (feuille, @supports, @media imbriqués…). Rend le nombre de règles déplacées.
 *  Une feuille illisible (autre origine) : 0. */
export function regelnVerschieben(gruppe) {
  let rules;
  try { rules = gruppe && gruppe.cssRules; } catch { return 0; }
  if (!rules) return 0;
  let n = 0;
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (!r) continue;
    if (r.media && typeof r.media.mediaText === "string" && r.type === 4) {   // CSSRule.MEDIA_RULE
      const neu = bedingungVerschoben(r.media.mediaText);
      if (neu) { try { r.media.mediaText = neu; n++; } catch { /* condition refusée : l'originale reste */ } }
    }
    if (r.cssRules) n += regelnVerschieben(r);
  }
  return n;
}

/** C2-TEMPO 1223 : le pont ne change le dessin qu'entre 431 et 440 px. Hors de cette bande, on ne lit pas les 27 000 règles (≈ 100 ms au
 *  téléphone, puis tout le style à refaire) ; la bande atteinte (rotation, fenêtre), `lauf` passe avant l'image. Sans matchMedia : tout de suite. */
const BAND = `(min-width:${PRO_MAX_BREITE - 9}px) and (max-width:${PRO_MAX_BREITE}px)`;
function imBand(win, lauf) {
  let mq = null; try { mq = win && typeof win.matchMedia === "function" ? win.matchMedia(BAND) : null; } catch { mq = null; }
  if (!mq || mq.matches || typeof mq.addEventListener !== "function") return true;
  if (!win.__iphone17Band) { win.__iphone17Band = mq; mq.addEventListener("change", () => { if (mq.matches) lauf(); }); }
  return false;
}

/** Traite chaque feuille du document pas encore vue. Rend le nombre de règles déplacées. */
export function alleBlaetterVerschieben(doc) {
  let n = 0;
  const liste = doc && doc.styleSheets ? [...doc.styleSheets] : [];
  for (const s of liste) {
    if (!s || gesehen.has(s)) continue;
    let lesbar = true;
    try { void s.cssRules; } catch { lesbar = false; }
    if (!lesbar) continue;
    gesehen.add(s);
    if (s.ownerNode && s.ownerNode.id === IPHONE17_STIL_ID) continue;
    n += regelnVerschieben(s);
  }
  return n;
}

function stilEinsetzen(doc) {
  if (!doc.head || doc.getElementById(IPHONE17_STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = IPHONE17_STIL_ID;
  st.textContent = IPHONE17_CSS;
  doc.head.appendChild(st);
  return true;
}

/** Une mutation touche-t-elle une feuille ? (<style>/<link> ajouté, ou texte d'un <style> changé) */
function betrifftBlatt(m) {
  const blatt = (k) => !!k && (k.tagName === "STYLE" || k.tagName === "LINK");
  if (m.type === "characterData") return !!m.target && blatt(m.target.parentNode);
  if (blatt(m.target)) return true;
  for (const k of m.addedNodes || []) if (blatt(k) || (k && k.querySelector && k.querySelector("style,link[rel~=stylesheet]"))) return true;
  return false;
}

/** Les feuilles posées plus tard — dans <head> (écrans chargés à la demande) ou dans <body> (les <style> que React rend
 *  avec un écran), et les feuilles dont le texte change : traitées à leur arrivée. Toute la page est observée, mais une
 *  mutation qui ne touche aucune feuille ne coûte qu'un test. */
function beobachten(doc, win) {
  if (doc.__iphone17Beo || !win || typeof win.MutationObserver !== "function" || !doc.documentElement) return;
  let geplant = false;
  const lauf = () => { geplant = false; try { if (imBand(win, lauf)) alleBlaetterVerschieben(doc); } catch { /* jamais jeter */ } };
  const beo = new win.MutationObserver((muts) => {
    let treffer = false;
    for (const m of muts) {
      if (!betrifftBlatt(m)) continue;
      treffer = true;
      for (const k of m.addedNodes || []) if (k && k.tagName === "LINK" && k.addEventListener) k.addEventListener("load", lauf);
    }
    if (treffer && !geplant) { geplant = true; (win.queueMicrotask || ((f) => win.setTimeout(f, 0)))(lauf); }
  });
  beo.observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
  doc.__iphone17Beo = beo;
}

/** Pose l'attribut, la feuille et le pont 440 px si la clé est allumée. Rend « true » si quelque chose vient d'être posé. */
export function iphone17Einsetzen(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!iphone17An()) return false;
  if (!doc || !doc.documentElement) return false;
  if (doc.documentElement.hasAttribute(IPHONE17_ATTR)) return false;
  doc.documentElement.setAttribute(IPHONE17_ATTR, "");
  stilEinsetzen(doc);
  if (imBand(win, () => alleBlaetterVerschieben(doc))) alleBlaetterVerschieben(doc);
  beobachten(doc, win);
  return true;
}

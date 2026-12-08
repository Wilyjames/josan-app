// ============================================================
//  M3-UI · 08.12.2026 — L'IPHONE 17 (PRO MAX), clé client `ui:iphone17_1208` (Standard AUS).
//  Fiche : docs/schalter/ui-iphone17-1208.md. Banc : src/__tests__/m3-iphone17-1208/.
//
//  Mesuré (Chromium, 440×956 DPR 3, insets de l'iPhone simulés, app de démo ?demo=ma / ?dev=dispo) :
//   ① 440 px > 430 px : les 82 règles « téléphone » de la maison (@media (max-width:430px)) ne s'appliquent PAS
//      à l'iPhone 16/17 Pro Max (440 px CSS). Le bouton J (« Josan öffnen ») flotte alors SOUS la barre du bas
//      (aucun doigt ne l'atteint) et dans la zone de la barre d'accueil ; la Lage réserve 64 px vides à droite.
//      Sous la clé : la borne de ces règles passe de 430 à 440 px (et `min-width:431px` à 441 px), sur la règle même,
//      à sa place dans la cascade — l'iPhone Pro Max prend le rendu du téléphone. ≤ 430 px et ≥ 441 px : rien ne bouge.
//   ② La barre du haut du bureau (.mainbar) ignorait env(safe-area-inset-top) : app installée (écran d'accueil,
//      barre d'état translucide), le menu, la cloche et la recherche passaient sous la Dynamic Island.
//   ③ Paysage : env(safe-area-inset-left/right) ignorés (app MA et bureau) — boutons sous l'île et les coins arrondis.
//   ④ App MA : cibles tactiles < 44 px (Team : Chats / Für dich 40, « Ich bin da » / « Chat » 37, « Einschalten » 32,
//      « Später » 28 ; chat : Emoji / Anhängen / Kamera 40 de large, « Reagieren » 28 ; feuille : « Schließen » 34).
//   ⑤ Téléphone (≤ 620 px, donc aussi l'iPhone 17 Pro) : la carte « Neue Benachrichtigung » du bureau sortait par le haut
//      de l'écran (bloc conteneur = .mainbar) — invisible.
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
/** Hit area 44 × 44 autour d'une petite icône, sans déplacer un pixel du dessin (le motif de dateien/postfachTelefon.js). */
const FLAECHE = (sel) => `${sel}{position:relative}${sel}::after{content:"";position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%)}`;

export const IPHONE17_CSS = `
/* ② la barre du haut du bureau sous la Dynamic Island (app installée) — 8 px = son rembourrage d'aujourd'hui jusqu'à 1023 px */
@media (max-width:1023px){
${H} .mainbar{padding-top:calc(8px + env(safe-area-inset-top,0px))}
${H} .demoact .mainbar{padding-top:8px}
}
/* ①bis 431–440 px : la barre du bas garde, comme à 430 px, deux entrées + « Mehr » + le bouton J (le choix des entrées est
   fait en JS à « max-width:430px », App.jsx : à 440 px il en vient trois, libellés coupés au milieu du mot) — la 3e se
   retire, jamais la vue ouverte (elle vient toujours en premier, lib/menue.js mobbarAnsichten). */
@media (min-width:431px) and (max-width:440px){
${H} nav.mobbar>button[data-view]:nth-of-type(3):not([aria-current=page]){display:none}
}
/* ②bis au téléphone la carte « Neue Benachrichtigung » (.nbell-ruf, position:fixed) prend .mainbar pour bloc conteneur
   (backdrop-filter) : « bottom » la poussait AU-DESSUS de l'écran (top −100 px à 402 et 440 px). Elle se pose sous la barre. */
@media (max-width:620px){
${H} .mainbar .nbell-ruf{top:calc(100% + var(--sp-2));bottom:auto}
}
/* ③ paysage : l'île et les coins arrondis (env() vaut 0 en portrait et sur tout écran sans encoche : aucun effet) */
${H} .app-bg{padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
${H} .jd-knopf,${H} .mx-team-fab,${H} .chat-fab{margin-right:env(safe-area-inset-right,0px)}
/* ④ cibles tactiles de l'app MA (téléphone) */
@media (max-width:1023px){
${H} .maapp .mx-tseg>button{min-height:44px}
${H} .maapp .mx-acts .mx-btn{min-height:44px}
${H} .maapp .mx-team-push .mx-btn{min-height:44px}
${H} .maapp .mx-team-push .mx-ib0{min-width:44px;min-height:44px}
${H} .maapp .mx-x{min-width:44px}
${H} .maapp .mx-wa-comp .mx-ib0{min-width:44px}
${FLAECHE(`${H} .maapp .rk-plus`)}
}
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

/** Les feuilles posées plus tard (écrans chargés à la demande, feuilles dont le texte change) : traitées à leur arrivée. */
function beobachten(doc, win) {
  if (doc.__iphone17Beo || !win || typeof win.MutationObserver !== "function" || !doc.head) return;
  let geplant = false;
  const lauf = () => { geplant = false; try { alleBlaetterVerschieben(doc); } catch { /* jamais jeter */ } };
  const beo = new win.MutationObserver((muts) => {
    for (const m of muts) for (const k of m.addedNodes || []) if (k && k.tagName === "LINK" && k.addEventListener) k.addEventListener("load", lauf);
    if (!geplant) { geplant = true; (win.queueMicrotask || ((f) => win.setTimeout(f, 0)))(lauf); }
  });
  beo.observe(doc.head, { childList: true, subtree: true, characterData: true });
  doc.__iphone17Beo = beo;
}

/** Pose l'attribut, la feuille et le pont 440 px si la clé est allumée. Rend « true » si quelque chose vient d'être posé. */
export function iphone17Einsetzen(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!iphone17An()) return false;
  if (!doc || !doc.documentElement) return false;
  if (doc.documentElement.hasAttribute(IPHONE17_ATTR)) return false;
  doc.documentElement.setAttribute(IPHONE17_ATTR, "");
  stilEinsetzen(doc);
  alleBlaetterVerschieben(doc);
  beobachten(doc, win);
  return true;
}

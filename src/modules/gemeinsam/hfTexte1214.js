// ============================================================
//  HOTFIX 14.12 — clé client `hotfix:texte_1214` (lib/hotfixTexte1214.js ; fiche docs/schalter/hotfix-texte-1214.md).
//  Le branchement au rendu : UN observateur (MutationObserver) sur le document réécrit les nœuds texte affichés
//  (« 7,5 h » → « 7,5 Std. », « im Regler » → « in der Zwilling-Steuerung ») et pose l'attribut
//  html[data-hf-texte-1214] que lit hfTexte1214.css (les débordements du pied du menu).
//  Monté par ZentraleBand (déjà rendue par App.jsx sur chaque vue, l. 5683 ; App.jsx : aucune ligne touchée).
//  Jamais réécrits (conditions de DOK, 14.12) :
//   1. la paie : les vues de paie (PAIE_VIEWS) et toute zone de paie (PAIE_ZONE : ancres et classes « lohn », la grille
//      des Lohnsätze et sa section — aussi quand Stammdaten la montre —, Abwesenheiten, Monatsabschluss) ;
//   2. ce que l'utilisateur tape ou choisit (input, textarea, select, option, contenteditable, role=textbox), script, style,
//      code ; l'IMPRESSION : avant `print`, chaque texte réécrit reprend son texte d'origine, il revient après ; les PDF
//      (lib/dokument/pdf.js, jsPDF) et les exports se font sur les données, jamais sur ce DOM ;
//   3. seul le motif durée (lib/hotfixTexte1214.js : nombre + « h », « Std.. », trois libellés du menu, « im Regler ») ;
//   4. AUS : aucun observateur créé, aucun attribut, aucun écouteur. AN : un seul observateur ; ses propres écritures
//      sont retirées de la file (takeRecords) — elles ne le réveillent jamais.
// ============================================================
import { hfTexteAn, istPaieView, texteNeu, menuWort, MENU_WORT } from "../../lib/hotfixTexte1214.js"; import { v2RevueMelden } from "../../lib/v2Revue1222.js";
import { kannKlar, klaresWort, klaresZitat } from "../../lib/klareWorte1225.js";
import "./hfTexte1214.css";

const ATTR = "data-hf-texte-1214";
const NIE = "input,textarea,select,option,optgroup,script,style,code,pre,[contenteditable=''],[contenteditable='true'],[contenteditable='plaintext-only'],[role='textbox'],[data-hf-roh]";
export const PAIE_ZONE = [
  "[data-anker^='lohn']", "[data-anker*='.lohn']", "[data-anker^='loehne']", "[data-anker^='abwesenheit']", "[data-anker*='lohnabrechnung']",
  "[class*='lohn']", "table.loehne", ".tarif-matrix", ".sec:has(.tarif-matrix)", ".sec:has(table.loehne)", ".sec:has([data-anker^='lohn'])",
  "[data-hf-paie]",
].join(",");

const MENU_ERSTE = new Set(Object.values(MENU_WORT).map((w) => w[0]));
let aktuelleView = null;
let beobachter = null;
// Les textes réécrits : nœud → [texte d'origine, texte réécrit] (WeakMap) et la liste pour les retrouver (WeakRef) —
// pour l'impression et pour l'arrêt de la clé. Les nœuds partis du document sont oubliés.
let geaendert = new WeakMap();
let liste = [];

// C2-VITESSE 23.12 — « suis-je dans une zone interdite ? » se demandait pour CHAQUE texte, avec « .sec:has(…) » : chaque réponse relisait toute la
// section. 10 000 textes dans une section (Datencenter) : 38 s de blocage. Pendant un passage (la page n'y change pas), chaque élément répond une fois
// et ses enfants reprennent sa réponse ; « :has » n'est donc évalué qu'une fois par section. Même réponse que closest(NIE) || closest(PAIE_ZONE).
let ZONE = null;
function gesperrt(el) {
  if (!ZONE || typeof el.matches !== "function") return !!el.closest(NIE) || !!el.closest(PAIE_ZONE);
  const weg = []; let x = el, ja = false;
  for (; x; x = x.parentElement) { const z = ZONE.get(x); if (z !== undefined) { ja = z; break; } weg.push(x); }
  for (let i = weg.length - 1; i >= 0; i--) { ja = ja || weg[i].matches(NIE) || weg[i].matches(PAIE_ZONE); ZONE.set(weg[i], ja); }
  return ja;
}
function einmalJeElement(f) { if (ZONE) return f(); ZONE = new Map(); try { return f(); } finally { ZONE = null; } }
function nieAnfassen(node) {
  const el = node.parentElement;
  return !el || gesperrt(el);
}

/** Le texte du nœud texte précédent (même parent), pour « {x} h » coupé en deux par React. */
function vorherText(node) {
  const p = node.previousSibling;
  return p && p.nodeType === 3 ? p.nodeValue || "" : "";
}

// 25.12 (Chef : des mots clairs) : seulement un bouton, un onglet, un titre ou une étiquette du CONTENU ; jamais une liste de choix, une case, une ligne de données.
const WORT_ORT = "button,[role=tab],[role=button],summary,h1,h2,h3,h4,h5,.sec-t,.lbl,label", WORT_NIE = ".aufg-filter,.taa-filter,.jw,.zentrale,.mainbar,.side,.side-nav,.nav-faden,.mobbar,[role=listbox],[role=menu],.wochenblatt,[data-hf-roh]";
function wortKlar(node, text) {
  const el = node.parentElement, ort = el && el.closest(WORT_ORT);
  if (!ort || !el.closest(".shell .content") || el.closest(NIE) || el.closest(WORT_NIE)) return text;
  return klaresWort(aktuelleView, text);
}

/** Réécrit un nœud texte (jamais dans la paie). Exportée pour le banc. */
export function knotenNeu(node) {
  if (!node || node.nodeType !== 3) return;
  const roh = node.nodeValue || "", vor = vorherText(node);
  if (roh.includes("„") && !gesperrt(node.parentElement || document.body)) { const z = klaresZitat(aktuelleView, roh); if (z !== roh) { setzen(node, roh, z); return; } }   // un texte qui cite un bouton le cite par son mot d'aujourd'hui
  if (kannKlar(roh)) { const k = wortKlar(node, roh); if (k !== roh) { setzen(node, roh, k); return; } }
  if (texteNeu(roh, vor) === roh && !MENU_ERSTE.has(roh.trim())) return;   // Z4 23.12 : rien à réécrire → ne pas chercher ses parents (163 ms à l'ouverture de Stammdaten, ×4) ; même résultat
  if (nieAnfassen(node)) return;
  const dv = node.parentElement.closest("[data-view]");
  const imMenue = !!node.parentElement.closest("nav.side-nav");
  if (istPaieView(aktuelleView) && !imMenue) return;   // sur une vue de paie : seul le menu (ses libellés) est réécrit, jamais le contenu
  const alt = node.nodeValue;
  const neu = menuWort(dv ? dv.getAttribute("data-view") : null, imMenue && istPaieView(aktuelleView) ? alt : texteNeu(alt, vor));
  if (neu === alt) return;
  setzen(node, alt, neu);
}
function setzen(node, alt, neu) {
  const war = geaendert.get(node);
  geaendert.set(node, [war && war[1] === alt ? war[0] : alt, neu]);
  if (!war && typeof WeakRef !== "undefined") {
    if (liste.length >= 4000) liste = liste.filter((r) => { const n = r.deref(); return !!n && n.isConnected; });   // borne : les nœuds partis sont oubliés
    liste.push(new WeakRef(node));
  }
  node.nodeValue = neu;
}

/** Ses propres écritures ne réveillent pas l'observateur : la file est vidée juste après (rien d'autre n'a pu s'y glisser). */
function stille() { if (beobachter) beobachter.takeRecords(); }

/** Rend à chaque texte réécrit encore affiché son texte d'origine (impression, arrêt). */
function zurueck() {
  for (const r of liste) {
    const n = r.deref(); const p = n && geaendert.get(n);
    if (!n || !p || !n.isConnected) continue;
    if (n.nodeValue === p[1]) n.nodeValue = p[0];
  }
  liste = []; geaendert = new WeakMap();
  stille();
}

function vorDruck() { if (beobachter) { zurueck(); beobachter.disconnect(); } }
function nachDruck() { if (beobachter) { beobachter.observe(document.body, BEOBACHTE); baumNeu(document.body); stille(); } }
const BEOBACHTE = { subtree: true, childList: true, characterData: true };

function baumNeu(root) {
  if (!root) return;
  if (root.nodeType === 3) { knotenNeu(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  const w = document.createTreeWalker(root, 4 /* SHOW_TEXT */);
  einmalJeElement(() => { for (let n = w.nextNode(); n; n = w.nextNode()) knotenNeu(n); });
}

function starten() {
  if (beobachter || typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  document.documentElement.setAttribute(ATTR, "");
  beobachter = new MutationObserver((records) => {
    einmalJeElement(() => { for (const m of records) {
      if (m.type === "characterData") knotenNeu(m.target);
      else for (const n of m.addedNodes) baumNeu(n);
    } });
    stille();
  });
  beobachter.observe(document.body, BEOBACHTE);
  window.addEventListener("beforeprint", vorDruck);
  window.addEventListener("afterprint", nachDruck);
  baumNeu(document.body);
  stille();
}

function stoppen() {
  if (!beobachter) return;
  zurueck();
  beobachter.disconnect(); beobachter = null;
  window.removeEventListener("beforeprint", vorDruck);
  window.removeEventListener("afterprint", nachDruck);
  document.documentElement.removeAttribute(ATTR);
}

/**
 * L'appel de la coque (ZentraleBand, à chaque rendu) : `view` = la vue (undefined pour la bande de « Mein Konto »).
 * PAS un crochet React : ZentraleBand est aussi appelée comme simple fonction (bancs komm-team-ersetzt, ZentraleBandModell),
 * un useEffect y casserait. AUS : `stoppen()` sans observateur ne fait rien — aucun effet, aucun état.
 * AN : l'observateur démarre une fois (idempotent) ; en sortant d'une vue de paie, un passage complet après le rendu.
 */
export function hfTexteMa() {
  // 24.12 : la Mitarbeiter-App n'a pas de ZentraleBand — MaNav appelle ici ; même clé, même observateur, rien d'autre.
  if (!hfTexteAn()) { stoppen(); return; }
  if (typeof document === "undefined" || !document.body) return;
  aktuelleView = null;
  starten();
}
export function hfTexteMelden(view) { v2RevueMelden();   // css:v2_lesbar_1222 (AUS : aucun nœud)
  if (!hfTexteAn()) { stoppen(); return; }
  if (typeof document === "undefined" || !document.body) return;
  // Un passage complet seulement en SORTANT d'une vue de paie (les nœuds restés en place y avaient été sautés) ;
  // sinon l'observateur voit déjà chaque nœud neuf de la vue — pas de second passage (mesuré : preuves.mjs ④).
  const ausPaie = view !== undefined && view !== aktuelleView && istPaieView(aktuelleView) && !istPaieView(view);
  if (view !== undefined) aktuelleView = view;
  const lief = !!beobachter;
  starten();
  if (lief && ausPaie) setTimeout(() => { if (beobachter) { baumNeu(document.body); stille(); } }, 0);
}

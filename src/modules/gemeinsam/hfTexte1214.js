// ============================================================
//  HOTFIX 14.12 — clé client `hotfix:texte_1214` (lib/hotfixTexte1214.js ; fiche docs/schalter/hotfix-texte-1214.md).
//  Le branchement au rendu : UN observateur (MutationObserver) sur le document réécrit les nœuds texte affichés
//  (« 7,5 h » → « 7,5 Std. », « im Regler » → « in der Zwilling-Steuerung ») et pose l'attribut
//  html[data-hf-texte-1214] que lit hfTexte1214.css (les débordements du pied du menu).
//  Monté par ZentraleBand (déjà rendue par App.jsx sur chaque vue, l. 5683 ; App.jsx : aucune ligne touchée).
//  Jamais réécrits : les vues de paie, une zone de paie (classe ou ancre « lohn »), les champs de saisie, script/style.
//  AUS : l'effet ne fait rien — pas d'observateur, pas d'attribut, le DOM d'aujourd'hui.
// ============================================================
import { hfTexteAn, istPaieView, texteNeu, menuWort } from "../../lib/hotfixTexte1214.js";
import "./hfTexte1214.css";

const ATTR = "data-hf-texte-1214";
const NIE = "input,textarea,select,script,style,code,pre,[contenteditable=''],[contenteditable='true'],[data-hf-roh]";
const PAIE_ZONE = "[data-anker^='lohn'],[class*='lohn'],[data-hf-paie]";

let aktuelleView = null;
let beobachter = null;

function nieAnfassen(node) {
  const el = node.parentElement;
  return !el || !!el.closest(NIE) || !!el.closest(PAIE_ZONE);
}

/** Le texte du nœud texte précédent (même parent), pour « {x} h » coupé en deux par React. */
function vorherText(node) {
  const p = node.previousSibling;
  return p && p.nodeType === 3 ? p.nodeValue || "" : "";
}

/** Réécrit un nœud texte (jamais dans la paie). Exportée pour le banc. */
export function knotenNeu(node) {
  if (!node || node.nodeType !== 3 || nieAnfassen(node)) return;
  const dv = node.parentElement.closest("[data-view]");
  const imMenue = !!node.parentElement.closest("nav.side-nav");
  if (istPaieView(aktuelleView) && !imMenue) return;   // sur une vue de paie : seul le menu (ses libellés) est réécrit, jamais le contenu
  const alt = node.nodeValue;
  const neu = menuWort(dv ? dv.getAttribute("data-view") : null, imMenue && istPaieView(aktuelleView) ? alt : texteNeu(alt, vorherText(node)));
  if (neu !== alt) node.nodeValue = neu;
}

function baumNeu(root) {
  if (!root) return;
  if (root.nodeType === 3) { knotenNeu(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  const w = document.createTreeWalker(root, 4 /* SHOW_TEXT */);
  for (let n = w.nextNode(); n; n = w.nextNode()) knotenNeu(n);
}

function starten() {
  if (beobachter || typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  document.documentElement.setAttribute(ATTR, "");
  beobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === "characterData") knotenNeu(m.target);
      else for (const n of m.addedNodes) baumNeu(n);
    }
  });
  beobachter.observe(document.body, { subtree: true, childList: true, characterData: true });
  baumNeu(document.body);
}

function stoppen() {
  if (!beobachter) return;
  beobachter.disconnect(); beobachter = null;
  document.documentElement.removeAttribute(ATTR);
}

/**
 * L'appel de la coque (ZentraleBand, à chaque rendu) : `view` = la vue (undefined pour la bande de « Mein Konto »).
 * PAS un crochet React : ZentraleBand est aussi appelée comme simple fonction (bancs komm-team-ersetzt, ZentraleBandModell),
 * un useEffect y casserait. AUS : `stoppen()` sans observateur ne fait rien — aucun effet, aucun état.
 * AN : l'observateur démarre une fois (idempotent) ; au changement de vue, un passage complet après le rendu.
 */
export function hfTexteMelden(view) {
  if (!hfTexteAn()) { stoppen(); return; }
  if (typeof document === "undefined" || !document.body) return;
  const neueView = view !== undefined && view !== aktuelleView;
  if (view !== undefined) aktuelleView = view;
  const lief = !!beobachter;
  starten();
  if (lief && neueView) setTimeout(() => { if (beobachter) baumNeu(document.body); }, 0);   // knotenNeu écarte le contenu d'une vue de paie
}

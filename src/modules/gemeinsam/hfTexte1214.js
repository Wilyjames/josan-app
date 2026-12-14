// ============================================================
//  HOTFIX 14.12 — clé client `hotfix:texte_1214` (lib/hotfixTexte1214.js ; fiche docs/schalter/hotfix-texte-1214.md).
//  Le branchement au rendu : UN observateur (MutationObserver) sur le document réécrit les nœuds texte affichés
//  (« 7,5 h » → « 7,5 Std. », « im Regler » → « in der Zwilling-Steuerung ») et pose l'attribut
//  html[data-hf-texte-1214] que lit hfTexte1214.css (les débordements du pied du menu).
//  Monté par ZentraleBand (déjà rendue par App.jsx sur chaque vue, l. 5683 ; App.jsx : aucune ligne touchée).
//  Jamais réécrits : les vues de paie, une zone de paie (classe ou ancre « lohn »), les champs de saisie, script/style.
//  AUS : l'effet ne fait rien — pas d'observateur, pas d'attribut, le DOM d'aujourd'hui.
// ============================================================
import { useEffect } from "react";
import { hfTexteAn, istPaieView, texteNeu } from "../../lib/hotfixTexte1214.js";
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
  if (!node || node.nodeType !== 3 || istPaieView(aktuelleView) || nieAnfassen(node)) return;
  const alt = node.nodeValue;
  const neu = texteNeu(alt, vorherText(node));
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
    if (istPaieView(aktuelleView)) return;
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

/** Le crochet : `view` = la vue de la coque (undefined pour la bande de « Mein Konto », qui ne la change pas). */
export function useHfTexte1214(view) {
  const an = hfTexteAn();
  if (an && view !== undefined) aktuelleView = view;
  useEffect(() => {
    if (!an) { stoppen(); return; }
    starten();
    if (!istPaieView(aktuelleView)) baumNeu(document.body);
  }, [an, view]);
}

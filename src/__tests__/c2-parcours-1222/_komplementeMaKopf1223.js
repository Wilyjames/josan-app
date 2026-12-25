// ============================================================
//  23.12.2026 — LISTE FERMÉE de ce que le retour de « Mein digitaler Zwilling » a ajouté à modules/ma-design/MaKopfTor.jsx
//  (f22dbf46ff9 : la feuille se remplit aussi depuis Plan, Stunden, Team ; fc6e877d2fd : fermée, on revient au même écran ;
//  624f0cf1932 : après un geste, le Retour ramène au Plan). Mot pour mot, chaque paire [aujourd'hui, avant] EXACTEMENT une
//  fois ; tout autre écart reste rouge. Lue par ma-karten-1222 et titel-normal-ma-1222.
// ============================================================
const PAARE = Object.freeze([
  // Zug 48 (25.12, Chef : ce qui était au menu revient) : « Anträge » de nouveau dans le menu de l'entête
  [" import { zuAntraege } from \"../../lib/navigation/zuAntraege.js\";", ""],
  ["<button type=\"button\" className=\"mx-row\" data-anker=\"ma-kopf-antraege\" onClick={() => { zu(); zuAntraege(); }}>\n        <span className=\"mx-ri\" aria-hidden=\"true\"><Ic n=\"doc\" /></span><span className=\"mx-tx\"><b>{tt(\"Anträge\")}</b></span><Ic n=\"chev\" /></button>", ""],
  ["useEffect, useRef, useState } from", "useEffect, useState } from"],
  ['import { herkunftMerken, herkunftDurch, herkunftGeste, herkunftVergessen, herkunftZurueck } from "./standHerkunft.js"; ', ""],
  ['import { zwillingNeuAn } from "../zwillingNeu/kern/schalter.js"; ', ""],
  ['  const tabRef = useRef(tab); useEffect(() => { const r = () => herkunftDurch(tabRef.current); window.addEventListener("popstate", r); return () => window.removeEventListener("popstate", r); }, []); useEffect(() => { tabRef.current = tab; }, [tab]);   /* une seule écoute, posée avant celle de la coque : elle voit encore l\'écran quitté */', ""],
  [`  // Z0 23.12 (zwilling:nach_planspiel_1223 ; AUS : comme hier) : la liste de cette feuille est CELLE que Heute calcule. Ouverte depuis Plan, Stunden ou Team, elle
  // attendait pour toujours : Heute n'était pas monté. Il s'ouvre donc derrière la feuille, par la porte que la coque donne déjà (sans entrée de plus à ce geste).
  const standAuf = () => {
    const q = zwillingNeuAn() && tab !== "heute" && lageQuelle ? lageQuelle() : null;
    herkunftVergessen(); if (!q || !q.onDimension) { setStandBlatt(true); return; }
    herkunftMerken(); q.onDimension("heute"); setTimeout(() => setStandBlatt(true), 60);   // l'adresse d'abord, la feuille ensuite : le Retour ferme la feuille
  };
`, ""],
  ["onOeffnen={() => { zu(); standAuf(); }}", "onOeffnen={() => { zu(); setStandBlatt(true); }}"],
  ["onZu={() => { setStandBlatt(false); herkunftZurueck(); }}", "onZu={() => setStandBlatt(false)}"],
  ["onZu={() => { herkunftGeste(); setStandBlatt(false); }}", "onZu={() => setStandBlatt(false)}"],
]);
export function ohneHerkunft(t) {
  return PAARE.reduce((s, [neu, alt]) => { const n = s.split(neu).length - 1; if (n !== 1) throw new Error(`MaKopfTor.jsx : trouvé ${n} fois : ${neu.slice(0, 80)}`); return s.replace(neu, () => alt); }, t);
}

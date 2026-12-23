// Les compléments de MaKopfTor.jsx du 23.12.2026 (« Mein digitaler Zwilling » du Mitarbeiter) — LISTE FERMÉE pour les bancs qui comparent ce fichier à h88 ou h90 :
//  f22dbf46ff9 (Z0) la feuille ouverte depuis Plan, Stunden ou Team se remplit ; fc6e877d2fd et 624f0cf1932 (MA-1) la fermer ramène à l'écran d'où l'on vient.
// Chacun doit être présent EXACTEMENT une fois, sinon le banc tombe ; retirés, le fichier est celui d'avant, à l'octet.
const LISTE = [
 [
  "import { Children, isValidElement, useEffect, useRef, useState }",
  "import { Children, isValidElement, useEffect, useState }"
 ],
 [
  "import { herkunftMerken, herkunftDurch, herkunftGeste, herkunftVergessen, herkunftZurueck } from \"./standHerkunft.js\"; ",
  ""
 ],
 [
  "import { zwillingNeuAn } from \"../zwillingNeu/kern/schalter.js\"; ",
  ""
 ],
 [
  "  const tabRef = useRef(tab); useEffect(() => { const r = () => herkunftDurch(tabRef.current); window.addEventListener(\"popstate\", r); return () => window.removeEventListener(\"popstate\", r); }, []); useEffect(() => { tabRef.current = tab; }, [tab]);   /* une seule écoute, posée avant celle de la coque : elle voit encore l'écran quitté */",
  ""
 ],
 [
  "  // Z0 23.12 (zwilling:nach_planspiel_1223 ; AUS : comme hier) : la liste de cette feuille est CELLE que Heute calcule. Ouverte depuis Plan, Stunden ou Team, elle\n  // attendait pour toujours : Heute n'était pas monté. Il s'ouvre donc derrière la feuille, par la porte que la coque donne déjà (sans entrée de plus à ce geste).\n  const standAuf = () => {\n    const q = zwillingNeuAn() && tab !== \"heute\" && lageQuelle ? lageQuelle() : null;\n    herkunftVergessen(); if (!q || !q.onDimension) { setStandBlatt(true); return; }\n    herkunftMerken(); q.onDimension(\"heute\"); setTimeout(() => setStandBlatt(true), 60);   // l'adresse d'abord, la feuille ensuite : le Retour ferme la feuille\n  };\n",
  ""
 ],
 [
  "onOeffnen={() => { zu(); standAuf(); }}",
  "onOeffnen={() => { zu(); setStandBlatt(true); }}"
 ],
 [
  "onZu={() => { setStandBlatt(false); herkunftZurueck(); }}",
  "onZu={() => setStandBlatt(false)}"
 ],
 [
  "onZu={() => { herkunftGeste(); setStandBlatt(false); }}",
  "onZu={() => setStandBlatt(false)}"
 ]
];
export function ohneMaKopf1223(text) {
  return LISTE.reduce((t, [neu, alt]) => { const n = t.split(neu).length - 1; if (n !== 1) throw new Error(`MaKopfTor.jsx : complément nommé trouvé ${n} fois : ${neu.slice(0, 80)}`); return t.replace(neu, () => alt); }, text);
}

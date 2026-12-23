// CSS (01a221998bc, 23.12.2026, sans clé) : dans « kette-reste », un nom long passe à la ligne entre les mots et garde sa colonne. Cette règle voyage dans le
// HTML de la Lage. LISTE FERMÉE d'une paire [aujourd'hui, avant], trouvée EXACTEMENT une fois ; tout autre octet reste comparé à la base.
const K = 'html[data-hf-texte-1214] [data-anker="zwilling.leitstand.kette-reste"]';
const NEU = `${K} .kvl-kopf,${K} .kvl-posten li{grid-template-columns:minmax(min(10em,55%),1fr) auto} ${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:break-word}`;
const ALT = `${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}`;
export function ohneKetteCss(html) {
  const n = html.split(NEU).length - 1;
  if (n > 1) throw new Error(`NON PROUVÉ : la règle CSS de kette-reste est là ${n} fois`);
  return html.replace(NEU, () => ALT);
}

// f991cd1fe5b (23.12.2026, sans clé) : trois longueurs de repli de BilanzSchluss.jsx écrites en rem au lieu de px (1rem = 16px, .75rem = 12px, .5rem = 8px) : même dessin.
// LISTE FERMÉE [aujourd'hui, avant], chacune trouvée au plus une fois.
const REM = [
  [".zq1b{display:flex;flex-direction:column;gap:var(--tbd-s3,12px);margin:0;padding:var(--tbd-s4,1rem)", ".zq1b{display:flex;flex-direction:column;gap:var(--tbd-s3,12px);margin:0;padding:var(--tbd-s4,16px)"],
  [".zq1b-grund{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2,.5rem) var(--tbd-s3,.75rem)", ".zq1b-grund{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2,8px) var(--tbd-s3,12px)"],
  [".zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,1rem)", ".zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,16px)"],
];
export const ohneBilanzRem = (html) => REM.reduce((t, [neu, alt]) => { const x = t.split(neu); if (x.length > 2) throw new Error(`NON PROUVÉ : longueur de BilanzSchluss là ${x.length - 1} fois`); return x.join(alt); }, html);

// CSS (01a221998bc, 23.12.2026, sans clé) : dans « kette-reste », un nom long passe à la ligne entre les mots et garde sa colonne. Cette règle voyage dans le
// HTML de la Lage. LISTE FERMÉE d'une paire [aujourd'hui, avant], trouvée EXACTEMENT une fois ; tout autre octet reste comparé à la base.
const K = 'html[data-hf-texte-1214] [data-anker="zwilling.leitstand.kette-reste"]';
const NEU = `${K} .kvl-kopf,${K} .kvl-posten li{grid-template-columns:minmax(min(10em,55%),1fr) auto} ${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:break-word}`;
const ALT = `${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}`;
// Faden (00d8da02bc8, 23.12.2026, sans clé : la règle ne fait plus recalculer toute la page) : la règle « une seule colonne quand un maillon est ouvert » ne vise plus que les cartes et les Abschnitte. Même règle : une paire, mot pour mot.
const FADEN = '.zp-raster.zp-raster[data-drei]:has(.zfp-offen)>', FADEN_NEU = `${FADEN}:where(.zp-abschnitt,.zp-karte){grid-column:auto}`, FADEN_ALT = `${FADEN}*{grid-column:auto}`;
// Bilanz (23.12.2026, sans clé) : trois valeurs de repli dites en rem au lieu de px (règle du Chef : aucun px hors 1px). Trois paires, mot pour mot.
const LUECKE = ["gap:var(--tbd-s2,.5rem) var(--tbd-s3,.75rem);min-width:0}\n.zq1b-grund>p", "gap:var(--tbd-s2,8px) var(--tbd-s3,12px);min-width:0}\n.zq1b-grund>p"];
const KNOPF = [".zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,1rem);", ".zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,16px);"];
const RAND = ["margin:0;padding:var(--tbd-s4,1rem);border:1px solid var(--tbd-line-weich,var(--linie-weich));border-radius:var(--tbd-r-l,18px)", "margin:0;padding:var(--tbd-s4,16px);border:1px solid var(--tbd-line-weich,var(--linie-weich));border-radius:var(--tbd-r-l,18px)"];
export function ohneKetteCss(html) {
  let s = html;
  for (const [neu, alt, was] of [[NEU, ALT, "kette-reste"], [FADEN_NEU, FADEN_ALT, "Faden"], [...LUECKE, "Bilanz, écart"], [...KNOPF, "Bilanz, bouton"], [...RAND, "Bilanz, marge"]]) {
    const n = s.split(neu).length - 1;
    if (n > 1 && was !== "Faden") throw new Error(`NON PROUVÉ : la règle CSS de ${was} est là ${n} fois`);   // la feuille du Faden est posée par chaque Faden de l'écran
    s = s.split(neu).join(alt);
  }
  return s;
}
/** LAGE KLAR : la liste fermée de fixtures/lage-klar-1223-paare.json, chaque paire trouvée EXACTEMENT une fois, sinon rouge. */
export function ohneLageKlar(html, paare) {
  return paare.reduce((s, [neu, alt], i) => { if (s.split(neu).length !== 2) throw new Error(`NON PROUVÉ : LAGE KLAR, paire ${i + 1} trouvée ${s.split(neu).length - 1} fois`); return s.replace(neu, () => alt); }, html);
}

// f991cd1fe5b (23.12.2026, sans clé) : trois longueurs de repli de BilanzSchluss.jsx écrites en rem au lieu de px (1rem = 16px, .75rem = 12px, .5rem = 8px) : même dessin.
// LISTE FERMÉE [aujourd'hui, avant], chacune trouvée au plus une fois.
const REM = [
  [".zq1b{display:flex;flex-direction:column;gap:var(--tbd-s3,12px);margin:0;padding:var(--tbd-s4,1rem)", ".zq1b{display:flex;flex-direction:column;gap:var(--tbd-s3,12px);margin:0;padding:var(--tbd-s4,16px)"],
  [".zq1b-grund{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2,.5rem) var(--tbd-s3,.75rem)", ".zq1b-grund{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2,8px) var(--tbd-s3,12px)"],
  [".zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,1rem)", ".zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,16px)"],
];
export const ohneBilanzRem = (html) => REM.reduce((t, [neu, alt]) => { const x = t.split(neu); if (x.length > 2) throw new Error(`NON PROUVÉ : longueur de BilanzSchluss là ${x.length - 1} fois`); return x.join(alt); }, html);

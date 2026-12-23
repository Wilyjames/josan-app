// CSS (01a221998bc, 23.12.2026, sans clé) : dans « kette-reste », un nom long passe à la ligne entre les mots et garde sa colonne. Cette règle voyage dans le
// HTML de la Lage. LISTE FERMÉE d'une paire [aujourd'hui, avant], trouvée EXACTEMENT une fois ; tout autre octet reste comparé à la base.
const K = 'html[data-hf-texte-1214] [data-anker="zwilling.leitstand.kette-reste"]';
const NEU = `${K} .kvl-kopf,${K} .kvl-posten li{grid-template-columns:minmax(min(10em,55%),1fr) auto} ${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:break-word}`;
const ALT = `${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}`;
// Faden (00d8da02bc8, 23.12.2026, sans clé : la règle ne fait plus recalculer toute la page) : la règle « une seule colonne quand un maillon est ouvert » ne vise plus que les cartes et les Abschnitte. Même règle : une paire, mot pour mot.
const FADEN = '.zp-raster.zp-raster[data-drei]:has(.zfp-offen)>', FADEN_NEU = `${FADEN}:where(.zp-abschnitt,.zp-karte){grid-column:auto}`, FADEN_ALT = `${FADEN}*{grid-column:auto}`;
export function ohneKetteCss(html) {
  let s = html;
  for (const [neu, alt, was] of [[NEU, ALT, "kette-reste"], [FADEN_NEU, FADEN_ALT, "Faden"]]) {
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

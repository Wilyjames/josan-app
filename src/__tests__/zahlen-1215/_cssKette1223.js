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

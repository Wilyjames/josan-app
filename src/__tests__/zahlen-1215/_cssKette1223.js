// CSS (01a221998bc, 23.12.2026, sans clé) : dans « kette-reste », un nom long passe à la ligne entre les mots et garde sa colonne. Cette règle voyage dans le
// HTML de la Lage. LISTE FERMÉE d'une paire [aujourd'hui, avant], trouvée EXACTEMENT une fois ; tout autre octet reste comparé à la base.
const K = 'html[data-hf-texte-1214] [data-anker="zwilling.leitstand.kette-reste"]';
const NEU = `${K} .kvl-kopf,${K} .kvl-posten li{grid-template-columns:minmax(min(10em,55%),1fr) auto} ${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:break-word}`;
const ALT = `${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}`;
// CSS (FadenPremium.jsx, 23.12.2026, sans clé) : la même colonne pleine largeur, dite pour deux classes au lieu de « tout enfant » : même rendu, la page n'est plus
// recalculée à chaque ajout. La feuille est rendue une fois par bloc : le compte est libre, les mots non.
const FADEN = [".zp-raster.zp-raster[data-drei]:has(.zfp-offen)>:where(.zp-abschnitt,.zp-karte){grid-column:auto", ".zp-raster.zp-raster[data-drei]:has(.zfp-offen)>*{grid-column:auto"];
export function ohneKetteCss(html) {
  html = html.replaceAll(FADEN[0], () => FADEN[1]);
  const n = html.split(NEU).length - 1;
  if (n > 1) throw new Error(`NON PROUVÉ : la règle CSS de kette-reste est là ${n} fois`);
  return html.replace(NEU, () => ALT);
}

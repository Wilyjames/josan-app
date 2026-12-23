// C4-GARDES (23.12.2026) — LA règle de style de la Lage (Kette-Reste) changée exprès par 01a221998bc (lageHf1214.js) : dans une carte étroite, le nom garde
// au moins 55 % de la rangée et ne se coupe plus lettre par lettre. Les bancs qui comparent le HTML à une empreinte ancienne remettent cette règle, mot pour mot,
// à ce qu'elle était ; tout autre écart reste rouge. Trouvée deux fois : lève.
const K = 'html[data-hf-texte-1214] [data-anker="zwilling.leitstand.kette-reste"]';
const HEUTE = `${K} .kvl-kopf,${K} .kvl-posten li{grid-template-columns:minmax(min(10em,55%),1fr) auto} ${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:break-word}`;
const DAMALS = `${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}`;
export function kvlStilDamals(html) {
  let s = html;
  for (const f of [(x) => x, (x) => x.replaceAll(">", "&gt;").replaceAll('"', "&quot;")]) {
    const x = s.split(f(HEUTE));
    if (x.length > 2) throw new Error(`NON PROUVÉ : règle kette-reste trouvée ${x.length - 1} fois`);
    s = x.join(f(DAMALS));
  }
  return s;
}

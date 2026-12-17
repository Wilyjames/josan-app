// ============================================================
//  VERNETZUNG V6 (17.12.2026, B5) — LES GESTES « EN LIGNES » D'UN DOMAINE : un pas du catalogue = une ligne
//  [Ablauf, pas, texte allemand, raison du plafond]. Le geste est plafonné à 1 (signal) avec sa raison, sans exécuteur ;
//  `sonder` remplace des champs pour les rares gestes qui font plus (exécuteur, plafond, brouillon).
//  Ablauf sans préfixe « Dn. » = D1 (le préfixe le plus fréquent) ; id = `<präfix>.<Ablauf sans Dn.>.<pas sans son module>`.
// ============================================================
export function zeilenGesten(praefix, zeilen, sonder = {}) {
  return Object.freeze(zeilen.map(([ablauf, schritt, text, grund]) => {
    const voll = /^D\d\./.test(ablauf) ? ablauf : `D1.${ablauf}`;
    const id = `${praefix}.${voll.slice(3)}.${schritt.slice(schritt.indexOf(".") + 1)}`;
    return Object.freeze({ id, ablauf: voll, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund, ...(sonder[id] || {}) });
  }));
}

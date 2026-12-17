// ============================================================
//  VERNETZUNG V6 (17.12.2026, B5) — LES GESTES « EN LIGNES » D'UN DOMAINE : un pas du catalogue = une ligne
//  [Ablauf, pas, texte allemand, raison du plafond]. Le geste est plafonné à 1 (signal) avec sa raison, sans exécuteur ;
//  `sonder` remplace des champs pour les rares gestes qui font plus (exécuteur, plafond, brouillon).
//  Ablauf sans préfixe « Dn. » : `standard` le complète (« D1. » par défaut ; « » pour les Abläufe de module, p. ex.
//  « fuhrpark.ablauf.flotte ») ; id = `<präfix>.<Ablauf sans Dn.>.<pas sans son module>`.
// ============================================================
export function zeilenGesten(praefix, zeilen, sonder = {}, standard = "D1.") {
  const vergeben = new Set();
  return Object.freeze(zeilen.map(([ablauf, schritt, text, grund]) => {
    const voll = /^D\d\./.test(ablauf) || ablauf.includes(".ablauf.") ? ablauf : `${standard}${ablauf}`;   // « <module>.ablauf.<nom> » : Ablauf de module, sans préfixe
    const kurz = `${praefix}.${voll.replace(/^D\d\./, "")}`;
    // deux pas de modules différents au même nom dans un Ablauf (unterkunft.x / befehle.x) : le second garde son module
    let id = `${kurz}.${schritt.slice(schritt.indexOf(".") + 1)}`;
    if (vergeben.has(id)) id = `${kurz}.${schritt}`;
    vergeben.add(id);
    const s = sonder[id] || {};   // V6.reprise : un exécuteur sans plafond nommé monte à ce que le code permet (gesteDeckel : 3 sans Rückgängig, sinon 4)
    const basis = s.ausfuehren && s.deckel == null ? {} : { deckel: 1, deckelGrund: grund };
    return Object.freeze({ id, ablauf: voll, schritt, text, entwurf: () => ({}), ...basis, ...s });
  }));
}

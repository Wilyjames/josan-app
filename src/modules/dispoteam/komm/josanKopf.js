// ============================================================
//  10.11.2026 · TEAM CONFORT 2 — JOSAN RESTE À PORTÉE PENDANT QU'ON ÉCRIT.
//  le propriétaire : « Bouton Josan : au téléphone, il est masqué tant qu'une conversation est ouverte.
//  C'est voulu, mais on n'y a plus accès pendant qu'on écrit. »
//  Le rond flottant « J » (smart/JosanKnopf, data-anker="josan-knopf") reste masqué quand un fil est
//  ouvert au téléphone (kommRahmen.css, MJ-K2b et §58 : il couvrait l'envoi) — mais il reste DANS le
//  DOM. L'en-tête du fil porte donc une petite entrée « Josan » (team.kopf.josan), montrée par le CSS
//  SEULEMENT là où le rond est masqué (§59), et qui actionne CE MÊME bouton : le même onClick, donc
//  exactement le même tiroir. Le fil n'est pas quitté, la saisie garde son texte.
// ============================================================
export const JOSAN_KNOPF = '[data-anker="josan-knopf"]';

/** Ouvre Josan par le bouton de la maison ; false s'il n'est pas là (rien ne se passe). */
export function josanVomKopf(doc = typeof document !== "undefined" ? document : null) {
  try {
    const k = doc && doc.querySelector ? doc.querySelector(JOSAN_KNOPF) : null;
    if (!k || typeof k.click !== "function") return false;
    k.click();
    return true;
  } catch { return false; }
}

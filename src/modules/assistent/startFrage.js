// ============================================================
//  ASSISTENT · DIE MITGEBRACHTE FRAGE — un autre écran ouvre l'assistant avec une phrase déjà écrite dans le champ.
//  La phrase vit en mémoire, une seule fois et peu de temps : lue par le catalogue de l'assistant (KatalogSchirm.jsx, sa porte `onFrage`), elle s'efface. Rien n'est envoyé : la personne
//  relit et touche « Fragen ». Personne ne dépose rien → "" → le champ vide d'hier. Aucun stockage, aucun réseau.
// ============================================================
export const START_FRIST_MS = 20000;
let frage = null;
/** Dépose la phrase. */
export function startFrageLegen(text, jetzt = Date.now()) { const t = String(text || "").trim(); frage = t ? { t, seit: jetzt } : null; return !!t; }
/** La phrase déposée, ou "". Elle s'efface après le rendu en cours (React peut initialiser un état deux fois de suite). */
export function startFrageNehmen(jetzt = Date.now(), spaeter = (f) => setTimeout(f, 0)) {
  const f = frage; if (!f) return "";
  spaeter(() => { if (frage === f) frage = null; });
  return jetzt - f.seit <= START_FRIST_MS ? f.t : "";
}

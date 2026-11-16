// ============================================================
//  tapSperre — UN GESTE D'ÉCRITURE, PAS DEUX, QUAND LA LISTE GLISSE.
//
//  11.11.2026 · Revue M1. Dans le Planungsassistent, un double clic sur
//  « einplanen » planifiait la personne visée PUIS la suivante : le premier
//  clic la retire de la liste, la suivante glisse sous le doigt et reçoit le
//  second clic. Une garde par bouton ne le voit pas (c'est un autre bouton) :
//  la garde est celle du PANNEAU. Après un geste accepté, les suivants sont
//  ignorés pendant `TAP_SPERRE_MS` : assez pour un double clic, trop court
//  pour gêner deux choix réfléchis.
//  Banc : __tests__/rev-m1-einplanen-doppeltipp.test.js
// ============================================================
export const TAP_SPERRE_MS = 700;

/** Rend `darf(jetzt?)` : vrai au premier geste, faux pendant la fenêtre qui suit. */
export function tapSperre(ms = TAP_SPERRE_MS) {
  let bis = -Infinity;
  return (jetzt = Date.now()) => {
    if (jetzt < bis) return false;
    bis = jetzt + ms;
    return true;
  };
}

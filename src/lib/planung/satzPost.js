// ============================================================
//  08.10.2026 · Wortlaut 455, lot F — « Il se commande aussi en parlant »
//  (docs/KONZEPT-PLANUNGSASSISTENT-V2.md §9) : « Plane Hanau am Montag, 22 bis
//  6, eine SA und zwei SI » dit au Josan-Assistent ouvre le MÊME brouillon que
//  la phrase tapée dans le Planungsassistent. « Une seule vérité, deux
//  entrées. »
//
//  La boîte aux lettres entre les deux écrans : l'assistant DÉPOSE la phrase,
//  le Planungsassistent la RETIRE une fois (et une seule) à son ouverture, la
//  lit avec `planSatz` et montre son brouillon. Rien n'est écrit dans le plan :
//  « Baustelle anlegen » reste le geste de la personne, par la porte de
//  l'écran. La boîte vit en mémoire et, pour survivre au changement d'écran,
//  dans le stockage de session de l'onglet ; un stockage refusé ne casse rien.
// ============================================================
const SCHLUESSEL = "josan:plan-satz";
let briefkasten = null;

const sitzung = () => {
  try { return typeof window !== "undefined" && window.sessionStorage ? window.sessionStorage : null; } catch { return null; }
};

/** Dépose la phrase ; rend `true` si elle est déposée. */
export function satzAblegen(text) {
  const t = String(text == null ? "" : text).trim();
  if (!t) return false;
  briefkasten = t;
  const s = sitzung();
  if (s) { try { s.setItem(SCHLUESSEL, t); } catch { /* la mémoire suffit pour cet onglet */ } }
  for (const fn of [...hoerer]) { try { fn(); } catch { /* un auditeur qui lève ne retient pas la phrase */ } }
  return true;
}

// REPRISE 18.12 (fix:planungspanel_1218) — LE PANNEAU DÉJÀ MONTÉ. Le Planungsassistent ne retirait la phrase qu'à
// son montage : ouvert depuis la page du plan elle-même, l'Assistent déposait une phrase que personne ne lisait avant
// le montage suivant. Sous la clé (AN), le panneau monté s'inscrit ici et, prévenu d'un dépôt, RETIRE lui-même la
// phrase par `satzAbholen` : un seul retrait, jamais deux (le second auditeur trouve la boîte vide). Clé AUS :
// personne ne s'inscrit, la liste reste vide, la boîte se comporte comme hier.
const hoerer = new Set();
/** Inscrit `fn` (appelée sans argument après chaque dépôt) ; rend la désinscription. */
export function satzHoeren(fn) {
  if (typeof fn !== "function") return () => {};
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Retire la phrase déposée (une seule fois), ou rend "". */
export function satzAbholen() {
  let t = briefkasten || "";
  const s = sitzung();
  if (s) {
    try { if (!t) t = s.getItem(SCHLUESSEL) || ""; s.removeItem(SCHLUESSEL); } catch { /* rien à retirer */ }
  }
  briefkasten = null;
  return t;
}

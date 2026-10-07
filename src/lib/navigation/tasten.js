// ============================================================
//  NAVIGATION · LE JEU COURT DE RACCOURCIS. (Clause 407, lot N5 ; clause
//  417 : 7A « le jeu court ».)
//
//    Ctrl+K (⌘K)      la loupe (existait déjà, gardée dans la coque)
//    Alt+← / Alt+→    arrière / avant
//    /                le champ de recherche de l'écran courant, s'il en a un
//    G puis lettre    les écrans les plus courants (table ci-dessous)
//    ?                la feuille des raccourcis
//
//  RÈGLES. Aucun raccourci ne part quand le curseur est dans un champ de
//  saisie (on taperait « g » dans un nom). Aucun ne remplace un geste : tout
//  ce qu'il fait reste faisable à la souris et au doigt. Un « G puis
//  lettre » vers un écran que le profil n'a pas ne s'ouvre pas en silence :
//  la coque le passe à `go`, qui refuse avec son motif.
//
//  Ce module ne touche à rien : il DÉCIDE ce qu'une touche veut dire.
// ============================================================

/** « G puis lettre » : la lettre, l'écran, et le nom que la feuille affiche. */
export const GEHE_ZU = Object.freeze([
  Object.freeze({ taste: "l", view: "lage", wort: "Lage" }),
  Object.freeze({ taste: "w", view: "plan", wort: "Wochenplan" }),
  Object.freeze({ taste: "a", view: "assistent", wort: "Josan-Assistent" }),
  Object.freeze({ taste: "e", view: "entscheidungen", wort: "Entscheidungen" }),
  Object.freeze({ taste: "d", view: "datencenter", wort: "Datencenter" }),
  Object.freeze({ taste: "m", view: "material", wort: "Material" }),
]);

/** Le temps laissé entre « G » et la lettre. */
export const GEHE_ZU_FENSTER_MS = 1500;

/** Vrai quand la touche arrive dans un champ où l'on écrit. */
export function imEingabefeld(ziel) {
  if (!ziel || typeof ziel !== "object") return false;
  const tag = String(ziel.tagName || "").toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const typ = String(ziel.type || "text").toLowerCase();
    return !["button", "checkbox", "radio", "submit", "reset", "range", "color", "file"].includes(typ);
  }
  return Boolean(ziel.isContentEditable);
}

/**
 *  Ce que veut dire une touche.
 *  @param e     { key, ctrlKey, metaKey, altKey, shiftKey, target }
 *  @param stand { gSeit: number|null } — l'instant du « G » en attente
 *  @param jetzt horloge (ms)
 *  @returns { aktion, view?, stand } ; `aktion` vaut null quand la touche ne
 *           veut rien dire ici (elle continue alors son chemin normal).
 */
export function tasteDeuten(e, stand = { gSeit: null }, jetzt = Date.now()) {
  const leer = { aktion: null, stand: { gSeit: null } };
  if (!e || imEingabefeld(e.target)) return leer;
  const key = String(e.key || "");
  if ((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === "k") return { aktion: "lupe", stand: { gSeit: null } };
  if (e.altKey && !e.ctrlKey && !e.metaKey) {
    if (key === "ArrowLeft") return { aktion: "zurueck", stand: { gSeit: null } };
    if (key === "ArrowRight") return { aktion: "vor", stand: { gSeit: null } };
    return leer;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return leer;
  const gOffen = stand && stand.gSeit != null && jetzt - stand.gSeit <= GEHE_ZU_FENSTER_MS;
  if (gOffen) {
    const ziel = GEHE_ZU.find((g) => g.taste === key.toLowerCase());
    return ziel ? { aktion: "gehe", view: ziel.view, stand: { gSeit: null } } : leer;
  }
  if (key === "g" || key === "G") return { aktion: null, stand: { gSeit: jetzt } };
  if (key === "/") return { aktion: "suchfeld", stand: { gSeit: null } };
  if (key === "?") return { aktion: "blatt", stand: { gSeit: null } };
  return leer;
}

// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LA CHAÎNE : le geste d'abord, sa solution ensuite, d'un seul bouton.
//  « Genehmigen und Ersatz übernehmen » appuie sur le bouton du geste (le même chemin, ses mêmes questions), attend que le geste soit
//  vraiment dans l'app, puis ouvre la feuille de la solution (elle relit, demande Ja, garde « Rückgängig »). Rien n'est écrit ici.
//  Le geste n'arrive pas (refusé dans sa boîte, écran quitté, délai passé) : rien ne s'ouvre, le plan reste comme il est.
// ============================================================
let LAUF = 0;
/**
 * @param o.istDa  () => true (ou une promesse) quand le geste est dans l'app
 * @param o.dann   async () => ouvre la suite ; son retour est rendu
 * @param o.bleibt () => false quand l'écran a été quitté (la suite ne s'ouvre plus)
 * @returns Promise<{ art: "offen", wert } | { art: "nicht", grund: "zeit" | "weg" | "neu" }>
 */
export function nachGeste({ istDa, dann, bleibt = () => true, bis = 90000, takt = 400, uhr = () => Date.now(), warten = (ms) => new Promise((ok) => setTimeout(ok, ms)) }) {
  const nr = ++LAUF, ende = uhr() + bis;
  return (async () => {
    for (;;) {
      if (nr !== LAUF) return { art: "nicht", grund: "neu" };
      if (!bleibt()) return { art: "nicht", grund: "weg" };
      let da = false; try { da = (await istDa()) === true; } catch { da = false; }
      if (da) return { art: "offen", wert: await dann() };
      if (uhr() >= ende) return { art: "nicht", grund: "zeit" };
      await warten(takt);
    }
  })();
}
/** Banc : arrête la chaîne en cours. */
export function _ketteHalt() { LAUF += 1; }

/** Le bouton du geste, à côté de la ligne (Anträge : « Genehmigen » dans la même rangée), ou null. */
export function gesteKnopf(el) {
  try { const r = el && el.closest ? el.closest(".antrag-btns") : null, b = r ? r.querySelector("button.ok") : null; return b && !b.disabled ? b : null; } catch { return null; }
}
/** La demande est-elle accordée ? `stand.antraege` : la liste relue là où l'app l'écrit (state:antraege), pas une copie en mémoire. */
export function antragGenehmigt(stand, id) {
  const l = stand && Array.isArray(stand.antraege) ? stand.antraege : [];
  return id != null && l.some((a) => a && String(a.id) === String(id) && String(a.status) === "genehmigt");
}
/** Le message de la feuille, une fois le geste fait : « Zuerst die Abwesenheit eintragen » n'est plus à faire, la chaîne vient de l'inscrire. */
export function ohneAbwesenheitSchritt(g) {
  return g && Array.isArray(g.offen) ? { ...g, offen: g.offen.filter((x) => !(x && /^Zuerst die Abwesenheit/.test(String(x.text || "")))) } : g;
}

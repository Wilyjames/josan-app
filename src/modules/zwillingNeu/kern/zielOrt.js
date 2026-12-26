// ZWILLING NEU — L'OBJET EXACT DERRIÈRE UN BOUTON (MA-2, 23.12.2026).
// Le fait ne porte que son numéro : ni la rôle à qui il manque un droit, ni la semaine d'une facture. La source, elle, les connaît (hooks/useC2Quellen.js) : elle les pose ici,
// et le bouton les lit au moment du geste (kern/Karten.jsx, `hin`). Rien de posé : le bouton fait comme avant. Rien n'est écrit, rien ne quitte ce navigateur.
const orte = new Map();
const klein = (x) => String(x ?? "").toLowerCase();
/** @param liste  les lignes de la source ({ id }) ; @param ort  (ligne) => { view, such?, weekTag?, pfad? } | null */
export function genauMerken(regel, liste, ort) {
  for (const k of [...orte.keys()]) if (k.startsWith(`${klein(regel)}:`)) orte.delete(k);
  for (const x of Array.isArray(liste) ? liste : []) { const o = x && x.id ? ort(x) : null; if (o) orte.set(klein(`${regel}:${x.id}`), o); }
}
/** La chose du bouton, avec son endroit exact si on le connaît et si le bouton ouvre bien cet écran-là. */
export function genauer(x) {
  if (!orte.size || !x || !x.ziel) return x;
  const o = [x.vor, ...(x.ids || [])].map((id) => id && orte.get(klein(id))).find((y) => y && y.view === x.ziel.view); if (!o) return x;
  return { ...x, such: o.such || x.such, ziel: { ...x.ziel, ...(o.projektId ? { projektId: o.projektId } : {}), ...(o.weekTag ? { weekTag: o.weekTag, pfad: o.pfad } : {}) } };
}

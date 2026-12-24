// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · du geste de l'écran à l'événement du moteur (simkern/_vertrag.js, EREIGNIS). PUR.
//  Un geste que le moteur ne sait pas jouer rend null : la ligne se tait, l'écran reste celui d'hier.
//  Aucune donnée de santé ne sort d'ici : le moteur reçoit « nicht einsetzbar » et des dates, jamais une raison.
// ============================================================
const txt = (x) => (x == null ? "" : String(x)).trim();
const iso = (x) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(txt(x)); return m ? m[1] : ""; };
/** L'id de la personne comme l'app la connaît ; sans fiche : « name:… », que le moteur retrouve si le nom est unique. */
export const personId = ({ maId = "", name = "" } = {}) => txt(maId) || (txt(name) ? `name:${txt(name)}` : "");

/** Les gestes que la pièce sait jouer. `daten` : ce que l'écran tient déjà, rien n'est lu ici. */
export const GESTEN = Object.freeze({
  /** Urlaub genehmigen (Verwaltung) : la personne n'est pas là de `von` à `bis`. */
  urlaub({ antrag } = {}) {
    const a = antrag && typeof antrag === "object" ? antrag : null, von = a ? iso(a.von) : "", bis = a ? iso(a.bis || a.von) : "", id = a ? personId(a) : "";
    if (!id || !von || !bis || bis < von) return null;
    return { ereignisse: [{ art: "ausfall", personId: id, von, bis }], wer: txt(a.name), ziel: txt(a.name) ? { ausfall: { wie: "person", name: txt(a.name) } } : null };
  },
});
export const GESTEN_NAMEN = Object.freeze(Object.keys(GESTEN));

/** @returns { ereignisse, wer, ziel } | null. `ziel` : ce que la ville ouvre (josan/post.js#zielRein). */
export function ereignisseAus(geste, daten) {
  const f = GESTEN[geste]; if (!f) return null;
  try { return f(daten || {}); } catch { return null; }
}
/** L'empreinte d'un geste : le même geste ne se recalcule pas à chaque rendu. */
export const gesteSchluessel = (q) => (q ? JSON.stringify(q.ereignisse) : "");

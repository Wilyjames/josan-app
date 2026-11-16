// ============================================================
//  R35 · Cockpit « HEUTE IM EINSATZ » (Inhaber, Screenshot Prod 3.4) —
//  « AB 09H00 », « 06:00-18:00 », « 07:00 - 17:45 » côte à côte : trois
//  graphies pour une seule chose. L'AFFICHAGE seul s'unifie ici
//  (« 07:00 – 17:45 », « ab 09:00 ») ; la valeur saisie ne bouge pas, rien
//  ne s'écrit. Ce qui ne se lit pas comme une heure reste tel quel.
// ============================================================

/** « 9h », « 09H00 », « 7.30 », « 07:00 » → « 09:00 » ; sinon `null`. */
function zeit(t) {
  const m = /^(\d{1,2})\s*(?:[:hH.]\s*(\d{2})?)$/.exec(String(t || "").trim());
  if (!m) return null;
  const h = Number(m[1]);
  if (h > 24) return null;
  return `${String(h).padStart(2, "0")}:${m[2] || "00"}`;
}

/** L'heure d'une Schicht telle qu'on l'affiche. Pur ; « » pour une valeur vide. */
export function uhrzeitAnzeige(roh) {
  const s = String(roh ?? "").trim();
  if (!s) return "";
  const ab = /^ab\s+(.+)$/i.exec(s);
  if (ab) { const z = zeit(ab[1]); return z ? `ab ${z}` : s; }
  const teile = s.split(/\s*[-–—]\s*/);
  if (teile.length === 2) {
    const a = zeit(teile[0]), b = zeit(teile[1]);
    if (a && b) return `${a} – ${b}`;
  }
  return zeit(s) || s;
}

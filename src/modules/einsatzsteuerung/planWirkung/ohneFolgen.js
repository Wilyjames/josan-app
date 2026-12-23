// 23.12.2026 — la ligne courte (PlanWirkungStill.jsx) ne parle que si tout est lu et que rien ne bouge.
export function ohneFolgen({ stand, w, projekte, nichtGelesen }) {
  return !stand.rueckgaengig && !nichtGelesen && Array.isArray(projekte) && projekte.length > 0
    && !w.stunden.length && !w.arbzg.neu.length && !w.arbzg.behoben.length && !w.abdeckung.length
    && !!w.lv.gelesen && !w.lv.zeilen.length;
}

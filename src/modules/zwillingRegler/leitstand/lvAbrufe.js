// ============================================================
//  Les Abrufe du LV en heures (quantités seules) et les projets actifs — PURS, sans autre import.
//  Sortis de leitstand/kette.js (MESURE · ligne 32) : kettePremium/wahrheit.js les lit sans créer de cycle d'import.
// ============================================================
const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();
const num = (v) => { if (v == null || (typeof v === "string" && !v.trim())) return null; const n = typeof v === "number" ? v : Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10));

/** Les projets actifs (ni supprimés, ni archivés). */
export const aktiveProjekte = (projekte) => (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.geloescht && !p.archiviert);

/** Les heures du LV appelées (Abrufe des LN) dans [von, bis] : positions en heures seulement, quantités seules. */
export function bilanzStunden(projekt, von, bis) {
  let h = 0, gefunden = false;
  for (const los of (projekt && Array.isArray(projekt.lose) ? projekt.lose : [])) {
    if (!los) continue;
    const stundenPos = new Set((los.positionen || []).filter((p) => p && /^h$|^std/i.test(txt(p.einheit))).map((p) => txt(p.nr).replace(/\.+$/, "")));
    if (!stundenPos.size) continue;
    gefunden = true;
    for (const a of los.abrufe || []) {
      const d = txt(a && a.datum).slice(0, 10);
      if (!a || !isoOk(d) || d < von || d > bis) continue;
      for (const [nr, m] of Object.entries(a.mengen || {})) if (stundenPos.has(txt(nr).replace(/\.+$/, ""))) h += num(m) || 0;
    }
  }
  return gefunden ? R1(h) : null;
}

// ============================================================
//  07.10.2026 · Wortlaut 377 — « tu n oublie aucun detail ». Les absences du
//  bandeau « Mitarbeiter Abwesendheit », rangées pour l'aperçu de l'import
//  (ImportVorschau.jsx) : chaque absence avec les jours où la même personne
//  est planifiée dans la semaine lue. Fonction PURE, sans écran.
// ============================================================
const nameGleich = (a, b) => String(a || "").trim().toLowerCase().replace(/\s+/g, " ")
  === String(b || "").trim().toLowerCase().replace(/\s+/g, " ");
export function absenzZeilen(wochen) {
  const out = [];
  for (const w of wochen || []) {
    const week = w && w.week;
    const montag = week && week.monday ? new Date(week.monday) : null;
    for (const a of (w && w.absenzen) || []) {
      const eingeplant = [];
      if (montag && a.von) {
        for (let d = 0; d < 7; d++) {
          const dt = new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + d);
          const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
          if (iso < a.von || iso > (a.bis || a.von)) continue;
          for (const b of (week.blocks || [])) for (const p of (b.pers || [])) {
            const x = p && p.perDay && p.perDay[d];
            const wer = x && (String(x.abgerechnet || "").trim() || String(x.gemeldet || "").trim());
            if (wer && nameGleich(wer, a.name)) eingeplant.push({ tag: d, baustelle: String((b.titles || [])[d] || (b.titles || []).find(Boolean) || "").trim(), uhrzeit: (b.days && b.days[d] && b.days[d].uhrzeit) || "" });
          }
        }
      }
      out.push({ woche: w.tag || "", ...a, eingeplant });
    }
  }
  return out;
}

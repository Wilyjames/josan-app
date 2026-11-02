// ============================================================
//  07.10.2026 · Wortlaut 377 — « tu n oublie aucun detail ». Les absences du
//  bandeau « Mitarbeiter Abwesendheit », rangées pour l'aperçu de l'import
//  (ImportVorschau.jsx) : chaque absence avec les jours où la même personne
//  est planifiée dans la semaine lue. Fonction PURE, sans écran.
// ============================================================
const nameGleich = (a, b) => String(a || "").trim().toLowerCase().replace(/\s+/g, " ")
  === String(b || "").trim().toLowerCase().replace(/\s+/g, " ");
/** Le lundi d'une semaine, lu comme un JOUR DE CALENDRIER. « AAAA-MM-JJ » se
 *  reconstruit depuis ses trois nombres (aucun fuseau n'entre) ; tout le reste
 *  — une Date, un horodatage — garde la lecture d'avant. */
function montagVon(monday) {
  if (!monday) return null;
  if (monday instanceof Date) return isNaN(monday) ? null : monday;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(monday).trim());
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(monday);
  return isNaN(d) ? null : d;
}

export function absenzZeilen(wochen) {
  const out = [];
  for (const w of wochen || []) {
    const week = w && w.week;
    // 16.10.2026 · BUGS-947 S121-1 — UN JOUR NU SE LIT COMME UN JOUR, PAS
    // COMME UN INSTANT UTC. `new Date("2026-10-05")` vaut minuit UTC ; sur un
    // appareil réglé à l'ouest de l'UTC (mesure du rapport : America/New_York),
    // `getDate()` rend alors le 4, et les SEPT jours de la semaine glissent
    // d'un cran : l'absence du mardi s'affichait sur le lundi, en face d'un
    // autre chantier. L'application tourne à Berlin, donc à l'est de l'UTC,
    // et le défaut ne mord pas en production — mais un lundi reconstruit
    // depuis ses trois nombres ne dépend d'aucun fuseau, et c'est tout ce
    // qu'on demande à une date de calendrier.
    const montag = montagVon(week && week.monday);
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

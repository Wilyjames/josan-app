// ============================================================
//  Z1 · Q2 LIGNE 63 (13.12.2026, clé zwilling:q2_konzept_1213) — « nie erreicht » DIT SA CAUSE PRINCIPALE.
//  Source : `verlusteJeGlied` (leitstand/kette.js), DÉJÀ calculé par les trois écrans du Leitstand pour le maillon
//  choisi — `jeRegel` trié par heures perdues. Rien n'est recalculé, rien n'est inventé : la cause est celle du
//  Zeitraum affiché (l'historique des semaines ne garde que des heures, pas de causes — l'écran le dit).
//  Sans Zuordnung je Schicht, ou sans perte, la phrase le dit au lieu de nommer une cause.
// ============================================================

/** → null (Soll atteint ou pas assez de semaines) | { art: "ursache", regel, text, stunden, anteil } | { art: "keine_zuordnung" } | { art: "kein_verlust" } */
export function hauptursache(soll, verl) {
  if (!soll || soll.nieErreicht !== true) return null;
  if (!verl) return { art: "keine_zuordnung" };
  const liste = Array.isArray(verl.jeRegel) ? verl.jeRegel.filter((x) => x && Number(x.stunden) > 0) : [];
  if (!liste.length) return { art: "kein_verlust" };
  const top = liste[0];
  const summe = liste.reduce((n, x) => n + Number(x.stunden), 0);
  return { art: "ursache", regel: String(top.regel || ""), text: String(top.text || top.regel || ""),
    stunden: Number(top.stunden), anteil: summe > 0 ? Math.round((Number(top.stunden) / summe) * 100) : null };
}

/** 24.12.2026 : le mot « Verlust » n'est plus dit (le Chef n'en veut pas) : des heures en moins ne sont pas des heures perdues.
 *  La phrase allemande. `fmt(h)` = le formateur d'heures de l'écran ; `tt` = la traduction de l'écran. */
export function hauptursacheText(h, { fmt = (x) => `${x} Std.`, tt = (s) => s } = {}) {
  if (!h) return "";
  if (h.art === "keine_zuordnung") return tt("Hauptursache: nicht bestimmbar — für dieses Glied gibt es keine Zuordnung je Schicht.");
  if (h.art === "kein_verlust") return tt("Hauptursache: im gewählten Zeitraum fehlen an diesem Glied keine Stunden.");
  const text = h.regel === "ohne_fall" ? tt("kein Fall in der Liste erklärt es") : tt(h.text);
  return `${tt("Hauptursache im gewählten Zeitraum")}: ${text} (${fmt(h.stunden)} ${tt("weniger")}${h.anteil != null ? ` · ${h.anteil} % ${tt("der fehlenden Stunden")}` : ""})`;
}

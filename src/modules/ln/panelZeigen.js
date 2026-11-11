// ============================================================
//  REV-LN 1111 · P032-1 — LE PANNEAU OUVERT VIENT À L'ÉCRAN.
//
//  Parcours 032 (téléphone 390×844) : « 🗓 Manuell zuordnen », « Zeitraum
//  auf alle Baustellen » et « Nach A-Nummer » ouvrent leur panneau SOUS les
//  boutons de la box, hors de la zone défilante de la carte (`.sec-b`) : le
//  tap semblait sans effet. Le panneau porte la clef de sa box
//  (`data-panel-id`) ; une fois rendu, il est amené à l'écran.
//  `block: "nearest"` : s'il y est déjà (bureau), rien ne bouge.
//  La clef est COMPARÉE, jamais écrite dans un sélecteur (elle porte « | »).
// ============================================================
export const PANEL_ATTR = "data-panel-id";

export function panelZeigen(key, doc = typeof document === "undefined" ? null : document, wartenMs = 60) {
  const k = String(key || "");
  if (!k || !doc || !doc.querySelectorAll) return;
  setTimeout(() => {
    try {
      const p = [...doc.querySelectorAll(`.ln-panel[${PANEL_ATTR}]`)].find((x) => x.getAttribute(PANEL_ATTR) === k);
      if (p && p.scrollIntoView) p.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch { /* un défilement refusé ne coûte jamais le geste */ }
  }, wartenMs);
}

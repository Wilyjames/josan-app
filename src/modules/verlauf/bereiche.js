// ============================================================
//  11.11.2026 · rev-verlauf V1 — LE BEREICH D'UNE LIGNE SE NOMME EN ALLEMAND.
//
//  Le filtre « Bereich » et chaque ligne du Verlauf montraient le CODE brut
//  pour les domaines que l'écran ne connaissait pas. Or le plus écrit de tous,
//  `plan` (Wochenplan, baustellenName.js et ~35 appels), n'y était pas, ni
//  `stammdaten`, `zeitbefund`, `projekte`, `einsatzsteuerung`… : le menu
//  proposait « plan » et « stammdaten » en minuscules entre « Lohn » et
//  « Material ». Les deux tables vivent ici (et plus dans VerlaufView.jsx)
//  pour qu'un banc les APPELLE.
// ============================================================

export const DOMAENE_LABEL = Object.freeze({
  planung: "Einsatzplanung", plan: "Wochenplan", material: "Material", lohn: "Lohn",
  ln: "Leistungsnachweise", antraege: "Anträge", system: "System", verwaltung: "Verwaltung",
  kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", statistik: "Statistik", koordination: "Koordination",
  unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", chat: "Chat",
  notation: "Bewertung", bestaetigung: "Bestätigung", durchfuehrung: "Durchführung",
  dateien: "Dateien", anschlaege: "Schwarzes Brett", app: "App",
  stammdaten: "Stammdaten", zeitbefund: "Zeiterfassung", projekte: "Projekte",
  einsatzsteuerung: "Einsatzsteuerung", audit: "Audit", assistent: "Assistent",
  notifications: "Mitteilungen", kette: "Ketten", ketten: "Ketten", erfahrung: "Erfahrung",
  dispoteam: "Dispo-Team", datencenter: "Datencenter", smart: "Aufgaben (Smart)",   // P070-03 (parcours 070) : noms repris de son rapport
});

export const DOMAENE_IC = Object.freeze({
  planung: "🗓", plan: "🗓", material: "📦", lohn: "💶", ln: "✅", antraege: "📨", system: "⚙",
  verwaltung: "🗂️", kraftstoff: "⛽", fuhrpark: "🚐", statistik: "📊", koordination: "🎯",
  unterkunft: "🏠", fahrgemeinschaft: "🚗", chat: "💬", notation: "⭐",
  bestaetigung: "🟢", durchfuehrung: "✓", dateien: "📎", anschlaege: "📌", app: "•",
  stammdaten: "🗃", zeitbefund: "⏱", projekte: "📁", einsatzsteuerung: "🧭",
  notifications: "🔔", kette: "🔗", ketten: "🔗", dispoteam: "👥", smart: "🧠",
});

/** Le nom lisible d'un domaine. Un code inconnu (journal append-only : de
 *  vieux codes resteront) devient au moins « Kaskade journal » plutôt que
 *  « kaskade_journal » ; vide → « — ». Ne lève jamais. */
export function bereichName(d, uebersetzen) {
  const t = typeof uebersetzen === "function" ? uebersetzen : (x) => x;
  const c = String(d == null ? "" : d).trim();
  if (!c) return t("—");
  if (Object.prototype.hasOwnProperty.call(DOMAENE_LABEL, c)) return t(DOMAENE_LABEL[c]);
  const roh = c.replace(/_/g, " ");
  return t(roh.charAt(0).toUpperCase() + roh.slice(1));
}

/** L'icône d'un domaine — « • » pour un code inconnu. */
export function bereichIcon(d) {
  const c = String(d == null ? "" : d).trim();
  return Object.prototype.hasOwnProperty.call(DOMAENE_IC, c) ? DOMAENE_IC[c] : "•";
}

// ============================================================
//  11.11.2026 · rev-verlauf V1 — LE BEREICH D'UNE LIGNE SE NOMME EN ALLEMAND.
//
//  Le filtre « Bereich » et chaque ligne du Verlauf montraient le CODE brut
//  pour les domaines que l'écran ne connaissait pas. Or le plus écrit de tous,
//  `plan` (Einsatzplan, baustellenName.js et ~35 appels), n'y était pas, ni
//  `stammdaten`, `zeitbefund`, `projekte`, `einsatzsteuerung`… : le menu
//  proposait « plan » et « stammdaten » en minuscules entre « Lohn » et
//  « Material ». Les deux tables vivent ici (et plus dans VerlaufView.jsx)
//  pour qu'un banc les APPELLE.
// ============================================================

export const DOMAENE_LABEL = Object.freeze({
  planung: "Einsatzplanung", plan: "Einsatzplanung", material: "Material", lohn: "Lohn",
  ln: "Leistungsnachweise", antraege: "Anträge", system: "System", verwaltung: "Verwaltung",
  kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", statistik: "Statistik", koordination: "Koordination",
  unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", chat: "Chat",
  notation: "Bewertung", bestaetigung: "Bestätigung", durchfuehrung: "Durchführung",
  dateien: "Dateien", anschlaege: "Schwarzes Brett", app: "App",
  stammdaten: "Stammdaten", zeitbefund: "Zeiterfassung", projekte: "Projekte",
  einsatzsteuerung: "Einsatzsteuerung", audit: "Audit", nachfassen: "Nachfassen", assistent: "Assistent",
  notifications: "Mitteilungen", kette: "Ketten", ketten: "Ketten", erfahrung: "Erfahrung",
  dispoteam: "Dispo-Team", datencenter: "Datencenter", smart: "Aufgaben (Smart)",
  dossier: "Dossiers", dossiers: "Dossiers", woerterbuch: "Wörterbuch", kaskade_journal: "Kaskaden-Journal",   // F-080-2 (parcours 080)
  sonstige_antraege: "Sonstige Anträge",   // P070-03 (parcours 070) : noms repris de son rapport
});

export const DOMAENE_IC = Object.freeze({
  planung: "🗓", plan: "🗓", material: "📦", lohn: "💶", ln: "✅", antraege: "📨", system: "⚙",
  verwaltung: "🗂️", kraftstoff: "⛽", fuhrpark: "🚐", statistik: "📊", koordination: "🎯",
  unterkunft: "🏠", fahrgemeinschaft: "🚗", chat: "💬", notation: "⭐",
  bestaetigung: "🟢", durchfuehrung: "✓", dateien: "📎", anschlaege: "📌", app: "•",
  stammdaten: "🗃", zeitbefund: "⏱", projekte: "📁", einsatzsteuerung: "🧭",
  notifications: "🔔", kette: "🔗", ketten: "🔗", dispoteam: "👥", smart: "🧠",
  audit: "🔍", nachfassen: "🔍", assistent: "🤖", erfahrung: "🎓", datencenter: "🗄",   // P100-05 : chaque domaine écrit a son icône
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

// ============================================================
//  11.11.2026 · P100-05 (parcours 100) — UN BEREICH, PAS DEUX CODES.
//
//  `plan` (Wochenplan, ~30 appels) et `planung` sont le même Bereich : le
//  filtre proposait « Einsatzplanung » ET « plan », et choisir l'un cachait les
//  lignes de l'autre. Les codes se ramènent à un code CANONIQUE (stable quand
//  la période change, donc le choix du filtre ne saute pas) : la liste n'offre
//  qu'une entrée par Bereich, et le filtre garde toutes les lignes du Bereich.
// ============================================================
const KANON = Object.freeze({ plan: "planung", kette: "ketten" });

/** Le code canonique d'un domaine (`plan` → `planung`) ; les autres inchangés. */
export function bereichKanon(d) {
  const c = String(d == null ? "" : d).trim();
  return Object.prototype.hasOwnProperty.call(KANON, c) ? KANON[c] : c;
}

/** Les Bereiche à offrir au filtre : un code canonique par Bereich, triés. */
export function bereichsAuswahl(codes) {
  return [...new Set((Array.isArray(codes) ? codes : []).map(bereichKanon).filter(Boolean))].sort();
}

/** Les lignes du Bereich choisi (vide = toutes) — `plan` et `planung` ensemble. */
export function bereichFiltern(liste, gewaehlt) {
  const g = bereichKanon(gewaehlt);
  const l = Array.isArray(liste) ? liste : [];
  return g ? l.filter((e) => e && bereichKanon(e.domaene) === g) : l;
}

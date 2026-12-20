// ============================================================
//  HOTFIX LV-HÜLLE (16.12.2026) — le monde du banc. DONNÉES INVENTÉES : aucun nom réel, aucun montant.
// ============================================================
export const HEUTE = "2026-12-16";

/** Une semaine de plan : une Schicht par jour (index du jour), Baustelle rattachée par la ANr. */
export const woche = (monday, tagLabel, anr, fnJeTag, status = "Geplant") => ({
  tag: tagLabel, monday,
  blocks: [{
    titles: Array.from({ length: 7 }, (_, i) => (fnJeTag[i] ? `Baustelle ${anr} (erfunden)` : "")),
    days: Array.from({ length: 7 }, (_, i) => ({ status: fnJeTag[i] ? status : "", uhrzeit: fnJeTag[i] ? "07:00-17:00" : "", anr: fnJeTag[i] ? anr : "" })),
    pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (fnJeTag[i] ? { funktion: fnJeTag[i], gemeldet: `Person ${anr}-${i} (erfunden)` } : {})) }],
  }],
});

const P = (id, anr, zeitraum, sollStunden) => ({ id, titel: `Projekt ${id} (erfunden)`, kunde: "Kunde (erfunden)", anrs: [anr], zeitraum, sollStunden });

// Prévision pas encore mesurable : période à peine entamée (< 10 %), ou sans Zeitraum.
export const JUNG = P("jung", "7001", { von: "2026-12-10", bis: "2027-12-31" }, { 100: 1000 });
export const OHNE_ZEITRAUM = P("ohnez", "7002", null, { 100: 500 });
// Mesurés : Zeitraum terminé (Hülle tenue), Zeitraum terminé et Hülle dépassée.
export const FERTIG = P("fertig", "7003", { von: "2026-11-01", bis: "2026-11-30" }, { 100: 100 });
export const UEBER = P("ueber", "7004", { von: "2026-11-01", bis: "2026-11-30" }, { 100: 5 });
// Sans LV-Soll : hors de la base de la Hülle.
export const OHNE_SOLL = P("ohnes", "7005", { von: "2026-12-01", bis: "2027-06-30" }, {});

// Fonctions hors LV planifiées (4 semaines) : jung 275 ×2 et 200 ×1 ; ohnez 275 ×1 → 3 lignes, 4 Schichten.
export const WEEKS = [
  woche("2026-11-02", "02.11-08.11.26", "7004", ["100 SI", "", "", "", "", "", ""], "Durchgeführt"),
  woche("2026-12-21", "21.12-27.12.26", "7001", ["275 X", "275 X", "200 Y", "100 SI", "", "", ""]),
  woche("2026-12-28", "28.12-03.01.27", "7002", ["275 X", "", "", "", "", "", ""]),
];

export const WELTEN = {
  keinGemessen: [JUNG, OHNE_ZEITRAUM, OHNE_SOLL],
  teil: [JUNG, OHNE_ZEITRAUM, FERTIG, OHNE_SOLL],
  alle: [FERTIG, UEBER, OHNE_SOLL],
  ruhigLeer: [OHNE_SOLL],
  ruhigOhne: [P("jung2", "7009", { von: "2026-12-10", bis: "2027-12-31" }, { 100: 10 })],
};

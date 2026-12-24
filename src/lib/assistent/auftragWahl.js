// ============================================================
//  JOSAN HANDELN 8 (S2-HANDELN, 23.12.2026) — UN ORDRE DE JOSAN EST UNE DÉCISION : il entre dans ENTSCHIEDEN (mémoire de la ville). PUR.
//  Hier : le livre des ordres écrivait une ligne au Verlauf que la mémoire ne lisait pas, et un retour en arrière n'en écrivait aucune.
//  Clé `josan:zwilling_eins_1223` (l'écran la lit et passe `wahl: true`) : la ligne dit aussi l'issue (`ausgang`) et si elle ouvrait seulement un écran (`stufe`) ; le retour écrit
//  la sienne. AUS : les lignes d'hier, au caractère près ; la mémoire n'en prend aucune (elles ne portent pas d'issue).
//  Ce qui sort : le titre de l'ordre et l'issue. Jamais la phrase de la personne ni un nom de destinataire.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
export const JOSAN_AKTION = "assistent_anfrage_gesendet"; export const JOSAN_ZURUECK = "assistent_auftrag_zurueckgenommen"; export const JOSAN_AKTIONEN = Object.freeze([JOSAN_AKTION, JOSAN_ZURUECK]);
export const AUSGANG = Object.freeze({ GANZ: "ganz", TEIL: "teilweise", NICHTS: "nichts", ZURUECK: "zurueck", ZURUECK_TEIL: "zurueck_teilweise", UNKLAR: "unklar" });
const WORT = Object.freeze({ ganz: "ausgeführt", teilweise: "nur teilweise ausgeführt", nichts: "ging nicht", unklar: "nicht bestätigt, bitte prüfen" });

export function ausgangVon(bericht) {
  const l = Array.isArray(bericht) ? bericht : []; const n = l.filter((b) => b && b.stand === "durch").length;
  if (l.some((b) => b && (b.stand === "unklar" || b.stand === "wartet"))) return AUSGANG.UNKLAR;   // 24.12 : le serveur n'a pas confirmé
  return !n ? AUSGANG.NICHTS : n === l.length ? AUSGANG.GANZ : AUSGANG.TEIL;
}

/** L'issue d'un retour ; `null` quand rien n'a été défait : l'ordre tient, rien à écrire. Ce qui n'était pas à défaire (ouvrir un écran) ne compte pas. */
export function ausgangZurueck(bericht, offen = 0) {
  const l = (Array.isArray(bericht) ? bericht : []).filter((b) => b && b.stand !== "nicht_versucht"); const n = l.filter((b) => b.stand === "durch").length;
  return !n ? null : n === l.length && !offen ? AUSGANG.ZURUECK : AUSGANG.ZURUECK_TEIL;
}

/** Les lignes du Verlauf → les choix, dans la forme de direkt/entschieden.js. Pas lu reste `null`. */
export function josanWahlen(eintraege, { jetzt, tage = 14 }) {
  if (!Array.isArray(eintraege)) return null;
  const ab = jetzt - tage * 864e5; const d = (e) => (e && e.details && typeof e.details === "object" ? e.details : {}); const id = (e) => txt(e && e.ref && typeof e.ref === "object" ? e.ref.auftrag : "");
  const meine = eintraege.filter((e) => e && JOSAN_AKTIONEN.includes(e.aktion) && d(e).ausgang && id(e)); const rueck = new Map();
  for (const e of meine) if (e.aktion === JOSAN_ZURUECK && (!rueck.has(id(e)) || d(e).ausgang === AUSGANG.ZURUECK)) rueck.set(id(e), e);
  return meine.filter((e) => e.aktion === JOSAN_AKTION && WORT[d(e).ausgang] && d(e).stufe !== "zeigen" && Date.parse(e.ts) >= ab).map((e) => {
    const r = rueck.get(id(e)); const ganz = r && d(r).ausgang === AUSGANG.ZURUECK;
    return { id: String(e.id), art: "josan", titel: `Mit Josan: ${txt(d(e).titel) || "Auftrag"}`, um: e.ts, von: txt(e.rolle) || null, grund: null, stand: r && !ganz ? "nur teilweise zurückgenommen" : WORT[d(e).ausgang], zurueck: ganz ? { um: r.ts, grund: null } : null, wirkung: null };
  });
}

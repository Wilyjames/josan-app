// ============================================================
//  V2 · GEDÄCHTNIS · lernen1219.js (compte 3, lot K-R9, 19.12.2026) — LA LEÇON D'UN ENGAGEMENT VÉRIFIÉ, PUIS PROPOSÉE.
//  Concept V2 §15.2 (leçons), §15.3 (Josan-Assistent) ; LISTE-RESTE-V2-1218 R9 « apprentissage réel, leçons ».
//  Clé concept:v2_lernen_1219 (AUS) — lue par l'APPELANT, jamais ici. Stockage : table v2_lektion
//  (supabase/migrations/20261219680000_v2_lektion.sql, écrite seulement, jamais appliquée).
//   · après un engagement VÉRIFIÉ (erfüllt / nicht erfüllt), une leçon est notée : quoi (le type de cas et ses conditions
//     comparables), quelle prévision, quel écart, quelle source. Rien n'est inventé : non vérifié, résultat, prévision ou
//     source illisible → AUCUNE leçon, la raison est rendue ;
//   · la fois suivante, dans un cas SEMBLABLE (même type, mêmes conditions), la leçon la plus récente non rejetée est
//     proposée : « Beim letzten Mal … » — jamais un identifiant ni un code dans le texte ;
//   · le Chef (profil Geschäftsführung ou Administrator) l'accepte ou la rejette ; RIEN n'est exécuté (ausgefuehrt: false).
//  Ce que fait `lektionPruefung.js` (contrôle de charge, pas de groupe artificiel) reste à part et inchangé.
//  PUR : aucun import.
// ============================================================

export const LERNEN_SCHALTER = "concept:v2_lernen_1219";
export const LEKTION_TABELLE = "v2_lektion";
export const ERGEBNISSE = Object.freeze(["erfuellt", "nicht_erfuellt"]);
export const ENTSCHEIDER = Object.freeze(["chefin", "master"]);
export const ANTWORTEN = Object.freeze(["angenommen", "abgelehnt"]);
export const KEINE_AUSFUEHRUNG = "Ein Hinweis aus einem früheren Fall, keine Regel: nichts wird automatisch ausgeführt.";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const istTag = (s) => /^\d{4}-\d{2}-\d{2}$/.test(txt(s).slice(0, 10));
const tag = (s) => { const t = txt(s).slice(0, 10); return istTag(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "nicht gelesen"; };
const zahl = (v) => (v == null || v === "" ? null : (Number.isFinite(Number(v)) ? Number(v) : null));
const STD = "Std.";
const fmt = (x) => String(Math.round(x * 10) / 10).replace(".", ",");

/** Les conditions comparables, normalisées : { clé: texte } trié, valeurs vides retirées. */
export function bedingungenNormal(b) {
  if (!istObjekt(b)) return {};
  return Object.fromEntries(Object.keys(b).sort().map((k) => [k, txt(b[k])]).filter(([k, v]) => txt(k) && v));
}

/**
 * La leçon d'un engagement vérifié.
 * @param e { engagementId, vorfall (type de cas, code interne), vorfallText (libellé allemand), bedingungen, geprueft,
 *            ergebnis ("erfuellt"|"nicht_erfuellt"), prognose: { text, wert?, einheit? }, ist: { wert?, einheit? },
 *            quelle: { art (libellé allemand de la source), gelesenAm }, am (jour de la vérification) }
 * → { lektion, grund: null } | { lektion: null, grund }
 */
export function lektionAusEngagement(e = {}) {
  if (!istObjekt(e)) return { lektion: null, grund: "kein Fall gelesen" };
  if (e.geprueft !== true) return { lektion: null, grund: "Ergebnis nicht geprüft" };
  if (!ERGEBNISSE.includes(e.ergebnis)) return { lektion: null, grund: "Ergebnis nicht gelesen" };
  if (!txt(e.engagementId) || !txt(e.vorfall)) return { lektion: null, grund: "Fall nicht zuordenbar" };
  const p = istObjekt(e.prognose) ? e.prognose : {};
  if (!txt(p.text)) return { lektion: null, grund: "Prognose nicht gelesen" };
  const q = istObjekt(e.quelle) ? e.quelle : {};
  if (!txt(q.art)) return { lektion: null, grund: "Quelle nicht gelesen" };
  if (!istTag(e.am)) return { lektion: null, grund: "Datum nicht gelesen" };
  const ist = istObjekt(e.ist) ? e.ist : {};
  const pw = zahl(p.wert), iw = zahl(ist.wert);
  const abweichungStd = pw != null && iw != null && txt(p.einheit) === STD && txt(ist.einheit) === STD ? Math.round((iw - pw) * 10) / 10 : null;
  return {
    grund: null,
    lektion: {
      engagementId: txt(e.engagementId), vorfall: txt(e.vorfall), vorfallText: txt(e.vorfallText) || null,
      bedingungen: bedingungenNormal(e.bedingungen), ergebnis: e.ergebnis,
      prognose: { text: txt(p.text), ...(pw != null ? { wert: pw } : {}), ...(txt(p.einheit) ? { einheit: txt(p.einheit) } : {}) },
      abweichungStd, quelle: { art: txt(q.art), gelesenAm: istTag(q.gelesenAm) ? txt(q.gelesenAm).slice(0, 10) : null },
      am: txt(e.am).slice(0, 10), entscheidung: "offen",
    },
  };
}

/** Deux cas sont semblables : même type, mêmes conditions comparables (mêmes clés, mêmes valeurs), au moins une condition. */
export function aehnlich(fall, lektion) {
  if (!istObjekt(fall) || !istObjekt(lektion) || txt(fall.vorfall) !== txt(lektion.vorfall) || !txt(fall.vorfall)) return false;
  const a = bedingungenNormal(fall.bedingungen), b = bedingungenNormal(lektion.bedingungen);
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length > 0 && ka.length === kb.length && ka.every((k) => a[k] === b[k]);
}

/** Le texte proposé : jamais d'identifiant, jamais de code. */
export function vorschlagText(l) {
  const fall = l.vorfallText || "ein ähnlicher Fall";
  const erg = l.ergebnis === "erfuellt" ? "eingetreten" : "nicht eingetreten";
  const abw = l.abweichungStd == null ? "Abweichung nicht gemessen" : `Abweichung ${l.abweichungStd > 0 ? "+" : ""}${fmt(l.abweichungStd)} ${STD}`;
  const quelle = `Quelle: ${l.quelle.art}${l.quelle.gelesenAm ? `, gelesen am ${tag(l.quelle.gelesenAm)}` : ""}`;
  return `Beim letzten Mal (${tag(l.am)}, ${fall}): Prognose „${l.prognose.text}“ — ${erg} · ${abw} · ${quelle}. ${KEINE_AUSFUEHRUNG}`;
}

/**
 * La leçon à proposer pour un nouveau cas : la plus récente semblable, ni rejetée, ni venue du même engagement.
 * → { vorschlag: { text, frage, gesten, ausgefuehrt: false, lektion }, grund: null } | { vorschlag: null, grund }
 */
export function vorschlagen(fall, lektionen = []) {
  const l = (Array.isArray(lektionen) ? lektionen : [])
    .filter((x) => istObjekt(x) && x.entscheidung !== "abgelehnt" && aehnlich(fall, x) && txt(x.engagementId) !== txt(fall && fall.engagementId))
    .sort((a, b) => (a.am < b.am ? 1 : a.am > b.am ? -1 : 0))[0];
  if (!l) return { vorschlag: null, grund: "kein ähnlicher Fall gelernt" };
  return { grund: null, vorschlag: { text: vorschlagText(l), frage: "Diesen Hinweis übernehmen?", gesten: ["Übernehmen", "Ablehnen"], ausgefuehrt: false, lektion: l } };
}

/**
 * Le Chef répond. → { ok: true, entscheidung, profil, ausgefuehrt: false } | { ok: false, grund }
 * Seuls les profils ENTSCHEIDER décident ; une décision prise ne se reprend pas ; rien n'est exécuté.
 */
export function entscheiden(lektion, antwort, profil) {
  if (!istObjekt(lektion)) return { ok: false, grund: "kein Hinweis" };
  if (!ENTSCHEIDER.includes(txt(profil))) return { ok: false, grund: "nur Geschäftsführung oder Administrator entscheiden" };
  if (!ANTWORTEN.includes(antwort)) return { ok: false, grund: "Antwort nicht gelesen" };
  if (lektion.entscheidung && lektion.entscheidung !== "offen") return { ok: false, grund: "schon entschieden" };
  return { ok: true, entscheidung: antwort, profil: txt(profil), ausgefuehrt: false };
}

/** La ligne de la table v2_lektion (colonnes de la migration 20261219680000). */
export function lektionZeile(l) {
  return { engagement_id: l.engagementId, vorfall: l.vorfall, vorfall_text: l.vorfallText, bedingungen: l.bedingungen, ergebnis: l.ergebnis,
    prognose: l.prognose, abweichung_std: l.abweichungStd, quelle: l.quelle, am: l.am };
}

/** Et retour (lecture) ; une ligne illisible → null (jamais une leçon inventée). */
export function lektionAusZeile(z) {
  if (!istObjekt(z) || !ERGEBNISSE.includes(z.ergebnis) || !txt(z.engagement_id) || !txt(z.vorfall) || !istObjekt(z.prognose) || !istObjekt(z.quelle) || !txt(z.quelle.art)) return null;
  return { engagementId: txt(z.engagement_id), vorfall: txt(z.vorfall), vorfallText: txt(z.vorfall_text) || null, bedingungen: bedingungenNormal(z.bedingungen),
    ergebnis: z.ergebnis, prognose: { ...z.prognose, text: txt(z.prognose.text) }, abweichungStd: zahl(z.abweichung_std),
    quelle: { art: txt(z.quelle.art), gelesenAm: istTag(z.quelle.gelesenAm) ? txt(z.quelle.gelesenAm).slice(0, 10) : null },
    am: txt(z.am).slice(0, 10), entscheidung: ["offen", ...ANTWORTEN].includes(z.entscheidung) ? z.entscheidung : "offen" };
}

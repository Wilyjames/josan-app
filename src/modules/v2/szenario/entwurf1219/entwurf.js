// ============================================================
//  V2 · K-VEROEFF-ENTWURF (compte 3, 19.12.2026) · entwurf.js — UN BROUILLON GARDE SES HYPOTHÈSES ; UNE PUBLICATION DIFFÉRÉE A SON
//  LIBELLÉ (concept §5.5 l.364 : « Un brouillon enregistré conserve ses hypothèses. Une publication différée doit porter un libellé
//  spécifique. Le simple fait de retenir des notifications ne garantit pas l'isolation du plan. Toute vue affiche en permanence son
//  état de travail. » ; étude-1 E1-196, E1-197). Clé concept:v2_entwurf_1219 (AUS), lue dans la carte read_from PASSÉE par l'appelant.
//   · `entwurfAnlegen` : un brouillon figé (copie profonde, gelée) : titre, hypothèses, résultat, base lue (version du plan, sources),
//     identité déterministe « entw-<hex> » ; aucune clé de paie ni de motif d'absence n'est admise.
//   · `entwurfSerialisieren` / `entwurfLesen` : le format texte stable (« v2-entwurf-1 ») — relu, les hypothèses sont IDENTIQUES.
//     Le LIEU de stockage (table ou app_state) reste une décision ouverte (étude-1 §4, LISTE-RESTE §H) : rien n'est écrit ici.
//   · `entwurfNeuBerechnen` : une variante recalculée est un NOUVEAU brouillon qui renvoie à l'origine ; l'original ne change pas.
//   · `grundlageVergleich` : la base a-t-elle changé depuis (version du plan, sources) ? « nicht gelesen » si on ne sait pas.
//   · `veroeffentlichungText` : « Veröffentlicht am … », « Veröffentlichung geplant für … », « überfällig », « Nicht veröffentlicht »,
//     et la mise en garde : notifications retenues ≠ plan isolé.
//   · `arbeitsStandText` : l'état de travail de toute vue (réel / hypothèse sur copie / décision à appliquer).
//  Textes en allemand, dates TT.MM.JJJJ Europe/Berlin, aucun id technique en texte. PUR : aucune horloge (`jetzt` passé), aucune
//  écriture, aucune importation hors v2/kern.
// ============================================================
import { berlinTeile } from "../../kern/zeit.js";

export const V2_ENTWURF_1219 = "concept:v2_entwurf_1219";
export const entwurfAn = (karte) => { try { return !!(karte && karte[V2_ENTWURF_1219] === "an"); } catch { return false; } };
export const FORMAT = "v2-entwurf-1";

export const ARBEITSSTAND = Object.freeze({
  real: "Realer Stand",
  hypothese: "Hypothese auf Kopie — keine Änderung am Einsatzplan",
  entscheidung: "Entscheidung zur Anwendung — wird vor dem Anwenden neu geprüft",
});
export const ENTWURF_TEXT = Object.freeze({
  NICHT_GELESEN: "nicht gelesen",
  NICHT_VEROEFFENTLICHT: "Nicht veröffentlicht",
  NUR_BENACHRICHTIGUNG: "Benachrichtigungen zurückgehalten — der Plan ist trotzdem sichtbar",
  GRUNDLAGE_GLEICH: "Grundlage unverändert",
  ENTWURF: "Entwurf gespeichert — Annahmen bleiben erhalten",
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const VERBOTEN = /(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)/i;
function verboten(x) {
  if (Array.isArray(x)) return x.some(verboten);
  if (x && typeof x === "object") return Object.entries(x).some(([k, v]) => VERBOTEN.test(k) || verboten(v));
  return false;
}
/** JSON canonique (clés triées) : même contenu → même texte → même id. */
function kanonisch(x) {
  if (Array.isArray(x)) return `[${x.map(kanonisch).join(",")}]`;
  if (x && typeof x === "object") return `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${kanonisch(x[k])}`).join(",")}}`;
  return JSON.stringify(x === undefined ? null : x);
}
function fnv(s) {   // FNV-1a 64 bits en deux moitiés 32 bits → 16 hex
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x5bd1e995) >>> 0; }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}
const tief = (x) => (x === undefined ? null : JSON.parse(JSON.stringify(x)));
function gefroren(x) { if (x && typeof x === "object") { Object.values(x).forEach(gefroren); Object.freeze(x); } return x; }
/** « 14.12.2026, 16:00 » (Berlin) ; non entier → « nicht gelesen ». */
export function zeitDe(minute) {
  if (!Number.isInteger(minute)) return ENTWURF_TEXT.NICHT_GELESEN;
  const t = berlinTeile(minute); const [j, m, d] = t.tag.split("-");
  return `${d}.${m}.${j}, ${t.uhr}`;
}

/**
 * @param a { titel, annahmen (objet ou liste, obligatoire), ergebnis?, basis?: { planVersion, gelesenAm, quellen:{nom:"gelesen"|"nicht gelesen"} },
 *            am?: minute, stammtVon?: id }
 * → { ok:true, entwurf } | { ok:false, grund }
 */
export function entwurfAnlegen({ titel = "", annahmen = null, ergebnis = null, basis = null, am = null, stammtVon = null } = {}) {
  const t = txt(titel);
  if (!t || t.length > 200) return { ok: false, grund: "Titel fehlt oder ist zu lang" };
  if (!annahmen || typeof annahmen !== "object" || !Object.keys(annahmen).length) return { ok: false, grund: "Ohne Annahmen kein Entwurf" };
  if (verboten({ annahmen, ergebnis, basis })) return { ok: false, grund: "Lohn- oder Abwesenheitsangaben sind im Entwurf nicht erlaubt" };
  const kern = { format: FORMAT, titel: t, annahmen: tief(annahmen), ergebnis: tief(ergebnis), basis: tief(basis),
    am: Number.isInteger(am) ? am : null, stammtVon: txt(stammtVon) || null };
  const id = `entw-${fnv(kanonisch(kern))}`;
  return { ok: true, entwurf: gefroren({ id, stand: "hypothese", ...kern }) };
}

/** Le texte stable à stocker (où que ce soit). */
export function entwurfSerialisieren(e) { return kanonisch(e); }

/** Relit un brouillon ; vérifie format et identité (rien de modifié en route). → { ok, entwurf } | { ok:false, grund } */
export function entwurfLesen(text) {
  let o;
  try { o = JSON.parse(String(text)); } catch { return { ok: false, grund: ENTWURF_TEXT.NICHT_GELESEN }; }
  if (!o || o.format !== FORMAT || !/^entw-[0-9a-f]{16}$/.test(txt(o.id))) return { ok: false, grund: ENTWURF_TEXT.NICHT_GELESEN };
  const { id, stand, ...kern } = o;
  void stand;
  if (`entw-${fnv(kanonisch(kern))}` !== id) return { ok: false, grund: "Entwurf verändert — Kennung passt nicht" };
  return { ok: true, entwurf: gefroren(o) };
}

/** Une variante recalculée : NOUVEAU brouillon (mêmes hypothèses, nouveau résultat, base actuelle), l'original intact. */
export function entwurfNeuBerechnen(e, { rechne, basis = null, am = null } = {}) {
  if (!e || typeof rechne !== "function") return { ok: false, grund: "nicht gelesen" };
  const r = entwurfAnlegen({ titel: e.titel, annahmen: e.annahmen, ergebnis: rechne(tief(e.annahmen)), basis: basis ?? e.basis, am, stammtVon: e.id });
  return r.ok ? { ok: true, original: e, neu: r.entwurf } : r;
}

/** La base du brouillon contre la base lue maintenant. → { gleich:true|false|null, saetze:[...] } */
export function grundlageVergleich(e, aktuell) {
  const a = e && e.basis, b = aktuell || null;
  if (!a || !b) return { gleich: null, saetze: [`Grundlage: ${ENTWURF_TEXT.NICHT_GELESEN}`] };
  const saetze = [];
  if (!txt(a.planVersion) || !txt(b.planVersion)) saetze.push(`Planversion: ${ENTWURF_TEXT.NICHT_GELESEN}`);
  else if (txt(a.planVersion) !== txt(b.planVersion)) saetze.push(`Planversion ${txt(a.planVersion)} → ${txt(b.planVersion)}`);
  const qa = a.quellen || {}, qb = b.quellen || {};
  for (const k of [...new Set([...Object.keys(qa), ...Object.keys(qb)])].sort()) {
    if (qb[k] !== "gelesen") saetze.push(`${k}: ${ENTWURF_TEXT.NICHT_GELESEN}`);
    else if (qa[k] !== "gelesen") saetze.push(`${k}: jetzt gelesen, im Entwurf nicht`);
  }
  if (!saetze.length) return { gleich: true, saetze: [ENTWURF_TEXT.GRUNDLAGE_GLEICH] };
  const unbekannt = saetze.every((s) => s.endsWith(ENTWURF_TEXT.NICHT_GELESEN));
  return { gleich: unbekannt ? null : false, saetze: [unbekannt ? `Grundlage: ${ENTWURF_TEXT.NICHT_GELESEN}` : "Grundlage geändert — neu berechnen; der Entwurf bleibt erhalten", ...saetze] };
}

/** Le libellé de publication d'un plan. `jetzt` passé (minute). */
export function veroeffentlichungText({ veroeffentlichtAm = null, geplantAm = null, jetzt = null, nurBenachrichtigungZurueck = false } = {}) {
  const extra = nurBenachrichtigungZurueck ? [ENTWURF_TEXT.NUR_BENACHRICHTIGUNG] : [];
  if (!Number.isInteger(jetzt)) return { art: "nicht_gelesen", saetze: [`Veröffentlichung: ${ENTWURF_TEXT.NICHT_GELESEN}`, ...extra] };
  if (Number.isInteger(veroeffentlichtAm) && veroeffentlichtAm <= jetzt) return { art: "veroeffentlicht", saetze: [`Veröffentlicht am ${zeitDe(veroeffentlichtAm)}`, ...extra] };
  if (Number.isInteger(geplantAm) && geplantAm > jetzt) return { art: "geplant", saetze: [`Veröffentlichung geplant für ${zeitDe(geplantAm)} — für Mitarbeiter noch nicht sichtbar`, ...extra] };
  if (Number.isInteger(geplantAm)) return { art: "ueberfaellig", saetze: [`Veröffentlichung war für ${zeitDe(geplantAm)} geplant — nicht bestätigt`, ...extra] };
  return { art: "keine", saetze: [ENTWURF_TEXT.NICHT_VEROEFFENTLICHT, ...extra] };
}

/** L'état de travail d'une vue ; inconnu → « nicht gelesen » (jamais « réel » par défaut). */
export const arbeitsStandText = (stand) => ARBEITSSTAND[stand] || `Arbeitsstand: ${ENTWURF_TEXT.NICHT_GELESEN}`;

/** Les portes : clé AUS (carte absente, sans la clé, ≠ « an ») → null, rien n'est calculé. */
const tor = (f) => (karte, ...a) => (entwurfAn(karte) ? f(...a) : null);
export const entwurf = tor(entwurfAnlegen);
export const entwurfRelesen = tor(entwurfLesen);
export const veroeffentlichung = tor(veroeffentlichungText);
export const arbeitsStand = tor(arbeitsStandText);

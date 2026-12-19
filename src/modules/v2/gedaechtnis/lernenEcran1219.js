// ============================================================
//  V2 · GEDÄCHTNIS · lernenEcran1219.js (compte 3, fenêtre CONCEPT, lot P1 K-LERNEN-ECRAN, 19.12.2026) — LA FICHE D'UNE
//  LEÇON ET SON ADOPTION, À L'ÉCRAN. Concept V2 §15.2 l.1151-1157 ; INVENTAIRE-A-PROGRAMMER l.53.
//  Moteur : lernen1219.js (lot K-R9, table v2_lektion, migration 20261219680000 ÉCRITE seulement). Ici : le MODÈLE de la carte.
//  Clé concept:v2_lernen_ecran_1219 (AUS) ET concept:v2_lernen_1219 ET concept:v2_echte_daten_1217 : sinon rien (null).
//  La fiche (§15.2) : question, type de cas, conditions comparables, action (la prévision notée), cas exclus, cas évaluables,
//  résultats défavorables, effet observé (avec sa dispersion), date de révision, responsable métier. Ce que la table ne
//  garde pas se dit « nicht gelesen » ; un cas non clôturé ou sans donnée ne devient jamais un succès (une leçon n'existe
//  que pour un engagement VÉRIFIÉ, lernen1219.js) ; un écart non mesuré se dit « nicht gemessen ».
//  Adoption (« selon les niveaux de la maison ») : seuls Geschäftsführung et Administrator (ENTSCHEIDER de lernen1219.js)
//  voient « Übernehmen » / « Ablehnen » ; une décision ne se reprend pas, l'ancienne valeur reste affichée ; RIEN n'est exécuté.
//  Mitarbeiter : rien. Table absente ou illisible : « Lektionen: nicht gelesen ».
//  LIBELLÉS PAR LISTE FERMÉE (réserve K-REVUE sur quelle.art) : le type de cas vient du catalogue §12.1 (ereignisse.js), la
//  source, les conditions et leurs valeurs de listes fermées ci-dessous ; tout le reste → un mot neutre, jamais le texte libre
//  de la ligne, jamais un identifiant. Aucun motif d'absence (cas de santé → « Schicht ohne Besetzung »).
//  PUR : aucune horloge, aucun réseau.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ENTSCHEIDER, aehnlich, bedingungenNormal, entscheiden, KEINE_AUSFUEHRUNG } from "./lernen1219.js";
import { ereignisDef, GESUNDHEIT_ARTEN } from "../propagation/ereignisse.js";
import { berlinTeile } from "../kern/zeit.js";

export const LERNEN_ECRAN_SCHALTER = "concept:v2_lernen_ecran_1219";
const ALLE = Object.freeze([LERNEN_ECRAN_SCHALTER, "concept:v2_lernen_1219", "concept:v2_echte_daten_1217"]);
/** Les trois clés AN (lues au moment de l'appel). AUS ou illisible : false. */
export const lernenEcranAn = (an = schalterAn) => { try { return ALLE.every((k) => an(k) === true); } catch { return false; } };

export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const NEUTRAL_FALL = "ein ähnlicher Fall";
export const NEUTRAL_QUELLE = "eine Quelle";
export const NEUTRAL_WERT = "angegeben";

/** LISTE FERMÉE des sources (libellé noté par le moteur → mot affiché). Tout autre libellé → « eine Quelle ». */
export const QUELLE_WORT = Object.freeze({
  Tagesbericht: "Tagesbericht", Wochenplan: "Wochenplan", Bestätigung: "Bestätigung", Leistungsnachweis: "Leistungsnachweis",
  Fahrtenbuch: "Fahrtenbuch", Unterkunft: "Unterkunft", Materialausgabe: "Materialausgabe", Einsatzbericht: "Einsatzbericht",
});
/** LISTE FERMÉE des conditions comparables (clé → mot) et de leurs valeurs (valeur → mot). */
export const BEDINGUNG_WORT = Object.freeze({ plage: "Tageszeit", ort: "Einsatzort", team: "Teamgröße", transport: "Anreise", standort: "Art des Einsatzorts" });
export const WERT_WORT = Object.freeze({
  nacht: "nachts", tag: "tagsüber", "auswärts": "auswärts", heimat: "in der Nähe", bahn: "Bahn", strasse: "Straße",
  mit_fahrer: "mit Fahrer", ohne_fahrer: "ohne Fahrer", gleis: "am Gleis", werkstatt: "Werkstatt",
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const fmt = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
const datum = (iso) => { const t = txt(iso).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : NICHT_GELESEN; };
const vorzeichen = (x) => `${x > 0 ? "+" : ""}${fmt(x)} Std.`;
// « Maßnahme (Prognose) » : JAMAIS le texte libre de la prévision (il vient de la table et pourrait porter un nom, un montant ou un
// motif). Forme FERMÉE : la valeur prévue en Std. (nombre fini, unité exactement « Std. »), sinon « nicht gelesen » (relecture K-REVUE 19.12).
export const prognoseWort = (p) => (p && typeof p.wert === "number" && Number.isFinite(p.wert) && p.einheit === "Std." ? `${fmt(p.wert)} Std. vorhergesagt` : NICHT_GELESEN);

/** Le mot du type de cas : catalogue §12.1 seulement ; santé → « Schicht ohne Besetzung » ; inconnu → neutre. */
export function vorfallWort(vorfall) {
  const v = txt(vorfall);
  if (GESUNDHEIT_ARTEN.includes(v)) return "Schicht ohne Besetzung";
  const d = ereignisDef(v);
  if (!d) return NEUTRAL_FALL;
  return GESUNDHEIT_ARTEN.includes(d.art) ? "Schicht ohne Besetzung" : txt(d.titel) || NEUTRAL_FALL;
}
export const quelleWort = (art) => (Object.prototype.hasOwnProperty.call(QUELLE_WORT, txt(art)) ? QUELLE_WORT[txt(art)] : NEUTRAL_QUELLE);
/** Les conditions, mots fermés seulement : « Tageszeit: nachts · Einsatzort: auswärts » ; clé inconnue → « weitere Bedingung ». */
export function bedingungenWort(b) {
  const n = bedingungenNormal(b);
  const t = Object.entries(n).map(([k, v]) => `${BEDINGUNG_WORT[k] || "weitere Bedingung"}: ${WERT_WORT[v] || NEUTRAL_WERT}`);
  return t.length ? t.join(" · ") : NICHT_GELESEN;
}

/** Le cas courant d'une Schicht : son type (cause du dossier) et sa plage (nuit si le début est entre 18:00 et 06:00, Berlin). */
export function fallAusSchicht({ engagementId, vorfall, segment } = {}) {
  if (!txt(engagementId) || !txt(vorfall) || !segment || !Number.isInteger(segment.von)) return null;
  const h = berlinTeile(segment.von).stunde;
  return { engagementId: txt(engagementId), vorfall: txt(vorfall), bedingungen: { plage: h >= 18 || h < 6 ? "nacht" : "tag" } };
}

/**
 * Le modèle de la carte.
 * @param fall      le cas courant ({ engagementId, vorfall, bedingungen }) ou null
 * @param lektionen les leçons lues (lernen1219.js lektionAusZeile) ; null = table non lue / illisible
 * @param profil    le profil qui regarde
 * → null (rien à montrer : Mitarbeiter, pas de cas) | { zustand: "nicht_gelesen", zeilen } | { zustand: "keine" } | { zustand: "lektion", … }
 */
export function lernenKarte(fall, lektionen, profil, { darfPlan = true } = {}) {
  const p = txt(profil);
  if (!p || p === "mitarbeiter" || !darfPlan || !fall) return null;
  if (!Array.isArray(lektionen)) return Object.freeze({ zustand: "nicht_gelesen", titel: "Beim letzten Mal", zeilen: Object.freeze(["Lektionen: nicht gelesen"]) });
  const gleicherTyp = lektionen.filter((l) => l && txt(l.vorfall) === txt(fall.vorfall) && txt(l.engagementId) !== txt(fall.engagementId));
  const passend = gleicherTyp.filter((l) => aehnlich(fall, l)).sort((a, b) => (a.am < b.am ? 1 : a.am > b.am ? -1 : 0));
  if (!passend.length) return Object.freeze({ zustand: "keine", titel: "Beim letzten Mal", zeilen: Object.freeze(["Noch keine Lektion zu einem ähnlichen Fall."]) });
  const neueste = passend.find((l) => l.entscheidung !== "abgelehnt") || passend[0];
  const gemessen = passend.map((l) => l.abweichungStd).filter((x) => typeof x === "number" && Number.isFinite(x));
  const ungunstig = passend.filter((l) => l.ergebnis === "nicht_erfuellt").length;
  const wirkung = gemessen.length
    ? `${vorzeichen(gemessen.reduce((s, x) => s + x, 0) / gemessen.length)} im Mittel${gemessen.length > 1 ? ` (Streuung ${vorzeichen(Math.min(...gemessen))} bis ${vorzeichen(Math.max(...gemessen))})` : ""} · ${gemessen.length} von ${passend.length} gemessen`
    : NICHT_GEMESSEN;
  const darf = ENTSCHEIDER.includes(p);
  const entschieden = neueste.entscheidung === "angenommen" || neueste.entscheidung === "abgelehnt";
  const felder = Object.freeze([
    ["Frage", "Hilft die frühere Prognose in einem ähnlichen Fall?"],
    ["Art des Falls", vorfallWort(fall.vorfall)],
    ["Vergleichbare Bedingungen", bedingungenWort(fall.bedingungen)],
    ["Maßnahme (Prognose)", prognoseWort(neueste.prognose)],
    ["Ausgeschlossene Fälle", `${gleicherTyp.length - passend.length} mit anderen Bedingungen`],
    ["Auswertbare Fälle", `${passend.length} (nur geprüfte Ergebnisse)`],
    ["Ungünstige Ergebnisse", String(ungunstig)],
    ["Beobachtete Wirkung", wirkung],
    ["Letzter Fall", datum(neueste.am)],
    ["Quelle", `${quelleWort(neueste.quelle && neueste.quelle.art)}${neueste.quelle && neueste.quelle.gelesenAm ? `, gelesen am ${datum(neueste.quelle.gelesenAm)}` : ""}`],
    ["Überprüfung am", NICHT_GELESEN],
    ["Fachlich verantwortlich", NICHT_GELESEN],
  ].map(([k, v]) => Object.freeze({ k, v })));
  return Object.freeze({
    zustand: "lektion", titel: "Beim letzten Mal", felder, hinweis: KEINE_AUSFUEHRUNG, lektion: neueste,
    entscheidung: entschieden ? (neueste.entscheidung === "angenommen" ? "Übernommen (bleibt so; der frühere Stand bleibt sichtbar)" : "Abgelehnt (wird nicht mehr vorgeschlagen)") : "offen",
    gesten: !entschieden && darf ? Object.freeze(["Übernehmen", "Ablehnen"]) : Object.freeze([]),
    wer: darf ? null : "Entscheidung: Geschäftsführung oder Administrator",
  });
}

/** Le geste « Übernehmen » / « Ablehnen » → la décision du moteur (rien n'est exécuté). */
export const GESTE_ANTWORT = Object.freeze({ "Übernehmen": "angenommen", Ablehnen: "abgelehnt" });
export function lernenEntscheiden(karte, geste, profil) {
  if (!karte || karte.zustand !== "lektion") return { ok: false, grund: "kein Hinweis" };
  return entscheiden(karte.lektion, GESTE_ANTWORT[geste], profil);
}

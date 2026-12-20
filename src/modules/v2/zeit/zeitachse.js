// ============================================================
//  V2 · ZEIT · zeitachse.js (R-A, vague 2) — LE TEMPS, LA PRÉVISION ET LA QUALITÉ DES DONNÉES (concept ch. 13).
//   13.1 HORIZONTE, horizontVon : passé, maintenant, 24 h, 7 j, 30 j, 90 j ; un acte réel repart toujours du présent.
//   13.2 fakt, wissenAm, korrekturen : quatre dates (effet, déclaration, réception, vérification) ; ce qu'on savait à un instant.
//   13.3 quelleBewerten : lue complète vide / partielle / non lue / périmée / contradictoire / non autorisée → conclusion permise.
//   13.4 prognose, prognoseAuswerten, fehlerMasse : prévision datée, horizon, périmètre, version ; MAE, biais, part évaluable,
//        comparée à une référence simple (dernière semaine comparable).
//   13.5 ISTZIELE, prognoseGegenIst : la cible « Ist » est nommée à la sauvegarde ; trois écarts, jamais additionnés ;
//        premier démarrage dit quand la première comparaison sera possible.
//   13.6 naechsteWoche, antwortGilt, varianteNeuBerechnen : semaine suivante illisible → dernière lecture complète datée,
//        hypothèse consultable, application en attente ; réponse tardive d'une autre semaine ignorée.
//  Toutes les dates sont des minutes epoch (kern) ; aucune horloge de l'appareil : `jetzt` est toujours passé en argument.
//  PUR : importe seulement le kern et l0.
// ============================================================
import { abweichungen, messwert, NICHT_GEMESSEN } from "../l0/messung.js";
import { berlinTeile, istIsoTag, isoWoche } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const TAG = 1440;

// ------------------------------------------------------------
//  13.1 · horizons
// ------------------------------------------------------------
export const HORIZONTE = Object.freeze([
  { key: "vergangen", bis: 0, genau: "Damaliges Wissen und spätere Korrekturen, beide" },
  { key: "jetzt", bis: 60, genau: "Letzter Stand je Quelle, datiert" },
  { key: "24h", bis: TAG, genau: "je Zeitfenster genau" },
  { key: "7t", bis: 7 * TAG, genau: "ganzer Plan, Nachbarfenster der ersten und letzten Schicht" },
  { key: "30t", bis: 30 * TAG, genau: "Kapazität je Funktion; veröffentlichter Plan, Entwurf und Annahmen getrennt" },
  { key: "90t", bis: 90 * TAG, genau: "Spannen und Annahmen; keine Genauigkeit je Schicht ohne Plan" },
]);

/** L'horizon d'un instant par rapport à `jetzt` (minutes). Au-delà de 90 j : « jenseits ». */
export function horizontVon(zeitpunkt, jetzt) {
  const d = zeitpunkt - jetzt;
  if (d < 0) return "vergangen";
  const h = HORIZONTE.find((x) => x.key !== "vergangen" && d <= x.bis);
  return h ? h.key : "jenseits";
}

/** Un acte réel repart toujours du présent : la vue historique ou prospective ne fait jamais foi pour l'exécution. */
export function ausfuehrungsBasis(ansichtZeitpunkt, jetzt) {
  return { basis: jetzt, hinweis: ansichtZeitpunkt === jetzt ? null : "Vor jeder Ausführung wird der heutige Stand neu gelesen." };
}

// ------------------------------------------------------------
//  13.2 · les quatre dates d'un fait
// ------------------------------------------------------------
/** Un fait : { id, wert, wirkung, meldung, eingang, pruefung, ersetzt? } (dates en minutes ; `ersetzt` = id corrigé). */
export function fakt({ id, wert, wirkung, meldung = null, eingang, pruefung = null, ersetzt = null }) {
  if (!txt(id)) throw new TypeError("Fakt: id fehlt");
  if (!Number.isInteger(wirkung) || !Number.isInteger(eingang)) throw new TypeError("Fakt: Wirkungs- und Eingangsdatum nötig");
  return Object.freeze({ id: txt(id), wert, wirkung, meldung, eingang, pruefung, ersetzt: ersetzt == null ? null : txt(ersetzt) });
}

/**
 * Ce que Josan savait à l'instant `zeitpunkt` pour un objet : les faits reçus avant, la dernière correction reçue l'emportant.
 * Une correction tardive change le résultat du lundi sans changer ce que le responsable savait le lundi matin.
 */
export function wissenAm(fakten = [], zeitpunkt) {
  const bekannt = fakten.filter((f) => f.eingang <= zeitpunkt);
  const ersetzt = new Set(bekannt.map((f) => f.ersetzt).filter(Boolean));
  return bekannt.filter((f) => !ersetzt.has(f.id)).sort((a, b) => a.wirkung - b.wirkung || a.eingang - b.eingang);
}

/** Les corrections reçues après `zeitpunkt` : à présenter à part, jamais fondues dans l'histoire. */
export const korrekturenNach = (fakten = [], zeitpunkt) => fakten.filter((f) => f.ersetzt && f.eingang > zeitpunkt);

/** Jour local Berlin d'un fait de nuit (affichage) ; la durée se calcule sur les instants. */
export const lokalerTag = (minute) => berlinTeile(minute).tag;

// ------------------------------------------------------------
//  13.3 · fiabilité d'une source
// ------------------------------------------------------------
/**
 * @param q { name, gelesen: bool, vollstaendig?: bool, zeilen?: n, stand?: minutes, maxAlter?: minutes, widerspruch?: bool, erlaubt?: bool }
 * @returns { zustand, schluss, verhalten, fuerVerdikt: "gelesen"|"nicht gelesen" }
 */
export function quelleBewerten(q = {}, jetzt) {
  const r = (zustand, schluss, verhalten, ok = false) => ({ name: txt(q.name), zustand, schluss, verhalten, fuerVerdikt: ok ? "gelesen" : "nicht gelesen" });
  if (q.erlaubt === false) return r("nicht erlaubt", "Nur der erlaubte Status", "keine geschützten Einzelheiten zeigen");
  if (!q.gelesen) return r("nicht gelesen", "Kein Schluss über den Rest möglich", "letzten datierten Wert zeigen, neu lesen");
  if (q.widerspruch) return r("widerspruch", "Beide Werte bekannt und unvereinbar", "Quellen behalten, Abgleich zuweisen, Schluss aussetzen");
  if (Number.isInteger(q.stand) && Number.isInteger(q.maxAlter) && jetzt - q.stand > q.maxAlter) return r("veraltet", "Nur Geschichte", "Entscheidungen, die fest darauf bauen, ungültig");
  if (q.vollstaendig === false) return r("teilweise", "Erhaltenes bekannt, Rest unbekannt", "abgedeckten Anteil zeigen, Schlüsse begrenzen");
  if (Number(q.zeilen) === 0) return r("gelesen", "Nichts im tatsächlich abgefragten Umfang", "Umfang und Datum zeigen", true);
  return r("gelesen", "Gelesen und vollständig", "Umfang und Datum zeigen", true);
}

/** Pas d'indicateur global « frais » si une dépendance critique ne l'est pas. */
export function gesamtFrisch(bewertungen = [], kritisch = []) {
  const schlecht = bewertungen.filter((b) => kritisch.includes(b.name) && b.fuerVerdikt !== "gelesen").map((b) => b.name);
  return { frisch: schlecht.length === 0, text: schlecht.length ? `Nicht aktuell: ${schlecht.join(", ")}` : "alle kritischen Quellen gelesen" };
}

// ------------------------------------------------------------
//  13.4 / 13.5 · prévisions vérifiables, prévision juste
// ------------------------------------------------------------
export const ISTZIELE = Object.freeze({
  plan: "Plan, später neu gelesen",
  durchfuehrung: "Durchführung festgestellt",
  nachweis: "LN akzeptiert",
});

/** Une prévision enregistrée : la cible « Ist » est nommée À LA SAUVEGARDE. */
export function prognose({ id, ausgegeben, faellig, umfang, daten = [], regelVersion, wert, einheit = "Std.", ziele = ["plan"] }) {
  if (!txt(id) || !Number.isInteger(ausgegeben) || !Number.isInteger(faellig) || faellig <= ausgegeben) throw new TypeError("Prognose: id, Ausgabe und Fälligkeit nötig");
  if (!txt(regelVersion)) throw new TypeError("Prognose: Regelversion nötig");
  const z = ziele.filter((k) => k in ISTZIELE);
  if (!z.length) throw new TypeError("Prognose: Ist-Ziel bei der Speicherung nennen");
  return Object.freeze({ id: txt(id), ausgegeben, faellig, umfang: txt(umfang), daten: [...daten], regelVersion: txt(regelVersion), wert: messwert({ wert, einheit, art: "prognose" }), ziele: z });
}

/**
 * Compare une prévision à ses « Ist » nommés, seulement à maturité. Écarts étiquetés, jamais additionnés.
 * @param ist { plan?: n, durchfuehrung?: n, nachweis?: n }  absent = « nicht gemessen »
 */
export function prognoseGegenIst(p, ist = {}, jetzt) {
  if (jetzt < p.faellig) return { stand: "nicht_reif", text: `Prognose gespeichert · erster Vergleich möglich ab ${berlinTeile(p.faellig).tag}` };
  const a = abweichungen(p.wert, p.ziele.map((k) => ({ name: ISTZIELE[k], wert: messwert({ wert: ist[k], einheit: p.wert.einheit }) })));
  const unvollstaendig = a.some((x) => x.zustand !== "gemessen");
  return { stand: unvollstaendig ? "ergebnis_unvollstaendig" : "ausgewertet", abweichungen: a };
}

/** Premier démarrage : aucune prévision, ou pas encore de semaine close comparable. */
export function ersterStart(prognosen = [], jetzt) {
  if (!prognosen.length) return "Keine Prognose für diesen Zeitraum gespeichert";
  const reif = prognosen.filter((p) => p.faellig <= jetzt);
  if (!reif.length) {
    const erste = Math.min(...prognosen.map((p) => p.faellig)), aus = Math.min(...prognosen.map((p) => p.ausgegeben));
    return `Prognose gespeichert am ${berlinTeile(aus).tag} · erster Vergleich möglich am ${berlinTeile(erste).tag}`;
  }
  return null;
}

/**
 * Mesures d'erreur sur les seuls cas évaluables : MAE, biais, part évaluable ; comparées à la référence naïve
 * (« dernière semaine comparable »). Référence manquante → erreur inconnue.
 * @param faelle [{ prognose: n|null, ist: n|null, referenz: n|null, grund? }]
 */
export function fehlerMasse(faelle = []) {
  const ok = faelle.filter((f) => Number.isFinite(f.prognose) && Number.isFinite(f.ist));
  const aus = faelle.filter((f) => !ok.includes(f)).map((f) => f.grund || "Wert fehlt");
  if (!ok.length) return { auswertbar: 0, ausgegeben: faelle.length, mae: null, bias: null, referenzMae: null, ausgeschlossen: aus, text: `0 von ${faelle.length} auswertbar · Fehler ${NICHT_GEMESSEN}` };
  const mae = R1(ok.reduce((s, f) => s + Math.abs(f.prognose - f.ist), 0) / ok.length);
  const bias = R1(ok.reduce((s, f) => s + (f.prognose - f.ist), 0) / ok.length);
  const mitRef = ok.filter((f) => Number.isFinite(f.referenz));
  const referenzMae = mitRef.length === ok.length ? R1(mitRef.reduce((s, f) => s + Math.abs(f.referenz - f.ist), 0) / ok.length) : null;
  return { auswertbar: ok.length, ausgegeben: faelle.length, mae, bias, referenzMae, ausgeschlossen: aus,
    besserAlsReferenz: referenzMae == null ? null : mae < referenzMae,
    text: `${ok.length} von ${faelle.length} auswertbar · mittlerer Fehler ${String(mae).replace(".", ",")} Std. · Verzerrung ${bias > 0 ? "+" : ""}${String(bias).replace(".", ",")} Std.` };
}

/** Pas de score de probabilité sans validation hors période de réglage. Aucun pronostic médical individuel. */
export function wahrscheinlichkeitErlaubt({ validiertAusserhalbAnpassung = false, faelle = 0, mindest = 30 } = {}) {
  return validiertAusserhalbAnpassung && faelle >= mindest;
}

// ------------------------------------------------------------
//  13.6 · la semaine suivante illisible
// ------------------------------------------------------------
export const LESE_STAENDE = Object.freeze(["laedt", "fehler", "kein_zugriff", "nicht_veroeffentlicht", "leer", "gelesen"]);

/**
 * @param o { stand, letzteVollstaendig?: { zeitpunkt, umfang, version }, versuch?: minutes, zustaendig? }
 * @returns { verwendbar, variante: "hypothese"|"anwendbar", text }
 */
export function naechsteWoche({ stand, letzteVollstaendig = null, versuch = null, zustaendig = "" } = {}, jetzt) {
  if (!LESE_STAENDE.includes(stand)) throw new TypeError(`Lesestand unbekannt: ${stand}`);
  const zuletzt = letzteVollstaendig ? `Letzte vollständige Lesung ${berlinTeile(letzteVollstaendig.zeitpunkt).tag} ${berlinTeile(letzteVollstaendig.zeitpunkt).uhr} · ${txt(letzteVollstaendig.umfang)}` : "Keine vollständige Lesung";
  const wort = { laedt: "wird geladen", fehler: "Fehler beim Lesen", kein_zugriff: "kein Zugriff", nicht_veroeffentlicht: "Woche nicht veröffentlicht", leer: "Woche gelesen, ohne Zeilen", gelesen: "gelesen" }[stand];
  const lesbar = stand === "gelesen" || stand === "leer";
  return { stand, verwendbar: lesbar, variante: lesbar ? "anwendbar" : "hypothese",
    text: lesbar ? wort : `${wort} · ${zuletzt} · Variante nur als Annahme ansehbar, Anwendung wartet${versuch ? ` · letzter Versuch ${berlinTeile(versuch).uhr}` : ""}${zustaendig ? ` · zuständig: ${zustaendig}` : ""}`,
    alter: letzteVollstaendig ? jetzt - letzteVollstaendig.zeitpunkt : null };
}

/** Une réponse ne vaut que pour la semaine demandée : une réponse tardive de la semaine précédente est ignorée.
 *  fix:v2_antwort_woche_1220 (lot 4, n°105) : la semaine peut être donnée par `montag` (« AAAA-MM-JJ ») OU, à défaut, par
 *  `zeitpunkt` (minute epoch) — ramené au lundi de SA semaine en heure de Berlin (bord dimanche 23:59 / lundi 00:00 Berlin,
 *  quel que soit le fuseau de l'appareil). Avec `montag` (la forme d'hier), la réponse est la même qu'hier. */
export function antwortGilt(antwort, ausgewaehlt) {
  return !!antwort && !!ausgewaehlt && wocheDerAntwort(antwort) === wocheDerAntwort(ausgewaehlt) && antwort.anfrageId === ausgewaehlt.anfrageId;
}
function wocheDerAntwort(x) {
  if (x.montag !== undefined || !Number.isInteger(x.zeitpunkt)) return x.montag;   // la forme d'hier, inchangée
  return isoWoche(berlinTeile(x.zeitpunkt).tag).montag;
}

/** Après reprise : si la version a changé, l'originale est gardée et une variante recalculée dit les postes touchés. */
export function varianteNeuBerechnen(variante, geladen, neuRechnen) {
  if (variante.basisVersion === geladen.version) return { original: variante, neu: null, betroffen: [] };
  const neu = neuRechnen(geladen);
  const alt = new Map((variante.posten || []).map((p) => [p.id, JSON.stringify(p)]));
  const betroffen = (neu.posten || []).filter((p) => alt.get(p.id) !== JSON.stringify(p)).map((p) => p.id)
    .concat([...alt.keys()].filter((id) => !(neu.posten || []).some((p) => p.id === id))).sort();
  return { original: variante, neu: { ...neu, basisVersion: geladen.version, eltern: variante.id }, betroffen };
}

export const istMontag = (iso) => istIsoTag(iso) && new Date(`${iso}T12:00:00Z`).getUTCDay() === 1;

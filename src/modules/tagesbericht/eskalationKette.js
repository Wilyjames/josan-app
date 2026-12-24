// ============================================================
//  ZWILLING · DES PALIERS D'ESCALADE RÉELS (M10, 04.12, lot G2 ; clé zwilling:eskalation_1204).
//  LA CHAÎNE D'ESCALADE d'une étape (ablauf, nr 1–8) ou d'un Ablauf entier (nr 0) : 1 à 4 paliers, dans l'ordre Erinnerung →
//  Vertretung → Leitung → Geschäftsführung (un palier absent est sauté), chacun « nach N Werktagen » après l'échéance (1–60,
//  strictement croissant). Sans chaîne : l'échelle d'hier (les mêmes jours pour toutes les étapes). La chaîne de l'étape vaut,
//  sinon celle de l'Ablauf. Le moteur (20261204100050, phase ⓕ) ne fait que SONNER (geste « erinnern ») : jamais déplacer le
//  Träger, jamais exécuter ; le niveau reste celui d'hier (paie / argent ≤ 1, un humain décide).
//  GARDE-FOU : une étape que le juge du serveur (netz_reglage_schutz, lu par netz_eskalation_lesen().schutz) ne classe pas
//  « frei » — paie, geld, kunde, extra, neu, unbekannt, ohne_freigabe … — ne peut que rappeler (Erinnerung) ou prévenir la
//  Leitung : Vertretung et Geschäftsführung y sont refusées ICI comme au serveur (22023). Juge illisible : refusé.
//  LE REJEU (ce fichier) : la chaîne proposée REJOUÉE sur les 4 dernières semaines réelles (verlauf de netz_zwilling_verlauf, avec
//  `eskalation`, les chaînes en vigueur) — le jumeau (rejoue) tourne deux fois sur les lignes de l'Ablauf : les chaînes en
//  vigueur, puis la chaîne proposée (verlauf.eskalation recalculé pour les étapes de l'Ablauf, garde-fous compris).
//  RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ. CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de
//  personne, aucune donnée de paie.
// ============================================================
import { PALIER_NAMEN, werteVon, tagPlus } from "../../lib/zwilling/reglerSimulation.js"; import { nrMax } from "../../lib/zwilling/katalogTor.js";   // ADAPT-JUMEAU-2 lot 5
import { verlaufAusschnitt, verlaufBasis, rejeuErgebnis, vergleichZeilen, REJEU_TEXT } from "./rejeuReglage.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const TAG = /^\d{4}-\d{2}-\d{2}$/;

export const KETTE_MAX_WERKTAGE = 60;
/** Ce qu'une étape protégée garde : rappeler, prévenir la Leitung. */
export const KETTE_SCHUTZ_ERLAUBT = Object.freeze(["erinnerung", "leitung"]);
export const KETTE_PALIER_TEXT = Object.freeze({ erinnerung: "Erinnerung", vertretung: "Vertretung", leitung: "Leitung", gf: "Geschäftsführung" });

export const KETTE_TEXT = Object.freeze({
  titel: "Eskalationskette",
  was: "Wer nach wie vielen Werktagen über der Frist erinnert wird — für diesen Schritt (oder den ganzen Ablauf). Das Netz erinnert nur: es verschiebt nichts und erledigt nichts.",
  nicht_gelesen: REJEU_TEXT.nicht_gelesen,
  ketten_nicht_gelesen: "Die geltenden Eskalationsketten konnten nicht gelesen werden — keine Simulation möglich.",
  ungueltig: "Kette: 1–4 Stufen in der Reihenfolge Erinnerung, Vertretung, Leitung, Geschäftsführung — Werktage ganzzahlig 1–60, von Stufe zu Stufe steigend.",
  unbekannt: REJEU_TEXT.unbekannt,
  schutz: "Nicht freigegeben: bei diesem Schritt darf die Kette nur erinnern oder die Leitung informieren — Vertretung und Geschäftsführung nicht. Ein Mensch entscheidet.",
  schutz_hinweis: "Geschützter Schritt (Lohn, Geld, Kunde oder nicht freigegeben): nur Erinnerung und Leitung — die Erinnerung bleibt ein Vorschlag, wie bisher.",
  gleich: "Das ist schon die geltende Kette.",
  standard: "Standard (ohne eigene Kette)",
  simuliert: REJEU_TEXT.simuliert,
  verworfen: REJEU_TEXT.verworfen,
  uebernommen: REJEU_TEXT.uebernommen,
  zurueck: REJEU_TEXT.zurueck,
  grund_fehlt: "Der Grund ist zu lang (höchstens 300 Zeichen).",
  kein_recht: "Nur die Geschäftsführung ändert Eskalationsketten.",
  aus: "Eskalationsketten sind ausgeschaltet.",
  konflikt: "Die Kette wurde inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  nicht_gespeichert: REJEU_TEXT.nicht_gespeichert,
  annahme: "Nachgespielt mit denselben Regeln wie der Server: ein Schritt je Tag höchstens eine Stufe, Glocken wie bisher. Die echten Erledigt-Zeitpunkte bleiben gleich.",
  ausschnitt: REJEU_TEXT.ausschnitt,
  nur_erinnern: "Die Kette erinnert nur — sie verschiebt keinen Schritt und erledigt nichts.",
});

/** Une chaîne → la forme du serveur [{ palier, nach_werktagen }] ou null. Accepte les noms seuls (lot L d'hier : les jours de
 *  l'échelle en vigueur, `werte.paliers`), « nom:jours », ou les objets. Ne juge pas la forme (voir ketteFehler). */
export function ketteNormal(wert, werteRoh) {
  if (!Array.isArray(wert) || !wert.length) return null;
  const ist = werteVon(werteRoh).paliers;
  return wert.map((x) => {
    if (istObj(x)) return { palier: txt(x.palier), nach_werktagen: x.nach_werktagen };
    const [name, tage] = txt(x).split(":");
    return { palier: name, nach_werktagen: tage === undefined ? ist[name] : Number(tage) };
  });
}

/** La forme d'une chaîne, comme netz_eskalation_pruefen : null = valable ; sinon le texte. */
export function ketteFehler(kette) {
  if (!Array.isArray(kette) || kette.length < 1 || kette.length > 4) return KETTE_TEXT.ungueltig;
  let p0 = 0; let w0 = 0;
  for (const e of kette) {
    if (!istObj(e) || Object.keys(e).some((k) => k !== "palier" && k !== "nach_werktagen")) return KETTE_TEXT.ungueltig;
    const p = PALIER_NAMEN.indexOf(e.palier) + 1;
    if (p <= p0) return KETTE_TEXT.ungueltig;
    const w = e.nach_werktagen;
    if (!Number.isInteger(w) || w < 1 || w > KETTE_MAX_WERKTAGE || w <= w0) return KETTE_TEXT.ungueltig;
    p0 = p; w0 = w;
  }
  return null;
}
const gleich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** La ligne en vigueur (ablauf, nr) de netz_eskalation_lesen : { kette, version } (null / 0 : jamais réglée). */
export function geltendeKette(antwort, ablaufId, nr) {
  const z = liste(istObj(antwort) ? antwort.ketten : null).find((x) => x.ablauf_id === ablaufId && x.nr === nr);
  return z ? { kette: Array.isArray(z.kette) ? z.kette : null, version: Number.isInteger(z.version) ? z.version : 0 } : { kette: null, version: 0 };
}
/** Le juge du serveur pour une étape (null : « frei ») ; absent ou illisible : « unbekannt » (dans le doute, protégé). */
function schutzVon(antwort, ablaufId, nr) {
  const s = istObj(antwort) && istObj(antwort.schutz) ? antwort.schutz : null;
  if (!s || !(`${ablaufId}#${nr}` in s)) return "unbekannt";
  const v = s[`${ablaufId}#${nr}`];
  return v === null ? null : txt(v) || "unbekannt";
}
const schritteVon = (verlauf, ablaufId) => {
  const a = liste(verlauf && verlauf.ablaeufe).find((x) => x.id === ablaufId);
  return a ? liste(a.schritte).map((s) => s.nr).filter((n) => Number.isInteger(n) && n >= 1 && n <= nrMax(ablaufId)).sort((x, y) => x - y) : null;
};

/**
 * Le brouillon (art eskalation ; wert = noms, « nom:jours » ou objets ; null = sans chaîne propre ; nr null = l'Ablauf) contre
 * l'état en vigueur. → { art, kettenArt: true, ablaufId, nr, wert, alt, stand, schutz, quelle, beleg } | { fehler, … }
 */
export function ketteAenderung(entwurf, verlauf, antwort) {
  const e = istObj(entwurf) ? entwurf : null;
  if (!e || e.art !== "eskalation") return { fehler: KETTE_TEXT.ungueltig };
  if (!istObj(verlauf)) return { fehler: KETTE_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!istObj(antwort) || !Array.isArray(antwort.ketten) || !istObj(antwort.schutz)) return { fehler: KETTE_TEXT.ketten_nicht_gelesen, nichtGelesen: true };
  const ablaufId = txt(e.ablaufId);
  const nr = e.nr == null ? 0 : e.nr;
  const schritte = schritteVon(verlauf, ablaufId);
  if (!schritte || !Number.isInteger(nr) || nr < 0 || nr > nrMax(ablaufId) || (nr > 0 && !schritte.includes(nr))) return { fehler: KETTE_TEXT.unbekannt };
  const wert = e.wert === null ? null : ketteNormal(e.wert, verlauf.einstellungen && verlauf.einstellungen.werte);
  if (e.wert !== null) { const f = ketteFehler(wert); if (f) return { fehler: f }; }
  const schutz = nr > 0 ? schutzVon(antwort, ablaufId, nr) : (schritte.map((n) => schutzVon(antwort, ablaufId, n)).find((x) => x !== null) ?? (schritte.length ? null : "unbekannt"));
  if (wert && schutz !== null && wert.some((x) => !KETTE_SCHUTZ_ERLAUBT.includes(x.palier))) return { fehler: KETTE_TEXT.schutz, abgelehnt: true, nichtVerfuegbar: true, schutz };
  const g = geltendeKette(antwort, ablaufId, nr);
  if (gleich(g.kette, wert)) return { fehler: KETTE_TEXT.gleich, gleich: true };
  return { art: "eskalation", kettenArt: true, ablaufId, nr, signal: null, wert, alt: g.kette, stand: g.version, schutz, eigen: false,
    quelle: e.quelle || "hand", beleg: istObj(e.beleg) ? e.beleg : null };
}

/** Les chaînes en vigueur PAR ÉTAPE de l'Ablauf, la chaîne proposée posée (comme netz_eskalation_ketten : l'étape, sinon
 *  l'Ablauf ; garde-fou du juge ; vide → l'échelle d'hier). → { "ablauf#nr": chaîne } pour les seules étapes de l'Ablauf. */
export function kettenFuer(verlauf, antwort, a) {
  const schritte = schritteVon(verlauf, a.ablaufId) || [];
  const zeile = (nr) => (nr === a.nr ? a.wert : geltendeKette(antwort, a.ablaufId, nr).kette);
  const out = {};
  for (const n of schritte) {
    let k = zeile(n) || zeile(0);
    if (!k || ketteFehler(k)) continue;
    if (schutzVon(antwort, a.ablaufId, n) !== null) k = k.filter((x) => KETTE_SCHUTZ_ERLAUBT.includes(x.palier));
    if (k.length) out[`${a.ablaufId}#${n}`] = k.map((x) => ({ palier: x.palier, nach_werktagen: x.nach_werktagen }));
  }
  return out;
}

/** Le verlauf avec la chaîne proposée (copie ; les autres Abläufe gardent leurs chaînes). */
export function verlaufMitKette(verlauf, antwort, a) {
  const alt = istObj(verlauf.eskalation) ? verlauf.eskalation : {};
  const ohne = Object.fromEntries(Object.entries(alt).filter(([k]) => !k.startsWith(`${a.ablaufId}#`)));
  return { ...verlauf, eskalation: { ...ohne, ...kettenFuer(verlauf, antwort, a) } };
}

/** La clé de cache des chaînes en vigueur d'un Ablauf (le rejeu « avant » en dépend). */
export const kettenSchluessel = (verlauf, ablaufId = null) => {   // la même règle que rejeuPlanSchritte (rejeuReglage.js, lot G2)
  const m = istObj(verlauf && verlauf.eskalation) ? verlauf.eskalation : null;
  if (!m) return "";
  return `|esk:${JSON.stringify(Object.keys(m).sort().filter((k) => !ablaufId || k.startsWith(`${ablaufId}#`)).map((k) => [k, m[k]]))}`;
};

/** LE PLAN du rejeu d'une chaîne (par tranches) : les lignes de l'Ablauf, « avant » recalculé (verlaufBasis), « après » avec la
 *  chaîne proposée ; le réglage du réseau inchangé des deux côtés. → plan (forme de rejeuPlanSchritte) | { fehler } */
export function* kettePlanSchritte(verlauf, a, antwort, { takt = 15 } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: KETTE_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || KETTE_TEXT.ungueltig };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const basis = { werte: werteVon(verlauf.einstellungen && verlauf.einstellungen.werte), stufen: liste(verlauf.stufen).map((z) => ({ ...z })) };
  yield;
  const vBasis = verlaufBasis(verlauf, a.ablaufId);
  yield;
  // « avant » : les chaînes LUES (antwort), pas celles du verlauf — après un Übernehmen, le verlauf de la carte peut dater d'avant
  const vAlt = verlaufMitKette(vBasis, antwort, { ...a, wert: a.alt });
  const vNeu = verlaufMitKette(vBasis, antwort, a);
  yield;
  const altV = verlaufAusschnitt(vAlt, a).verlauf;
  yield;
  const neuV = verlaufAusschnitt(vNeu, a).verlauf;
  const version = verlauf.einstellungen && verlauf.einstellungen.version;
  const schluessel = typeof verlauf.stand === "string" && verlauf.stand
    ? `ablauf:${a.ablaufId}|${verlauf.stand}|${version ?? "-"}|${stichtag}|${takt}${kettenSchluessel(vAlt, a.ablaufId)}` : null;
  return { stichtag, von, takt, a, ein: { alt: basis, neu: basis, p_werte: {}, p_stufen: [] }, ausschnitt: true, vAlt, vNeu, schluessel,
    alt: { verlauf: altV, einstellung: basis }, neu: { verlauf: neuV, einstellung: basis } };
}

/** Les rappels de l'Ablauf par palier : { erinnerung: n, … } (gestes « erinnern » d'un rejeu). */
function proPalier(aktionen, ablaufId) {
  const out = Object.fromEntries(PALIER_NAMEN.map((p) => [p, 0]));
  for (const x of liste(aktionen)) if (x.aktion === "erinnern" && x.ablauf_id === ablaufId && x.palier >= 1 && x.palier <= 4) out[PALIER_NAMEN[x.palier - 1]] += 1;
  return out;
}

/** LE RÉSULTAT : le plan + les deux rejeux → l'écran et le résumé qui part avec « Übernehmen » (art eskalation). */
export function ketteErgebnis(plan, ra, rn) {
  const r = rejeuErgebnis(plan, ra, rn, { verspaetung: null, last: [], gekappt: false });
  const pa = proPalier(ra.aktionen, plan.a.ablaufId); const pn = proPalier(rn.aktionen, plan.a.ablaufId);
  const hinweise = [KETTE_TEXT.nur_erinnern];
  if (plan.a.schutz !== null) hinweise.push(KETTE_TEXT.schutz_hinweis);
  hinweise.push(KETTE_TEXT.ausschnitt);
  const ergebnis = { ...r.ergebnis, art: "eskalation", ablauf_id: plan.a.ablaufId, nr: plan.a.nr,
    ...Object.fromEntries(PALIER_NAMEN.flatMap((p) => [[`${p}_alt`, pa[p]], [`${p}_neu`, pn[p]]])) };
  return { ...r, hinweise, proPalier: { alt: pa, neu: pn }, ergebnis, steuerung: null };
}

// ---- en mots (l'écran) ----
const wtText = (n) => `${n} ${n === 1 ? "Werktag" : "Werktagen"}`;
/** Une chaîne en mots : « Erinnerung nach 1 Werktag → Leitung nach 3 Werktagen » ; null : « Standard (ohne eigene Kette) ». */
export function ketteWorte(kette) {
  if (!Array.isArray(kette) || !kette.length) return KETTE_TEXT.standard;
  return kette.map((x) => `${KETTE_PALIER_TEXT[x.palier] || x.palier} nach ${wtText(x.nach_werktagen)}`).join(" → ");
}
const woText = (a, modelle) => {
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === a.ablaufId);
  const n = m && m.name ? txt(m.name) : a.ablaufId;
  return a.nr > 0 ? `Schritt ${a.nr} (${n})` : `${n} (ganzer Ablauf)`;
};
/** Ce que change le brouillon, en une ligne. */
export function ketteText(a, { modelle = [] } = {}) {
  if (!a || a.fehler) return "";
  return `Eskalation · ${woText(a, modelle)}: ${ketteWorte(a.alt)} ⇒ ${ketteWorte(a.wert)}`;
}
/** Les lignes de la différence : celles du lot R, plus les rappels par Stufe qui changent. */
export function ketteZeilen(r) {
  if (!r || r.fehler) return [];
  const z = vergleichZeilen(r);
  for (const p of PALIER_NAMEN) {
    const x = r.proPalier.alt[p]; const y = r.proPalier.neu[p];
    if (x !== y) z.push({ key: `palier-${p}`, text: `· ${KETTE_PALIER_TEXT[p]}: ${x} → ${y}` });
  }
  return z;
}
/** La réponse d'erreur d'un dépôt en mots ; { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function ketteFehlerText(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(KETTE_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: KETTE_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation/.test(f))) return { text: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.", gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: KETTE_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023" && /Nicht freigegeben/.test(f)) return { text: KETTE_TEXT.schutz, gesperrt: false, neuLaden: false };
  if (code === "22023") return { text: f || KETTE_TEXT.ungueltig, gesperrt: false, neuLaden: false };
  return { text: f || KETTE_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}
const VERSION_ART = Object.freeze({ anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
/** L'historique (netz_eskalation_lesen().liste) en mots ; « Zurücksetzen » sur chaque version encore en vigueur. */
export function ketteVersionZeilen(antwort, { modelle = [] } = {}) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => ({ version: v.version, art: VERSION_ART[v.art] || txt(v.art), zurueckAuf: v.zurueck_auf ?? null,
    text: `Eskalation · ${woText({ ablaufId: txt(v.ablauf_id), nr: v.nr }, modelle)}: ${ketteWorte(v.alt)} ⇒ ${ketteWorte(v.neu)}`,
    grund: txt(v.grund), am: txt(v.geaendert_am), von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true }));
}

// ============================================================
//  ZWILLING · DIE SCHWELLE EINES SIGNALS (M10, 04.12, lot S ; clé zwilling:signal_schwelle_1204).
//  LA SCHWELLE = la « Wartezeit » d'un TYPE de signal (glocke:* / ereignis:*), en heures 0–168 (0 = aucune) : le réseau ne
//  démarre un Ablauf AUTOMATIQUEMENT (niveau ≥ 2) depuis la proposition de ce signal qu'une fois la proposition âgée d'au moins
//  N heures, le signal toujours là — sinon le moteur ferme la proposition (signal_weg) : un faux départ évité. Le Ja de la
//  Leitung, les gestes de niveau 1, les fermetures et les rappels ne sont pas touchés ; aucun niveau ne monte jamais.
//  (Serveur : 20261204100000, porte netz_motor_aktion_anlegen, clé AN seulement.)
//
//  LE REJEU (ce fichier) : la Wartezeit proposée REJOUÉE sur les 4 dernières semaines RÉELLES (le verlauf de
//  netz_zwilling_verlauf, pseudonymisé, aucun nom) — pour chaque proposition « starten » de ce signal dans la fenêtre :
//   · prête (base) : le départ réel du moteur s'il a eu lieu, sinon le premier passage (15 min) après sa naissance ;
//   · départ avec N heures : max(prête, premier passage ≥ naissance + N h) ;
//   · il a lieu si le signal est encore là (pas de fermeture « signal weg » avant), si la Leitung n'a pas décidé avant, et
//     dans la fenêtre ; sinon : évité (signal parti) / décidé à la main / encore en attente au jour du rejeu.
//  On compare la Schwelle EN VIGUEUR (alt) et la PROPOSÉE (neu) : départs en plus / en moins, départs retardés (médiane en
//  heures), étapes ouvertes, charge par fonction (fonction de l'étape 1). Une proposition dont le départ n'est pas automatique
//  (niveau < 2 : à la main, paie ≤ 1, garde-fous) n'est pas touchée : « wirkt nicht », jamais un faux chiffre.
//  RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ : calcul au clic, en mémoire. Seul « Übernehmen » écrit (versionné, annulable).
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de personne, aucune donnée de paie.
// ============================================================
import { stufeVon, einstellungVon, berlinTag, berlinMitternacht, tagPlus } from "../../lib/zwilling/reglerSimulation.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const ms = (x) => { const t = typeof x === "string" || typeof x === "number" ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : null; };
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const H = 3_600_000;

export const SCHWELLE_MAX_STUNDEN = 168;
export const SCHWELLE_MAX_VORSCHLAEGE = 5000;
/** Les types de signal qui peuvent avoir une Schwelle (le serveur juge pareil : 22023 sinon). */
export const SCHWELLE_SIGNAL = /^(glocke|ereignis):[A-Za-z0-9_:#./-]{1,120}$/;
const PSEUDO = /pt_[0-9a-f]{12}|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-/;

export const SCHWELLE_TEXT = Object.freeze({
  titel: "Schwelle eines Signals",
  was: "Wie lange ein Signal da sein muss, bevor das Netz von selbst einen Ablauf startet. Verschwindet das Signal vorher, schließt das Netz den Vorschlag — ein Fehlstart weniger.",
  nicht_gelesen: "Die letzten vier Wochen konnten nicht gelesen werden — keine Simulation möglich.",
  schwellen_nicht_gelesen: "Die geltenden Schwellen konnten nicht gelesen werden — keine Simulation möglich.",
  typ: "Eine Schwelle gibt es nur für Glocken und Ereignisse. Kalender, Schritte, Ketten, Fristen und Regeln verschwinden nicht von selbst.",
  kein_signal: "Dieses Signal ist in den letzten vier Wochen nicht vorgekommen — nichts nachzuspielen.",
  wirkt_nicht: "Wirkt hier nicht: das Netz startet bei diesem Signal nicht von selbst (Stufe 0 oder 1 — ein Mensch entscheidet). Die Schwelle ändert daran nichts.",
  ungueltig: "Wartezeit in ganzen Stunden (0–168).",
  gleich: "Das ist schon die geltende Schwelle.",
  simuliert: "Simuliert: vier Wochen nachgespielt — nichts gespeichert. Prüf den Unterschied, dann „Übernehmen“ oder „Verwerfen“.",
  verworfen: "Verworfen — nichts gespeichert.",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — neue Version",
  grund_fehlt: "Der Grund ist zu lang (höchstens 300 Zeichen).",
  kein_recht: "Nur die Geschäftsführung ändert Schwellen.",
  aus: "Schwellen für Signale sind ausgeschaltet.",
  konflikt: "Die Schwelle wurde inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  annahme: "Nachgespielt mit den echten Zeitpunkten: wann der Vorschlag entstand, wann das Netz startete, wann das Signal verschwand. Eine Schwelle hebt nie eine Stufe; Lohn bleibt höchstens Stufe 1.",
  gekappt: "Mehr Vorschläge als gezählt — die Zahlen sind eine Untergrenze.",
  lohn: "Lohn und Geld: das Netz schlägt nur vor (höchstens Stufe 1) — die Schwelle wirkt dort nie.",
});

const decke = (t, takt) => Math.ceil(t / (takt * 60_000)) * takt * 60_000;
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const rund1 = (x) => (x === null ? null : Math.round(x * 10) / 10);

/** Les signaux réglables de la fenêtre (types, triés) : quelle des propositions « starten », glocke / ereignis, sans pseudonyme. */
export function schwelleSignale(verlauf, schwellen = []) {
  const s = new Set();
  for (const v of liste(verlauf && verlauf.vorschlaege)) {
    const q = txt(v.quelle);
    if (v.tun === "starten" && SCHWELLE_SIGNAL.test(q) && !PSEUDO.test(q)) s.add(q);
  }
  for (const z of liste(schwellen)) if (SCHWELLE_SIGNAL.test(txt(z.signal))) s.add(txt(z.signal));
  return [...s].sort();
}

/** La Schwelle en vigueur d'un signal dans la réponse de netz_signal_schwellen_lesen : { stunden, version } (0 / 0 : jamais réglé). */
export function geltendeSchwelle(antwort, signal) {
  const z = liste(istObj(antwort) ? antwort.schwellen : null).find((x) => x.signal === signal);
  return z ? { stunden: Number.isInteger(z.stunden) ? z.stunden : 0, version: Number.isInteger(z.version) ? z.version : 0 } : { stunden: 0, version: 0 };
}

/**
 * Le changement demandé (brouillon zwillingEntwurf : art signal_schwelle, signal, wert = heures) contre l'état en vigueur.
 * → { signal, wert, alt, stand, quelle, beleg } | { fehler, … }
 */
export function schwelleAenderung(entwurf, antwort) {
  const e = istObj(entwurf) ? entwurf : null;
  if (!e || e.art !== "signal_schwelle") return { fehler: SCHWELLE_TEXT.ungueltig };
  if (!istObj(antwort) || !Array.isArray(antwort.schwellen)) return { fehler: SCHWELLE_TEXT.schwellen_nicht_gelesen, nichtGelesen: true };
  const signal = txt(e.signal);
  if (!SCHWELLE_SIGNAL.test(signal) || PSEUDO.test(signal)) return { fehler: SCHWELLE_TEXT.typ, typ: true };
  if (!Number.isInteger(e.wert) || e.wert < 0 || e.wert > SCHWELLE_MAX_STUNDEN) return { fehler: SCHWELLE_TEXT.ungueltig };
  const g = geltendeSchwelle(antwort, signal);
  if (g.stunden === e.wert) return { fehler: SCHWELLE_TEXT.gleich, gleich: true };
  return { art: "signal_schwelle", signal, wert: e.wert, alt: g.stunden, stand: g.version, quelle: e.quelle || "hand", beleg: istObj(e.beleg) ? e.beleg : null };
}

/**
 * LE REJEU d'une Schwelle sur les 4 semaines du verlauf. → { von, stichtag, signal, alt, neu, vorschlaege, starts, vermieden,
 * entstanden, verzoegert, last, ohneAutomatik, hinweise, ergebnis } | { fehler }. Pur ; aucun appel.
 */
export function schwelleVergleich(verlauf, a, { takt = 15 } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: SCHWELLE_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || SCHWELLE_TEXT.ungueltig };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const vonMs = berlinMitternacht(von);
  const endeMs = berlinMitternacht(tagPlus(stichtag, 1));
  const einstellung = einstellungVon(verlauf, { werte: verlauf.einstellungen && verlauf.einstellungen.werte, stufen: verlauf.stufen });
  const alle = liste(verlauf.vorschlaege).filter((v) => v.tun === "starten" && v.quelle === a.signal && (ms(v.erstellt_am) ?? -Infinity) >= vonMs && (ms(v.erstellt_am) ?? Infinity) < endeMs)
    .sort((x, y) => ms(x.erstellt_am) - ms(y.erstellt_am) || txt(x.id).localeCompare(txt(y.id)));
  if (!alle.length) return { fehler: SCHWELLE_TEXT.kein_signal, nichtVerfuegbar: true };
  const gekappt = alle.length > SCHWELLE_MAX_VORSCHLAEGE;
  const vs = alle.slice(0, SCHWELLE_MAX_VORSCHLAEGE);
  // les gestes du moteur par proposition : premier départ, première fermeture (signal weg) — une passe sur les gestes
  const ids = new Set(vs.map((v) => v.id));
  const start = new Map(); const weg = new Map();
  for (const x of liste(verlauf.aktionen)) {
    if (!ids.has(x.vorschlag_id)) continue;
    const t = ms(x.erstellt_am); if (t === null) continue;
    const m = x.aktion === "starten" ? start : x.aktion === "schliessen" ? weg : null;
    if (m && (!m.has(x.vorschlag_id) || t < m.get(x.vorschlag_id))) m.set(x.vorschlag_id, t);
  }
  const funktionVon = new Map(liste(verlauf.ablaeufe).map((ab) => [ab.id, (liste(ab.schritte).find((s) => s.nr === 1) || {}).funktion_id || null]));
  const stufeCache = new Map();
  const auto = (ablauf) => {
    if (!stufeCache.has(ablauf)) stufeCache.set(ablauf, stufeVon(verlauf, einstellung, { aktion: "starten", ablauf, nr: 1, signal: a.signal }));
    return stufeCache.get(ablauf);
  };
  // le sort d'une proposition sous N heures : { start: ms | null, wie: gestartet | weg | hand | wartet }
  const sort = (v, stunden) => {
    const t0 = ms(v.erstellt_am);
    // prête : le départ réel (sous une Schwelle en vigueur nulle : il porte les plafonds réels du passage), sinon le passage suivant
    const bereit = start.has(v.id) && a.alt === 0 ? Math.max(start.get(v.id), decke(t0, takt)) : decke(t0, takt);
    const t = Math.max(bereit, stunden > 0 ? decke(t0 + stunden * H, takt) : bereit);
    const tw = weg.has(v.id) ? weg.get(v.id) : null;
    const te = v.stand === "angenommen" || v.stand === "verworfen" ? ms(v.entschieden_am) : null;
    if (tw !== null && tw <= t) return { start: null, wie: "weg" };
    if (te !== null && te <= t) return { start: null, wie: "hand" };
    if (t >= endeMs) return { start: null, wie: "wartet" };
    return { start: t, wie: "gestartet" };
  };
  const starts = { alt: 0, neu: 0 }; let vermieden = 0; let entstanden = 0; let ohneAutomatik = 0; let lohn = false;
  const verz = []; const frueher = [];
  const last = new Map();
  const lastZeile = (f) => { const k = f || "?"; if (!last.has(k)) last.set(k, { funktion_id: f || null, alt: 0, neu: 0 }); return last.get(k); };
  const wie = { alt: { weg: 0, hand: 0, wartet: 0 }, neu: { weg: 0, hand: 0, wartet: 0 } };
  for (const v of vs) {
    const st = auto(v.ablauf_id);
    if (st.schutz === "paie" || st.schutz === "geld") lohn = true;
    if (st.stufe < 2) { ohneAutomatik += 1; continue; }
    const sa = sort(v, a.alt); const sn = sort(v, a.wert);
    if (sa.wie !== "gestartet") wie.alt[sa.wie] += 1;
    if (sn.wie !== "gestartet") wie.neu[sn.wie] += 1;
    const l = lastZeile(funktionVon.get(v.ablauf_id) || null);
    if (sa.start !== null) { starts.alt += 1; l.alt += 1; }
    if (sn.start !== null) { starts.neu += 1; l.neu += 1; }
    if (sa.start !== null && sn.start === null) vermieden += 1;
    if (sa.start === null && sn.start !== null) entstanden += 1;
    if (sa.start !== null && sn.start !== null && sn.start !== sa.start) (sn.start > sa.start ? verz : frueher).push((sn.start - sa.start) / H);
  }
  const auto2 = vs.length - ohneAutomatik;
  const hinweise = [];
  if (auto2 === 0) hinweise.push(SCHWELLE_TEXT.wirkt_nicht);
  if (lohn) hinweise.push(SCHWELLE_TEXT.lohn);
  if (gekappt) hinweise.push(SCHWELLE_TEXT.gekappt);
  const verzoegert = { anzahl: verz.length, median_h: rund1(median(verz)), frueher: frueher.length, frueher_median_h: rund1(median(frueher.map((x) => -x))) };
  const lastListe = [...last.values()].sort((x, y) => txt(x.funktion_id).localeCompare(txt(y.funktion_id)));
  const ergebnis = {
    von, stichtag, art: "signal_schwelle", stunden_alt: a.alt, stunden_neu: a.wert, vorschlaege: vs.length, automatisch: auto2,
    starts_alt: starts.alt, starts_neu: starts.neu, vermieden, entstanden, verzoegert: verzoegert.anzahl, verzoegert_median_h: verzoegert.median_h,
    frueher: verzoegert.frueher, ohne_automatik: ohneAutomatik,
  };
  return { von, stichtag, signal: a.signal, aenderung: a, vorschlaege: vs.length, automatisch: auto2, ohneAutomatik, starts, vermieden,
    entstanden, verzoegert, wie, last: lastListe, gekappt, wirktNicht: auto2 === 0, hinweise, ergebnis };
}

// ---- en mots (l'écran) ----
const name = (funktionen, id) => (Array.isArray(funktionen) ? funktionen.find((f) => f && f.id === id) : null)?.name || id || "ohne Funktion";
const vz = (d) => (d > 0 ? `+${d}` : d < 0 ? `${d}` : "±0");
const std = (n) => (n === 0 ? "keine" : `${n} ${n === 1 ? "Stunde" : "Stunden"}`);

/** Ce que change le brouillon, en une ligne : « Schwelle · glocke:x: keine → 4 Stunden ». */
export function schwelleText(a) {
  if (!a || a.fehler) return "";
  return `Schwelle · ${a.signal}: ${std(a.alt)} → ${std(a.wert)}`;
}

/** Les lignes de la différence : [{ key, text }]. */
export function schwelleZeilen(r) {
  if (!r || r.fehler) return [];
  const z = [];
  z.push({ key: "vorschlaege", text: `Vorschläge dieses Signals in vier Wochen: ${r.vorschlaege} (davon startet das Netz von selbst: ${r.automatisch})` });
  if (r.wirktNicht) return z;
  z.push({ key: "starts", text: `Automatische Starts (= geöffnete Schritte): ${r.starts.alt} → ${r.starts.neu} (${vz(r.starts.neu - r.starts.alt)})` });
  z.push({ key: "weniger", text: `Weniger ausgelöst (Signal vorher verschwunden — Fehlstart vermieden): ${r.vermieden}` });
  z.push({ key: "mehr", text: `Mehr ausgelöst: ${r.entstanden}` });
  if (r.verzoegert.anzahl) z.push({ key: "spaeter", text: `Später gestartet: ${r.verzoegert.anzahl} (Median ${String(r.verzoegert.median_h).replace(".", ",")} h)` });
  if (r.verzoegert.frueher) z.push({ key: "frueher", text: `Früher gestartet: ${r.verzoegert.frueher} (Median ${String(r.verzoegert.frueher_median_h).replace(".", ",")} h)` });
  if (r.wie.neu.hand > r.wie.alt.hand) z.push({ key: "hand", text: `Vorher von Hand entschieden: ${r.wie.alt.hand} → ${r.wie.neu.hand}` });
  if (r.wie.neu.wartet) z.push({ key: "wartet", text: `Am Stichtag noch in der Wartezeit: ${r.wie.neu.wartet}` });
  return z;
}

/** La charge par fonction (étape 1 de l'Ablauf démarré), seulement celles qui changent : [{ key, text }]. */
export function schwelleLastZeilen(r, { funktionen = [] } = {}) {
  if (!r || r.fehler) return [];
  return r.last.filter((l) => l.alt !== l.neu).map((l) => ({ key: l.funktion_id || "?", text: `${name(funktionen, l.funktion_id)}: Starts ${l.alt} → ${l.neu} (${vz(l.neu - l.alt)})` }));
}

/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots ; { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function schwelleFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(SCHWELLE_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: SCHWELLE_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation/.test(f))) return { text: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.", gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: SCHWELLE_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023") return { text: f || SCHWELLE_TEXT.ungueltig, gesperrt: false, neuLaden: false };
  return { text: f || SCHWELLE_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}

const VERSION_ART = Object.freeze({ anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
/** L'historique (netz_signal_schwellen_lesen().liste) en mots ; « Zurücksetzen » sur chaque version encore en vigueur. */
export function schwelleVersionZeilen(antwort) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => ({ version: v.version, art: VERSION_ART[v.art] || txt(v.art), zurueckAuf: v.zurueck_auf ?? null,
    text: `Schwelle · ${txt(v.signal)}: ${std(v.alt)} → ${std(v.neu)}`, grund: txt(v.grund), am: txt(v.geaendert_am),
    von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true }));
}

/** Le jour de Berlin d'un instant ISO (pour l'écran) ; "" si illisible. */
export const schwelleTag = (iso) => { const t = ms(iso); return t === null ? "" : berlinTag(t); };

// ============================================================
//  PLANSPIEL · KONZEPT P4 (clé planspiel:konzept_zeit_1221, AUS par défaut) — concept V2 ch. 13 : le temps, la prévision et la
//  qualité des données, dans la ville. Ordre du Chef : le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir le FAIRE.
//   · 13.1 PLUSIEURS HORIZONS : Vergangenheit · Jetzt · 24 Std. · 7 Tage · 30 Tage · 90 Tage, chacun avec ce qui y domine et ce que
//     la ville en a lu ; la date de référence de la vue reste écrite (Zeitregler de la ville : les Einsatzzusagen de P1 suivent la
//     semaine choisie — l'hôte) ; un geste réel repart toujours du présent.
//   · 13.2 LES QUATRE DATES D'UN FAIT : Wirkung (le dienst), Meldung (erfasst), Eingang bei Josan (gelesen), letzte Prüfung —
//     « nicht gelesen » quand l'app ne la garde pas ; nuit : fin au jour suivant, fuseau Europe/Berlin, nuit du changement d'heure.
//   · 13.3 LA FIABILITÉ D'UNE SOURCE : par source lue par la ville, son état et la conclusion permise (règle de la V2
//     v2/zeit/zeitachse.js#quelleBewerten, injectée) ; aucune pastille « aktuell » si une source critique ne l'est pas.
//   · 13.4 / 13.5 PRÉVISIONS VÉRIFIABLES : pour chaque semaine close de l'historique, le Bezug (Beauftragt) contre trois Ist nommés
//     (Plan, Durchgeführt, Nachgewiesen) — trois écarts jamais additionnés ; le plan comme prévision de la Durchführung, contre la
//     référence simple « Vorwoche » (MAE, Verzerrung, part évaluable : v2 #fehlerMasse, injectée).
//   · 13.6 LA SEMAINE SUIVANTE ILLISIBLE : lue / lue sans ligne / pas déposée → variante seulement comme hypothèse.
//  MODULE PUR : aucun réseau, aucune horloge, aucune écriture ; seul import : le lecteur pur voisin (dates, nombres).
// ============================================================
import { datumDe, zahlDe } from "./engagement1221.js";

export const ZEIT_KONZEPT_SCHALTER = "planspiel:konzept_zeit_1221";
/** Le lieu EXISTANT « Zeit » de la ville (L3, host/zeitOrt1221.js) que le bouton ouvre (PL_SEITE.innen). */
export const ZEIT_ORT = "ort.zeit";
export const NICHT_GELESEN = "nicht gelesen";

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const std = (n) => (zahl(n) == null ? "—" : `${zahlDe(n)} Std.`);
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const R1 = (x) => Math.round(x * 10) / 10;

// ------------------------------------------------------------
//  1 · LES HORIZONS (13.1)
// ------------------------------------------------------------
export const HORIZONTE_1221 = Object.freeze([
  { key: "vergangen", wort: "Vergangenheit", was: "Was man damals wusste, spätere Korrekturen und die Entscheidungen von damals. Beide Lesungen bleiben." },
  { key: "jetzt", wort: "Jetzt", was: "Letzter Stand der Einsatzzusagen, offene Antworten, Versionskonflikte. Jede Quelle mit Datum." },
  { key: "24h", wort: "Nächste 24 Std.", was: "Abfahrtszeiten, Bestätigungen, gebundene Mittel, Zeit für Ersatz. Genau je Zeitfenster." },
  { key: "7t", wort: "7 Tage", was: "Ganzer Plan, Reserven, Ruhezeiten, Unterkunft, Bestand, Vertretungen; die Nachbarfenster der ersten und letzten Schicht." },
  { key: "30t", wort: "30 Tage", was: "Kapazität je Funktion, Fristen, Last der Teams. Veröffentlichter Plan, Entwurf und Annahmen getrennt." },
  { key: "90t", wort: "90 Tage", was: "Ausbildung, Einstellung, große Verträge, Investitionen. Spannen und Annahmen, keine Genauigkeit je Schicht." },
]);

/** La date de référence de la vue (13.1 : « toujours écrite ») depuis app.zeit (Zeitregler) ; sans Zeitregler : Jetzt. */
export function bezugAus(zeit, heute) {
  const z = istObj(zeit) ? zeit : null;
  if (!z || z.jetzt !== false) return { art: "jetzt", wort: "Jetzt", text: `Jetzt · Stand ${datumDe(heute) || NICHT_GELESEN}`, montag: z && TAG.test(txt(z.montag)) ? z.montag : null, nurLesen: false };
  const wort = z.art === "vergangenheit" ? "Vergangenheit" : "Vorschau";
  return { art: txt(z.art) || "vorschau", wort, text: `${wort} · ${txt(z.text) || txt(z.kw) || NICHT_GELESEN}${TAG.test(txt(z.montag)) ? ` · Woche ab ${datumDe(z.montag)}` : ""}`,
    montag: TAG.test(txt(z.montag)) ? z.montag : null, nurLesen: true, satz: txt(z.satz) || null,
    regel: "Ein echter Schritt geht immer vom heutigen Stand aus: die App prüft vor dem Ausführen den aktuellen Stand." };
}

/** Les six horizons avec ce que la ville en a lu (jamais inventé). */
export function horizonteAus({ engagement = null, heute = "", historie = null, bezug = null } = {}) {
  const E = istObj(engagement) ? liste(engagement.engagements) : null;
  const morgen = TAG.test(heute) ? plusTag(heute, 1) : null;
  const h24 = E && morgen ? E.filter((e) => e.iso === heute || e.iso === morgen) : null;
  const lies = {
    vergangen: historie && historie.wochen ? `${historie.wochen} ${historie.wochen === 1 ? "Woche" : "Wochen"} der Kette gelesen; mit dem Zeitregler zurückblättern.` : `Verlauf: ${NICHT_GELESEN}.`,
    jetzt: bezug && bezug.art !== "jetzt" ? `Die Ansicht zeigt nicht jetzt: ${bezug.text}.` : E ? `${E.length} Einsatzzusagen in der Woche der Kette.` : `Einsatzzusagen: ${NICHT_GELESEN}.`,
    "24h": h24 ? `${h24.length} Einsatzzusagen heute und morgen, davon ${h24.filter((e) => e.team && e.team.art !== "bereit").length} nicht bereit.` : `${NICHT_GELESEN}.`,
    "7t": E ? `${E.length} Einsatzzusagen der Woche: ${E.filter((e) => e.team && e.team.art === "bereit").length} bereit, ${E.filter((e) => e.team && e.team.art === "wackelt").length} wackeln, ${E.filter((e) => e.team && e.team.art === "verhindert").length} verhindert.` : `${NICHT_GELESEN}.`,
    "30t": "Veröffentlicht, Entwurf, Annahme: nicht gelesen (der Stand „Plan senden“ ist für die V2 nicht abgelegt). Nie zusammengezählt.",
    "90t": "Nur Spannen und Annahmen. Ohne Plan wäre eine Zahl je Schicht irreführend.",
  };
  return HORIZONTE_1221.map((h) => ({ ...h, gelesen: lies[h.key] }));
}

// ------------------------------------------------------------
//  2 · LES QUATRE DATES D'UN FAIT (13.2)
// ------------------------------------------------------------
/** Le dernier dimanche d'un mois (ISO) — jour du changement d'heure en Europe (mars, octobre). */
function letzterSonntag(jahr, monat) {
  const d = new Date(Date.UTC(jahr, monat, 0, 12));   // le dernier jour du mois (monat : 1–12)
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return d.toISOString().slice(0, 10);
}
export function zeitumstellung(iso) {
  if (!TAG.test(txt(iso))) return null;
  const j = Number(iso.slice(0, 4));
  if (iso === letzterSonntag(j, 3)) return "Sommerzeit beginnt (eine Stunde weniger)";
  if (iso === letzterSonntag(j, 10)) return "Winterzeit beginnt (eine Stunde mehr)";
  return null;
}
const minuten = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(hhmm)); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

/**
 * Les quatre dates d'une Einsatzzusage. gelesenAm : TT.MM.JJJJ (et heure) de la lecture de la ville, ou null.
 * → { wirkung, meldung, eingang, pruefung, nacht: string|null, umstellung: string|null }
 */
export function vierDaten(e, { gelesenAm = null } = {}) {
  if (!istObj(e)) return null;
  const [a, b] = txt(e.plage).split("–");
  const va = minuten(a), vb = minuten(b);
  const ueber = va != null && vb != null && vb <= va;
  const ende = ueber && TAG.test(e.iso) ? plusTag(e.iso, 1) : e.iso;
  const um = zeitumstellung(e.iso) || (ueber ? zeitumstellung(ende) : null);
  return {
    wirkung: `${datumDe(e.iso)} · ${txt(e.plage) || "Uhrzeit nicht im Plan"}${ueber ? ` (endet am ${datumDe(ende)})` : ""}`,
    meldung: NICHT_GELESEN,
    eingang: gelesenAm || NICHT_GELESEN,
    pruefung: gelesenAm || NICHT_GELESEN,
    nacht: ueber ? "Nachtdienst: Dauer aus festen Zeitpunkten, Tage in Ortszeit (Europe/Berlin)." : null,
    umstellung: um ? `Nacht der Zeitumstellung: ${um}. Die Dauer wird gesondert geprüft; Tageszuordnung und Lohn bleiben bei ihren Modulen.` : null,
  };
}

// ------------------------------------------------------------
//  3 · LA FIABILITÉ DES SOURCES (13.3)
// ------------------------------------------------------------
const ZEIT_DE = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const zeitDe = (iso) => { const d = new Date(iso || NaN); return Number.isNaN(d.getTime()) ? null : `${ZEIT_DE.format(d)} Uhr`; };   // R23 1222 : l'heure de CETTE source
/**
 * lesungen : [{ name, titel, gelesen, vollstaendig, zeilen, erlaubt, kritisch, stand }] ; bewerten = zeitachse#quelleBewerten.
 * → { eintraege: [{ name, titel, zustand, schluss, verhalten, stand, kritisch }], gesamt: { frisch, text } }
 */
export function quellenAus(lesungen, { bewerten = null, gelesenAm = null } = {}) {
  const L = liste(lesungen);
  const eintraege = L.map((q) => {
    let b = null; try { b = typeof bewerten === "function" ? bewerten(q, Number.isInteger(q.jetzt) ? q.jetzt : 0) : null; } catch { b = null; }
    const zustand = b ? b.zustand : q.erlaubt === false ? "nicht erlaubt" : q.gelesen ? "gelesen" : "nicht gelesen";
    const geschuetzt = zustand === "nicht erlaubt";
    return { name: txt(q.name), titel: txt(q.titel) || txt(q.name), zustand, schluss: b ? b.schluss : NICHT_GELESEN, verhalten: b ? b.verhalten : "",
      stand: geschuetzt ? null : q.gelesen ? ("standAm" in q ? zeitDe(q.standAm) : gelesenAm) || NICHT_GELESEN : NICHT_GELESEN, umfang: geschuetzt ? null : txt(q.umfang) || null, kritisch: q.kritisch === true };
  });
  const schlecht = eintraege.filter((x) => x.kritisch && x.zustand !== "gelesen");
  return { eintraege, gesamt: !eintraege.length ? { frisch: false, text: `Quellen: ${NICHT_GELESEN}` }
    : schlecht.length ? { frisch: false, text: `Nicht aktuell: ${schlecht.map((x) => x.titel).join(", ")}` } : { frisch: true, text: "Alle kritischen Quellen gelesen (Stand je Quelle)." } };
}

// ------------------------------------------------------------
//  4 · PRÉVISIONS VÉRIFIABLES (13.4, 13.5)
// ------------------------------------------------------------
/**
 * stunden : { [montag]: { [glied 1..7]: Std.|null } } (historie zwilling_kette_woche, en heures) ; heute : le jour.
 * fehler = zeitachse#fehlerMasse. Seules les semaines CLOSES (dimanche < heute) entrent.
 * → { wochen: [{ montag, datum, bezug, plan, durch, nachweis, abw: { plan, durch, nachweis }, stand }], fehler, satz, ersterStart }
 */
export function prognoseAus(stunden, { heute = "", fehler = null } = {}) {
  const S = istObj(stunden) ? stunden : null;
  if (!S) return { wochen: [], fehler: null, satz: `Verlauf: ${NICHT_GELESEN}.`, ersterStart: "Keine Prognose für diesen Zeitraum gespeichert." };
  const mo = Object.keys(S).filter((m) => TAG.test(m) && (!TAG.test(heute) || plusTag(m, 6) < heute)).sort();
  const wert = (m, g) => (S[m] && zahl(S[m][g]) != null ? S[m][g] : null);
  const ab = (ist, bezug) => (ist == null || bezug == null ? null : R1(ist - bezug));
  const wochen = mo.slice(-6).map((m) => {
    const bezug = wert(m, 1), plan = wert(m, 2), durch = wert(m, 4), nachweis = wert(m, 5);
    const stand = bezug == null ? "ohne Bezug" : durch == null || nachweis == null ? "Ergebnis unvollständig" : "ausgewertet";
    return { montag: m, datum: datumDe(m), bezug, plan, durch, nachweis, abw: { plan: ab(plan, bezug), durch: ab(durch, bezug), nachweis: ab(nachweis, bezug) }, stand,
      luecke: durch != null && nachweis != null ? R1(durch - nachweis) : null };
  });
  // le plan comme prévision de la Durchführung, contre la référence simple « Durchführung der Vorwoche »
  const faelle = mo.map((m, i) => ({ prognose: wert(m, 2), ist: wert(m, 4), referenz: i > 0 ? wert(mo[i - 1], 4) : null,
    grund: wert(m, 2) == null ? `Woche ab ${datumDe(m)}: Plan nicht gemessen` : wert(m, 4) == null ? `Woche ab ${datumDe(m)}: Durchführung nicht gemessen` : null }));
  let f = null; try { f = typeof fehler === "function" && faelle.length ? fehler(faelle) : null; } catch { f = null; }
  return { wochen, fehler: f,
    satz: "Bezug ist der Auftrag (Bahnhof 1) der Woche. Drei Vergleiche, jeder mit eigener Reife: Plan am Wochenende, Durchführung, Nachweis. Die drei Abweichungen werden nie addiert.",
    ersterStart: "Keine Prognose für diesen Zeitraum gespeichert: verglichen wird der Plan mit dem, was danach gemessen wurde.",
    referenz: "Einfache Referenz: die Durchführung der Vorwoche. Eine Wahrscheinlichkeit wird erst gezeigt, wenn sie an vergleichbaren Fällen außerhalb der Einstellzeit geprüft ist." };
}
/** Une ligne lisible pour une semaine (aucune date ISO). */
export function prognoseZeile(w) {
  const t = (n) => (n == null ? NICHT_GELESEN : `${n > 0 ? "+" : ""}${zahlDe(n)} Std.`);
  return `Woche ab ${w.datum}: Auftrag ${std(w.bezug)} · Plan ${std(w.plan)} (${t(w.abw.plan)}) · durchgeführt ${std(w.durch)} (${t(w.abw.durch)}) · nachgewiesen ${std(w.nachweis)} (${t(w.abw.nachweis)})${w.luecke != null ? ` · ${std(w.luecke)} durchgeführt, aber noch nicht nachgewiesen` : ""} · ${w.stand}`;
}

// ------------------------------------------------------------
//  5 · LA SEMAINE SUIVANTE (13.6)
// ------------------------------------------------------------
/** stand ∈ gelesen | leer | nicht_veroeffentlicht ; naechste = zeitachse#naechsteWoche (injectée). */
export function naechsteAus(stand, { naechste = null, montag = null, zuletzt = null } = {}) {
  const wort = { gelesen: "gelesen", leer: "Woche gelesen, ohne Zeilen", nicht_veroeffentlicht: "Woche nicht im Wochenplan hinterlegt" }[stand] || NICHT_GELESEN;
  let n = null; try { n = typeof naechste === "function" ? naechste({ stand: stand === "nicht_veroeffentlicht" ? "nicht_veroeffentlicht" : stand, zustaendig: "Einsatzleitung" }, 0) : null; } catch { n = null; }
  const lesbar = stand === "gelesen" || stand === "leer";
  return { stand, wort, montag: montag ? datumDe(montag) : null, verwendbar: lesbar,
    text: `${montag ? `Woche ab ${datumDe(montag)}: ` : ""}${wort}${lesbar ? "." : ` · letzte vollständige Lesung: ${zuletzt || NICHT_GELESEN} · eine Variante ist nur als Annahme ansehbar, die Anwendung wartet · zuständig: Einsatzleitung.`}`,
    v2: n ? n.variante : null };
}

// ------------------------------------------------------------
//  6 · LE LECTEUR
// ------------------------------------------------------------
/**
 * quellen : { zeit (app.zeit), engagement (P1), lesungen, stunden, naechsteStand, naechsteMontag, gelesenAm, historie,
 *             bewerten, fehler, naechste } → le modèle ; null sans quellen.
 */
export function lesenZeit1221(quellen, { heute = "" } = {}) {
  if (!istObj(quellen)) return null;
  const E = istObj(quellen.engagement) ? quellen.engagement : null;
  const bezug = bezugAus(quellen.zeit, heute);
  const daten = {};
  for (const e of E ? liste(E.engagements) : []) daten[e.id] = vierDaten(e, { gelesenAm: quellen.gelesenAm || null });
  return {
    bezug, horizonte: horizonteAus({ engagement: E, heute, historie: quellen.historie || null, bezug }), daten,
    quellen: quellenAus(quellen.lesungen, { bewerten: quellen.bewerten, gelesenAm: quellen.gelesenAm || null }),
    prognose: prognoseAus(quellen.stunden, { heute, fehler: quellen.fehler }),
    naechste: naechsteAus(quellen.naechsteStand || null, { naechste: quellen.naechste, montag: quellen.naechsteMontag || null, zuletzt: quellen.gelesenAm || null }),
    einsatzzusagen: E ? "gelesen" : "aus", kw: E ? E.kw || null : null,
  };
}

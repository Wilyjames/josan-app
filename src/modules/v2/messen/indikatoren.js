// ============================================================
//  V2 · MESSEN · indikatoren.js — les SIX indicateurs du tableau §18.6 que gedaechtnis/nutzen.js laisse « nicht gemessen »
//  faute de calcul : faux « prêts », heures non assurées, délai de réaction, anticipation, stabilité du plan, facilité de
//  décision. Chaque fonction prend des faits déjà lus (instants en ms epoch, durées en minutes) et rend
//  { stand: "gemessen"|"teilweise"|"nicht gemessen", wert, fehlt: [...], text } — jamais un faux 0 : une liste non lue
//  (null) ou vide donne « nicht gemessen » avec la donnée qui manque. Affichage en « Std. », jamais « h ».
//  PUR : aucune I/O, aucun import, aucune lecture de clé. Paie : rien lu, rien calculé (aucun montant).
// ============================================================

export const NICHT = "nicht gemessen";

/** Valeurs par défaut posées (§2bis), chacune avec sa source — voir la fiche docs/schalter/concept-v2-messen-1219.md. */
export const VORGABEN = Object.freeze({
  // §18.6 : « Toute occurrence appelle une analyse » → Soll 0 faux « prêt », signal dès le premier.
  falschBereitSoll: 0,
  // P90 au rang le plus proche : sous 10 valeurs, le 90e percentile serait le maximum → non interprétable.
  p90MinFaelle: 10,
  // Médiane : au moins 3 cas pour qu'une valeur isolée ne soit pas prise pour une tendance (même seuil que R47 « trois paires »).
  medianMinFaelle: 3,
  // §18.6 « Objectifs chiffrés fixés après la première mesure fiable » → Soll = valeur de la période de référence, reprise d'office.
  sollQuelle: "Referenzzeitraum",
});

const leer = (titel, fehlt) => ({ stand: NICHT, wert: NICHT, fehlt: [fehlt], text: `${titel}: ${NICHT} (${fehlt})` });
const istZeit = (x) => Number.isFinite(x);
const std = (min) => `${(Math.round((min / 60) * 10) / 10).toLocaleString("de-DE")} Std.`;
const pct = (z, n) => `${(Math.round((z / n) * 1000) / 10).toLocaleString("de-DE")} %`;

/** Rang le plus proche (nearest-rank) sur une liste triée : p ∈ ]0,1]. */
export function perzentil(werte, p) {
  const s = [...werte].sort((a, b) => a - b);
  if (!s.length) return null;
  return s[Math.max(0, Math.ceil(p * s.length) - 1)];
}
export function median(werte) {
  const s = [...werte].sort((a, b) => a - b), n = s.length;
  if (!n) return null;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/**
 * Faux résultats « prêts » : engagements déclarés prêts malgré un obstacle DÉJÀ connu ÷ engagements prêts vérifiables.
 * zusagen : [{ id, bereitAm, pruefbar, hindernisse: [{ bekanntSeit }] }] ; un obstacle connu après la déclaration ne compte pas.
 */
export function falschBereit(zusagen) {
  const T = "Fälschlich „bereit“";
  if (!Array.isArray(zusagen)) return leer(T, "Zusagen mit Bereit-Status nicht gelesen");
  const pruefbar = zusagen.filter((z) => z && z.pruefbar === true && istZeit(z.bereitAm));
  if (!pruefbar.length) return leer(T, "Keine prüfbare „bereit“-Zusage im Zeitraum");
  const falsch = pruefbar.filter((z) => (z.hindernisse || []).some((h) => istZeit(h.bekanntSeit) && h.bekanntSeit <= z.bereitAm));
  return {
    stand: "gemessen",
    wert: { falsch: falsch.length, pruefbar: pruefbar.length, ids: falsch.map((z) => z.id), soll: VORGABEN.falschBereitSoll },
    fehlt: [],
    signal: falsch.length > VORGABEN.falschBereitSoll,
    text: `${falsch.length} von ${pruefbar.length} prüfbaren „bereit“ trotz bekanntem Hindernis (${pct(falsch.length, pruefbar.length)})${falsch.length ? " · jeder Fall: Abhängigkeiten und Daten prüfen" : ""}`,
  };
}

/**
 * Heures de service non assurées sur commandes FERMES : pertes établies et dossiers encore ouverts SÉPARÉS, jamais additionnés.
 * schichten : [{ id, fest, ausfall: "endgueltig"|"offen"|null, minuten }]
 */
export function nichtErbrachteStd(schichten) {
  const T = "Nicht erbrachte Std.";
  if (!Array.isArray(schichten)) return leer(T, "Feste Aufträge mit Ausfallstatus nicht gelesen");
  const fest = schichten.filter((s) => s && s.fest === true && istZeit(s.minuten));
  if (!fest.length) return leer(T, "Keine feste Bestellung im Zeitraum");
  const sum = (art) => fest.filter((s) => s.ausfall === art).reduce((a, s) => a + s.minuten, 0);
  const endgueltig = sum("endgueltig"), offen = sum("offen");
  return {
    stand: "gemessen",
    wert: { endgueltigMin: endgueltig, offenMin: offen, festeSchichten: fest.length },
    fehlt: [],
    text: `Endgültig nicht erbracht: ${std(endgueltig)} · noch offen: ${std(offen)} · getrennt, nie addiert`,
  };
}

function verteilung(werte) {
  const n = werte.length;
  return {
    n,
    medianMin: n >= VORGABEN.medianMinFaelle ? median(werte) : NICHT,
    p90Min: n >= VORGABEN.p90MinFaelle ? perzentil(werte, 0.9) : NICHT,
  };
}
function gruppiert(faelle, wert) {
  const g = {};
  for (const f of faelle) {
    const k = `${f.domaene || "Domäne unbekannt"} · ${f.schwere || "Schwere unbekannt"}`;
    (g[k] = g[k] || []).push(wert(f));
  }
  return Object.fromEntries(Object.keys(g).sort().map((k) => [k, verteilung(g[k])]));
}

/**
 * Délai de réaction : médiane et 90e percentile entre détection exploitable et prise en charge, ventilés par domaine et gravité.
 * faelle : [{ id, domaene, schwere, erkanntAm, uebernommenAm|null }] ; un cas non pris en charge est compté « offen », jamais 0.
 */
export function reaktionszeit(faelle) {
  const T = "Reaktionszeit";
  if (!Array.isArray(faelle)) return leer(T, "Zeitpunkt der nutzbaren Erkennung nicht gelesen");
  const mitErkennung = faelle.filter((f) => f && istZeit(f.erkanntAm));
  if (!mitErkennung.length) return leer(T, "Kein Fall mit Zeitpunkt der nutzbaren Erkennung");
  const fertig = mitErkennung.filter((f) => istZeit(f.uebernommenAm) && f.uebernommenAm >= f.erkanntAm);
  const dauer = (f) => Math.round((f.uebernommenAm - f.erkanntAm) / 60000);
  const gesamt = verteilung(fertig.map(dauer));
  const offen = mitErkennung.length - fertig.length;
  const stand = gesamt.medianMin === NICHT ? NICHT : gesamt.p90Min === NICHT ? "teilweise" : "gemessen";
  const fehlt = [];
  if (gesamt.medianMin === NICHT) fehlt.push(`Weniger als ${VORGABEN.medianMinFaelle} übernommene Fälle`);
  else if (gesamt.p90Min === NICHT) fehlt.push(`90. Perzentil erst ab ${VORGABEN.p90MinFaelle} Fällen`);
  return {
    stand,
    wert: { ...gesamt, offen, je: gruppiert(fertig, dauer) },
    fehlt,
    text: `Median ${gesamt.medianMin === NICHT ? NICHT : std(gesamt.medianMin)} · 90. Perzentil ${gesamt.p90Min === NICHT ? NICHT : std(gesamt.p90Min)} · ${fertig.length} übernommen, ${offen} offen`,
  };
}

/**
 * Anticipation : temps entre la première alerte exploitable et l'échéance de la dernière solution.
 * Un vorlauf ≤ 0 = l'équipe ne pouvait plus agir quand elle a reçu l'alerte (« zu spät »).
 * faelle : [{ id, ersteWarnungAm, fristLetzteLoesungAm }]
 */
export function vorlauf(faelle) {
  const T = "Vorlauf";
  if (!Array.isArray(faelle)) return leer(T, "Erste Warnung und Frist der letzten Lösung nicht gelesen");
  const ok = faelle.filter((f) => f && istZeit(f.ersteWarnungAm) && istZeit(f.fristLetzteLoesungAm));
  if (!ok.length) return leer(T, "Kein Fall mit erster Warnung und Frist der letzten Lösung");
  const min = ok.map((f) => Math.round((f.fristLetzteLoesungAm - f.ersteWarnungAm) / 60000));
  const zuSpaet = ok.filter((_, i) => min[i] <= 0).map((f) => f.id);
  const v = verteilung(min);
  return {
    stand: v.medianMin === NICHT ? NICHT : "gemessen",
    wert: { ...v, zuSpaet: zuSpaet.length, zuSpaetIds: zuSpaet, ohneDaten: faelle.length - ok.length },
    fehlt: v.medianMin === NICHT ? [`Weniger als ${VORGABEN.medianMinFaelle} Fälle`] : [],
    text: `Median-Vorlauf ${v.medianMin === NICHT ? NICHT : std(v.medianMin)} · ${zuSpaet.length} von ${ok.length} Warnungen kamen zu spät zum Handeln`,
  };
}

const GRUENDE = Object.freeze({ kunde: "auf Kundenwunsch", vorfall: "durch Vorfall", sonst: "sonstiger Grund" });
/**
 * Stabilité du plan : affectations confirmées changées après publication ÷ ensemble confirmé ; les changements sont
 * expliqués par motif (client, incident, autre, non dit).
 * einsaetze : [{ id, bestaetigt, veroeffentlichtAm, geaendertAm|null, grund: "kunde"|"vorfall"|"sonst"|null }]
 */
export function planstabilitaet(einsaetze) {
  const T = "Planstabilität";
  if (!Array.isArray(einsaetze)) return leer(T, "Veröffentlichungszeitpunkt je Plan nicht gelesen");
  const best = einsaetze.filter((e) => e && e.bestaetigt === true && istZeit(e.veroeffentlichtAm));
  if (!best.length) return leer(T, "Kein bestätigter, veröffentlichter Einsatz im Zeitraum");
  const geaendert = best.filter((e) => istZeit(e.geaendertAm) && e.geaendertAm > e.veroeffentlichtAm);
  const nachGrund = { kunde: 0, vorfall: 0, sonst: 0, ungenannt: 0 };
  for (const e of geaendert) nachGrund[GRUENDE[e.grund] ? e.grund : "ungenannt"] += 1;
  return {
    stand: "gemessen",
    wert: { geaendert: geaendert.length, bestaetigt: best.length, nachGrund },
    fehlt: nachGrund.ungenannt ? ["Änderungsgrund nicht angegeben"] : [],
    text: `${geaendert.length} von ${best.length} bestätigten Einsätzen nach Veröffentlichung geändert (${pct(geaendert.length, best.length)}) · Kunde ${nachGrund.kunde}, Vorfall ${nachGrund.vorfall}, sonst ${nachGrund.sonst}, Grund ungenannt ${nachGrund.ungenannt}`,
  };
}

/**
 * Facilité de décision : temps et nombre d'étapes pour retrouver la cause, comparer les options et identifier le
 * responsable ; même exercice, plusieurs profils, avant ET après le pilote. Sans les deux phases : pas de comparaison.
 * uebungen : [{ profil, phase: "vor"|"nach", sekunden, schritte }]
 */
export function entscheidungsaufwand(uebungen) {
  const T = "Leichtigkeit der Entscheidung";
  if (!Array.isArray(uebungen)) return leer(T, "Übung vor und nach dem Pilot nicht durchgeführt");
  const ok = uebungen.filter((u) => u && (u.phase === "vor" || u.phase === "nach") && istZeit(u.sekunden) && Number.isInteger(u.schritte));
  if (!ok.length) return leer(T, "Keine ausgewertete Übung");
  const phase = (p) => {
    const l = ok.filter((u) => u.phase === p);
    return l.length ? { n: l.length, profile: new Set(l.map((u) => u.profil)).size, medianSek: median(l.map((u) => u.sekunden)), medianSchritte: median(l.map((u) => u.schritte)) } : NICHT;
  };
  const vor = phase("vor"), nach = phase("nach");
  const beide = vor !== NICHT && nach !== NICHT;
  return {
    stand: beide ? "gemessen" : "teilweise",
    wert: { vor, nach, differenzSek: beide ? nach.medianSek - vor.medianSek : NICHT, differenzSchritte: beide ? nach.medianSchritte - vor.medianSchritte : NICHT },
    fehlt: beide ? [] : [vor === NICHT ? "Übung vor dem Pilot" : "Übung nach dem Pilot"],
    text: beide ? `Median ${vor.medianSek} s / ${vor.medianSchritte} Schritte vorher · ${nach.medianSek} s / ${nach.medianSchritte} Schritte nachher` : `Vergleich vorher/nachher: ${NICHT}`,
  };
}

/** Comparaison avec la période de référence : le Soll par défaut est la valeur de référence (§18.6). Même population exigée. */
export function gegenReferenz(aktuell, referenz, { population = null, referenzPopulation = null } = {}) {
  if (!istZeit(aktuell) || !istZeit(referenz)) return { stand: NICHT, text: `Vergleich: ${NICHT}` };
  if (population !== referenzPopulation) return { stand: "nicht vergleichbar", text: "Andere Grundgesamtheit als im Referenzzeitraum: keine Verbesserung ableitbar" };
  return { stand: "gemessen", soll: referenz, differenz: aktuell - referenz, text: `Gegen Referenz: ${aktuell - referenz >= 0 ? "+" : ""}${aktuell - referenz}` };
}

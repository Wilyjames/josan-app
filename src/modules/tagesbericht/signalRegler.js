// ============================================================
//  ZWILLING · SCHWELLEN IN TAGEN UND PRIORITÄT EINES SIGNALS (lot T6a, M10-A7 04.12 ; clé zwilling:signal_regler_1204).
//  Concept §8 (Steuerung, ligne « Signal ») : « seuils (TÜV 60/30/7, Beleg 3/7/14, retour de matériel 7 j…), priorité ».
//  LE RÉGLAGE = pour un signal de LA LISTE BLANCHE du serveur (netz_signal_regler_katalog, 20261204200700) : ses paliers en
//  jours (« vor » : jours AVANT l'échéance, décroissants ; « nach » : jours DEPUIS le fait, croissants) et sa priorité
//  (niedrig / normal / hoch : la cloche de chaque palier descend / garde / monte d'un cran sur info < wichtig < kritisch).
//  L'échéance DÉPASSÉE reste « kritisch », quel que soit le réglage.
//
//  LE REJEU (ce fichier) : les paliers en vigueur et les paliers proposés REJOUÉS sur les échéances réelles lues à l'instant
//  (netz_signal_regler_lage : des entiers « jours jusqu'à l'échéance », ni id, ni Kennzeichen, ni nom) :
//   · aujourd'hui : combien d'objets sont dans l'avertissement, et à quel palier ;
//   · les 4 dernières semaines : combien d'avertissements seraient nés (un par objet et par palier, le jour où il reste T jours) ;
//   · les 4 prochaines semaines : combien naîtront ;
//   · par priorité : combien de cloches kritisch / wichtig / Info aujourd'hui.
//  Hypothèse dite à l'écran : les échéances sont celles d'AUJOURD'HUI (un terme prolongé dans la fenêtre compte avec sa date
//  nouvelle). Une source non lue = « nicht gelesen », jamais zéro, jamais « in Ordnung » — et alors pas d'Übernehmen.
//  RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ : calcul au clic, en mémoire. Seul « Übernehmen » écrit (versionné, annulable).
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Des nombres, aucun nom de personne, aucune donnée de paie.
// ============================================================

import { nurAnsehen } from "../../lib/planspielRecht1223.js"; const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const ganz = (x) => Number.isInteger(x);
const TAG = /^\d{4}-\d{2}-\d{2}$/;

export const REGLER_FENSTER = 28;
export const REGLER_PRIO = Object.freeze(["niedrig", "normal", "hoch"]);
export const REGLER_SKALA = Object.freeze(["info", "wichtig", "kritisch"]);
/** Les noms à l'écran des signaux du catalogue (un signal sans nom ici s'affiche par son identifiant). */
export const REGLER_NAME = Object.freeze({
  fahrzeug_tuev_laeuft_ab: "TÜV (HU) läuft ab",
  fuehrerschein_laeuft_ab: "Führerschein läuft ab",
  beleg_fehlt: "Tankbeleg fehlt",
  material_rueckgabe_ueberfaellig: "Material-Rückgabe überfällig",
});
const OBJEKT = Object.freeze({ fahrzeug_tuev_laeuft_ab: "Fahrzeuge mit HU-Termin", fuehrerschein_laeuft_ab: "Führerscheine mit Ablaufdatum" });
/** Pourquoi un signal du catalogue n'est pas encore réglable (motif du serveur → phrase). */
export const REGLER_GESPERRT = Object.freeze({
  kraftstoff_geld: "gehört zum Modul Kraftstoff (Geld): bleibt bei 3 / 7 / 14 Tagen, bis das Modul die Einstellung selbst liest",
  faelle_nicht_gelesen: "der Zwilling liest die offenen Rückgaben noch nicht: ohne Simulation keine Einstellung",
});
const PRIO_WORT = Object.freeze({ info: "Info", wichtig: "wichtig", kritisch: "kritisch" });

export const REGLER_TEXT = Object.freeze({
  titel: "Schwellen in Tagen und Priorität",
  was: "Ab wie vielen Tagen ein Signal warnt, und wie dringend die Glocke ist. Jede Änderung wird zuerst nachgespielt, dann mit Version gespeichert und lässt sich mit einem Klick zurücksetzen.",
  wirkung: "Wirkung auf die Glocken: Die Server-Wächter für TÜV und Führerschein warnen mit dieser Einstellung (Stufen und Priorität; am Tag selbst und danach bleibt die Glocke kritisch). Der Fuhrpark im Browser warnt weiter mit den Standardwerten.",   // M10-A16 (04.12) intégration 6, décision M10 45 : les gardiens serveur lisent le réglage (20261204201960) (hier : « Noch ohne Wirkung … »)
  nicht_gelesen: "Die Termine dieses Signals konnten nicht gelesen werden — keine Simulation möglich.",
  regler_nicht_gelesen: "Die geltenden Einstellungen konnten nicht gelesen werden — keine Simulation möglich.",
  ungueltig: "Schwellen in ganzen Tagen, innerhalb der Grenzen, der Reihe nach.",
  unbekannt: "Dieses Signal steht nicht auf der Liste der einstellbaren Signale.",
  gesperrt: "Dieses Signal ist noch nicht einstellbar.",
  gleich: "Das ist schon die geltende Einstellung.",
  simuliert: "Simuliert: mit den Terminen von heute nachgespielt — nichts gespeichert. Prüf den Unterschied, dann „Übernehmen“ oder „Verwerfen“.",
  verworfen: "Verworfen — nichts gespeichert.",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — neue Version",
  grund_fehlt: "Der Grund ist zu lang (höchstens 300 Zeichen).",
  kein_recht: "Nur die Geschäftsführung ändert Schwellen und Priorität.",
  aus: "Schwellen in Tagen und Priorität sind ausgeschaltet.",
  konflikt: "Die Einstellung wurde inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  annahme: "Nachgespielt mit den Terminen von heute: ein Termin, der in den vier Wochen verlängert wurde, zählt mit seinem neuen Datum. Abgelaufen bleibt immer kritisch.",
  leer: "Kein Termin gelesen — die Zahlen sind null, weil nichts da ist.",
});

const tagPlus = (tag, n) => { const [j, m, t] = tag.split("-").map(Number); return new Date(Date.UTC(j, m - 1, t + n)).toISOString().slice(0, 10); };
const gleichListe = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const vz = (d) => (d > 0 ? `+${d}` : d < 0 ? `${d}` : "±0");

/** Le nom d'un signal à l'écran. */
export const reglerName = (signal) => REGLER_NAME[signal] || txt(signal);

/** La ligne du catalogue, vérifiée (le SERVEUR fait foi ; une ligne mal formée est ignorée) : → [{ signal, richtung, tage, min, max, prio, einstellbar, gesperrt_grund }]. */
export function reglerKatalog(antwort) {
  return liste(istObj(antwort) ? antwort.katalog : null).filter((k) => /^[a-z0-9_]{2,60}$/.test(txt(k.signal))
    && (k.richtung === "vor" || k.richtung === "nach") && Array.isArray(k.tage) && k.tage.length >= 1 && k.tage.length <= 5 && k.tage.every(ganz)
    && ganz(k.min) && ganz(k.max) && k.min <= k.max && Array.isArray(k.prio) && k.prio.length === k.tage.length && k.prio.every((p) => REGLER_SKALA.includes(p)))
    .map((k) => ({ signal: k.signal, richtung: k.richtung, tage: [...k.tage], min: k.min, max: k.max, prio: [...k.prio],
      einstellbar: k.einstellbar === true, gesperrt_grund: k.einstellbar === true ? null : txt(k.gesperrt_grund) || "gesperrt" }));
}

/** L'état en vigueur d'un signal : { tage, prioritaet, version, standard } (version 0 : jamais réglé → le standard du catalogue) ; null hors catalogue. */
export function geltenderRegler(antwort, signal) {
  const k = reglerKatalog(antwort).find((x) => x.signal === signal);
  if (!k) return null;
  const z = liste(istObj(antwort) ? antwort.regler : null).find((x) => x.signal === signal);
  const ok = z && k.einstellbar && Array.isArray(z.tage) && z.tage.length === k.tage.length && z.tage.every(ganz) && REGLER_PRIO.includes(z.prioritaet) && ganz(z.version);
  return ok ? { tage: [...z.tage], prioritaet: z.prioritaet, version: z.version, standard: false } : { tage: [...k.tage], prioritaet: "normal", version: 0, standard: true };
}

/** La priorité de la cloche d'un palier (index 0 = le premier qui sonne) sous un choix niedrig / normal / hoch — le même calcul que netz_signal_regler_prio. */
export function reglerStufePrio(k, i, wahl) {
  const std = REGLER_SKALA.indexOf(k.prio[i]);
  const d = wahl === "hoch" ? 1 : wahl === "niedrig" ? -1 : 0;
  return REGLER_SKALA[Math.max(0, Math.min(REGLER_SKALA.length - 1, std + d))];
}

/**
 * Le changement demandé contre l'état en vigueur (les mêmes refus que netz_signal_regler_anwenden).
 * entwurf : { art: "signal_regler", signal, tage: [int], prioritaet, quelle }
 * → { art, signal, tage, prioritaet, alt: { tage, prioritaet }, stand, quelle, k } | { fehler, … }
 */
export function reglerAenderung(entwurf, antwort) {
  const e = istObj(entwurf) ? entwurf : null;
  if (!e || e.art !== "signal_regler") return { fehler: REGLER_TEXT.ungueltig };
  if (!istObj(antwort) || !Array.isArray(antwort.katalog) || !Array.isArray(antwort.regler)) return { fehler: REGLER_TEXT.regler_nicht_gelesen, nichtGelesen: true };
  const signal = txt(e.signal);
  const k = reglerKatalog(antwort).find((x) => x.signal === signal);
  if (!k) return { fehler: REGLER_TEXT.unbekannt, nichtVerfuegbar: true };
  if (!k.einstellbar) return { fehler: REGLER_TEXT.gesperrt, nichtVerfuegbar: true, gesperrt: k.gesperrt_grund };
  const tage = Array.isArray(e.tage) ? e.tage : [];
  if (tage.length !== k.tage.length || !tage.every((t) => ganz(t) && t >= k.min && t <= k.max)) return { fehler: `${REGLER_TEXT.ungueltig} (${k.min}–${k.max})` };
  for (let i = 1; i < tage.length; i += 1) {
    if (k.richtung === "vor" ? tage[i] >= tage[i - 1] : tage[i] <= tage[i - 1]) return { fehler: `Die Schwellen müssen der Reihe nach ${k.richtung === "vor" ? "kleiner" : "größer"} werden.` };
  }
  const prioritaet = e.prioritaet == null || e.prioritaet === "" ? "normal" : e.prioritaet;
  if (!REGLER_PRIO.includes(prioritaet)) return { fehler: REGLER_TEXT.ungueltig };
  const g = geltenderRegler(antwort, signal);
  if (gleichListe(g.tage, tage) && g.prioritaet === prioritaet) return { fehler: REGLER_TEXT.gleich, gleich: true };
  return { art: "signal_regler", signal, tage: [...tage], prioritaet, alt: { tage: g.tage, prioritaet: g.prioritaet }, stand: g.version, quelle: e.quelle || "hand", k };
}

// le palier atteint par un objet à d jours de l'échéance (« vor ») : l'index du plus petit seuil ≥ d ; -1 : pas encore ; -2 : dépassée
const stufeVor = (tage, d) => { if (d < 0) return -2; let i = -1; for (let n = 0; n < tage.length; n += 1) if (d <= tage[n]) i = n; return i; };

function zaehlen(k, tage, wahl, ds) {
  const n = tage.length;
  const heute = Array(n).fill(0); const geklingelt = Array(n).fill(0); const kommend = Array(n).fill(0);
  const prio = { info: 0, wichtig: 0, kritisch: 0 };
  let offen = 0; let abgelaufen = 0;
  for (const d of ds) {
    const s = stufeVor(tage, d);
    if (s === -2) { abgelaufen += 1; prio.kritisch += 1; } else if (s >= 0) { offen += 1; heute[s] += 1; prio[reglerStufePrio(k, s, wahl)] += 1; }
    // le jour où il reste tage[i] jours est à e = d − tage[i] jours d'aujourd'hui (≤ 0 : passé)
    for (let i = 0; i < n; i += 1) { const e = d - tage[i]; if (e <= 0 && e >= -REGLER_FENSTER) geklingelt[i] += 1; else if (e > 0 && e <= REGLER_FENSTER) kommend[i] += 1; }
  }
  const summe = (xs) => xs.reduce((a, b) => a + b, 0);
  return { heute, offen, abgelaufen, geklingelt, geklingeltSumme: summe(geklingelt), kommend, kommendSumme: summe(kommend), prio };
}

/**
 * LE REJEU. lage : la réponse de netz_signal_regler_lage ; a : reglerAenderung(…).
 * → { von, stichtag, bis, signal, aenderung, objekte, ausserhalb, alt, neu, prioStufen, hinweise, ergebnis } | { fehler, … }. Pur ; aucun appel.
 */
export function reglerVergleich(lage, a) {
  if (!a || a.fehler) return { fehler: (a && a.fehler) || REGLER_TEXT.ungueltig };
  const l = istObj(lage) && TAG.test(txt(lage.stichtag)) && istObj(lage.signale) ? lage.signale[a.signal] : null;
  if (!istObj(l) || l.gelesen !== true || !Array.isArray(l.tage) || !l.tage.every(ganz)) return { fehler: REGLER_TEXT.nicht_gelesen, nichtGelesen: true };
  if (a.k.richtung !== "vor") return { fehler: REGLER_TEXT.gesperrt, nichtVerfuegbar: true };
  const stichtag = lage.stichtag;
  const ds = l.tage;
  const alt = zaehlen(a.k, a.alt.tage, a.alt.prioritaet, ds);
  const neu = zaehlen(a.k, a.tage, a.prioritaet, ds);
  const ausserhalb = ganz(l.ausserhalb) && l.ausserhalb > 0 ? l.ausserhalb : 0;
  const prioStufen = a.k.tage.map((_, i) => ({ stufe: i + 1, alt: reglerStufePrio(a.k, i, a.alt.prioritaet), neu: reglerStufePrio(a.k, i, a.prioritaet) }));
  const hinweise = [];
  if (!ds.length) hinweise.push(REGLER_TEXT.leer);
  if (ausserhalb) hinweise.push(`${ausserhalb} ${ausserhalb === 1 ? "Termin liegt" : "Termine liegen"} mehr als 400 Tage entfernt — nicht mitgerechnet.`);
  const von = tagPlus(stichtag, -REGLER_FENSTER); const bis = tagPlus(stichtag, REGLER_FENSTER);
  const ergebnis = {
    art: "signal_regler", signal: a.signal, von, stichtag, bis, tage_alt: a.alt.tage, tage_neu: a.tage, prioritaet_alt: a.alt.prioritaet, prioritaet_neu: a.prioritaet,
    objekte: ds.length, ausserhalb, abgelaufen: neu.abgelaufen, offen_alt: alt.offen, offen_neu: neu.offen,
    geklingelt_alt: alt.geklingeltSumme, geklingelt_neu: neu.geklingeltSumme, kommend_alt: alt.kommendSumme, kommend_neu: neu.kommendSumme,
    kritisch_alt: alt.prio.kritisch, kritisch_neu: neu.prio.kritisch, wichtig_alt: alt.prio.wichtig, wichtig_neu: neu.prio.wichtig,
  };
  return { von, stichtag, bis, signal: a.signal, aenderung: a, objekte: ds.length, ausserhalb, alt, neu, prioStufen, hinweise, ergebnis };
}

// ---- en mots (l'écran) ----
const tageWort = (tage, richtung) => `${tage.join(" / ")} ${tage.length === 1 && tage[0] === 1 ? "Tag" : "Tage"} ${richtung === "vor" ? "vorher" : "danach"}`;
/** « 60 / 30 / 7 Tage vorher · Priorität normal » */
export const reglerStandText = (k, s) => `${tageWort(s.tage, k.richtung)} · Priorität ${s.prioritaet}`;

/** Ce que change le brouillon, en une ligne. */
export function reglerText(a) {
  if (!a || a.fehler) return "";
  return `${reglerName(a.signal)}: ${reglerStandText(a.k, a.alt)} → ${reglerStandText(a.k, a)}`;
}

/** Les lignes de la différence : [{ key, text }]. */
export function reglerZeilen(r) {
  if (!r || r.fehler) return [];
  const a = r.aenderung; const z = [];
  z.push({ key: "objekte", text: `Gelesen: ${r.objekte} ${OBJEKT[r.signal] || "Termine"}` });
  z.push({ key: "offen", text: `Heute in der Warnung: ${r.alt.offen} → ${r.neu.offen} (${vz(r.neu.offen - r.alt.offen)})` });
  a.k.tage.forEach((_, i) => {
    if (a.alt.tage[i] !== a.tage[i] || r.alt.heute[i] !== r.neu.heute[i]) {
      z.push({ key: `stufe-${i + 1}`, text: `Stufe ${i + 1} (${a.alt.tage[i]} → ${a.tage[i]} Tage): heute ${r.alt.heute[i]} → ${r.neu.heute[i]}` });
    }
  });
  z.push({ key: "geklingelt", text: `Warnungen in den letzten vier Wochen: ${r.alt.geklingeltSumme} → ${r.neu.geklingeltSumme} (${vz(r.neu.geklingeltSumme - r.alt.geklingeltSumme)})` });
  z.push({ key: "kommend", text: `Warnungen in den nächsten vier Wochen: ${r.alt.kommendSumme} → ${r.neu.kommendSumme} (${vz(r.neu.kommendSumme - r.alt.kommendSumme)})` });
  const wechsel = r.prioStufen.filter((p) => p.alt !== p.neu);
  if (wechsel.length) z.push({ key: "prio", text: `Priorität der Glocke: ${wechsel.map((p) => `Stufe ${p.stufe} ${PRIO_WORT[p.alt]} → ${PRIO_WORT[p.neu]}`).join(" · ")}` });
  for (const p of ["kritisch", "wichtig", "info"]) {
    if (r.alt.prio[p] !== r.neu.prio[p]) z.push({ key: `heute-${p}`, text: `Heute ${PRIO_WORT[p]}: ${r.alt.prio[p]} → ${r.neu.prio[p]} (${vz(r.neu.prio[p] - r.alt.prio[p])})` });
  }
  z.push({ key: "abgelaufen", text: `Abgelaufen (bleibt kritisch, unverändert): ${r.neu.abgelaufen}` });
  return z;
}

/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots ; { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function reglerFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(REGLER_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: REGLER_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation/.test(f))) return { text: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.", gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: REGLER_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023") return { text: f || REGLER_TEXT.ungueltig, gesperrt: false, neuLaden: false };
  return { text: f || REGLER_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}

const VERSION_ART = Object.freeze({ anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
const standAus = (x) => (istObj(x) && Array.isArray(x.tage) && x.tage.every(ganz) ? `${x.tage.join(" / ")} · ${txt(x.prioritaet) || "normal"}` : "?");
/** L'historique (netz_signal_regler_lesen().liste) en mots ; « Zurücksetzen » sur chaque version encore en vigueur. */
export function reglerVersionZeilen(antwort) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => ({ version: v.version, art: VERSION_ART[v.art] || txt(v.art), zurueckAuf: v.zurueck_auf ?? null,
    text: `${reglerName(txt(v.signal))}: ${standAus(v.alt)} → ${standAus(v.neu)}`, grund: txt(v.grund), am: txt(v.geaendert_am),
    von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true }));
}

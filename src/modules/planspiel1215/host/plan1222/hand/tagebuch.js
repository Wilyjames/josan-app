// ============================================================
//  PLAN 1222 · HAND — LE JOURNAL DES DÉCISIONS et l'EFFET RÉEL (exigences T8 et T7) : lu dans le Verlauf de l'app, rien d'autre.
//  Chaque « Übernehmen » y laisse une ligne avec la mesure de la minute (heures perdues, maillons) ; l'effet = la même mesure
//  aujourd'hui, pour la MÊME semaine seulement. Une corrélation n'est pas une cause : la phrase le dit.
// ============================================================
import { txt } from "./form.js";
import { HANDGRIFFE } from "./katalog.js";
import { ART, STAND } from "./_vertrag.js";

export const TAGEBUCH_AKTIONEN = Object.freeze(["szenario_uebernommen", "szenario_zurueckgenommen", "planspiel_geste", "planspiel_geste_zurueck"]);
/**
 * Le chemin choisi et sa raison, tels que le Verlauf les garde : ni nom d'une personne touchée (« die Person »), ni montant, ni mot de santé.
 */
const HEIKEL = /krank|\bau\b|arzt|ärzt|klinik|unfall|schwanger|lohn|gehalt/i;
export function wegMerken(weg, schritte = []) {
  const namen = [...new Set((schritte || []).filter((s) => s && /^(plan|schicht|fahrzeug|fahrt|unterkunft|antrag)\./.test(s.art)).flatMap((s) => s.betroffen || []).map(txt).filter((n) => n.length > 2))].sort((a, b) => b.length - a.length);
  const rein = (v, n) => { let s = txt(v).replace(/\s+/g, " "); for (const x of namen) s = s.split(x).join("die Person"); s = s.replace(/(?:ca\. )?\d[\d.,]*\s*(?:€|Euro\b|EUR\b)|(?:€|EUR)\s*\d[\d.,]*/g, "(Betrag)"); return HEIKEL.test(s) ? "" : s.slice(0, n); };
  return { titel: rein(weg && weg.titel, 120), grund: rein(weg && weg.grund, 240) };
}
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

let MESSUNG = null, QUELLE = null;
/** La mesure de l'état commun (stunde/) : jamais le maillon 6 (paie). null : pas lu. */
export function messungAus(stand) {
  const v = stand && stand.summe ? zahl(stand.summe.verlust) : null;
  if (v == null || !txt(stand.kw)) return null;
  return { kw: stand.kw, verlust: v, glieder: (stand.glieder || []).filter((g) => g && g.nr !== 6 && zahl((g.messung || {}).ist) != null).map((g) => ({ nr: g.nr, ist: g.messung.ist })) };
}
export function messungMerken(stand) { MESSUNG = messungAus(stand) || MESSUNG; }
/** La ville donne sa lecture de la minute (hand/teil.js) : « Übernehmen » mesure ainsi depuis n'importe quel écran du Planspiel. */
export function messungQuelle(f) { QUELLE = typeof f === "function" ? f : null; }
export function messungJetzt() { if (QUELLE) { try { messungMerken(QUELLE()); } catch { /* la dernière mesure reste */ } } return MESSUNG; }

const std = (x) => `${(Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(".", ",")} Std.`;
/**
 * L'effet d'une décision se lit contre la DERNIÈRE mesure de la même semaine : maintenant, ou celle d'une décision plus tardive.
 * Une semaine passée garde ainsi son effet, sans rien écrire de plus.
 */
export function letzteMessung(e, alle, jetzt) {
  const kw = (((e || {}).details || {}).messung || {}).kw;
  if (!kw || (jetzt && jetzt.kw === kw)) return jetzt || null;
  const spaeter = (alle || []).filter((x) => x && x.ts > e.ts && ((x.details || {}).messung || {}).kw === kw).sort((a, b) => String(b.ts).localeCompare(String(a.ts)))[0];
  return spaeter ? spaeter.details.messung : jetzt || null;
}
/** L'effet mesuré d'une entrée : { art: "besser"|"gleich"|"schlechter"|null, satz }. */
export function wirkung(e, jetzt = MESSUNG) {
  const d = (e && e.details) || {}, m = d.messung, erw = zahl(d.erwartetStunden), vor = erw == null ? "" : ` Erwartet waren ${std(Math.abs(erw))} ${erw >= 0 ? "weniger" : "mehr"}.`;
  if (!m || zahl(m.verlust) == null) return { art: null, satz: `Wirkung nicht gemessen: der Stand von damals ist nicht gelesen.${vor}` };
  if (!jetzt) return { art: null, satz: `Wirkung: der Stand von jetzt ist nicht gelesen.${vor}` };
  if (jetzt.kw !== m.kw) return { art: null, satz: `Wirkung nicht vergleichbar: damals ${m.kw}, jetzt ${jetzt.kw}.${vor}` };
  const x = Math.round((m.verlust - jetzt.verlust) * 10) / 10;
  if (!x) return { art: "gleich", satz: `Verlorene Stunden: unverändert ${std(jetzt.verlust)}.${vor}` };
  return { art: x > 0 ? "besser" : "schlechter", satz: `Verlorene Stunden: ${std(m.verlust)} → ${std(jetzt.verlust)}, also ${std(Math.abs(x))} ${x > 0 ? "weniger" : "mehr"}. Auch anderes kann seitdem gewirkt haben.${vor}` };
}
const GEMACHT = new Set(["erledigt", "zum_teil", "wartet", "nicht_bestaetigt"]);
const TITEL = Object.fromEntries(HANDGRIFFE.map((h) => [h.art, h.titel]));
const AUSGANG = { ganz: ["ok", "übernommen"], teilweise: ["spaet", "nur teilweise"], nichts: ["blockiert", "nichts geändert"], zurueck: ["neutral", "zurückgenommen"] };
/** Pur : les lignes du Verlauf → le journal, le plus récent d'abord. `null` (pas lu) reste null. */
export function tagebuchAus(eintraege, jetzt = MESSUNG) {
  if (!Array.isArray(eintraege)) return null;
  return eintraege.filter((e) => e && TAGEBUCH_AKTIONEN.includes(e.aktion)).sort((a, b) => String(b.ts).localeCompare(String(a.ts))).map((e) => {
    const alleSchritte = ((e.details || {}).schritte || []), rueck = /zurueck/.test(e.aktion), [zustand, wort] = AUSGANG[e.nachher] || ["ungelesen", "nicht gelesen"];
    const s = alleSchritte.filter((x) => (rueck ? x.stand === STAND.zurueck : GEMACHT.has(x.stand))), bleibt = rueck ? alleSchritte.filter((x) => GEMACHT.has(x.stand)).length : 0, offen = rueck ? [] : alleSchritte.filter((x) => !GEMACHT.has(x.stand));
    const n = new Map(); for (const x of s.length ? s : alleSchritte) { const t = TITEL[x.art] || "Unbekannter Schritt"; n.set(t, (n.get(t) || 0) + 1); }
    return { id: e.id, ts: e.ts, wer: txt(e.akteur) || "nicht gelesen", titel: /szenario/.test(e.aktion) ? txt((e.details || {}).titel) || "Probe übernommen" : [...n.keys()].join(", ") || "Geste", zustand, wort: rueck && e.nachher !== "zurueck" ? "teilweise zurückgenommen" : wort,
      schritte: s.length ? [...n].map(([t, k]) => (k > 1 ? `${k} × ${t}` : t)).join(", ") : "",
      offen: bleibt ? (bleibt === 1 ? "1 Schritt bleibt bestehen." : `${bleibt} Schritte bleiben bestehen.`) : s.length && offen.length ? `${s.length} von ${alleSchritte.length} Schritten gemacht. Offen: ${[...new Set(offen.map((x) => TITEL[x.art] || "Unbekannter Schritt"))].join(", ")}.` : "", wirkung: rueck || !s.length ? null : wirkung(e, letzteMessung(e, eintraege, jetzt)) };
  });
}

// ---------- DAS GEDÄCHTNIS : le même cas s'est déjà présenté ----------
const NEBEN = new Set(["plan.senden", "aufgabe.zuweisen"]);   // des suites, pas la nature du cas
const GLEICH = { [ART.ersatz]: ART.besetzen };   // la même décision : quelqu'un d'autre fait la Schicht
const fall = (arten) => { const l = [...new Set((arten || []).map((a) => GLEICH[a] || a))].filter(Boolean), k = l.filter((x) => !NEBEN.has(x)); return (k.length ? k : l).sort().join("+"); };
const tagText = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" }); };
/**
 * Pur : ce que les décisions passées disent d'un cas de MÊME nature (mêmes gestes). null : pas lu, ou jamais vu.
 * → { anzahl, zurueck, besser, schlechter, satz }. Un petit nombre reste un petit nombre : la phrase donne toujours « x von n ».
 */
export function lehreAus(eintraege, arten, jetzt = MESSUNG) {
  const f = fall(arten || []);
  if (!Array.isArray(eintraege) || !f) return null;
  const weg = new Set(eintraege.filter((e) => e && /zurueck/.test(e.aktion) && e.nachher === "zurueck").map((e) => e.ref));
  const gleich = eintraege.filter((e) => e && !/zurueck/.test(e.aktion) && TAGEBUCH_AKTIONEN.includes(e.aktion) && fall(((e.details || {}).schritte || []).filter((x) => GEMACHT.has(x.stand)).map((x) => x.art)) === f)
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  if (!gleich.length) return null;
  const n = gleich.length, zurueck = gleich.filter((e) => weg.has(e.ref)).length, W = gleich.filter((e) => !weg.has(e.ref)).map((e) => wirkung(e, letzteMessung(e, eintraege, jetzt)).art).filter(Boolean);
  const besser = W.filter((x) => x === "besser").length, schlechter = W.filter((x) => x === "schlechter").length;
  const mal = n === 1 ? "einmal" : `${n}-mal`, teile = [`So wurde schon ${mal} entschieden, zuletzt am ${tagText(gleich[0].ts)}.`];
  if (zurueck) teile.push(n === 1 ? "Das wurde wieder zurückgenommen." : `${zurueck} von ${n} wurden wieder zurückgenommen.`);
  teile.push(!W.length ? "Ob es geholfen hat, ist nicht gemessen." : W.length === 1 ? (besser ? "Danach gingen weniger Stunden verloren." : schlechter ? "Danach gingen mehr Stunden verloren." : "Danach blieben die verlorenen Stunden gleich.") : `Danach waren es ${besser} von ${W.length} Mal weniger verlorene Stunden${schlechter ? `, ${schlechter} Mal mehr` : ""}.`);
  return { anzahl: n, zurueck, besser, schlechter, gemessen: W.length, satz: teile.join(" ") };
}

// ============================================================
//  SMART-1 · 26.12.2026 — CE QU'UN RÉGLAGE FAIT AUX AUTRES BAHNHÖFE, CALCULÉ D'AVANCE (Werkstatt « zeit.quer » ; clé zwilling:quer_wirkung_1226).
//  Hier l'aperçu nommait les Bahnhöfe suivants sans aucun chiffre. Ici : les heures que le réglage touche à SON Bahnhof (rejeu des quatre
//  dernières semaines, ou l'écart du Ziel) × la part qui est vraiment arrivée plus loin dans les semaines closes (médiane, semaines
//  communes par lundi : q6/wirkungDatum.js, le même calcul que le Leitstand). Un Bahnhof sans mesure, un réglage sans heures : dit, sans chiffre.
//  Les heures d'une Frist ne sont pas gagnées, elles sont vues plus tôt : le titre le garde. Pur, n'écrit rien. AUS : null, l'aperçu d'hier.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { querwirkungDatiert, wocheMerken } from "../../../../zwillingRegler/q6/wirkungDatum.js";
import { GLIEDER } from "../stunde/_vertrag.js";

export const QUER_SCHALTER = "zwilling:quer_wirkung_1226";
export const querAn = () => { try { return schalterAn(QUER_SCHALTER) === true; } catch { return false; } };

const R1 = (x) => Math.round(x * 10) / 10, R3 = (x) => Math.round(x * 1000) / 1000;
const std = (h) => `${String(R1(Math.abs(h))).replace(".", ",")} Std.`;
const median = (l) => { const s = [...l].sort((a, b) => a - b), m = Math.floor(s.length / 2); return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const name = (nr) => (GLIEDER.find((g) => g.nr === nr) || {}).label || "";
const wochenText = (n) => `${n} ${n === 1 ? "Woche" : "Wochen"} gemessen`;
export const NICHT_VERBUNDEN = "Unterkunft, Fahrzeuge und Leistungsverzeichnis: nicht berechenbar. Dort misst der Zwilling keine Verbindung zu dieser Einstellung.";
export const KEINE_ZUSAGE = "So lief es bisher. Das ist keine Zusage.";
export const GANZER_BETRIEB = "Wie viel weiterkommt, ist aus dem ganzen Betrieb gemessen, nicht nur von dieser Baustelle.";
const nicht = (grund) => ({ titel: "An den anderen Bahnhöfen", grund: `Nicht berechenbar: ${grund}`, zeilen: [], saetze: [] });

/** Les parts par Bahnhof, datées, des semaines closes seulement (la semaine en cours n'est pas encore arrivée au bout de la chaîne). */
export function anteileGeschlossen(historie = [], montagHeute = null) {
  const je = new Map();
  for (const z of Array.isArray(historie) ? historie : []) {
    if (!z || !/^\d{4}-\d{2}-\d{2}$/.test(String(z.montag || "")) || (montagHeute && z.montag >= montagHeute) || z.stunden == null || !Number.isFinite(Number(z.stunden))) continue;
    if (!je.has(z.montag)) je.set(z.montag, {});
    je.get(z.montag)[Number(z.glied)] = Number(z.stunden);
  }
  const aus = {};
  for (const [montag, w] of [...je].sort((a, b) => (a[0] < b[0] ? -1 : 1)))
    if (w[1] > 0) for (const g of GLIEDER) if (g.nr > 1 && w[g.nr] != null) wocheMerken((aus[g.nr] ||= []), montag).push(Math.min(1, w[g.nr] / w[1]));
  return aus;
}

/**
 * @param o { nr: son Bahnhof, differenz: heures touchées (null : inconnues), sinn: "frueher_bemerkt" | "ziel", historie, montagHeute }
 * @returns { titel, grund, zeilen: [{ nr, ort, name, stunden|null, taux|null, wochen, text }], saetze }
 */
export function querRechnen({ nr = null, differenz = null, sinn = null, historie = [], montagHeute = null, nurOrt = false } = {}) {
  if (!nr) return nicht("Diese Einstellung hängt an keiner Stunde der Kette.");
  if (differenz == null) return nicht("Für diese Fälle sind keine Stunden bekannt.");
  const danach = GLIEDER.filter((g) => g.nr > nr).map((g) => g.nr);
  if (!danach.length) return { titel: "An den anderen Bahnhöfen", grund: `Danach kommt kein Bahnhof mehr: „${name(nr)}“ ist der letzte.`, zeilen: [], saetze: [NICHT_VERBUNDEN] };
  if (differenz === 0) return { titel: "An den anderen Bahnhöfen", grund: "Es ändert sich nichts.", zeilen: [], saetze: [] };
  const q = querwirkungDatiert(anteileGeschlossen(historie, montagHeute), nr, { median, R3 }), mehr = differenz > 0, ziel = sinn === "ziel";
  const zeilen = danach.map((j) => {
    const taux = q[j] ?? null, wochen = taux == null ? 0 : q.wochen[j], h = taux == null ? null : R1(differenz * taux);
    return { nr: j, ort: `g${j}`, name: name(j), stunden: h, taux, wochen, kurz: h == null ? "nicht berechenbar" : `${ziel && h > 0 ? "+" : ""}${std(h)}`, text: h == null ? "nicht berechenbar, noch keine gemeinsame Woche gemessen" : `${ziel && h > 0 ? "+" : ""}${std(h)} · ${wochenText(wochen)}` };
  });
  const titel = ziel ? (mehr ? "Wird das Ziel erreicht, kommen danach dazu" : "Wird nur das neue Ziel erreicht, kommen danach weniger an")
    : `Von diesen ${std(differenz)} kamen bisher so viele weiter`;
  return { titel, grund: null, zeilen, saetze: [...(zeilen.some((z) => z.stunden != null) ? [...(nurOrt ? [GANZER_BETRIEB] : []), KEINE_ZUSAGE] : []), NICHT_VERBUNDEN] };
}

/** Le Gesamt-Ziel : chaque Bahnhof a déjà son propre écart, calculé sur l'état de la semaine. */
export function querAusZielen(je = []) {
  const zeilen = je.map((x) => ({ nr: x.nr, ort: `g${x.nr}`, name: name(x.nr), stunden: x.differenz, taux: null, wochen: 0, kurz: "", text: x.differenz === 0 ? "bleibt gleich" : `Ziel ${x.differenz > 0 ? "+" : "−"}${std(x.differenz)}` }));
  return zeilen.length ? { titel: "An den anderen Bahnhöfen", grund: null, zeilen, saetze: [NICHT_VERBUNDEN] } : nicht("Die anderen Bahnhöfe sind diese Woche nicht gemessen.");
}

/** D'où viennent les lignes : combien de semaines, ou pourquoi rien ; sous « Warum? ». */
export const querGruende = (q) => (!q ? [] : [...q.zeilen.filter((z) => z.kurz).map((z) => (z.stunden == null ? `${z.name}: noch keine gemeinsame Woche gemessen.` : `${z.name}: ${z.wochen} ${z.wochen === 1 ? "Woche" : "Wochen"} gemessen.`)), ...q.saetze]);
/** Les mêmes lignes en phrases, pour la ville (sa page ne reçoit que des phrases). */
export const querSaetze = (q) => (!q ? [] : q.grund ? [`${q.titel}: ${q.grund}`] : [`${q.titel}: ${q.zeilen.map((z) => `${z.name} ${z.text}`).join("; ")}.`]);

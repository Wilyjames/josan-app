// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE (compte 4) — LE PASSÉ REJOUÉ (AU-6.6 l'épreuve, AU-9.3 en minutes, AU-1.6). PUR.
//  Pour une semaine close, la prévision est refaite À L'HEURE DE LA DÉCISION (lundi, 05:40) avec la même fonction que celle d'aujourd'hui,
//  en ne donnant que les faits reçus avant cette heure ; puis elle est comparée à ce qui est arrivé, minute par minute.
//  Constat seulement : un écart n'est ni une cause ni un gain. Une issue encore inconnue est comptée à part, jamais comme juste.
// ============================================================
import { berlinMinuten, berlinTeile, isoWoche, plusTage } from "../../../../v2/kern/zeit.js";
import { ausgangAm, lageAm, tagesEnde, LAGEN } from "./fakten.js";
import { prognoseFenster, vergleichBauen } from "./modell.js";

export const ENTSCHEIDUNG_UHR = "05:40";
/** À partir de cette part, ou si quelque chose manque déjà, la Schicht était signalée. */
export const ALARM_AB = 0.5;
const ALARM_LAGE = new Set(["leer", "ausfall", "abgesagt", "still", "ln_abgelehnt"]);
const median = (l) => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

/** Les lundis des semaines du plan entièrement écoulées, la plus récente d'abord. La plus ancienne semaine lue sert seulement d'appui : ses LN
 *  tombent la semaine suivante, et ceux de la semaine d'avant elle ne sont pas lus ; son bilan serait trop petit sans le dire. */
export function geschlosseneWochen(L, jetzt) {
  const mo = isoWoche(berlinTeile(jetzt).tag).montag;
  return [...new Set(L.schichten.map((s) => s.montag))].filter((m) => m < mo && (!L.wochen || m >= plusTage(L.wochen.von, 7))).sort().reverse();
}

/**
 * Une fenêtre rejouée : prévue à T, jugée à `jetzt`.
 * → { T, zeilen: [{ s, lage, risiko, alarm, prognose, ausgang, ist, urteil }], stationen: { 2..5: { prognose, ist, fehler } }, … }
 *   prognose, ist : minutes perdues ; urteil : "treffer" | "fehlalarm" | "uebersehen" | "ruhig" | "offen"
 */
export function fensterNachspielen(L, { T, bis, jetzt }) {
  const P = prognoseFenster(L, T, { von: T, bis }), stationen = Object.fromEntries([2, 3, 4, 5].map((nr) => [nr, { nr, prognose: 0, ist: 0, gezaehlt: 0 }]));
  const zeilen = P.faelle.map((f) => {
    // jugée seulement aux stations qui se décidaient dans la fenêtre ; une perte plus tard (LN de la semaine suivante) n'est pas la sienne
    const roh = ausgangAm(f.s, jetzt, L.gelesen, true), letzte = f.stationen[f.stationen.length - 1], ausgang = roh === "gemacht" ? (letzte < 5 ? "ok" : null) : typeof roh === "number" && !f.stationen.includes(roh) ? "ok" : roh, alarm = ALARM_LAGE.has(f.lage) || (f.risiko != null && f.risiko >= ALARM_AB);
    const weg = ausgang != null && ausgang !== "ok", offen = ausgang == null, ohne = f.risiko == null && !ALARM_LAGE.has(f.lage);
    const prognose = f.risiko == null ? (f.lage === "leer" ? f.s.minuten : null) : Math.round(Math.min(1, f.risiko) * f.s.minuten);
    if (!offen && f.risiko != null) for (const nr of [2, 3, 4, 5]) { const z = stationen[nr]; if (f.p[nr] == null) continue; z.prognose += f.p[nr] * f.s.minuten; if (ausgang === nr) z.ist += f.s.minuten; z.gezaehlt += 1; }
    return { s: f.s, lage: f.lage, risiko: f.risiko, vergleiche: f.n, alarm, prognose, ausgang, ist: offen ? null : weg ? f.s.minuten : 0, urteil: offen ? "offen" : ohne && !weg ? "ohne" : alarm ? (weg ? "treffer" : "fehlalarm") : weg ? "uebersehen" : "ruhig" };
  });
  for (const z of Object.values(stationen)) { z.prognose = Math.round(z.prognose); z.fehler = z.gezaehlt ? z.ist - z.prognose : null; }
  return { T, bis, zeilen, stationen };
}
export const wocheNachspielen = (L, montag, jetzt) => fensterNachspielen(L, { T: berlinMinuten(montag, ENTSCHEIDUNG_UHR), bis: tagesEnde(plusTage(montag, 6)), jetzt });

/** Les nombres d'une liste de Schichten rejouées. Les minutes comparées : seulement les Schichten prévues ET jugées ;
 *  `istOhne` : perdues sans qu'une estimation ait été possible (moins de 5 cas comparables), jamais passées sous silence. */
export function zahlen(zeilen) {
  const verglichen = zeilen.filter((z) => z.ist != null && z.prognose != null), n = (u) => zeilen.filter((z) => z.urteil === u), min = (l) => l.reduce((a, z) => a + z.s.minuten, 0);
  const prognose = verglichen.reduce((a, z) => a + z.prognose, 0), ist = verglichen.reduce((a, z) => a + z.ist, 0);
  return { istOhne: zeilen.filter((z) => z.ist > 0 && z.prognose == null).reduce((a, z) => a + z.ist, 0), faelle: zeilen.length, verglichen: verglichen.length, prognose: verglichen.length ? prognose : null, ist: verglichen.length ? ist : null, fehler: verglichen.length ? ist - prognose : null,
    absolut: verglichen.length ? verglichen.reduce((a, z) => a + Math.abs(z.ist - z.prognose), 0) : null,   // somme des écarts Schicht par Schicht : deux erreurs contraires ne s'annulent pas
    treffer: n("treffer").length, fehlalarm: n("fehlalarm").length, uebersehen: n("uebersehen").length, uebersehenMinuten: min(n("uebersehen")), offen: n("offen").length, ohne: n("ohne").length };
}

/** Absagen et délai de réponse d'une liste de Schichten : la première réponse après la première demande. */
export function antwortZahlen(schichten) {
  const dauer = [], ohneVersand = { n: 0 }; let absagen = 0, antworten = 0, stumm = 0;
  for (const s of schichten) {
    absagen += s.antworten.filter((a) => a.st === "abgelehnt").length; antworten += s.antworten.length;
    const f = s.fragen[0], a = f == null ? null : s.antworten.find((x) => x.ts >= f);
    if (a) dauer.push(a.ts - f); else if (f == null) ohneVersand.n += 1; else if (!s.antworten.length) stumm += 1;
  }
  return { absagen, antworten, medianMinuten: median(dauer), gemessen: dauer.length, ohneVersand: ohneVersand.n, stumm };
}

const SCHLUESSEL = { baustelle: (z) => z.s.baustelle, grund: (z) => LAGEN[z.lage].text };
/** Les mêmes nombres par Baustelle, ou par motif (l'état connu à l'heure de la décision) ; la plus grande somme d'écarts d'abord. */
export function gruppiere(zeilen, nach) {
  const m = new Map(), von = SCHLUESSEL[nach]; for (const z of zeilen) { const k = von(z); if (!m.has(k)) m.set(k, []); m.get(k).push(z); }
  return [...m].map(([name, l]) => ({ name, ...zahlen(l), antwort: antwortZahlen(l.map((z) => z.s)), zeilen: l })).sort((a, b) => (b.absolut ?? -1) - (a.absolut ?? -1) || a.name.localeCompare(b.name, "de"));
}
/** Le bilan de plusieurs semaines : { wochen, gesamt, jeBaustelle[], jeGrund[], antwort } ; chaque ligne porte son nombre de cas. */
export function bilanz(L, montage, jetzt) {
  const wochen = montage.map((m) => ({ montag: m, ...wocheNachspielen(L, m, jetzt) })), Z = wochen.flatMap((w) => w.zeilen);
  return { wochen: wochen.map((w) => ({ montag: w.montag, T: w.T, stationen: w.stationen, zeilen: w.zeilen, ...zahlen(w.zeilen) })), gesamt: zahlen(Z), jeBaustelle: gruppiere(Z, "baustelle"), jeGrund: gruppiere(Z, "grund"), antwort: antwortZahlen(Z.map((z) => z.s)) };
}

/**
 * L'erreur mesurée de chaque horizon court, station par station : les dernières fenêtres de même longueur rejouées.
 * Rendu par morceaux (générateur) : l'écran reste vivant. → { [horizon]: { [nr]: { geprueft, fehler, groesster } } }
 */
export function* gueteLauf(L, jetzt, { tage = 28, wochen = 8 } = {}) {
  const heute = berlinTeile(jetzt).tag, uhr = berlinTeile(jetzt).uhr, je = {}, seit = L.wochen ? plusTage(L.wochen.von, 8) : heute;   // même appui : la semaine d'avant doit être lue
  const dazu = (key, r) => { for (const z of Object.values(r.stationen)) if (z.fehler != null) ((je[key] ||= {})[z.nr] ||= []).push(Math.abs(z.fehler)); };
  for (let i = 1; i <= tage; i += 1) { const d = plusTage(heute, -i); if (d < seit) break; const T = berlinMinuten(d, uhr); dazu("heute", fensterNachspielen(L, { T, bis: tagesEnde(d), jetzt })); dazu("stunde", fensterNachspielen(L, { T, bis: T + 60, jetzt })); yield; }
  const tagNr = (new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7;
  for (const mo of geschlosseneWochen(L, jetzt).slice(0, wochen)) { const T = berlinMinuten(plusTage(mo, tagNr), uhr); dazu("woche", fensterNachspielen(L, { T, bis: tagesEnde(plusTage(mo, 6)), jetzt })); yield; }
  // le mois : les trois mois d'avant, au même jour (au plus tard le dernier du mois), jusqu'à la fin du mois
  for (let i = 1, erster = `${heute.slice(0, 7)}-01`; i <= 3; i += 1) { const letzter = plusTage(erster, -1); erster = `${letzter.slice(0, 7)}-01`; const d = `${letzter.slice(0, 7)}-${heute.slice(8)}`, tag = d > letzter ? letzter : d; if (tag < seit) break; dazu("monat", fensterNachspielen(L, { T: berlinMinuten(tag, uhr), bis: tagesEnde(letzter), jetzt })); yield; }
  return Object.fromEntries(Object.entries(je).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([nr, l]) => [nr, { geprueft: l.length, fehler: Math.round(l.reduce((a, b) => a + b, 0) / l.length), groesster: Math.max(...l) }]))]));
}
export { vergleichBauen, lageAm };

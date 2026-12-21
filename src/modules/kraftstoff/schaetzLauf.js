// ============================================================
//  T40 · #6 (M2.t-serveur, 12.11.2026) — LA CLOCHE DE LA WOCHENSCHÄTZUNG, SANS NAVIGATEUR.
//
//  Le serveur doit poser la cloche « Kraftstoff über der Wochenschätzung » que pose aujourd'hui
//  VerbrauchAlarm (VerbrauchWoche.jsx) quand un écran Kraftstoff est ouvert. RÈGLE NON RECOPIÉE
//  (T40, Wortlaut l.6093 « une seule source, aucun second calcul ») : ce module n'appelle QUE
//  verbrauchSchaetzung.js (wochenTage, aktuelleWoche, wochenVerbrauch, verbrauchAlarmGlocken) et
//  wegToleranz.js — exactement les fonctions de l'écran.
//
//  Ce qu'il porte, c'est la COLLE de l'écran, rendue jouable hors React :
//   ① alarmWochenWahl : la semaine du jour (Berlin) et la précédente, triées par lundi
//     (VerbrauchAlarm : sortiertNachLundi → aktuelleWoche → slice(i-1, i+1)) ;
//   ② verbrauchsWochen : le corps du useMemo de useVerbrauchsWochen (hooks.js) — mêmes défauts
//     (unterkuenfte null sur lecture échouée, matrice {} absente, schwelle et Weg-Toleranz LUES) ;
//   ③ schaetzLauf({ quellen, heuteIsoTag }) : lit les sources (fonctions async données par
//     l'appelant : l'edge les lie au magasin, le banc à un monde inventé), puis ① ② et
//     verbrauchAlarmGlocken. Rend { lot, jeWoche, ohneId } — l'entrée EXACTE de
//     public.ks_schaetz_glocken_fuehren (migration 20261112402140).
//  Une source qui MANQUE (null / erreur) → AUCUNE sortie (`bereit: false`) : comme l'écran, on
//  n'émet ni ne retire rien avant la lecture (un soll vide sur une source absente retirerait la
//  cloche d'un dépassement vrai). Seule l'Unterkunft peut manquer (le lit du soir : domicile).
//  Banc d'égalité avec l'écran : src/__tests__/t40/ks-schaetz-lauf-gleich.test.js.
// ============================================================
import { wochenTage, aktuelleWoche, wochenVerbrauch, verbrauchAlarmGlocken } from "./verbrauchSchaetzung.js";
import { wegToleranzWert } from "./wegToleranz.js";

/** ① les semaines que VerbrauchAlarm regarde. */
export function alarmWochenWahl(weeks = [], heuteIsoTag = "") {
  const sortiert = [...(weeks || [])]
    .filter((w) => w && wochenTage(w).length)
    .sort((a, b) => wochenTage(a)[0].localeCompare(wochenTage(b)[0]));
  const j = aktuelleWoche(sortiert, heuteIsoTag);
  if (!j) return [];
  const i = sortiert.indexOf(j);
  return sortiert.slice(Math.max(0, i - 1), i + 1);
}

/** ② le calcul de useVerbrauchsWochen, une fois les sources lues. */
export function verbrauchsWochen({ weeks = [], mitarbeiter = [], preisEurL = null, anfragen = [],
  matrix = null, unterkuenfte = null, fahrzeuge = [], regeln = null } = {}) {
  const schwelleProzent = regeln ? regeln.schwelleProzent : null;
  const wegToleranzProzent = regeln ? wegToleranzWert(regeln) : 0;
  return (weeks || []).filter(Boolean).map((week) => wochenVerbrauch({
    week, mitarbeiter, unterkuenfte: Array.isArray(unterkuenfte) ? unterkuenfte : null, matrix: matrix || {},
    fahrzeuge, preisEurL, anfragen, schwelleProzent, wegToleranzProzent,
  }));
}

const lies = async (f) => { try { return { ok: true, v: await f() }; } catch (e) { return { ok: false, fehler: String((e && e.message) || e) }; } };

/** ③ un passage du gardien. `quellen` : { weeks, mitarbeiter, preisEurL, anfragen, matrix, unterkuenfte,
 *  fahrzeuge, regeln }, chacune une fonction async. */
export async function schaetzLauf({ quellen, heuteIsoTag } = {}) {
  if (!quellen || !/^\d{4}-\d{2}-\d{2}$/.test(String(heuteIsoTag || ""))) throw new Error("T40: schaetzLauf braucht quellen und heuteIsoTag (AAAA-MM-JJ)");
  const namen = ["weeks", "mitarbeiter", "preisEurL", "anfragen", "matrix", "unterkuenfte", "fahrzeuge", "regeln"];
  const r = {};
  for (const n of namen) r[n] = await lies(quellen[n]);
  // comme `bereit` de useVerbrauchsWochen : une LECTURE échouée bloque (sauf l'Unterkunft), et les Anfragen
  // doivent être là (`liste != null`) ; une valeur vide lue reprend le défaut de l'écran ({} / [] / null).
  const fehlt = namen.filter((n) => n !== "unterkuenfte" && !r[n].ok);
  if (r.anfragen.ok && r.anfragen.v == null) fehlt.push("anfragen");
  if (fehlt.length) return { bereit: false, fehlt, lot: [], jeWoche: [], ohneId: 0 };
  const wochenListe = alarmWochenWahl(r.weeks.v || [], heuteIsoTag);
  const wochen = verbrauchsWochen({
    weeks: wochenListe, mitarbeiter: r.mitarbeiter.v || [], preisEurL: r.preisEurL.v ?? null, anfragen: r.anfragen.v,
    matrix: r.matrix.v || {}, unterkuenfte: r.unterkuenfte.ok ? r.unterkuenfte.v : null, fahrzeuge: r.fahrzeuge.v || [], regeln: r.regeln.v || null,
  });
  const g = verbrauchAlarmGlocken(wochen);
  return { bereit: true, wochen: wochenListe.map((w) => w.tag), ...g };
}

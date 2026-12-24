// QM-LEITWERK, partie 2 (ordre du Chef, 23.12.2026, 18:59 : « la semaine d'avant à côté ; les cinq points faibles d'abord »). PUR : met en mots ce que compte planspiel_qm_woche_lesen (migration 20261224003300), pour la ville, la QM-Übersicht et le Wochenbericht.
// Les deux semaines s'arrêtent au même moment : jeudi 9 h se compare à jeudi 9 h. Pas lu = null, jamais 0.
import { qmRegelName, qmTeilVon } from "./qmLeitwerk.js";

const L = (x) => (Array.isArray(x) ? x : []), Z = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
const woche = (w) => { const [neu, erledigt, mitFrist, rechtzeitig, verpasst, offen] = L(w).map(Z); return [neu, erledigt, mitFrist, rechtzeitig, verpasst, offen].some((x) => x == null) ? null : { neu, erledigt, mitFrist, rechtzeitig, verpasst, offen }; };
const summe = (l, k) => ["neu", "erledigt", "mitFrist", "rechtzeitig", "verpasst", "offen"].reduce((o, f) => ({ ...o, [f]: l.reduce((n, x) => n + x[k][f], 0) }), {});

/**
 * @param roh  la réponse du serveur, ou null (pas lu, fonction pas posée)
 * @returns null | { zeilen: [{ regel, name, teil, jetzt, davor }], jetzt, davor, davorDa } ; `davorDa: false` : la mesure a commencé après la semaine d'avant, on ne compare pas
 */
export function qmVergleich(roh) {
  if (!roh || !Array.isArray(roh.regeln) || !/^\d{4}-\d\d-\d\d/.test(String(roh.montag))) return null;
  const zeilen = roh.regeln.map(([regel, a, b]) => ({ regel, name: qmRegelName(regel), teil: qmTeilVon(regel), jetzt: woche(a), davor: woche(b) }));
  if (zeilen.some((z) => !z.jetzt || !z.davor)) return null;
  // le plus faible d'abord : le plus d'échéances manquées cette semaine, puis le plus d'aggravation, puis ce qui reste ouvert
  zeilen.sort((a, b) => b.jetzt.verpasst - a.jetzt.verpasst || (b.jetzt.verpasst - b.davor.verpasst) - (a.jetzt.verpasst - a.davor.verpasst) || b.jetzt.offen - a.jetzt.offen || (a.regel < b.regel ? -1 : 1));
  const vorMontag = Date.parse(`${String(roh.montag).slice(0, 10)}T00:00:00Z`) - 7 * 864e5;
  return { zeilen, jetzt: summe(zeilen, "jetzt"), davor: summe(zeilen, "davor"), davorDa: Date.parse(roh.seit) <= vorMontag + 864e5 };
}
/** Qui a le droit de poser la question : la règle de la fonction serveur (20261224003300), sinon 42501. Un compte dont on ne connaît aucun profil la pose, la base décide. */
export const darfQmWoche = (profile) => { const l = (Array.isArray(profile) ? profile : [profile]).filter(Boolean); return !l.length || l.some((p) => p === "qm" || p === "chefin" || p === "master"); };
export const vergleichSumme = (V) => `${V.jetzt.verpasst === 1 ? "1 Frist" : `${V.jetzt.verpasst} Fristen`} verpasst${V.davorDa ? `, letzte Woche ${V.davor.verpasst}` : ""}`;
/** « 3 verpasst, letzte Woche 1 · 5 erledigt, letzte Woche 8 » */
export const vergleichText = (z, davorDa) => [["verpasst", "verpasst"], ["erledigt", "erledigt"], ["offen", "offen"]].filter(([k]) => z.jetzt[k] || z.davor[k]).map(([k, w]) => `${z.jetzt[k]} ${w}${davorDa ? `, letzte Woche ${z.davor[k]}` : ""}`).join(" · ");

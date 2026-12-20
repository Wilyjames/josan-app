// ============================================================
//  MESURE · ligne 53 (Z1, 13.12.2026) — « Une mesure absente reçoit une ESTIMATION, marquée estimée, remplacée par la
//  mesure dès qu'elle existe » (concept ch. 4) — clé zwilling:messung_alles_1213.
//  Les maillons 4 (Durchgeführt), 5 (Nachgewiesen) et 6 (Freigegeben) d'un chantier restaient « nicht gemessen » tant que
//  leur source manquait (Durchführung non constatée, LN ou Ist-Zeit non lus) : un trou, sans chiffre. L'observateur :
//  le passage d'ordinaire du maillon précédent à CE maillon, lu dans l'historique hebdomadaire mesuré (zwilling_kette_woche :
//  maillon / maillon précédent, semaine par semaine, les 4 dernières semaines où les deux sont mesurés, médiane), appliqué
//  au maillon précédent du chantier (mesuré, ou lui-même estimé). Marquée `geschaetzt`, avec sa base
//  (« Schätzung: üblicher Übergang der letzten n Wochen, x % »). Jamais sans base : moins de 2 semaines d'historique → le
//  maillon reste « nicht gemessen ». Dès que la mesure existe, elle prend la place (on n'estime que ce qui manque).
//  Une estimation n'est JAMAIS écrite dans l'historique (le chargeur qui l'écrit n'appelle pas ceci).
//  Pur : ni React, ni réseau.
// ============================================================
export const SCHAETZ_GLIEDER = Object.freeze([4, 5, 6]);
export const SCHAETZ_WOCHEN = 4;
export const SCHAETZ_MIN = 2;
export const SCHAETZ_PRAEFIX = "Schätzung";

const R1 = (x) => Math.round(x * 10) / 10;
const median = (l) => { const s = [...l].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Le passage d'ordinaire du maillon nr-1 au maillon nr : { anteil, wochen } ou null (pas assez d'historique).
 *  `zeilen` : les lignes zwilling_kette_woche { montag, glied, stunden }. */
export function ueblicherUebergang(zeilen, nr) {
  const jeWoche = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !/^\d{4}-\d{2}-\d{2}$/.test(String(z.montag || ""))) continue;
    const w = jeWoche.get(z.montag) || {}; const h = Number(z.stunden);
    if (z.stunden != null && Number.isFinite(h)) w[Number(z.glied)] = h;
    jeWoche.set(z.montag, w);
  }
  const quoten = [...jeWoche].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, w]) => w)
    .filter((w) => w[nr - 1] > 0 && w[nr] != null && w[nr] >= 0).map((w) => Math.min(1, w[nr] / w[nr - 1]));
  const letzte = quoten.slice(-SCHAETZ_WOCHEN);
  if (letzte.length < SCHAETZ_MIN) return null;
  return { anteil: median(letzte), wochen: letzte.length };
}

/** Les mesures par chantier, avec les maillons 4-6 manquants estimés. L'original n'est pas modifié. */
export function ketteSchaetzen(jeProjekt = {}, zeilen = []) {
  const out = {};
  for (const [p, m] of Object.entries(jeProjekt || {})) {
    const g = (m && m.glieder) || {};
    const neu = { ...g };
    for (const nr of SCHAETZ_GLIEDER) {
      if (neu[nr] && Number.isFinite(neu[nr].stunden)) continue;   // mesuré : la mesure fait foi
      const vor = neu[nr - 1];
      if (!vor || !Number.isFinite(vor.stunden)) continue;          // rien avant : pas de base
      const u = ueblicherUebergang(zeilen, nr);
      if (!u) continue;
      neu[nr] = { stunden: R1(vor.stunden * u.anteil), geschaetzt: true, stand: vor.stand || null,
        quelle: `${SCHAETZ_PRAEFIX}: üblicher Übergang der letzten ${u.wochen} Wochen, ${Math.round(u.anteil * 100)} %` };
    }
    out[p] = { ...m, glieder: neu };
  }
  return out;
}

/** Un maillon de la chaîne calculée qui n'est qu'une estimation de l'observateur (jamais compté comme mesuré). */
export const istSchaetzung = (g) => !!(g && g.geschaetzt && typeof g.quelle === "string" && g.quelle.startsWith(SCHAETZ_PRAEFIX));

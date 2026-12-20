// ============================================================
//  V2 · ZEIT · horizont90.js (compte 3, 20.12.2026) — concept §13.1 l. 935 (13-08) : « 90 jours : comparer des fourchettes et des
//  hypothèses. Une précision à la vacation serait trompeuse sans planning disponible. » Voisin de zeitachse.js (`HORIZONTE` « 90t »)
//  qu'il n'altère pas : n'est PAS exporté par zeit/index.js. PUR : aucune horloge (`heute` passé), aucune lecture, rien n'est écrit.
//  MÉTHODE (écrite telle quelle à l'écran) : pour chaque semaine VRAIMENT déposée, la somme « Dauer der Schicht × Posten im Plan »
//  (Schichten storniert exclues ; durée sur des instants Berlin, nuit et changement d'heure compris) ; la fourchette par semaine
//  = la plus petite et la plus grande de ces sommes ; sur 90 jours = fourchette par semaine × 90 / 7. HYPOTHÈSE nommée : les
//  semaines à venir restent dans la fourchette des semaines lues. Aucune valeur par Schicht, aucun nom, aucune Baustelle.
//  Rien de lu → « nicht gelesen » ; une Schicht sans heure lisible n'entre pas dans la somme et est COMPTÉE à part.
// ============================================================
import { berlinMinuten, istIsoTag, plusTage } from "../kern/zeit.js";

export const TAGE_90 = 90;
const UHR = /^([01]?\d|2[0-4]):([0-5]\d)$/;
const ganz = (x) => Number.isInteger(x) && x >= 0;

/** La durée (minutes) d'une Schicht du jour `datum`, de `von` à `bis` (« HH:MM ») ; fin ≤ début = le lendemain. null si illisible. */
export function schichtDauer(datum, von, bis) {
  if (!istIsoTag(datum) || !UHR.test(String(von || "")) || !UHR.test(String(bis || ""))) return null;
  const a = berlinMinuten(datum, von);
  let b = berlinMinuten(datum, bis);
  if (b <= a) b = berlinMinuten(plusTage(datum, 1), bis);
  const d = b - a;
  return d > 0 ? d : null;
}

/**
 * @param o { schichten: [{ datum, von, bis, posten, storniert }] (des semaines déposées), wochen: [lundi « AAAA-MM-JJ »] (déposées), heute }
 * @returns null (sans jour) | { von, bis, n, jeWoche[{ montag, minuten }], spanne: { min, max } | null, spanne90: { min, max } | null,
 *           ohneUhrzeit, imFenster, wochenImFenster }
 */
export function horizont90({ schichten = [], wochen = [], heute } = {}) {
  if (!istIsoTag(heute)) return null;
  const von = heute, bis = plusTage(heute, TAGE_90 - 1);
  const montage = [...new Set((Array.isArray(wochen) ? wochen : []).filter(istIsoTag))].sort();
  const summe = new Map(montage.map((m) => [m, 0]));
  let ohneUhrzeit = 0;
  for (const s of Array.isArray(schichten) ? schichten : []) {
    if (!s || s.storniert) continue;
    const m = montage.find((x) => s.datum >= x && s.datum <= plusTage(x, 6));
    if (!m) continue;
    const d = schichtDauer(s.datum, s.von, s.bis);
    if (d == null || !ganz(s.posten)) { ohneUhrzeit += 1; continue; }
    summe.set(m, summe.get(m) + d * s.posten);
  }
  const jeWoche = montage.map((m) => ({ montag: m, minuten: summe.get(m) }));
  const werte = jeWoche.map((w) => w.minuten);
  const spanne = werte.length ? { min: Math.min(...werte), max: Math.max(...werte) } : null;
  const spanne90 = spanne ? { min: (spanne.min * TAGE_90) / 7, max: (spanne.max * TAGE_90) / 7 } : null;   // exact : arrondi une seule fois, à l'affichage (stundenText)
  const imFenster = montage.filter((m) => plusTage(m, 6) >= von && m <= bis).length;
  let wochenImFenster = 0;
  for (let m = montagVon(von); m <= bis; m = plusTage(m, 7)) wochenImFenster += 1;
  return { von, bis, n: montage.length, jeWoche, spanne, spanne90, ohneUhrzeit, imFenster, wochenImFenster };
}

function montagVon(iso) {
  const [y, mo, d] = String(iso).split("-").map(Number);
  const wt = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  return plusTage(iso, wt === 0 ? -6 : 1 - wt);
}

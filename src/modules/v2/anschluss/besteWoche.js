// ============================================================
//  V2 · ANSCHLUSS · besteWoche.js (compte 3, lot K-STEUERUNG-ECHT, 19.12.2026) — « Beste vergleichbare Woche »
//  (concept 10.6 l.814 : « la meilleure performance historique représentative ») lue dans l'HISTORIQUE RÉEL de la chaîne
//  des heures (lignes zwilling_kette_woche : montag, glied, stunden — des agrégats de l'entreprise, aucun nom, aucune paie).
//  La règle du Regler (zwillingRegler/reglerPremium/modellVoll.js gesamtZiel) n'est NI importée (stundenKette.js tire la
//  paie) NI recopiée (arbitrage COORD 22:12) : ici une lecture simple et dite en clair :
//   · semaines candidates : celles AVANT la semaine montrée, avec « Beauftragt » (maillon 1) > 0 et « Durchgeführt »
//     (maillon 4) mesuré (un 0 mesuré reste une valeur ; absent = pas mesuré, la semaine n'entre pas) ;
//   · « vergleichbar » : Beauftragt à ± SPANNE (20 %) des Std. visées de la semaine montrée ;
//   · la meilleure : le plus de Std. « Durchgeführt » ; égalité → la plus récente.
//  Source non lue → « nicht gelesen » ; aucune semaine comparable → « nicht gemessen » ; jamais un 0 inventé.
//  PUR : importe seulement le kern. Clé concept:v2_steuerung_echt_1219 (lue par l'écran, pas ici).
// ============================================================
import { istIsoTag } from "../kern/zeit.js";
import { stundenText } from "../kern/index.js";

export const SPANNE = 0.2;              // Standardwert (fiche concept-v2-steuerung-echt-1219.md) : ± 20 % des Std. visées
export const GLIED_BEAUFTRAGT = 1;      // maillons de la chaîne des heures (zwillingRegler : 1 Beauftragt … 4 Durchgeführt)
export const GLIED_DURCHGEFUEHRT = 4;
export const TITEL = "Beste vergleichbare Woche";

const datum = (iso) => { const [j, m, d] = String(iso).split("-"); return `${d}.${m}.${j}`; };
const zahl = (v) => (v == null || v === "" ? null : (Number.isFinite(Number(v)) ? Number(v) : null));
const std = (stunden) => stundenText(Math.round(stunden * 60));

/** { [montag]: { [glied]: stunden|null } } à partir des lignes lues ; une ligne illisible est ignorée. */
export function wochenAusKette(zeilen = []) {
  const je = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !istIsoTag(String(z.montag || "").slice(0, 10))) continue;
    const m = String(z.montag).slice(0, 10);
    const w = je.get(m) || {};
    w[Number(z.glied)] = zahl(z.stunden);
    je.set(m, w);
  }
  return je;
}

/**
 * @param zeilen  lignes zwilling_kette_woche lues ([{ montag, glied, stunden }]) ; null/undefined = source NON LUE
 * @param o { montag: lundi ISO de la semaine montrée, angestrebtMinuten: Std. visées de cette semaine (minutes), spanne }
 * @returns la colonne { id: "historisch", titel, wert, gemessen, satz, woche? }
 */
export function besteVergleichbareWoche(zeilen, { montag = "", angestrebtMinuten = null, spanne = SPANNE } = {}) {
  const spalte = (o) => ({ id: "historisch", titel: TITEL, wert: null, gemessen: false, ...o });
  if (!Array.isArray(zeilen)) return spalte({ satz: "Nicht gelesen: der Wochenverlauf der Stundenkette wurde nicht gelesen." });
  const ziel = zahl(angestrebtMinuten);
  if (!istIsoTag(montag) || ziel == null || ziel <= 0) return spalte({ satz: "Ziel dieser Woche nicht gelesen: keine Woche vergleichbar, nicht gemessen." });
  const zielStd = ziel / 60;
  const kandidaten = [];
  let gelesen = 0;
  for (const [m, w] of wochenAusKette(zeilen)) {
    if (m >= montag) continue;                                   // seulement le passé : jamais la semaine montrée ni la suivante
    const b = w[GLIED_BEAUFTRAGT], d = w[GLIED_DURCHGEFUEHRT];
    if (!(b > 0) || d == null) continue;
    gelesen += 1;
    if (Math.abs(b - zielStd) <= spanne * zielStd) kandidaten.push({ montag: m, beauftragt: b, durchgefuehrt: d });
  }
  if (!kandidaten.length) {
    return spalte({ satz: gelesen
      ? `Keine vergleichbare Woche (± ${Math.round(spanne * 100)} % von ${std(zielStd)} beauftragt) unter ${gelesen === 1 ? "der einen vergangenen Woche" : `den ${gelesen} vergangenen Wochen`} mit gemessenen Std. in der Stundenkette: nicht gemessen.`
      : "Keine vergangene Woche mit gemessenen Std. in der Stundenkette: nicht gemessen." });
  }
  kandidaten.sort((a, b) => (b.durchgefuehrt - a.durchgefuehrt) || (a.montag < b.montag ? 1 : -1));
  const best = kandidaten[0];
  return spalte({
    wert: std(best.durchgefuehrt), gemessen: true, woche: best.montag,
    satz: `Woche ab ${datum(best.montag)}: ${std(best.durchgefuehrt)} durchgeführt bei ${std(best.beauftragt)} beauftragt · ${kandidaten.length} von ${gelesen} ${gelesen === 1 ? "vergangenen Woche" : "vergangenen Wochen"} mit gemessenen Std. vergleichbar (± ${Math.round(spanne * 100)} %).`,
  });
}

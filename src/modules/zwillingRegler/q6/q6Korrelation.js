// ============================================================
//  K-Q6 (compte 3, 19.12.2026) — CORRECTION Q6 DANS LE REGLER EN SERVICE (concept V2 §15.1 « Réparer l'alignement »,
//  points 1-4 et 6 ; recette R46-R47). Clé fix:v2_q6_korrelation_1219, livrée AUS.
//  Ce qui restait après hotfix:wirkung_datum_1215 (jointure par la CHAÎNE du lundi) :
//   · la jointure se faisait sur le texte exact du lundi : « 2026-11-02T00:00:00 » et « 2026-11-02 », ou un jour de la même
//     semaine, ne se rejoignaient pas ; ici la clé est la SEMAINE ISO AVEC SON ANNÉE (« 2026-W45 ») — 2025-W01 et 2026-W01
//     restent deux semaines ;
//   · un lien négatif disparaissait sans un mot ; ici il est rendu à part (`gegenlaeufig`), jamais comme une suggestion ;
//   · le résultat ne disait pas sa méthode ; ici `methode: "q6-v2"` (l'ancienne trace reste lisible : sans clé, rien ne change).
//  24.12.2026 : plus de minimum de 4 semaines. Dès deux PAIRES ALIGNÉES le lien est mesuré et dit avec son nombre de semaines ; une seule
//  semaine ou une série constante → non mesurée (une corrélation n'y existe pas).
//  AUS (clé absente, ≠ « an », carte illisible) : aucune de ces fonctions n'est appelée, l'app est identique à l'octet.
//  Pur, sauf la lecture de la clé. Aucun nom.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { isoWoche, istIsoTag } from "../../v2/kern/zeit.js";
import { datiert } from "./wirkungDatum.js";

export const Q6_KORRELATION_SCHALTER = "fix:v2_q6_korrelation_1219";
export const METHODE_Q6_V2 = "q6-v2";
export function q6KorrelationAn() {
  try { return schalterAn(Q6_KORRELATION_SCHALTER) === true; } catch { return false; }
}

/** La semaine ISO avec son année : { woche: "2026-W45", montag: "2026-11-02" } ; null si la date est illisible. */
export function isoWochenSchluessel(datum) {
  const iso = String(datum == null ? "" : datum).slice(0, 10);
  if (!istIsoTag(iso)) return null;
  const w = isoWoche(iso);
  return { woche: `${w.jahr}-W${String(w.woche).padStart(2, "0")}`, montag: w.montag };
}

/** Le lundi canonique (AAAA-MM-JJ) de la semaine ISO d'une date ; la valeur reçue si elle est illisible. */
export function montagKanonisch(datum) {
  const k = isoWochenSchluessel(datum);
  return k ? k.montag : datum;
}

/**
 * Jointure par semaine ISO + année. Une semaine reçue deux fois dans une série : la dernière reçue gagne (révision).
 * Les semaines où une seule série a une valeur sont écartées APRÈS la jointure ; un zéro mesuré reste une valeur.
 * → { x, y, wochen: ["2026-W45"…] (anciennes d'abord), gesamt: nombre de semaines distinctes des deux séries }
 */
export function gemeinsamIso(a, b) {
  const karte = (s) => {
    const m = new Map();
    for (const p of s || []) {
      const k = p && isoWochenSchluessel(p.montag);
      const v = p ? Number(p.wert) : NaN;
      if (k && p.wert != null && Number.isFinite(v)) m.set(k.woche, v);
    }
    return m;
  };
  const A = karte(a), B = karte(b);
  const wochen = [...A.keys()].filter((w) => B.has(w)).sort();
  return { x: wochen.map((w) => A.get(w)), y: wochen.map((w) => B.get(w)), wochen, gesamt: new Set([...A.keys(), ...B.keys()]).size };
}

/**
 * wirkungGemessen, version q6-v2. `k` : { korrelation, MIN_WOCHEN, SCHWELLE } de q6/wirkung.js.
 * → mêmes champs que wirkungDatiert (datiert: true, gemessen, wirkt, zuWenig, flach, n, grund, nArt) + methode: "q6-v2"
 *   + gegenlaeufig: [{ nr, r, n, gesamt }] (lien négatif, jamais une suggestion) ; chaque { nr, r, n } mesuré porte `gesamt`.
 * Sans lundis (série non datée), rien n'est mesuré : « zu wenig Verlauf », jamais l'alignement par la fin.
 */
export function wirkungQ6v2(anteile, nr, hebel = {}, k) {
  const geschrieben = (Array.isArray(hebel.wirkt) ? hebel.wirkt : [nr]).map((x) => ({ nr: x }));
  const basis = { datiert: true, methode: METHODE_Q6_V2 };
  const q = (datiert(anteile, nr) || []).slice(-12);
  if (q.length < k.MIN_WOCHEN) return { ...basis, gemessen: false, wirkt: geschrieben, grund: "zu_wenig_verlauf", n: q.length, nArt: "eigene", gegenlaeufig: [] };
  const qw = q.map((p) => p.wert);
  if (k.korrelation(qw, qw) == null) return { ...basis, gemessen: false, wirkt: geschrieben, grund: "flach", n: q.length, gegenlaeufig: [] };
  const aval = [], zuWenig = [], flach = [], gegenlaeufig = [];
  let geprueft = 0;
  for (const z of Object.keys(anteile || {}).map(Number).filter((x) => x > nr).sort((u, v) => u - v)) {
    const s = datiert(anteile, z);
    if (!s) continue;
    const j = gemeinsamIso(q, s);
    if (j.x.length < k.MIN_WOCHEN) { if (j.x.length) zuWenig.push({ nr: z, n: j.x.length }); continue; }
    const r = k.korrelation(j.x, j.y);
    if (r == null) { flach.push({ nr: z, n: j.x.length }); continue; }
    geprueft += 1;
    const rr = Math.round(r * 100) / 100;
    if (r >= k.SCHWELLE) aval.push({ nr: z, r: rr, n: j.x.length, gesamt: j.gesamt });
    else if (r < 0) gegenlaeufig.push({ nr: z, r: rr, n: j.x.length, gesamt: j.gesamt });
  }
  if (!geprueft && flach.length) return { ...basis, gemessen: false, wirkt: geschrieben, grund: "flach", n: Math.max(...flach.map((x) => x.n)), nArt: "gemeinsam", flach, zuWenig, gegenlaeufig };
  if (!geprueft) return { ...basis, gemessen: false, wirkt: geschrieben, grund: "zu_wenig_verlauf", n: zuWenig.reduce((m, x) => Math.max(m, x.n), 0), nArt: "gemeinsam", gegenlaeufig };
  aval.sort((u, v) => v.r - u.r || u.nr - v.nr);
  gegenlaeufig.sort((u, v) => u.r - v.r || u.nr - v.nr);
  return { ...basis, gemessen: true, wirkt: [{ nr }, ...aval], zuWenig, n: q.length, gegenlaeufig, ...(flach.length ? { flach } : {}) };
}

// ============================================================
//  V2 · L6 GEDÄCHTNIS · wochen.js (T-D, 16.12.2026) — L'ALIGNEMENT DES SEMAINES Q6, AVANT TOUT APPRENTISSAGE.
//  Concept V2 §15.1 « Réparer l'alignement », essai 5 du §3.3, recettes R46 et R47.
//  Le défaut (zwillingRegler/q6/wirkung.js:26 `reihe` filtre chaque série SANS sa date, puis :18 et :43 alignent par la
//  fin avec slice(-n)) : une semaine absente d'un côté décale tout ; S1–S5 contre S2–S6 donne r = +1 au lieu de −1.
//  Ici :
//   · chaque observation garde son lundi ISO, son ANNÉE ISO et son périmètre (umfang) ;
//   · la jointure se fait sur la clé « jahr-Wwoche|umfang » ; les paires incomplètes sont écartées APRÈS la jointure ;
//   · un zéro mesuré (0) reste une valeur ; null / absent = « nicht gemessen », jamais un faux 0 ;
//   · moins de MIN_PAARE paires alignées, ou une série constante → « nicht messbar », aucun r rendu ;
//   · le texte dit un lien statistique, jamais un effet.
//  RÉUTILISE R-A : v2/l0/regeln.js `wochenPaare` (jointure par semaine ISO + année, paires incomplètes écartées après
//  jointure, zéro conservé, < 4 paires ou série constante → non mesurable). Ce fichier n'en refait pas le calcul ; il y
//  ajoute seulement ce que L6 demande en plus (concept §15.1 points 1–2) :
//   · le PÉRIMÈTRE (umfang) dans la clé : deux séries ne se comparent que sur le même périmètre ;
//   · les RÉVISIONS d'une même semaine résolues (la plus haute gagne, l'autre est rendue) au lieu d'écarter la semaine ;
//   · le lundi de chaque paire, et une version aval de wirkungGemessen (q6/wirkung.js:33) sur séries datées.
//  N'importe PAS q6/wirkung.js (il tire backendFlag → la carte → supabase).
//  PUR : importe seulement v2/kern, v2/l0 et le lecteur pur v2/zeit/lesen/ketteWoche.js (R-A, vague 2).
// ============================================================
import { isoWoche, istIsoTag } from "../kern/zeit.js";
import { wochenPaare as raWochenPaare, MIN_PAARE as RA_MIN_PAARE } from "../l0/regeln.js";
import { reihenAusKetteWoche } from "../zeit/lesen/ketteWoche.js";

export const MIN_PAARE = RA_MIN_PAARE;   // = 2 = q6/wirkung.js MIN_WOCHEN (24.12. : plus de minimum de 4 ; deux points, sinon aucune corrélation n'existe), appliqué aux PAIRES alignées (§15.1 point 3)
export const SCHWELLE = 0.5;             // = q6/wirkung.js:10
export const METHODE = "v2-wochen-1216 (l0/regeln.js wochenPaare + Umfang)";
const STANDARD_UMFANG = "betrieb";   // zwilling_kette_woche (PK montag, glied) : un seul périmètre, toute l'entreprise

const zahlOderNull = (v) => (v == null || v === "" ? null : (Number.isFinite(Number(v)) ? Number(v) : null));

/** La clé d'une semaine : { schluessel: "2026-W51|betrieb", woche: "2026-W51", jahr, kw, montag, umfang } ; null si illisible. */
export function wochenSchluessel(datum, umfang = STANDARD_UMFANG) {
  const iso = String(datum || "").slice(0, 10);
  if (!istIsoTag(iso)) return null;
  const w = isoWoche(iso);
  const u = String(umfang == null || umfang === "" ? STANDARD_UMFANG : umfang);
  const woche = `${w.jahr}-W${String(w.woche).padStart(2, "0")}`;
  return { schluessel: `${woche}|${u}`, woche, jahr: w.jahr, kw: w.woche, montag: w.montag, umfang: u };
}

/**
 * Normalise une série [{ montag|datum, wert, umfang?, revision? }] : une entrée par semaine et périmètre ; une même semaine
 * reçue deux fois → la révision la plus haute gagne (à égalité, la dernière reçue), l'autre est rendue dans `revisionen`.
 */
export function serieNormalisieren(serie = []) {
  const punkte = new Map(); const revisionen = []; let unlesbar = 0;
  (Array.isArray(serie) ? serie : []).forEach((p) => {
    const k = p && wochenSchluessel(p.montag ?? p.datum, p.umfang);
    if (!k) { unlesbar += 1; return; }
    const neu = { ...k, wert: zahlOderNull(p.wert), revision: Number.isFinite(p.revision) ? p.revision : null };
    const alt = punkte.get(k.schluessel);
    if (alt) {
      const gewinnt = (neu.revision ?? -1) >= (alt.revision ?? -1);
      revisionen.push({ schluessel: k.schluessel, ersetzt: gewinnt ? alt.wert : neu.wert, durch: gewinnt ? neu.wert : alt.wert });
      if (!gewinnt) return;
    }
    punkte.set(k.schluessel, neu);
  });
  return { punkte, unlesbar, revisionen };
}

const GRUND = Object.freeze({ "A fehlt": "a_nicht_gemessen", "B fehlt": "b_nicht_gemessen", "beide fehlen": "beide_nicht_gemessen" });

/**
 * LA JOINTURE (§15.1 point 2) : par périmètre, puis l0/regeln.js wochenPaare sur chaque périmètre commun.
 * → { paare: [{ schluessel, montag, woche, umfang, x, y }], ausgeschlossen: [{ schluessel, montag, grund }], revisionen,
 *     gesamtWochen, ra: [résultat brut de R-A par périmètre] }
 *   grund : "a_nicht_gemessen" | "b_nicht_gemessen" | "beide_nicht_gemessen" | "anderer_umfang"
 */
export function wochenPaare(a = [], b = []) {
  const A = serieNormalisieren(a), B = serieNormalisieren(b);
  const umfaenge = [...new Set([...A.punkte.values(), ...B.punkte.values()].map((p) => p.umfang))].sort();
  const paare = [], ausgeschlossen = [], ra = [];
  const montagVon = new Map([...A.punkte.values(), ...B.punkte.values()].map((p) => [p.schluessel, p.montag]));
  for (const u of umfaenge) {
    const ia = [...A.punkte.values()].filter((p) => p.umfang === u), ib = [...B.punkte.values()].filter((p) => p.umfang === u);
    if (!ia.length || !ib.length) {
      for (const p of [...ia, ...ib]) ausgeschlossen.push({ schluessel: p.schluessel, montag: p.montag, grund: "anderer_umfang" });
      continue;
    }
    const r = raWochenPaare(ia.map((p) => ({ montag: p.montag, wert: p.wert })), ib.map((p) => ({ montag: p.montag, wert: p.wert })));
    ra.push({ umfang: u, ...r });
    for (const p of r.paare) { const s = `${p.woche}|${u}`; paare.push({ schluessel: s, montag: montagVon.get(s), woche: p.woche, umfang: u, x: p.a, y: p.b }); }
    for (const x of r.ausgeschlossen) { const s = `${x.woche}|${u}`; ausgeschlossen.push({ schluessel: s, montag: montagVon.get(s) || null, grund: GRUND[x.grund] || x.grund }); }
  }
  paare.sort((p, q) => (p.montag < q.montag ? -1 : p.montag > q.montag ? 1 : (p.umfang < q.umfang ? -1 : 1)));
  ausgeschlossen.sort((p, q) => String(p.montag).localeCompare(String(q.montag)));
  const gesamtWochen = new Set([...A.punkte.keys(), ...B.punkte.keys()]).size;
  return { paare, ausgeschlossen, revisionen: [...A.revisionen, ...B.revisionen], unlesbar: A.unlesbar + B.unlesbar, gesamtWochen, ra };
}

const GRUND_TEXT = Object.freeze({
  a_nicht_gemessen: "erste Reihe nicht gemessen", b_nicht_gemessen: "zweite Reihe nicht gemessen",
  beide_nicht_gemessen: "beide nicht gemessen", anderer_umfang: "anderer Umfang",
});

/**
 * Le lien entre deux séries, sur les SEULES semaines alignées (un seul périmètre commun attendu ; sinon non mesurable).
 * → { messbar: true, r, n, richtung, ueberSchwelle, paare, ausgeschlossen, text, methode, autonomErlaubt: false }
 *   { messbar: false, grund: "zu_wenig_paare"|"konstant"|"mehrere_umfaenge", n, … }
 */
export function zusammenhangAusgerichtet(a = [], b = []) {
  const j = wochenPaare(a, b);
  const n = j.paare.length;
  const basis = { n, gesamtWochen: j.gesamtWochen, paare: j.paare, ausgeschlossen: j.ausgeschlossen, revisionen: j.revisionen, methode: METHODE, autonomErlaubt: false,
    ausschlussText: j.ausgeschlossen.map((x) => `${x.montag}: ${GRUND_TEXT[x.grund] || x.grund}`) };
  if (j.ra.length > 1) return { ...basis, messbar: false, grund: "mehrere_umfaenge", text: "Zusammenhang nicht messbar · mehrere Umfänge gemischt, bitte einen wählen" };
  const r0 = j.ra[0] || { zustand: "zu_wenig", r: null };
  if (r0.zustand === "zu_wenig") return { ...basis, messbar: false, grund: "zu_wenig_paare", text: `Zusammenhang nicht messbar · ${n} gemeinsame ${n === 1 ? "Woche" : "Wochen"} von ${j.gesamtWochen} · ein Zusammenhang zeigt sich erst ab der zweiten Woche` };
  if (r0.zustand === "flach") return { ...basis, messbar: false, grund: "konstant", text: `Zusammenhang nicht messbar · eine Reihe ist über ${n} gemeinsame Wochen gleich` };
  const rr = r0.r;
  const richtung = rr > 0 ? "positiv" : rr < 0 ? "negativ" : "keiner";
  const wort = richtung === "positiv" ? "gleichläufig" : richtung === "negativ" ? "gegenläufig" : "ohne Zusammenhang";
  return { ...basis, messbar: true, r: rr, richtung, ueberSchwelle: rr >= SCHWELLE,
    text: `${n} gemeinsame Wochen von ${j.gesamtWochen} · ${wort} (r = ${String(rr).replace(".", ",")}) · kleine Stichprobe, kein Beleg für eine Wirkung` };
}

/**
 * Lignes zwilling_kette_woche ({ montag, glied, stunden }, migration 20261213140000:22) → séries DATÉES par maillon.
 * Vague 2 : plus de copie locale — c'est le lecteur de R-A (v2/zeit/lesen/ketteWoche.js reihenAusKetteWoche) ; ce fichier
 * n'y ajoute que le périmètre (umfang) de chaque point. Un stunden null reste « nicht gemessen » (wert null), un 0 reste 0 ;
 * une semaine sans maillon 1 > 0 n'a pas de base et n'entre pas (elle ne peut donc former aucune paire).
 * → { [nr 2..7]: [{ montag, wert|null, umfang }] }
 */
export function reihenAusHistorie(zeilen = [], umfang = STANDARD_UMFANG) {
  const ra = reihenAusKetteWoche((Array.isArray(zeilen) ? zeilen : []).map((z) => (z && typeof z.montag === "string" ? { ...z, montag: z.montag.slice(0, 10) } : z)));
  const out = {};
  for (const [nr, reihe] of Object.entries(ra)) out[nr] = reihe.map((p) => ({ ...p, umfang }));
  return out;
}

/**
 * L'ANCIENNE méthode Q6, versionnée pour comparaison (§15.1 point 6 « garder l'ancienne méthode versionnée, lister les
 * suggestions à réexaminer »). Réplique ligne à ligne de zwillingRegler/q6/wirkung.js quand hotfix:wirkung_datum_1215 est
 * absente : :26 `reihe` jette la date et les valeurs non mesurées puis garde les 12 dernières, :18/:43 alignent PAR LA FIN
 * avec slice(-n). Elle n'est jamais utilisée pour décider ; le test vérifie qu'elle suit le texte source.
 */
export const METHODE_ALT = "q6-wirkung-1213 (ohne Datum, Ausrichtung am Ende)";
function korrelationAlt(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 2) return null;
  const x = a.slice(-n), y = b.slice(-n);
  const mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  if (sxx < 1e-12 || syy < 1e-12) return null;
  return sxy / Math.sqrt(sxx * syy);
}
const reiheAlt = (reihen, nr) => (Array.isArray(reihen && reihen[nr]) ? reihen[nr].map((p) => (p && typeof p === "object" ? p.wert : p)).filter((v) => v != null).map(Number).filter(Number.isFinite).slice(-12) : []);
export function wirkungAlt(reihen = {}, nr, hebel = {}) {
  const geschrieben = (Array.isArray(hebel.wirkt) ? hebel.wirkt : [nr]).map((n) => ({ nr: n }));
  const q = reiheAlt(reihen, nr);
  if (q.length < MIN_PAARE) return { gemessen: false, wirkt: geschrieben, grund: "zu_wenig_verlauf", methode: METHODE_ALT };
  if (korrelationAlt(q, q) == null) return { gemessen: false, wirkt: geschrieben, grund: "flach", methode: METHODE_ALT };
  const aval = [];
  for (const k of Object.keys(reihen || {}).map(Number).filter((k) => k > nr).sort((a, b) => a - b)) {
    const z = reiheAlt(reihen, k);
    const n = Math.min(q.length, z.length);
    if (n < MIN_PAARE) continue;
    const r = korrelationAlt(q.slice(-n), z.slice(-n));
    if (r != null && r >= SCHWELLE) aval.push({ nr: k, r: Math.round(r * 100) / 100 });
  }
  aval.sort((a, b) => b.r - a.r || a.nr - b.nr);
  return { gemessen: true, wirkt: [{ nr }, ...aval], methode: METHODE_ALT };
}

/**
 * La version alignée de wirkungGemessen (q6/wirkung.js:33), mêmes entrées logiques mais séries datées :
 * → { gemessen, wirkt: [{ nr }, { nr, r, n }…], nichtMessbar: [{ nr, grund, n }], gegenlaeufig: [{ nr, r, n }], methode }
 * Un maillon aval n'est « touché » que si r ≥ SCHWELLE sur ≥ MIN_PAARE paires alignées. Un lien négatif est rendu à part
 * (jamais comme une suggestion positive). Rien n'est « mesuré » si aucune paire n'est mesurable.
 */
export function wirkungAusgerichtet(reihen = {}, nr, hebel = {}) {
  const geschrieben = (Array.isArray(hebel.wirkt) ? hebel.wirkt : [nr]).map((x) => ({ nr: x }));
  const q = reihen[nr] || [];
  const wirkt = [], nichtMessbar = [], gegenlaeufig = [];
  let geprueft = 0;
  for (const z of Object.keys(reihen || {}).map(Number).filter((k) => k > nr).sort((u, v) => u - v)) {
    const m = zusammenhangAusgerichtet(q, reihen[z]);
    if (!m.messbar) { nichtMessbar.push({ nr: z, grund: m.grund, n: m.n }); continue; }
    geprueft += 1;
    if (m.r >= SCHWELLE) wirkt.push({ nr: z, r: m.r, n: m.n });
    else if (m.r < 0) gegenlaeufig.push({ nr: z, r: m.r, n: m.n });
  }
  wirkt.sort((u, v) => v.r - u.r || u.nr - v.nr);
  if (!geprueft) return { gemessen: false, wirkt: geschrieben, nichtMessbar, gegenlaeufig, methode: METHODE, grund: "nicht_messbar" };
  return { gemessen: true, wirkt: [{ nr }, ...wirkt], nichtMessbar, gegenlaeufig, methode: METHODE };
}

/**
 * §15.1 point 6 : l'ancienne et la nouvelle méthode côte à côte, et la liste des suggestions à réexaminer.
 * Un maillon est « zu prüfen » quand l'ancienne méthode l'annonçait touché (r ≥ SCHWELLE) et que la méthode alignée ne le
 * confirme pas (lien sous le seuil, gegenläufig ou nicht messbar). Rien n'est corrigé automatiquement.
 */
export function methodenVergleich(reihen = {}, nr, hebel = {}) {
  const alt = wirkungAlt(reihen, nr, hebel);
  const neu = wirkungAusgerichtet(reihen, nr, hebel);
  const neuWirkt = new Map(neu.gemessen ? neu.wirkt.filter((w) => w.nr !== nr).map((w) => [w.nr, w]) : []);
  const gegen = new Map((neu.gegenlaeufig || []).map((w) => [w.nr, w]));
  const nicht = new Map((neu.nichtMessbar || []).map((w) => [w.nr, w]));
  const zuPruefen = [];
  if (alt.gemessen) for (const w of alt.wirkt.filter((x) => x.nr !== nr)) {
    if (neuWirkt.has(w.nr)) continue;
    const g = gegen.get(w.nr), m = nicht.get(w.nr);
    const grund = g ? "gegenlaeufig" : m ? "nicht_messbar" : "unter_schwelle";
    const text = g ? `Glied ${w.nr}: alte Methode r = ${w.r}, ausgerichtet gegenläufig (r = ${g.r}, aus ${g.n} Wochen) · Vorschlag prüfen`
      : m ? `Glied ${w.nr}: alte Methode r = ${w.r}, ausgerichtet nicht messbar · Vorschlag prüfen`
      : `Glied ${w.nr}: alte Methode r = ${w.r}, ausgerichtet unter der Schwelle · Vorschlag prüfen`;
    zuPruefen.push({ nr: w.nr, altR: w.r, neuR: g ? g.r : null, grund, text });
  }
  return { alt, neu, zuPruefen, autonomErlaubt: false };
}

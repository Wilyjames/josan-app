// ============================================================
//  LOT H (11.11.2026) — « RUHE » : ATTENDRE QUE L'APP SE TAISE, PAS UNE SECONDE.
//
//  Une soixantaine de bancs à deux appareils (umzug-*, kollision-*, k1, k4,
//  ext19…) portaient la même ligne :
//      const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
//  — une seconde d'attente fixe avant chaque geste de l'autre appareil ou de
//  l'administrateur, pour que les écritures de fond de l'app (cloches, Verlauf,
//  trace des collisions, relectures) soient retombées. Mesuré le 11.11 : ces
//  bancs font 3 300 s des 8 160 s de tests de la suite, presque tout en sommeil.
//
//  `ruhe()` rend ici la main dès que l'app S'EST TUE, et au plus tard au bout
//  de la même seconde :
//    · aucun appel SQL en cours dans les PGlite du worker (compteur de
//      _pglite-modell.js) ;
//    · aucune minuterie de l'app encore à échoir dans la seconde (les
//      setTimeout posés depuis le chargement de ce module sont suivis) ;
//    · et ce silence a tenu STILLE_MS de suite, sans qu'un appel SQL naisse ni
//      qu'une minuterie sonne.
//  Tout ce que l'ancienne seconde laissait arriver arrive donc encore AVANT le
//  retour ; seule la fin muette de la seconde est rendue.
//
//  Sans le compteur SQL (PGLITE_MODELL=aus) ou avec RUHE=fest : l'ancienne
//  seconde, à l'identique. RUHE_SPUR=<fichier> : la seconde entière, et une
//  ligne de mesure par appel (dernière activité, minuteries) — c'est la mesure
//  qui a fixé STILLE_MS.
//  Sentinelle : src/__tests__/lot-h/stille.test.js
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { PG_LAUF } from "./_pglite-modell.js";

export const FENSTER_MS = 1000;   // l'ancienne attente : 40 × 25 ms
export const SCHRITT_MS = 25;
export const STILLE_MS = Number(process.env.RUHE_STILLE_MS || 150);
const SPUR = process.env.RUHE_SPUR || "";
const FEST = process.env.RUHE === "fest" || process.env.PGLITE_MODELL === "aus";

const echtSetzen = globalThis.setTimeout;
const echtLoeschen = globalThis.clearTimeout;
const jetzt = () => performance.now();

/** Les minuteries de l'app encore à échoir : poignée → instant d'échéance. */
const offen = new Map();
export const STILLE_STAND = { zuletzt: 0, ereignisse: null };
function ereignis(art) { STILLE_STAND.zuletzt = jetzt(); if (STILLE_STAND.ereignisse) STILLE_STAND.ereignisse.push([art, STILLE_STAND.zuletzt]); }
PG_LAUF.hoerer = ereignis;

function setzen(fn, ms, ...rest) {
  if (typeof fn !== "function") return echtSetzen(fn, ms, ...rest);
  const h = echtSetzen(function (...a) { offen.delete(h); ereignis("uhr"); return fn.apply(this, a); }, ms, ...rest);
  offen.set(h, jetzt() + (Number(ms) > 0 ? Number(ms) : 0));
  return h;
}
function loeschen(h) { offen.delete(h); return echtLoeschen(h); }
for (const k of Reflect.ownKeys(echtSetzen)) { try { Object.defineProperty(setzen, k, Object.getOwnPropertyDescriptor(echtSetzen, k)); } catch { /* nom, longueur */ } }
if (globalThis.setTimeout === echtSetzen) { globalThis.setTimeout = setzen; globalThis.clearTimeout = loeschen; }

const warte = (ms) => new Promise((r) => echtSetzen(r, ms));
const faelligBis = (grenze) => { let n = 0; for (const t of offen.values()) if (t <= grenze) n++; return n; };

async function fest() { for (let i = 0; i < FENSTER_MS / SCHRITT_MS; i++) await warte(SCHRITT_MS); }

async function gemessen() {
  const t0 = jetzt();
  const uhren = [...offen.values()].map((t) => Math.round(t - t0)).filter((d) => d <= FENSTER_MS);
  const ev = []; STILLE_STAND.ereignisse = ev;
  const laufendAmStart = PG_LAUF.laufend;
  await fest();
  STILLE_STAND.ereignisse = null;
  const zeiten = ev.map(([a, t]) => [a, Math.round((t - t0) * 10) / 10]);
  // la plus longue pause APRÈS laquelle quelque chose est encore arrivé, sans minuterie connue pour l'annoncer
  let vor = 0, luecke = 0, laufend = laufendAmStart;
  for (const [a, t] of zeiten) {
    if (a === "pg" && laufend === 0 && !uhren.some((d) => d > vor && d <= t + 2)) luecke = Math.max(luecke, t - vor);
    if (a === "pg") laufend++; else if (a === "pg-ende") laufend = Math.max(0, laufend - 1);
    if (a === "uhr") { /* une minuterie suivie : annoncée */ }
    vor = t;
  }
  try {
    fs.appendFileSync(SPUR, JSON.stringify({ n: zeiten.length, letzte: zeiten.length ? zeiten[zeiten.length - 1][1] : 0, luecke: Math.round(luecke * 10) / 10,
      uhren, laufendAmStart, dauer: Math.round(jetzt() - t0), test: (globalThis.expect && globalThis.expect.getState && globalThis.expect.getState().testPath || "").split("/src/").pop() }) + "\n");
  } catch { /* mesure seulement */ }
}

/** Attendre que l'app se taise — au plus la seconde d'avant. */
export async function ruhe() {
  if (SPUR) return gemessen();
  if (FEST || globalThis.setTimeout !== setzen) return fest();   // horloge feinte ou minuteries remplacées : l'attente d'origine
  const t0 = jetzt();
  const ende = t0 + FENSTER_MS;
  let still = t0;   // depuis quand le silence tient
  for (;;) {
    await warte(Math.min(SCHRITT_MS, Math.max(1, ende - jetzt())));
    const t = jetzt();
    if (t >= ende) return;
    if (PG_LAUF.laufend > 0 || faelligBis(ende) > 0 || STILLE_STAND.zuletzt > still) { still = Math.max(t, STILLE_STAND.zuletzt); continue; }
    if (t - still >= STILLE_MS) return;
  }
}

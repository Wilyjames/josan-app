// =============================================================================
//  M3.css-finir · 12.11.2026 — les contrôles de scripts/m3-css/instrument.test.js (m3/css-balayage-1111 @307c3bc25b),
//  repris À L'IDENTIQUE pour les enveloppes vitest de W11 : (a) garde @6dfaaf9adb ancêtre, (c) aucune adresse Supabase
//  réelle, puis après l'instrument : clés et monde vérifiés, requêtes hors 127.0.0.1 = 0. Rien n'est assoupli.
//  Une enveloppe ne lance rien sans M3_NAV=1 (comme instrument.test.js sans M3_INSTRUMENT).
// =============================================================================
import { expect } from "vitest";
import { execFileSync } from "node:child_process";

export const GARDE = "6dfaaf9adb";
const ECHT = ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"];

export const actif = () => process.env.M3_NAV === "1";

/** Avant l'instrument : garde dans l'arbre, environnement sans adresse réelle ; pose __M3_ARGS. */
export function avant(instrument, args) {
  let garde = true;
  try { execFileSync("git", ["merge-base", "--is-ancestor", GARDE, "HEAD"], { stdio: "ignore" }); } catch { garde = false; }
  expect(garde, "GARDE absente de l'arbre : rien ne se lance").toBe(true);
  const reel = ECHT.filter((k) => process.env[k] && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(process.env[k]));
  expect(reel, "variable Supabase réelle présente : lancer par scripts/m3-css/lanceur-sur.sh").toEqual([]);
  globalThis.__M3_ARGS = ["node", instrument, ...args];
  globalThis.__M3_ERGEBNIS = null;
}

/** Après l'instrument : mêmes exigences que instrument.test.js. */
export function apres() {
  const r = globalThis.__M3_ERGEBNIS;
  expect(r, "l'instrument n'a pas rendu __M3_ERGEBNIS").toBeTruthy();
  expect(globalThis.__M3_CLES, "pruefe(server) non appelé").toBeTruthy();
  expect(globalThis.__M3_WELT, "weltPruefen(page) non appelé").toBeTruthy();
  expect(r.fremd).toEqual([]);
}

/** 13.11.2026 (W11 pour le 37) — M3_MID, l'identifiant du harnais MA (?mid=…), lu par maMid() d'abri.mjs.
 *  Au 36, les 2 bancs NAV de W11 sont restés rouges faute de M3_MID. Ordre : la valeur de l'environnement si elle est
 *  valide (règle de maMid : /^[a-z0-9-]{3,60}$/) ; sinon le 2e mitarbeiter des données de démo du dépôt
 *  (demoData().stammdaten.mitarbeiter[1].id) — le MA des bancs MA déjà verts (p007-team-ma-browser, ma-kontrast-cible).
 *  Posé dans process.env de CE processus seulement ; jamais écrit ni affiché (c'est le slug d'une personne de la démo).
 *  Rend la source : "env" ou "demo". */
export async function midSetzen() {
  const m = String(process.env.M3_MID || "").trim();
  if (/^[a-z0-9-]{3,60}$/.test(m)) return "env";
  const { demoData } = await import("../../src/lib/demoData.js");
  process.env.M3_MID = demoData().stammdaten.mitarbeiter[1].id;
  return "demo";
}

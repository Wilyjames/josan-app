// ============================================================
//  C2-GARDE-CYCLES (I87) · _paquet.js — l'ordre d'évaluation d'un PAQUET de scène (même assembleur que les bancs Chromium,
//  `buendeln`, rolldown, un seul script), lu en texte, sans navigateur.
//  Un module pris dans un cycle est enveloppé : `var init_X = __esmMin(() => { … init_Y(); … })`. Le code de premier niveau
//  s'exécute dans l'ordre du script. Si un appel `init_A()` de premier niveau (ligne L) atteint, de proche en proche, un
//  `init_B` dont la définition `var init_B = …` est PLUS BAS que L, alors `init_B` vaut encore `undefined` au moment de l'appel :
//  « init_B is not a function » (cas init_logic$17, pose n e1a1bffb40). C'est ce que ce module repère.
//  PAIE : une région `//#region <chemin de paie>` n'est jamais lue (ni ses appels, ni ses définitions) ; seul son chemin est nommé.
// ============================================================
import { istPaie } from "./_graphe.js";

/**
 * @param {string} skript le paquet (texte)
 * @returns {{ treffer: {aufruf:string, zeile:number, region:string, ziel:string, def:number, defRegion:string, kette:string[]}[], paieRegionen:string[], inits:number }}
 */
export function ladeReihenfolge(skript) {
  const zeilen = skript.split("\n");
  const def = new Map(), koerper = new Map(), regionVon = new Map(), oben = [], paieRegionen = new Set();
  let region = "", paie = false, offen = null, tiefe = 0;
  for (let i = 0; i < zeilen.length; i++) {
    const z = zeilen[i];
    const r = /^\t*\/\/#region (.+)$/.exec(z);
    if (r) { region = r[1].trim(); paie = istPaie(region); if (paie) paieRegionen.add(region); continue; }
    if (/^\t*\/\/#endregion/.test(z)) continue;
    if (paie) continue;   // jamais lue
    const d = /^\tvar (init_[\w$]+) = __esmMin\(/.exec(z);
    if (d) { def.set(d[1], i + 1); regionVon.set(d[1], region); koerper.set(d[1], new Set()); offen = d[1]; tiefe = 0; }
    if (offen) {
      for (const m of z.matchAll(/\b(init_[\w$]+)\(\)/g)) if (m[1] !== offen) koerper.get(offen).add(m[1]);
      for (const c of z) { if (c === "(") tiefe++; else if (c === ")") tiefe--; }
      if (tiefe <= 0 && /\)\);?\s*$/.test(z)) offen = null;
      continue;
    }
    // premier niveau du script iife : une tabulation exactement
    const a = /^\t(init_[\w$]+)\(\);/.exec(z);
    if (a) oben.push({ aufruf: a[1], zeile: i + 1, region });
  }
  const treffer = [];
  for (const o of oben) {
    // de proche en proche, depuis l'appel : le premier init atteint défini plus bas que la ligne d'appel
    const vor = new Map([[o.aufruf, null]]), q = [o.aufruf];
    let fund = null;
    while (q.length && !fund) {
      const n = q.shift();
      if (!def.has(n)) continue;   // défini dans une région de paie (non lue) ou ailleurs : non jugé
      if (def.get(n) > o.zeile) { fund = n; break; }
      for (const w of koerper.get(n) || []) if (!vor.has(w)) { vor.set(w, n); q.push(w); }
    }
    if (fund) {
      const kette = []; for (let x = fund; x != null; x = vor.get(x)) kette.unshift(`${x} (${regionVon.get(x) || "?"})`);
      treffer.push({ aufruf: o.aufruf, zeile: o.zeile, region: o.region, ziel: fund, def: def.get(fund), defRegion: regionVon.get(fund) || "?", kette });
    }
  }
  return { treffer, paieRegionen: [...paieRegionen].sort(), inits: def.size };
}

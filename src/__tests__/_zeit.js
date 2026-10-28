// 28.10.2026 (EXT-34, 3.5.5) — LES BANCS DE COÛT NE MESURENT PLUS L'ATTENTE DU PROCESSEUR.
//  Sous charge (suite complète, shards, plusieurs `npx vitest run` à la fois) le temps d'HORLOGE d'un
//  passage PGlite (WASM, même processus, même fil) double ou triple parce que le noyau retire le fil
//  du processeur — pas parce que le chemin coûte plus. Les bancs ext19 ④, ext17 ⑥, r332 ②+③ et
//  ext13-perf rougissaient ainsi en collectif, verts seuls. Le temps CPU du processus (user+system,
//  process.cpuUsage) ne compte que le travail fait : il est le même seul ou sous charge. Les bornes
//  des bancs sont INCHANGÉES ; ce qui change est l'unité de mesure. Un chemin ralenti par du calcul
//  (la sabotage que chaque banc existe pour attraper) coûte du CPU et reste rouge.
import process from "node:process";

const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };

/** Durée CPU en ms d'un appel (async accepté). */
export async function cpuMs(fn) {
  const t0 = cpu();
  const r = await fn();
  return { ms: cpu() - t0, r };
}

/** Médiane (N impair ou pair). */
export const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; };

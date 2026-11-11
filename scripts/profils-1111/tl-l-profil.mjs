#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L — PROFIL CPU d'un écran (M2.p-tl-l).
//    TL_L_DIST=<dir> TL_L_BUILD_ARGS="--minify false" \
//      node scripts/profils-1111/tl-l-profil.mjs --gonfle --vue antr [--tour chaud] [--top 25]
//  Build NON minifié (noms de fonctions lisibles), jeu gonflé, Teamleiter, 1440×900, CPU ×1.
//  Ouvre la vue (froid, puis chaud si --tour chaud) sous Profiler CDP ; rend les fonctions par temps
//  propre (self) et par temps total, avec leur fichier source (chemins de modules du build).
// ============================================================
import { bancStarten, arg, vorlauf, anmelden, vueOeffnen } from "./tl-l-banc.mjs";
const VUE = arg("vue", "antr"); const TOUR = arg("tour", "froid"); const TOP = Number(arg("top", 25));
const b = await bancStarten({ log: (s) => console.error(s) });
await vorlauf(b);
const k = await b.kontext({ breite: 1440, hoehe: 900 });
await k.page.goto(b.APP); await anmelden(k.page); await b.ruhe(k.page, { still: 1500, max: 60000 });
await k.page.waitForTimeout(9500); await b.ruhe(k.page);
const zeigen = (t, titre) => { console.log("\n## " + titre); for (const [nm, us] of [...t].sort((a, c) => c[1] - a[1]).slice(0, TOP)) console.log(String(Math.round(us / 1000)).padStart(7), "ms ", nm); };
// --vue a,b:chaud,… : plusieurs vues dans la même session (« :chaud » = ouverte une fois avant la mesure)
for (const spec of VUE.split(",")) {
  const [vue, tour = TOUR] = spec.split(":");
  if (tour === "chaud") { await vueOeffnen(b, k.page, vue); }
  await vueOeffnen(b, k.page, "lage");
  await k.cdp.send("Profiler.enable"); await k.cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await k.cdp.send("Profiler.start");
  const g = await vueOeffnen(b, k.page, vue);
  const { profile } = await k.cdp.send("Profiler.stop");
  const knoten = new Map(profile.nodes.map((n) => [n.id, n]));
  const dt = new Map(); for (let i = 0; i < profile.samples.length; i++) dt.set(profile.samples[i], (dt.get(profile.samples[i]) || 0) + (profile.timeDeltas[i] || 0));
  const eltern = new Map(); for (const n of profile.nodes) for (const c of n.children || []) eltern.set(c, n.id);
  const name = (n) => `${n.callFrame.functionName || "(anonyme)"} ${n.callFrame.url.replace(/^.*\/assets\//, "")}:${n.callFrame.lineNumber + 1}`;
  const self = new Map(), total = new Map();
  for (const [id, us] of dt) { const n = knoten.get(id); const nm = name(n); self.set(nm, (self.get(nm) || 0) + us);
    const vu = new Set(); let x = id; while (x != null) { const m = name(knoten.get(x)); if (!vu.has(m)) { total.set(m, (total.get(m) || 0) + us); vu.add(m); } x = eltern.get(x); } }
  console.log(`\n=== vue ${vue} (${tour}) : ${g && g.ms} ms, ${g && g.appels.length} appels`);
  zeigen(self, "temps propre"); zeigen(total, "temps total (inclusif)");
}
await b.schliessen();

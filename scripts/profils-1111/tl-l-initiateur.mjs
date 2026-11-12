#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L — QUI LANCE une requête ? (M2.p-tl-l)
//    TL_L_DIST=<dir> TL_L_BUILD_ARGS="--minify false" \
//      node scripts/profils-1111/tl-l-initiateur.mjs --gonfle --motif plan_woche_lesen
//  Connexion du Teamleiter ; pour chaque requête dont l'URL contient --motif, la pile JS de
//  l'initiateur (CDP Network.requestWillBeSent, piles asynchrones comprises). Rend les cadres
//  hors vendor les plus fréquents (fonction fichier:ligne du build non minifié).
// ============================================================
import { bancStarten, arg, vorlauf, anmelden } from "./tl-l-banc.mjs";
const MOTIF = arg("motif", "plan_woche_lesen");
const b = await bancStarten({ log: (s) => console.error(s) });
await vorlauf(b);
const k = await b.kontext({ breite: 1440, hoehe: 900 });
await k.cdp.send("Network.enable"); await k.cdp.send("Debugger.enable"); await k.cdp.send("Debugger.setAsyncCallStackDepth", { maxDepth: 32 });
const je = new Map(); let n = 0;
k.cdp.on("Network.requestWillBeSent", (e) => {
  if (!e.request.url.includes(MOTIF)) return; n++;
  const rahmen = new Set();
  for (let st = e.initiator && e.initiator.stack; st; st = st.parent) for (const f of st.callFrames || []) {
    if (/vendor|supabase|postgrest|fetch/i.test(f.url + f.functionName)) continue;
    rahmen.add(`${f.functionName || "(anonyme)"} ${f.url.replace(/^.*\/assets\//, "")}:${f.lineNumber + 1}`);
  }
  for (const r of rahmen) je.set(r, (je.get(r) || 0) + 1);
});
await k.page.goto(b.APP); await anmelden(k.page); await b.ruhe(k.page, { still: 1500, max: 60000 });
console.log(`${n} requêtes « ${MOTIF} » à la connexion`);
for (const [r, c] of [...je].sort((a, c) => c[1] - a[1]).slice(0, 30)) console.log(String(c).padStart(4), r);
await b.schliessen();

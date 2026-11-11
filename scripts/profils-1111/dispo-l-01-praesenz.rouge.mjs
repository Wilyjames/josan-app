#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · Einsatzleitung · axe L · FAUTE PR-dispo-l-01 — banc ROUGE voulu (sonde Playwright, banc local).
//
//  Ouvrir le Wochenplan sans Kasten ouvert : le battement de présence (App.jsx:7062-7069) appelle
//  praesenzSetzen → praesenzVerlassen (planung.js:1102-1103 : sGet plan:praesenz:<tag>) PUIS praesenzLesen
//  (planung.js:1117-1118 : sGet plan:praesenz:<tag>) : deux lectures de la même clé, en série, à chaque ouverture,
//  à chaque changement de semaine et toutes les 30 s tant que l'écran reste ouvert.
//  Attendu : une seule lecture de plan:praesenz:<tag> par battement.
//
//    TZ=UTC node scripts/profils-1111/dispo-l-01-praesenz.rouge.mjs [--dist <build>]
//  Code 1 = rouge (≥ 2 lectures dans un battement), 0 = vert. Aucune borne de temps.
// ============================================================
import { banc, ouvrir, demarrerEtConnecter, silence, clicMenu, NAV } from "./dispo-l-lib.mjs";

const b = await banc();
const o = await ouvrir(b, { taille: "1440x900" });
let code = 2;
try {
  await demarrerEtConnecter(o, b);
  await o.page.evaluate(clicMenu, { sel: NAV, t: "Disposition" }); await o.page.waitForTimeout(400); await silence(o, { still: 400, max: 5000 });
  o.etat.geste = "ouverture"; o.etat.t0 = performance.now();
  await o.page.click('[data-anker="zentrale.planung.plan"]');
  await o.page.waitForTimeout(1200); await silence(o, { still: 600, max: 8000 });
  const lect = o.reqs.filter((x) => x.geste === "ouverture" && x.m === "GET" && /^plan:praesenz:/.test(x.cle));
  const parCle = {}; for (const x of lect) parCle[x.cle] = (parCle[x.cle] || 0) + 1;
  const pire = Math.max(0, ...Object.values(parCle));
  console.log(JSON.stringify({ lectures_plan_praesenz: parCle, ecritures: o.reqs.filter((x) => x.geste === "ouverture" && x.m !== "GET" && /praesenz/.test(x.cle)).length }));
  code = pire >= 2 ? 1 : 0;
  console.log(code ? `ROUGE : plan:praesenz lue ${pire} fois en un battement (attendu 1)` : "VERT : une lecture par battement");
} finally { await o.fermer(); await b.fermer(); }
process.exit(code);

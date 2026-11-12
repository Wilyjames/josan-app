// ============================================================
//  PROFILS-1111 · off-l — PR-off-l-03 · SONDE-BANC ROUGE VOULUE (navigateur, build de prod, local).
//
//  RÉSEAU MORT MAIS navigator.onLine VRAI (Wi-Fi sans Internet, antenne sans données, serveur injoignable) :
//  L'APP NE S'OUVRE PAS, ALORS QUE L'APPAREIL A TOUT CE QU'IL FAUT.
//
//  Geste : Mitarbeiter connecté, app déjà ouverte une fois (SW actif, cache chaud, miroir et profil gardés sur
//  l'appareil : `josan_profil_offline`). Le réseau meurt (toute requête échoue tout de suite ; onLine reste vrai).
//  Il rouvre l'app.
//   · témoin (mode avion, onLine faux) : le veilleur de src/AuthGate.jsx:575-588 entre par la mémoire de l'appareil
//     au bout de 1,5 s (profilWartefrist) ;
//   · réseau mort, onLine vrai : la lecture du profil ÉCHOUE (après les reprises du client, ~7,5 s) AVANT l'échéance
//     du veilleur (8 s en ligne). La branche d'échec — src/AuthGate.jsx:612-623 (`erg.zustand !== "ok"` → `fertig()` →
//     `setZustand("fehler")`) et :648-653 (`.catch`) — ne consulte PAS `profilErinnert(session.user.id)` :
//     écran « Keine Verbindung zum Server », sans entrée dans l'app.
//  Le banc ne borne aucun temps : il compte. ROUGE (code 1) tant que, réseau mort, la barre de navigation n'arrive
//  pas en 30 s ; VERT (code 0) quand l'app s'ouvre sur les données gardées. Code 2 : banc cassé.
//  (La garde de démarrage P010-1 = P060-F1 n'entre pas en jeu ici : elle ne juge que l'entrée par la mémoire.)
//  node scripts/profils-1111/off-l-03-reseau-mort.rouge.mjs [--dist DIST] [--rolle mitarbeiter]
// ============================================================
import path from "node:path";
import { arg, warten, bauen, dienen, welt, starten, kontext, anmelden, NAV } from "./off-l-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const ROLLE = arg("rolle", "mitarbeiter");
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "off-l-dist-A")));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.stack ? e.stack : e}`); throw Object.assign(new Error("sortie de sonde"), { __sortie: 2 }); };
let srv, w, browser;
try { await bauen(DIST); srv = await dienen(DIST); w = await welt({}); browser = await starten(); } catch (e) { kaputt("montage", e); }
let code = 0;
try {
  const { ctx, netz } = await kontext(browser, { netz: w.netz, ...srv, breite: ROLLE === "mitarbeiter" ? 390 : 1440, mobil: ROLLE === "mitarbeiter" });
  let page = await ctx.newPage(); await page.goto(srv.APP, { waitUntil: "load" }); await anmelden(page, ROLLE);
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
  await page.reload({ waitUntil: "load" }); await page.waitForSelector(NAV); await warten(3000);
  const gemerkt = await page.evaluate(() => !!localStorage.getItem("josan_profil_offline"));
  if (!gemerkt) kaputt("préparation", "josan_profil_offline absent : le témoin ne vaut rien");
  await page.close();
  // le réseau meurt ; navigator.onLine reste vrai (aucun setOffline)
  srv.zustand.aus = true; w.schalten(true); netz.supa.length = 0;
  page = await ctx.newPage(); const t0 = Date.now(); const lauf = []; let vor = "";
  await page.goto(srv.APP, { waitUntil: "commit" });
  let nav = null;
  while (Date.now() - t0 < 30000) { await warten(200); const z = await page.evaluate((sel) => ({ nav: !!document.querySelector(sel), on: navigator.onLine, t: document.body.innerText.replace(/\s+/g, " ").slice(0, 80) }), NAV).catch(() => null); if (!z) continue; if (z.t !== vor) { lauf.push(`${Date.now() - t0} ms : ${z.t}`); vor = z.t; } if (z.nav) { nav = Date.now() - t0; break; } if (!z.on) kaputt("préparation", "navigator.onLine est faux : ce n'est pas le cas mesuré"); }
  console.log(lauf.join("\n"));
  console.log(`tentatives Supabase pendant l'attente : ${netz.supa.length} (${[...new Set(netz.supa.map((r) => r.kurz))].join(", ")})`);
  if (nav == null) { console.log("ROUGE : réseau mort (onLine vrai) — pas d'écran utilisable en 30 s ; écran final : « " + vor + " »"); code = 1; }
  else console.log(`VERT : l'app s'ouvre sur les données gardées (barre de navigation à ${nav} ms)`);
} catch (e) { await browser.close(); srv.server.close(); await w.zu(); kaputt("parcours", e); }
await browser.close(); srv.server.close(); await w.zu();
return __fin(code);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}

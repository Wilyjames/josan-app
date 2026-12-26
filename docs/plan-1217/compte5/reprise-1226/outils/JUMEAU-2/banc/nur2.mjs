// JUMEAU-2 (24.12.2026, ordre du Chef 23:08) — LE COMPTE : combien de fenêtres du Zwilling posent un problème sans offrir un bouton qui agit ?
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/zaehlen.mjs <karte.tsv> <dist avec la ville> <dossier de sortie> [profile,profile…]
// L'app montée, base inventée. Pour chaque profil du bureau : chaque Gebäude, chaque fenêtre de cause, chaque cas (« Das brennt »), la carte d'une chose par cause.
// Un bouton AGIT s'il exécute dans la ville (loesung-tun, une porte de geste) ; il FÜHRT s'il ouvre l'écran de l'app ; sinon il ne fait que MONTRER ou fermer.
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs"; import { SEITE_VON } from "/home/user/josan-app/src/modules/planspielFassung/direkt/ich.js";
const [, , karte, dist, aus, nur] = process.argv, K = '[data-geste="planspiel-reiter-planspiel"]'; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte, dist, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] });
for (const drole of nur.split(",")) { const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }); const p = s.page; await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000, state: "attached" }); await s.ruhig(8000); await p.evaluate((k) => document.querySelector(k).click(), K); await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 180000 });
const stadt = async (bis = Date.now() + 120000) => { for (;;) { for (const f of p.frames()) if (/\/stadt(\.html)?$/.test(new URL(f.url(), bank.APP).pathname)) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "" && ((m) => m.quelle === "direkt" && !(m.ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || "")))(window.parent.PSBUEHNE.meta(window)))) return f; } catch { /* en échange */ } if (Date.now() > bis) throw new Error("keine direkte Lesung"); await p.waitForTimeout(300); } };

await stadt(); await s.ruhig(12000);
const f = await stadt(); console.log(JSON.stringify(await f.evaluate(() => { const aus = []; OBJ.forEach((o, d) => { if (o.a !== "mensch" && o.a !== "bau") return; const q = STAU.von(d); if (!q || !/absage|person|durch|zusage/.test(q.u)) return; const i = ZUSATZ.loesen.i[d]; aus.push([d, o.n, o.g, q.u, i, ZUSATZ.loesen.a && (ZUSATZ.loesen.a[i] || ZUSATZ.loesen.a[d]), LOESEN.dingeU(d, q.u).map((x) => x.id)]); }); return aus; }), null, 0).replace(/\],\[/g, "],\n["));
await s.zu(); } await bank.zu(); process.exit(0);

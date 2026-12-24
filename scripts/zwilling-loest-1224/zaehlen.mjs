// JUMEAU-2 (24.12.2026, ordre du Chef 23:08) — LE COMPTE : combien de fenêtres du Zwilling posent un problème sans offrir un bouton qui agit ?
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/zaehlen.mjs <karte.tsv> <dist avec la ville> <dossier de sortie> [profile,profile…]
// L'app montée, base inventée. Pour chaque profil du bureau : chaque Gebäude, chaque fenêtre de cause, chaque cas (« Das brennt »), la carte d'une chose par cause.
// Un bouton AGIT s'il exécute dans la ville (loesung-tun, une porte de geste) ; il FÜHRT s'il ouvre l'écran de l'app ; sinon il ne fait que MONTRER ou fermer.
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { weltFaelle } from "../planspiel-abnahme-1222/welt-faelle.mjs"; import { SEITE_VON } from "../../src/modules/planspielFassung/direkt/ich.js";
const [, , karte, dist, aus, nur] = process.argv, K = '[data-geste="planspiel-reiter-planspiel"]'; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte, dist, bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] });
const profile = nur ? nur.split(",") : Object.keys(SEITE_VON);
/** Dans la ville : ouvre chaque fenêtre et rend ses boutons. */
const LAUF = async ({ h, schon }) => {
  const warte = (ms) => new Promise((r) => setTimeout(r, ms)), F = () => document.getElementById("fenster"), aus = [];
  const knoepfe = (el) => [...el.querySelectorAll("button,[data-do],a[href]")].filter((b) => b.offsetParent !== null || b.getClientRects().length).map((b) => ({ d: b.dataset.do || b.dataset.loesung || (b.getAttribute("href") ? "href" : ""), t: (b.innerText || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 90), zu: !!b.disabled, inZeile: !!b.closest(".zliste,.liste"), zeile: /\bzeile\b/.test(b.className) }));
  const nimm = async (wo, ruf, extra = {}) => { if (F().open) F().close(); let fehler = null; try { act(ruf); } catch (e) { fehler = String(e.message).slice(0, 120); } await warte(60);
    for (let i = 0; i < 40; i++) { const e = F().open ? F() : document.getElementById("tafelR"); if (!e.querySelector("[data-loes]") || e.querySelector('[data-do^="loesung"]')) break; await warte(50); }   // les boutons arrivent de l'app après l'ouverture
    const el = F().open ? F() : document.getElementById("tafelR"); aus.push({ wo, ruf, ...extra, fehler, fenster: F().open, titel: ((el.querySelector("h2") || {}).innerText || "").slice(0, 100), dran: (/Dran: ([^\n]*)/.exec(el.innerText) || [])[1] || "", knoepfe: knoepfe(el) }); };
  const karten = new Set(schon);
  if (h) { let H; try { H = STAU.haus(h); } catch { return { aus, karten: [...karten] }; }
    for (const q of H.u) { await nimm("ursache", `zahl:u:${h}:${q.kl}.${q.u}`, { haus: h, hausName: HAUS[h].n, kl: q.kl, u: q.u, n: q.l.length }); const art = q.u + "|" + OBJ[q.l[0]].a; if (!karten.has(art)) { karten.add(art); await nimm("karte", `dingX:${q.l[0]}`, { haus: h, hausName: HAUS[h].n, kl: q.kl, u: q.u, n: 1 }); } } }
  else for (const f of faelle()) await nimm("fall", "fallId:" + f.id, { u: KLAR.sorte(f), n: 1, wer: f.werc });
  if (F().open) F().close(); return { aus, karten: [...karten] };
};
const LISTE = () => ({ haeuser: Object.keys(HAUS).filter((h) => !/^(ma|bs)\./.test(h)), U: Object.fromEntries(Object.entries(STAU.U).map(([k, v]) => [k, v[0]])) });
const alles = fs.existsSync(path.join(aus, "roh.json")) ? JSON.parse(fs.readFileSync(path.join(aus, "roh.json"), "utf8")) : {};
for (const drole of profile) { let s; try {
  s = await bank.sitzung({ drole, breite: 1440, planspiel: false }); const p = s.page; await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000, state: "attached" }); await s.ruhig(8000); await p.evaluate((k) => document.querySelector(k).click(), K);
  await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 180000 });
  const stadt = async (bis = Date.now() + 120000) => { for (;;) { for (const f of p.frames()) if (/\/stadt(\.html)?$/.test(new URL(f.url(), bank.APP).pathname)) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "" && ((m) => m.quelle === "direkt" && !(m.ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || "")))(window.parent.PSBUEHNE.meta(window)))) return f; } catch { /* en échange */ } if (Date.now() > bis) throw new Error("keine direkte Lesung"); await p.waitForTimeout(300); } };
  // la ville se relit pendant le compte : Gebäude par Gebäude, chacun repris s'il est coupé
  const holen = async (f, arg) => { for (let i = 0; ; i++) try { return await (await stadt()).evaluate(`(${f})(${JSON.stringify(arg || null)})`); } catch (e) { if (!/detached|destroyed|navigat|closed/i.test(e.message) || i === 7) throw e; } };
  await stadt(); await s.ruhig(12000); const li = await holen(LISTE), r = { aus: [], haeuser: li.haeuser.length, U: li.U }; let karten = [];
  for (const h of [...li.haeuser, null]) { const x = await holen(LAUF, { h, schon: karten }); r.aus.push(...x.aus); karten = x.karten; }
  alles[drole] = r; const u = r.aus.filter((x) => x.wo === "ursache"); console.log(`${drole}: ${r.haeuser} Gebäude, ${u.length} Fenster, ${r.aus.filter((x) => x.wo === "fall").length} Fälle, ${r.aus.filter((x) => x.wo === "karte").length} Karten, Fehler ${r.aus.filter((x) => x.fehler).length}`);
  const f = await stadt(); const l = u.find((x) => x.u === "beleg") || u[0]; if (l) { await f.evaluate((x) => act(x), l.ruf); await p.waitForTimeout(500); await p.screenshot({ path: path.join(aus, drole + ".png") }); }
} catch (e) { console.log(`${drole}: ABBRUCH ${String(e.message).slice(0, 200)}`); } if (s) await s.zu().catch(() => {}); fs.writeFileSync(path.join(aus, "roh.json"), JSON.stringify(alles)); }
await bank.zu(); process.exit(0);

// SRV2-SCHNELL · 23.12.2026 — l'ouverture de la Lage dans l'app montée (base inventée), clé josan:oeffnung_buendel_1223 éteinte puis allumée, en alternance.
//  Nombre de demandes, première ligne de la liste, texte de la liste. KARTE=<cles.tsv> BANK_TMP=<dossier> [CPU=4] [NETZ=60] [N=4] [KEY=une autre clé] [MIT=clés allumées dans les deux cas] [OHNE=1 : sans la migration] node scripts/smart-lage-1223/srv2-aufnahme.mjs <profil,…> <sortie.json>
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [profile, aus] = process.argv.slice(2), N = +(process.env.N || 4), NETZ = +(process.env.NETZ || 60), CPU = +(process.env.CPU || 4), KEY = process.env.KEY || "josan:oeffnung_buendel_1223";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST || undefined, an: ["zwilling:nach_planspiel_1223", "josan:zwilling_eins_1223", ...(process.env.MIT || "").split(",").filter(Boolean)] });
if (process.env.OHNE === "1") await bank.db.query("drop function public.oeffnung_buendel_lesen(jsonb)");
const mitte = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; }, alles = {};
const stellen = (an) => bank.db.query(an ? "update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'" : "update public.app_config set value = value - $1 where key = 'read_from'", [KEY]);
for (const drole of profile.split(",")) {
  const s = await bank.sitzung({ drole, breite: 360, hoehe: 780, planspiel: false });
  await s.geh("/lage"); await s.page.waitForTimeout(3000); await s.ruhig(60000, 4000);
  await s.page.addInitScript(() => { const M = (window.__M = { erste: null, letzte: null, zahl: 0 });
    new MutationObserver(() => { const e = document.querySelectorAll('[data-anker="lage.liegt"] [data-eintrag]'); if (!e.length) return; const t = Math.round(performance.now()); if (M.erste == null) M.erste = t; if (e.length !== M.zahl) { M.zahl = e.length; M.letzte = t; } }).observe(document, { childList: true, subtree: true }); });
  const alt = s.rest.behandeln.bind(s.rest); let l = [], t0 = 0;
  s.rest.behandeln = async (r) => { const t = Math.round(performance.now() - t0); if (NETZ) await new Promise((ok) => setTimeout(ok, NETZ)); const v = performance.now(), a = await alt(r); l.push({ t, d: Math.round(performance.now() - v), m: r.method, u: decodeURIComponent(r.url.replace(/^https:\/\/[^/]+\/rest\/v1\//, "")).slice(0, 300), b: String(r.body || "").slice(0, 300), s: a.status, n: String(a.body || "").length }); return a; };
  const cdp = await s.ctx.newCDPSession(s.page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  const lauf = { aus: [], an: [] };
  for (let i = 0; i < N * 2; i++) {
    const art = i % 2 ? "an" : "aus"; await stellen(art === "an"); l = []; t0 = performance.now();
    await s.page.goto(bank.APP + "/lage", { waitUntil: "domcontentloaded" });
    await s.page.waitForFunction(() => window.__M && window.__M.erste != null, null, { timeout: 60000 }).catch(() => {});
    await s.page.waitForTimeout(12000); await s.ruhig(60000, 3000);
    const m = await s.page.evaluate(() => ({ ...window.__M, text: (document.querySelector('[data-anker="lage.liegt"]') || document.body).innerText.replace(/\s+/g, " ") }));
    lauf[art].push({ ...m, rufe: l.length, db: l.reduce((x, r) => x + r.d, 0), schlecht: l.filter((r) => r.s >= 400).map((r) => r.s + " " + r.u.slice(0, 60)), liste: l });
  }
  alles[drole] = { lauf, konsole: s.konsole.slice(0, 5) };
  for (const a of ["aus", "an"]) console.log(drole.padEnd(14), a.padEnd(4), "demandes", mitte(lauf[a].map((x) => x.rufe)), "· première ligne", mitte(lauf[a].map((x) => x.erste)), "ms · liste entière", mitte(lauf[a].map((x) => x.letzte)), "ms · dernière demande", mitte(lauf[a].map((x) => x.liste.at(-1).t)), "ms · base", mitte(lauf[a].map((x) => x.db)), "ms · refus", JSON.stringify([...new Set(lauf[a].flatMap((x) => x.schlecht))]));
  console.log(drole.padEnd(14), "même texte :", lauf.an[0].text === lauf.aus[0].text); await s.zu();
}
if (aus) fs.writeFileSync(aus, JSON.stringify(alles, null, 1)); await bank.zu(); process.exit(0);

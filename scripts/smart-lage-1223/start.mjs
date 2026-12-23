// S5-LAGE · 23.12.2026 — ouverture froide de la Lage dans l'app montée (base inventée) : quand vient la première chose utile, et les cas calculés ?
//  Un appareil déjà utilisé : première session entière (le calcul est rangé sur le serveur), puis N rechargements sur /lage, processeur ralenti.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=<build>] [OHNE=1 : sans la migration de Z5] [CPU=4] [NETZ=<ms par demande>] [N=5] [AN=<weitere Schlüssel>] node scripts/smart-lage-1223/start.mjs <profil,…> <sortie.json>
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [profile = "chefin", aus] = process.argv.slice(2), CPU = +(process.env.CPU || 4), N = +(process.env.N || 5), NETZ = +(process.env.NETZ || 0);
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST || undefined, an: ["zwilling:nach_planspiel_1223", "josan:zwilling_eins_1223", ...(process.env.AN || "").split(",").filter(Boolean)] });
if (process.env.OHNE === "1") await bank.db.query("drop function public.zwilling_schirm_lage_lesen()");
const mitte = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; }, alles = {};
for (const drole of profile.split(",")) {
  const s = await bank.sitzung({ drole, breite: 360, hoehe: 780, planspiel: false });
  await s.geh("/lage"); await s.page.waitForTimeout(3000); await s.ruhig(60000, 4000);
  const da = async () => (await bank.db.query("select count(*)::int n from public.zwilling_schirm_ablage")).rows[0].n;
  for (let i = 0; i < 60 && !(await da()); i++) await s.page.waitForTimeout(1000);
  const gelegt = await da();
  await s.page.addInitScript(() => {
    const M = (window.__M = { erste: null, faelle: null, zahl: 0, block: 0 });
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) M.block = Math.max(M.block, Math.round(e.duration)); }).observe({ type: "longtask", buffered: true }); } catch { /* ohne Messung */ }
    const sieh = () => { const e = document.querySelectorAll('[data-anker="lage.liegt"] [data-eintrag]'); if (!e.length) return; const t = Math.round(performance.now());
      if (M.erste == null) { M.erste = t; M.bei = e.length; } if (e.length !== M.zahl) { M.zahl = e.length; M.letzte = t; }
      if (M.faelle == null && [...e].some((x) => /^(fall|faelle|dran|vorgang|zn|kalk)/i.test(x.dataset.eintrag))) M.faelle = t; };
    new MutationObserver(sieh).observe(document, { childList: true, subtree: true });
  });
  if (NETZ) { const alt = s.rest.behandeln.bind(s.rest); s.rest.behandeln = async (r) => { await new Promise((ok) => setTimeout(ok, NETZ)); return alt(r); }; }
  const cdp = await s.ctx.newCDPSession(s.page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  const laeufe = [];
  for (let i = 0; i < N; i++) {
    const vor = s.rufe.length; await s.page.goto(bank.APP + "/lage", { waitUntil: "domcontentloaded" });
    await s.page.waitForFunction(() => window.__M && window.__M.erste != null, null, { timeout: 90000 }).catch(() => {});
    await s.page.waitForTimeout(8000); const beiAcht = s.rufe.length - vor; await s.ruhig(60000, 3000);
    const m = await s.page.evaluate(() => ({ ...window.__M, ids: [...document.querySelectorAll('[data-anker="lage.liegt"] [data-eintrag]')].map((x) => x.dataset.eintrag), text: (document.querySelector('[data-anker="lage.liegt"]') || document.body).innerText.replace(/\s+/g, " ").slice(0, 200) }));
    const r = s.rufe.slice(vor), n = (x) => r.filter(([, p]) => p.endsWith("/" + x)).length;
    laeufe.push({ ...m, rufe: r.length, beiAcht, schirm: n("zwilling_schirm_lage_lesen"), konto: n("josan_konto_lesen"), einzeln: n("josan_gedaechtnis_lesen") + n("smart_konto_lesen"), berechnet: n("zwilling_neu_berechnet_lesen"), fakten: n("zwilling_fakten_lesen") });
  }
  alles[drole] = { gelegt, erste: mitte(laeufe.map((l) => l.erste)), faelle: mitte(laeufe.map((l) => l.faelle)), letzte: mitte(laeufe.map((l) => l.letzte)), rufe: mitte(laeufe.map((l) => l.rufe)), block: mitte(laeufe.map((l) => l.block)), konsole: s.konsole.slice(0, 5), http4: s.http4.filter((x) => /lage|konto|berechnet/.test(x)).slice(0, 5), laeufe };
  console.log(drole, JSON.stringify({ ...alles[drole], laeufe: laeufe.map(({ ids, text, ...l }) => ({ ...l, ids: ids.slice(0, 4) })) })); await s.zu();
}
if (aus) fs.writeFileSync(aus, JSON.stringify(alles, null, 1)); await bank.zu(); process.exit(0);

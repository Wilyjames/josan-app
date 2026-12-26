// DIE KARTE « COMPLIANCE-RADAR » (Z4, 26.12.2026) — welcher Tag steht da, öffnet der Knopf das Dossier DIESER Baustelle, und sieht ein anderes Gerät eine neue Probe ohne Neuladen ?
// KARTE=… DIST=… BANK_TMP=… MEHR=smart:radar_1226,smart.radar_lage=ein [BREITE=390] node scripts/radar-1226/karte.mjs [profil,profil]
import { radarWelt } from "./welt.mjs";
const B = Number(process.env.BREITE) || 1440, pause = (ms) => new Promise((r) => setTimeout(r, ms)), w = await radarWelt();
const ORT = "Musterstadt Gbf", K = '[data-anker="lage.radar-kurz"], [data-anker="lage.radar"]', sag = (ok, ...x) => console.log(ok ? "ok   " : "FEHLT", ...x);
const probe = (gedeckt, am) => w.q(`insert into public.audit_probe_ablage (ziel_art, ziel_id, bezeichnung, punkte, gedeckt, offen, nicht_bewertet, gesamt, score, luecken, gemessen_am) values ('akte', 'B-1226', $1, '[]', $2::int, 6 - $2::int, 0, 6, round(100.0 * $2::int / 6)::int, 6 - $2::int, $3)
  on conflict (ziel_art, ziel_id) do update set gedeckt = excluded.gedeckt, offen = excluded.offen, score = excluded.score, luecken = excluded.luecken, gemessen_am = excluded.gemessen_am`, [ORT, gedeckt, am]);
for (const d of (process.argv[2] || "chefin,qm,lnb").split(",")) {
  await probe(3, "2026-12-24T10:00:00Z"); const s = await w.auf({ drole: d, breite: B }); await s.geh("/lage"); await s.ruhig(25000, 3000);
  const auf = () => s.page.evaluate(() => { for (let i = 0; i < 4; i++) document.querySelectorAll("details:not([open])").forEach((x) => { x.open = true; }); });
  const text = () => s.page.evaluate((k) => { const e = document.querySelector(k); return e ? e.innerText.replace(/\s+/g, " ") : ""; }, K);
  for (let i = 0; i < 20 && !(await text()); i++) { await auf(); await pause(500); }
  const t = await text(); console.log(`== ${d} ${B} :`, t.slice(0, 260)); sag(/50 %/.test(t), "Wert"); sag(/eprüft am Do 24\.12\.2026/.test(t), "Tag der Messung");
  if (process.env.BILD) await s.page.locator(K).first().screenshot({ path: `${process.env.BILD}/karte-${d}-${B}.png` }).catch(() => {});
  const t0 = Date.now(); await probe(5, new Date().toISOString()); const da = await w.warte(async () => /83 %/.test(await text()), 12000); sag(da && Date.now() - t0 < 3000, "neue Probe ohne Neuladen", Date.now() - t0, "ms");
  const knopf = s.page.locator('[data-anker="lage.radar-kurz.oeffnen"], [data-anker="lage.radar.oeffnen"]').first(); if (!(await knopf.count())) { sag(false, "Knopf"); await s.ab(); continue; }
  await knopf.scrollIntoViewIfNeeded().catch(() => {}); await knopf.click({ timeout: 5000 }); await pause(4000);
  const wo = await s.page.evaluate(() => { const a = document.querySelector('[role="dialog"], [data-anker^="akte"]'); return { url: location.pathname, dossier: a ? a.innerText.replace(/\s+/g, " ").slice(0, 160) : "" }; });
  sag(wo.dossier.includes(ORT), "Dossier :", JSON.stringify(wo)); if (process.env.BILD) await s.page.screenshot({ path: `${process.env.BILD}/dossier-${d}-${B}.png` }).catch(() => {});
  await s.ab();
}
await w.zu?.(); process.exit(0);

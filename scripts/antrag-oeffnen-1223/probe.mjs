// S1 · 23.12.2026 — « Mein digitaler Zwilling » monté (base inventée) : chaque carte qui ouvre une demande, et où l'écran s'arrête.
//  DIST=<dist> KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/antrag-oeffnen-1223/probe.mjs <sortie> <largeurs> <profils> [mot du bouton]
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breiten = "360", profile = "einsatzleiter", mot = "Antrag öffnen|Abwesenheit öffnen|Abwesenheit entscheiden|Anfrage öffnen"] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ dist: process.env.DIST, bauen: false, karte: process.env.KARTE, an: ["zwilling:nach_planspiel_1223", "josan:zwilling_eins_1223", ...(process.env.AN || "").split(",").filter(Boolean)] }), raus = [];
const auf = async (s) => { await s.geh("/mein_zwilling"); await s.ruhig(20000, 1200); await s.page.evaluate(() => { const k = document.querySelector('[data-geste="zn-alle"]'); if (k) k.click(); const d = document.querySelector('[data-anker="zn.themen"]'); if (d) d.open = true; }); await s.page.waitForTimeout(500); };
for (const B of breiten.split(",").map(Number)) for (const drole of profile.split(",")) {
  const s = await bank.sitzung({ drole, breite: B, hoehe: B === 360 ? 780 : 900, planspiel: false });
  try {
    await auf(s);
    const alle = await s.page.evaluate(() => { const r = document.querySelectorAll("button"); return [...r].filter((b) => /^(Alle|Mehr|Weitere)/.test(b.innerText.trim())).map((b) => b.innerText.trim()); });
    const karten = await s.page.evaluate(() => [...document.querySelectorAll("[data-eintrag], .zn-gruppe, [data-danach]")].map((k) => [k.dataset.eintrag || k.dataset.thema || k.dataset.danach, k.innerText.replace(/\s+/g, " ")]));
    raus.push({ B, drole, alle, karten });
    const n = karten.filter(([, t]) => new RegExp(mot).test(t));
    for (const [id] of n) {
      await auf(s);
      const k = s.page.locator(`[data-eintrag="${id}"], [data-thema="${id}"]`).first(); await k.locator("button", { hasText: new RegExp(mot) }).first().click(); await s.page.waitForTimeout(900);
      const mal = await s.page.evaluate(() => { const m = document.querySelector('[data-suchziel="an"]'); return m && { text: m.innerText.replace(/\s+/g, " ").slice(0, 160), key: m.dataset.suchKey || m.dataset.id || null }; }); await s.page.waitForTimeout(4000);
      raus.push({ B, drole, id, mal, ...(await s.page.evaluate(() => { const h = innerHeight; const l = [...document.querySelectorAll('[data-such-key^="antrag:"], [data-such-key^="abw:"], .antrag-row')].map((e) => [e.dataset.suchKey || e.dataset.id, Math.round(e.getBoundingClientRect().top)]); return { ort: location.pathname, y: Math.round(scrollY), h, erste: l.slice(0, 3), sichtbar: l.filter(([, t]) => t > -50 && t < h), alle: l.length }; })) });
      await s.bild(path.join(aus, `${drole}-${B}-${raus.length}.jpg`));
    }
  } catch (e) { raus.push({ B, drole, fehler: String(e).slice(0, 300) }); }
  await s.zu();
}
fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(raus, null, 1)); console.log(raus.map((x) => JSON.stringify(x)).join("\n")); await bank.zu();

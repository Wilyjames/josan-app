// ZWILLING-SMART-3 · 24.12.2026 — une maison est quittée : la carte « Ersatzplan für Unterkunft … » dans l'app montée (monde inventé).
// La porte du lot est appelée comme le fait UnterkunftHaeuser.jsx (état lu avant, carte après) ; la suppression elle-même n'est pas jouée ici.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> AN=… node scripts/zwilling-nacht-1224/haus.mjs <dossier>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "haus"] = process.argv.slice(2), z = {};
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:nacht_probe_1224", ...(process.env.AN || "").split(",").filter(Boolean)],
  zusatz: 'window.__zwTor = () => import("./modules/zwillingNacht/sofortTor.js"); window.__zwStand = () => import("./modules/v2/anschluss/appStand.js").then((m) => m.appStand());' });
const sag = (k, v) => { z[k] = v; fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(z, null, 1)); };
for (const breite of (process.env.BREITEN || "1440,390,360").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: process.env.DROLE || "einsatzleiter", breite, hoehe: 900, planspiel: false, skala: 2 });
  try {
    await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/lage"); await s.ruhig(15000, 900);
    const zeile = s.page.locator('[data-anker="lage.ersatzplaene"]').first(); await zeile.waitFor({ timeout: 90000 });
    await s.page.waitForSelector('[data-geste="ersatzplaene-ansehen"]', { timeout: 90000 }); await s.page.click('[data-geste="ersatzplaene-ansehen"]');
    const name = ((/Fällt aus: Unterkunft (.+?) \d[\d,]* Std\. offen/.exec((await zeile.innerText()).replace(/\s+/g, " ")) || [])[1] || "").trim();
    const id = await s.page.evaluate(async (k) => { const st = await window.__zwStand(); const u = ((st && st.unterkuenfte) || []).find((x) => x.name === k); return u ? u.id : null; }, name);
    const mark = s.schreiben.length;
    const tor = id ? await s.page.evaluate(async (i) => { const m = await window.__zwTor(); const danach = await m.hausSofortVor(i); return danach(); }, id) : null;
    const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first(), da = await blatt.waitFor({ timeout: 90000 }).then(() => true, () => false);
    sag(`b${breite}`, { haus: name, gefunden: !!id, tor, karte: da, text: da ? (await blatt.innerText()).replace(/\s+/g, " ") : "", geschrieben: s.schreiben.slice(mark).filter((x) => !/zwilling_auftrag_anlegen|_lesen|kv_tabellen/.test(x.pfad)).map((x) => x.pfad) });
    const bild = async (n) => { for (const d of [false, true]) { await s.page.evaluate((x) => { if (x) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; }, d); await s.page.waitForTimeout(300); await s.bild(path.join(aus, `${breite}-${d ? "dunkel" : "hell"}-haus${n}.png`)); } await s.page.evaluate(() => { delete document.documentElement.dataset.theme; }); };
    if (da) { await s.ruhig(15000, 900); await bild(""); }
    const aufgabe = s.page.locator('[data-geste="ersatzplan-aufgabe"]').first();   // lot 6d : l'Aufgabe à l'Unterkunft, puis l'écran Unterkunft
    if (da && await aufgabe.count()) {
      const m2 = s.schreiben.length; await aufgabe.click(); const ok = await s.page.locator('[data-anker="zwilling.ersatzplan-aufgabe"]').first().waitFor({ timeout: 30000 }).then(() => true, () => false);
      await s.ruhig(15000, 900); sag(`aufgabe${breite}`, { ok, text: (await blatt.innerText()).replace(/\s+/g, " "), geschrieben: s.schreiben.slice(m2).map((x) => `${x.pfad.replace("/rest/v1/", "")} ${String(x.body || "").slice(0, 300)}`) }); await bild("-aufgabe");
      await s.page.locator('[data-geste="ersatzplan-unterkunft"]').click(); await s.ruhig(15000, 900); await s.page.waitForTimeout(1500); sag(`weg${breite}`, { pfad: new URL(s.page.url()).pathname, blatt: await blatt.count() }); await s.bild(path.join(aus, `${breite}-hell-haus-unterkunft.png`));
    }
  } catch (e) { sag(`f${breite}`, String((e && e.message) || e).slice(0, 300)); }
  await s.zu();
}
await bank.zu(); process.exit(0);

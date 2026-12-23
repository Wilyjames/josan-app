// S1-FRAGEN · 23.12.2026 — l'app montée (base inventée, clés de la prod) : des questions tapées dans l'écran de Josan, la réponse lue, l'image prise.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [AN=cle1,cle2] [BILD=0] node scripts/smart-fragen-1223/probe.mjs <sortie> <largeurs> <profil,…> <fichier de phrases | -> [dunkel]
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breiten = "360", profile = "chefin", datei = "-", dunkel = ""] = process.argv.slice(2);
fs.mkdirSync(aus, { recursive: true });
const fragen = (datei === "-" ? "Wer hat in dieser Woche zu wenig Ruhezeit?" : fs.readFileSync(datei, "utf8")).split("\n").map((x) => x.trim()).filter(Boolean);
const bank = await bankStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean) });
const bericht = [];
for (const B of breiten.split(",").map(Number)) for (const drole of profile.split(",")) {
  try {
    const s = await bank.sitzung({ drole, breite: B, hoehe: B === 360 ? 780 : B === 768 ? 1024 : 900, planspiel: false, dunkel: !!dunkel });
    if (drole !== "mitarbeiter") await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); }
    await s.ruhig(15000, 900);
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    const wieOft = {};
    await s.page.evaluate(() => { window.__lang = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lang.push(Math.round(e.duration)))).observe({ entryTypes: ["longtask"] }); });
    for (const [i, q] of fragen.entries()) {
      const vor = s.rufe.length, feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
      await feld.fill(q); await feld.press("Enter");
      const t0 = Date.now(); let r;
      const lesen = () => s.page.evaluate(() => { const l = [...document.querySelectorAll('.ja-antwort')].pop(); return l ? l.innerText.replace(/\s+/g, " ").slice(0, 900) : ""; });
      do { await s.page.waitForTimeout(150); r = await lesen(); } while ((/wird gelesen|Ich schaue in den Zwilling/.test(r) || !r) && Date.now() - t0 < 15000);
      const ms = Date.now() - t0; for (const [, p] of s.rufe.slice(vor)) wieOft[p] = (wieOft[p] || 0) + 1;
      const quer = await s.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      bericht.push({ drole, breite: B, frage: q, ms, rufe: s.rufe.length - vor, lang: await s.page.evaluate(() => Math.max(0, ...window.__lang.splice(0))), quer, antwort: r });
      if (process.env.BILD !== "0") await s.bild(path.join(aus, `${drole}-${B}${dunkel ? "-dunkel" : ""}-${i + 1}.jpg`));
    }
    bericht.push({ drole, breite: B, konsole: s.konsole.splice(0).slice(0, 6), http4: s.http4.splice(0).slice(0, 6), rufe: Object.entries(wieOft).sort((a, b) => b[1] - a[1]).slice(0, 10) });
    await s.zu();
  } catch (e) { bericht.push({ drole, breite: B, fehler: String(e).slice(0, 400) }); }
}
fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht, null, 1));
await bank.zu();

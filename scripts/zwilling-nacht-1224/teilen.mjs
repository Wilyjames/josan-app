// ZWILLING-SMART-3 · 24.12.2026 — lot 4a, le partage, dans l'app montée (monde inventé REBÂTI avec la migration 20261224008800).
// Un premier bureau (Einsatzleitung) ouvre la Lage : il calcule et pose le résultat. Un second (Geschäftsführung) ouvre la Lage : la phrase est là
// avant son propre calcul, avec l'heure du premier. Mesure : les appels aux deux portes et leur durée.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> AN=… node scripts/zwilling-nacht-1224/teilen.mjs <dossier>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "teilen"] = process.argv.slice(2), z = {};
const bank = await bankStarten({ karte: process.env.KARTE, neueWelt: true, an: ["zwilling:nacht_probe_1224", "zwilling:nacht_teilen_1224", ...(process.env.AN || "").split(",").filter(Boolean)] });
const sag = (k, v) => { z[k] = v; fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(z, null, 1)); };
const glatt = (t) => String(t || "").replace(/\s+/g, " ");
const tor = (s) => s.rufe.filter((r) => /zwilling_nacht_probe_/.test(r[1])).map((r) => `${r[1].split("/").pop()} ${r[2]} ms`);
for (const [nr, drole, breite] of [[1, "einsatzleiter", 1440], [2, "chefin", 1440], [3, "einsatzleiter", 390], [4, "einsatzleiter", 360]]) {
  const s = await bank.sitzung({ drole, breite, hoehe: 900, planspiel: false, skala: 2 });
  try {
    await s.geh("/lage");
    const zeile = s.page.locator('[data-anker="lage.ersatzplaene"]').first(), t0 = Date.now();
    const da = await zeile.waitFor({ timeout: 120000 }).then(() => true, () => false), erst = da ? glatt(await zeile.innerText()) : "";   // le premier texte : souvenir partagé, ou rien avant le calcul
    if (da && nr > 1) await s.bild(path.join(aus, `${nr}-${drole}-${breite}-geteilt.png`));
    await s.page.waitForSelector('[data-geste="ersatzplaene-ansehen"]', { timeout: 120000 }).catch(() => {});
    await s.page.waitForTimeout(2500);
    sag(`${nr}-${drole}`, { da, nachMs: Date.now() - t0, erst: erst.slice(0, 260), dann: da ? glatt(await zeile.innerText()).slice(0, 260) : "", tor: tor(s), konsole: s.konsole.filter((k) => /nacht-probe/.test(k)).slice(0, 4) });
    if (da) await s.bild(path.join(aus, `${nr}-${drole}-${breite}-gerechnet.png`));
    if (da && nr > 2) {   // lot 6d (MA-TELEFON) : la carte, puis la feuille, clair et sombre
      const thema = async (n, ort) => { for (const d of [false, true]) { await s.page.evaluate((x) => { if (x) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; }, d); await ort.scrollIntoViewIfNeeded().catch(() => {}); await s.page.waitForTimeout(300); await s.bild(path.join(aus, `${breite}-${d ? "dunkel" : "hell"}-geteilt-${n}.png`)); } await s.page.evaluate(() => { delete document.documentElement.dataset.theme; }); };
      await zeile.evaluate((e) => e.scrollIntoView({ block: "center" })); await thema("karte", zeile);
      await s.page.click('[data-geste="ersatzplaene-ansehen"]'); await s.page.waitForTimeout(900); await zeile.evaluate((e) => e.scrollIntoView({ block: "start" })); await thema("blatt", zeile);
      sag(`${nr}-blatt`, glatt(await zeile.innerText()).slice(0, 900));
    }
  } catch (e) { sag(`${nr}-fehler`, String((e && e.message) || e).slice(0, 300)); }
  await s.zu();
}
await bank.zu(); process.exit(0);

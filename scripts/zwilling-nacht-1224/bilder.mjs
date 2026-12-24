// ZWILLING-SMART-3 · 24.12.2026 — la ligne « Ersatzpläne » dans la Lage de l'app montée (monde inventé du banc commun), images 1440 et 390, clair et sombre.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/zwilling-nacht-1224/bilder.mjs <dossier des images> [profil]
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "bilder", drole = "einsatzleiter"] = process.argv.slice(2);
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:nacht_probe_1224", ...(process.env.AN || "").split(",").filter(Boolean)], ...(process.env.DIST ? { dist: process.env.DIST } : {}),
  // dans CE build seulement : la porte du lot 2, pour jouer « une absence vient d'être accordée » sans passer par l'écran des Abwesenheiten
  zusatz: 'window.__zwErsatz = (a) => import("./modules/zwillingNacht/sofortTor.js").then((m) => m.ausfallSofort(a));' }), bericht = [];
const morgen = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(Date.now() + 86400000));
for (const breite of (process.env.BREITEN || "1440,390").split(",").map(Number)) for (const dunkel of (process.env.NUR_HELL ? [false] : [false, true])) {
  const name = `${breite}-${dunkel ? "dunkel" : "hell"}`, z = { name };
  try {
    const s = await bank.sitzung({ drole, breite, hoehe: 900, dunkel, planspiel: false, skala: 2 });
    await s.geh("/plan"); await s.ruhig(15000, 900);
    await s.geh("/lage"); await s.ruhig(15000, 900);
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });   // le mode sombre de l'app (comme smart-fragen-1223/probe.mjs)
    const ort = s.page.locator('[data-anker="lage.ersatzplaene"]').first();
    z.da = await ort.waitFor({ timeout: 60000 }).then(() => true, () => false);
    if (z.da) {
      await s.page.waitForFunction(() => { const e = document.querySelector('[data-geste="ersatzplaene-ansehen"]'); return !!e; }, null, { timeout: 90000 }).catch(() => {});
      if ((process.env.AN || "").includes("zwilling:nacht_woche_1224")) z.woche = await s.page.locator('[data-anker="lage.ersatzplaene-woche"]').first().waitFor({ timeout: 120000 }).then(() => true, () => false);   // lot 3 : la semaine arrive après demain
      await ort.scrollIntoViewIfNeeded(); z.satz = (await ort.innerText()).replace(/\s+/g, " ");
      await s.bild(path.join(aus, `${name}-zu.png`)); await ort.screenshot({ path: path.join(aus, `${name}-zu-zeile.png`) });
      const knopf = s.page.locator('[data-geste="ersatzplaene-ansehen"]').first();
      if (await knopf.count()) { await knopf.click(); await s.page.waitForTimeout(300); await ort.scrollIntoViewIfNeeded(); z.offen = (await ort.innerText()).replace(/\s+/g, " "); await s.bild(path.join(aus, `${name}-offen.png`)); await ort.screenshot({ path: path.join(aus, `${name}-offen-zeile.png`) }); }
    } else { await s.bild(path.join(aus, `${name}-fehlt.png`)); z.text = (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " ").slice(0, 400); }
    // lot 2 : une absence accordée pour demain, pour la première personne dont le plan est prêt → la feuille, puis « Übernehmen »
    const wer = z.offen && (/Fällt aus: ((?!Unterkunft|Fahrzeug)[^0-9]+?) \d[\d,]* Std\. offen Ersatzplan bereit/.exec(z.offen) || [])[1];
    if (wer) {
      const vorher = s.schreiben.length;
      z.tor = await s.page.evaluate(([name, tag]) => window.__zwErsatz({ typ: "krank", status: "genehmigt", name, von: tag, bis: tag }), [wer, morgen]);
      const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first();
      z.blatt = await blatt.waitFor({ timeout: 90000 }).then(() => true, () => false);
      if (z.blatt) { z.blattText = (await blatt.innerText()).replace(/\s+/g, " "); await s.bild(path.join(aus, `${name}-sofort.png`)); await blatt.screenshot({ path: path.join(aus, `${name}-sofort-blatt.png`) });
        z.vorJa = s.schreiben.slice(vorher).filter((x) => /msgs|notif|glocke|sende|mail|push/i.test(x.pfad + x.body)).map((x) => x.pfad);   // rien ne doit partir avant le Ja
        await s.page.locator('[data-geste="ersatzplan-uebernehmen"]').click(); await s.page.waitForTimeout(1500); await s.ruhig(15000, 900);
        const dlg = s.page.locator("dialog[open]").first(), da = await dlg.waitFor({ timeout: 30000 }).then(() => true, () => false);
        z.nachUebernehmen = { ort: await s.page.evaluate(() => location.pathname), blatt: da, text: da ? (await dlg.innerText()).replace(/\s+/g, " ").slice(0, 900) : "" };
        await s.bild(path.join(aus, `${name}-uebernehmen.png`)); }
    }
    z.schreiben = s.schreiben.length; z.alt = s.schreiben.filter((x) => !/auth|verlauf|sitzung/.test(x.pfad)).map((x) => x.pfad); z.konsole = s.konsole.slice(0, 5); z.fremd = [...new Set(s.fremd)];
    await s.zu();
  } catch (e) { z.fehler = String((e && e.message) || e).slice(0, 300); }
  bericht.push(z); fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(bericht, null, 1));
}
await bank.zu(); process.exit(0);

// ZWILLING-SMART-3 · 24.12.2026 — T5 : la ligne « Bericht des Zwillings » dans la Lage de l'app montée, images 1440 et 390, clair et sombre.
//  Monde inventé du banc commun, plus quelques ordres inventés (aucun nom, aucun montant) posés sur la copie en mémoire.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/zwilling-nacht-1224/bericht.mjs <dossier des images> [profil]
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "bilder", drole = "chefin"] = process.argv.slice(2);
const ORDRES = [   // [clé, Ablauf, niveau, état, minutes avant maintenant (fait) ou après (fin de l'Einspruch)]
  ["b1", "D1.abwesenheit.auMahnung", 4, "ausgefuehrt", 95], ["b2", "D5.fuhrpark.adacFrist", 4, "ausgefuehrt", 61], ["b3", "D2.ln.anfordern", 4, "ausgefuehrt", 38],
  ["b4", "D1.abwesenheit.auNachreichen", 3, "ausgefuehrt", 20], ["b5", "D2.anschlaege.erinnern", 4, "einspruch_frist", 120], ["b6", "D5.fuhrpark.adacFrist", 4, "fehler", 12], ["b7", "D2.ln.anfordern", 4, "rueckgaengig", 8]];
const weltFertig = async (db) => {
  for (const [k, ablauf, stufe, status, min] of ORDRES) await db.query(
    `insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, erstellt_am, einspruch_bis, ausgefuehrt_am, rueckgaengig_am, ergebnis)
     values ($1, $2, $2, $3, $4, now() - interval '3 hours', $5, $6, $7, $8::jsonb) on conflict (schluessel) do nothing`,
    [`bank-bericht-${k}`, ablauf, stufe, status, status === "einspruch_frist" ? new Date(Date.now() + min * 60000).toISOString() : null,
      status === "einspruch_frist" ? null : new Date(Date.now() - (status === "rueckgaengig" ? min + 30 : min) * 60000).toISOString(),
      status === "rueckgaengig" ? new Date(Date.now() - min * 60000).toISOString() : null, status === "fehler" ? JSON.stringify({ fehler: "ausfuehren" }) : null]);
};
const bank = await bankStarten({ karte: process.env.KARTE, weltFertig, an: ["zwilling:autopilot_bericht_1224", "zwilling:nacht_probe_1224", ...(process.env.AN || "").split(",").filter(Boolean)], ...(process.env.DIST ? { dist: process.env.DIST } : {}) }), bericht = [];
for (const breite of (process.env.BREITEN || "1440,390").split(",").map(Number)) for (const dunkel of (process.env.NUR_HELL ? [false] : [false, true])) {
  const name = `${breite}-${dunkel ? "dunkel" : "hell"}`, z = { name, drole };
  try {
    const s = await bank.sitzung({ drole, breite, hoehe: 900, dunkel, planspiel: false, skala: 2 });
    await s.geh("/lage"); await s.ruhig(15000, 900);
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    const ort = s.page.locator('[data-anker="lage.autopilot-bericht"]').first();
    z.da = await ort.waitFor({ timeout: 60000 }).then(() => true, () => false);
    z.rufe = s.rufe.filter((r) => /zwilling_auftraege_lesen|netz_zwilling_verlauf/.test(r[1])).map((r) => `${r[1].split("/").pop()} ${r[2]} ms`);   // ce que la ligne coûte au serveur
    if (z.da) {
      await ort.scrollIntoViewIfNeeded(); z.satz = (await ort.innerText()).replace(/\s+/g, " ");
      await s.bild(path.join(aus, `${name}-bericht-zu.png`)); await ort.screenshot({ path: path.join(aus, `${name}-bericht-zu-zeile.png`) });
      const vorher = s.schreiben.length;
      await s.page.locator('[data-geste="autopilot-bericht-ansehen"]').first().click(); await s.page.waitForTimeout(300); await ort.scrollIntoViewIfNeeded();
      z.offen = (await ort.innerText()).replace(/\s+/g, " "); await s.bild(path.join(aus, `${name}-bericht-offen.png`)); await ort.screenshot({ path: path.join(aus, `${name}-bericht-offen-zeile.png`) });
      const st = s.page.locator('[data-geste="autopilot-bericht-steuerung"]').first();
      if (!dunkel && await st.count()) { await st.click(); await s.ruhig(15000, 900); z.steuerung = { ort: await s.page.evaluate(() => location.pathname), text: (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " ").slice(0, 300) }; await s.bild(path.join(aus, `${name}-bericht-steuerung.png`)); }
      z.geschrieben = s.schreiben.slice(vorher).filter((x) => !/auth|verlauf|sitzung/.test(x.pfad)).map((x) => x.pfad);   // la ligne ne doit rien écrire
    } else { await s.bild(path.join(aus, `${name}-bericht-fehlt.png`)); z.text = (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " ").slice(0, 400); }
    z.konsole = s.konsole.slice(0, 5);
    await s.zu();
  } catch (e) { z.fehler = String((e && e.message) || e).slice(0, 300); }
  bericht.push(z); fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(bericht, null, 1));
}
await bank.zu(); process.exit(0);

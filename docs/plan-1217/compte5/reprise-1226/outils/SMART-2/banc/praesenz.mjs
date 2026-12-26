// Banc T2 lot 19 : Durchführung › Präsenz-Kontrolle, une personne notée « abwesend » pour la Schicht de demain. Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env, WT = "21.12-27.12.26", WER = process.env.WER || "Alba Testmann";
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs"); let DB;
const lies = async (k) => { let v = ((await DB.query("select value from public.app_state where key=$1", [k])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return v; };
async function weltFertig(db) { DB = db; await db.query("update public.app_state set value = '[]'::jsonb, version = version + 1 where key = 'state:antraege'"); }
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "planspiel:fassung_geste_1223"], weltFertig }), bericht = [], LINE = '[data-anker="zwilling.folgen"][data-geste="praesenz_fehlt"]';
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`, v = [];
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/durchfuehrung"); await s.ruhig(15000); v.push(["ort", await s.page.evaluate(() => location.pathname)]);
    const zeile = s.page.locator(".pk-zeile", { hasText: WER }); await zeile.first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {}); v.push(["zeilen", await zeile.count()]);
    const z = zeile.last(); await z.scrollIntoViewIfNeeded(); await z.locator("button.anw", { hasText: "abwesend" }).click(); await s.page.waitForTimeout(600);
    const f = s.page.locator(".frage-bg").last(); await f.locator("textarea, input").last().fill("Übung: nicht erschienen"); await f.locator("button").last().click();
    const t0 = Date.now(); while (Date.now() - t0 < 25000 && !(await s.page.locator(LINE).count())) await s.page.waitForTimeout(300);
    v.push(["zeile", await s.page.locator(LINE).count(), Date.now() - t0, (await s.page.locator(LINE).first().innerText().catch(() => "keine")).replace(/\n+/g, " / ")]);
    await s.page.waitForTimeout(5000); await s.page.locator(LINE).first().evaluate((e) => e.scrollIntoView({ block: "center" })); await s.page.waitForTimeout(700); await s.bild(`${OUT}/${name}-zu.png`);
    await s.page.locator(`${LINE} [data-geste="folgen-ansehen"]`).first().click(); await s.page.waitForTimeout(700); await s.bild(`${OUT}/${name}-auf.png`); v.push(["auf", (await s.page.locator('[data-anker="zwilling.folgen.auf"]').first().innerText()).replace(/\n+/g, " / ").slice(0, 900)]);
    await s.page.locator('[data-geste="folgen-uebernehmen"]:visible').last().click(); await s.page.locator(".pfg-dialog [data-hand-ja], .pfg-dialog .psd-blatt-fuss").first().waitFor({ timeout: 15000 }).catch(() => {}); await s.page.waitForTimeout(3000); await s.bild(`${OUT}/${name}-feuille.png`);
    v.push(["feuille", (await s.page.locator(".pfg-dialog").innerText().catch(() => "keine")).replace(/\n+/g, " / ").slice(0, 700)]);
    if (process.env.JA) { for (let k = 0; k < 2 && await s.page.locator("[data-hand-ja]:visible").count(); k++) { const tr = s.page.locator(".pfg-dialog button", { hasText: "Trotzdem zustimmen" }); if (await tr.count()) await tr.first().click(); await s.page.locator("[data-hand-ja]").first().click(); for (let q = 0; q < 24; q++) { await s.page.waitForTimeout(500); const b = s.page.locator(".pfg-dialog .frage-bg button"); if (await b.count()) await b.last().click().catch(() => {}); } }
      v.push(["nach dem Ja", (await s.page.locator(".pfg-dialog").innerText().catch(() => "")).replace(/\n+/g, " / ").slice(0, 500)]); const w = await lies("plan:week:" + WT); v.push(["DB Freitag", JSON.stringify((w.blocks[0].p || w.blocks[0].pers).map((x) => JSON.stringify((x.perDay || x)[4])))]);
      await s.geh("/durchfuehrung"); await s.ruhig(15000); await s.page.waitForTimeout(3000); v.push(["danach", (await s.page.locator(".pk-zeile", { hasText: "Ersatz" }).last().innerText().catch(() => "")).replace(/\n+/g, " / "), await s.page.locator(LINE).count()]); }
    bericht.push({ name, v, konsole: s.konsole.slice(0, 4) });
  } catch (e) { bericht.push({ name, v, fehler: String((e && e.message) || e).slice(0, 400) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht${process.env.NR || ""}.json`, JSON.stringify(bericht, null, 1)); process.exit(0);

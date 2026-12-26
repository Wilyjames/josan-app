// Banc T2 lot 1 : l'app montée, monde inventé, « Urlaub genehmigen » avec la ligne du Zwilling. Aucun vrai nom, aucune vraie base.
import fs from "node:fs";
const WURZEL = process.env.WURZEL, OUT = process.env.OUT, KARTE = process.env.KARTE;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const ID = process.env.ID || "t2-urlaub-1";
const SCHALTER = "zwilling:folgen_vor_geste_1224", AN = process.env.AN !== "0";
const isoPlus = (n) => { const d = new Date(Date.now() + n * 864e5); return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d); };
async function weltFertig(db) {
  const q = async (k) => { let v = ((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return v; };
  const sd = await q("app:stammdaten"), i = Number(process.env.PERSON || 1), m = (sd.mitarbeiter || (console.error("[lot1] stammdaten:", Object.keys(sd)), []))[i], von = isoPlus(Number(process.env.VON || 1)), bis = isoPlus(Number(process.env.BIS || 3)), wahl = { maId: m.id, name: m.name };
  const a = (await q("state:antraege")) || [];
  if (!a.some((x) => x.id === "t2-urlaub-1")) a.push({ id: "t2-urlaub-1", typ: "urlaub", art: "Urlaub", maId: wahl.maId, name: wahl.name, status: "eingereicht", erstellt: new Date(Date.now() - 3600e3).toISOString(), von, bis, detail: "Urlaub (Übung T2)" });
  await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:antraege", JSON.stringify(a)]);
  console.error("[lot1] Urlaub für", wahl.maId, von, bis);
}
const bank = await bankStarten({ karte: KARTE, an: AN ? [SCHALTER] : [], weltFertig });
const bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE || '[["verwaltung",1440,false]]')) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 });
  const name = `${ID}-${AN ? "an" : "aus"}-${drole}-${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh(process.env.ORT || "/antraege"); await s.ruhig(15000);
    if (process.env.DUMP) { await s.page.waitForTimeout(3000); console.error('[dump]', drole, JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('.antrag-row')].map((e) => [e.dataset.id, e.dataset.typ, !!e.querySelector('[data-anker="zwilling.folgen"]'), (e.querySelector('.antrag-btns') || {}).innerText])))); }
    const zeile = s.page.locator(`[data-id="${ID}"]`);
    await zeile.first().waitFor({ timeout: 20000 }).catch(() => {});
    const da = await zeile.count();
    if (da) await zeile.first().scrollIntoViewIfNeeded();
    const t0 = Date.now(); let art = null;
    while (Date.now() - t0 < 30000) { art = await s.page.evaluate(() => { const e = document.querySelector(`[data-id="${ID}"] [data-anker="zwilling.folgen"]`); return e ? e.getAttribute("data-art") : null; }); if (art && art !== "rechnet") break; await s.page.waitForTimeout(300); }
    const ms = Date.now() - t0;
    await s.page.waitForTimeout(400);
    await s.bild(`${OUT}/${name}-zu.png`);
    const text = da ? await zeile.first().innerText() : "(Zeile fehlt) " + (await s.page.evaluate(() => location.pathname + " | " + document.body.innerText.slice(0, 300)));
    let auf = "";
    if (art === "folgen") { await s.page.locator(`[data-id="${ID}"] [data-geste="folgen-ansehen"]`).click(); await s.page.waitForTimeout(400); await zeile.first().scrollIntoViewIfNeeded(); await s.bild(`${OUT}/${name}-auf.png`); auf = await s.page.locator(`[data-id="${ID}"] [data-anker="zwilling.folgen"]`).innerText(); }
    bericht.push({ name, da, art, ms, text: text.slice(0, 900), auf: auf.slice(0, 1800), konsole: s.konsole.slice(0, 8), http4: s.http4.slice(0, 6) });
  } catch (e) { bericht.push({ name, fehler: String(e && e.message || e).slice(0, 400), konsole: s.konsole.slice(0, 8) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht-${AN ? "an" : "aus"}.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);

// Banc T2 : l'app montée, monde inventé ; une ligne d'Antrag (ID) avec la ligne du Zwilling. Aucun vrai nom, aucune vraie base.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env, ID = process.env.ID || "t2-urlaub-1", ORT = process.env.ORT || "/antr";
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const isoPlus = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(Date.now() + n * 864e5));
let DB = null; const TAG = process.env.WOCHE || "04.01-10.01.27";
const lage = async () => (await DB.query("select b.block_index, z.* from public.plan_bloecke b join public.plan_wochen w on w.id=b.woche_id left join lateral (select b.inhalt_hash as h) z on true where w.tag=$1 order by 1", [TAG])).rows.map((r) => r.block_index + ":" + String(r.h).slice(0, 8)).join(" ") + " v" + ((await DB.query("select version from public.plan_wochen where tag=$1", [TAG])).rows[0] || {}).version;
const frei = async () => { let v = ((await DB.query("select value from public.app_state where key=$1", ["state:verwaltung"])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); const x = ((v || {}).urlaubFreigaben || {})[ID]; let n = ((await DB.query("select value from public.app_state where key=$1", ["state:notifv2"])).rows[0] || {}).value; while (typeof n === "string") n = JSON.parse(n); return [x && x.status, x && x.grund, x && x.entschiedenVon, JSON.stringify((Array.isArray(n) ? n : (n || {}).items || []).filter((y) => String(y.id).includes(ID)).map((y) => [y.an, y.typ, y.titel]))]; };
const namen = async () => { let v = ((await DB.query("select value from public.app_state where key=$1", ["plan:week:" + TAG])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return (v.blocks || []).map((b) => (b.p || []).map((z) => (z[1] || []).length ? (z || []).slice(4, 7).map((c) => [c && c[1], c && c[2]].filter(Boolean).join(">")).join("|") : "").filter(Boolean).join(" ; ")).join(" // "); };
async function weltFertig(db) { DB = db;
  const q = async (k) => { let v = ((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return v; };
  const sd = await q("app:stammdaten"), m = process.env.WER ? sd.mitarbeiter.find((x) => x.name === process.env.WER) : sd.mitarbeiter[1], a = (await q("state:antraege")) || [];
  if (!a.some((x) => x.id === "t2-urlaub-1")) a.push({ id: "t2-urlaub-1", typ: "urlaub", art: "Urlaub", maId: m.id, name: m.name, status: "eingereicht", erstellt: new Date(Date.now() - 3600e3).toISOString(), von: isoPlus(Number(process.env.AB || 1)), bis: isoPlus(Number(process.env.AB || 1) + Number(process.env.LANG_T || 2)), detail: "Urlaub (Übung T2)" });
  await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:antraege", JSON.stringify(a)]);
}
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "zwilling:loest_alles_1224", ...(process.env.MEHR_AN || "").split(",").filter(Boolean)], weltFertig });
const ROW = `[data-id="${ID}"]`, LINE = `${ROW} [data-anker="zwilling.folgen"]`, bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2, ...(process.env.TAGE_ZURUECK ? { uhr: new Date() } : {}) }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh(ORT); await s.ruhig(15000);
    await s.page.locator(ROW).first().waitFor({ timeout: 25000 });
    const t0 = Date.now(); let art = null;
    while (Date.now() - t0 < 30000) { art = await s.page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getAttribute("data-art") : null; }, LINE); if (art && art !== "rechnet") break; await s.page.waitForTimeout(300); }
    const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, LINE); await s.page.waitForTimeout(400); };
    await zeigen(); await s.bild(`${OUT}/${name}-zu.png`);
    const zu = await s.page.locator(LINE).first().innerText().catch(() => ""); let auf = "", schritte = [];
    if (process.env.AUF) { const an = () => s.page.locator('[data-geste="folgen-ansehen"]:visible').first(); await an().click(); await s.page.waitForTimeout(700); await s.bild(`${OUT}/${name}-auf.png`); await s.page.locator("[data-geste=\"folgen-ansehen\"][aria-expanded=\"true\"]:visible").last().click({ timeout: 4000 }).catch(() => {}); await s.page.waitForTimeout(700); }
    const knopf = s.page.locator(`${ROW} [data-geste="folgen-uebernehmen"]`).first();
    if (process.env.OHNE) { const alle = await s.page.locator(`${ROW} button`).allInnerTexts(); schritte.push(["KNÖPFE", alle]); await s.page.locator(`${ROW} button`).filter({ hasText: /^\s*(✓\s*)?Genehmigen\s*$/ }).first().click(); await s.page.waitForTimeout(1500); const d = s.page.locator('.frage-bg button').filter({ hasText: /genehmigen/i }).last(); if (await d.count()) await d.click(); await s.page.waitForTimeout(3000); await s.bild(`${OUT}/${name}-ohne.png`); await s.page.waitForTimeout(6000); schritte.push(["OHNE ERSATZ", await frei()], ["TEXT", await s.page.evaluate(() => [...document.querySelectorAll(".toasts > *")].map((e) => e.innerText))], ["DB", await namen()]); bericht.push({ name, schritte }); await s.zu(); continue; }
    if (await knopf.count()) {
      schritte.push(["DB vorher", await namen()]); schritte.push(["knopf", await knopf.innerText()]);
      await s.page.evaluate(() => { window.__toasts = []; new MutationObserver(() => { for (const e of document.querySelectorAll(".toasts > *")) { const t = e.innerText.trim(); if (t && !window.__toasts.includes(t)) window.__toasts.push(t); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); }); await knopf.click(); const t1 = Date.now();
      const B = s.page.locator('[data-anker="zwilling.getan"], [data-anker="zwilling.folgen"][data-art="ruhig"]:has([data-geste="folgen-uebernehmen"])').first();
      while (Date.now() - t1 < 45000) {
        const ort = await s.page.evaluate(() => location.pathname); if (ort.startsWith("/mein_zwilling")) { schritte.push(["BLATT", ort, Date.now() - t1]); break; }
        if (await B.count() && !/Wird eingetragen/.test(await B.innerText().catch(() => "Wird eingetragen"))) break;
        const dlg = s.page.locator('.frage-bg button').filter({ hasText: /genehmigen|Bestätigen|Ja|OK/i }).last();
        if (await dlg.count().catch(() => 0)) { schritte.push(["frage", (await s.page.locator('.frage-bg').first().innerText().catch(() => "")).replace(/\n+/g, " / ").slice(0, 300)]); await dlg.click().catch(() => {}); }
        await s.page.waitForTimeout(400);
      }
      if (await B.count()) { schritte.push(["MELDUNGEN", await s.page.evaluate(() => window.__toasts)]); schritte.push(["GETAN", Date.now() - t1, (await B.innerText()).replace(/\n+/g, " / ")]); await s.page.waitForTimeout(1500); await s.bild(`${OUT}/${name}-getan.png`); schritte.push(["DB", await namen()]); schritte.push(["FREIGABE", await frei()]);
        const z = s.page.locator('[data-geste="getan-zurueck"], [data-anker="zwilling.folgen"][data-art="ruhig"] [data-geste="folgen-uebernehmen"]').first(); await z.click(); const t2 = Date.now(); while (Date.now() - t2 < 30000 && !/Ersatz zurückgenommen|bleib|nicht/.test(await B.innerText().catch(() => ""))) await s.page.waitForTimeout(300);
        schritte.push(["ZURÜCK", Date.now() - t2, (await B.innerText()).replace(/\n+/g, " / ")]); await s.page.waitForTimeout(2000); schritte.push(["DB danach", await namen()]); schritte.push(["FREIGABE danach", await frei()]); await s.bild(`${OUT}/${name}-zurueck.png`); }
    }
    bericht.push({ name, art, zu, schritte, auf: auf.slice(0, 1500), konsole: s.konsole.slice(0, 6) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 300) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);

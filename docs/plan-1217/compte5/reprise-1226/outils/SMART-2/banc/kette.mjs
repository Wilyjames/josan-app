// Banc T2 : l'app montée, monde inventé ; une ligne d'Antrag (ID) avec la ligne du Zwilling. Aucun vrai nom, aucune vraie base.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env, ID = process.env.ID || "t2-urlaub-1", ORT = process.env.ORT || "/antr";
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const isoPlus = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(Date.now() + n * 864e5));
async function weltFertig(db) {
  const q = async (k) => { let v = ((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return v; };
  const sd = await q("app:stammdaten"), m = sd.mitarbeiter[1], a = (await q("state:antraege")) || [];
  if (!a.some((x) => x.id === "t2-urlaub-1")) a.push({ id: "t2-urlaub-1", typ: "urlaub", art: "Urlaub", maId: m.id, name: m.name, status: "eingereicht", erstellt: new Date(Date.now() - 3600e3).toISOString(), von: isoPlus(1), bis: isoPlus(3), detail: "Urlaub (Übung T2)" });
  await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:antraege", JSON.stringify(a)]);
}
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", ...(process.env.MEHR_AN || "").split(",").filter(Boolean)], weltFertig });
const ROW = `[data-id="${ID}"]`, LINE = `${ROW} [data-anker="zwilling.folgen"]`, bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh(ORT); await s.ruhig(15000);
    await s.page.locator(ROW).first().waitFor({ timeout: 25000 });
    const t0 = Date.now(); let art = null;
    while (Date.now() - t0 < 30000) { art = await s.page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getAttribute("data-art") : null; }, LINE); if (art && art !== "rechnet") break; await s.page.waitForTimeout(300); }
    const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, LINE); await s.page.waitForTimeout(400); };
    await zeigen(); await s.bild(`${OUT}/${name}-zu.png`);
    const zu = await s.page.locator(LINE).first().innerText().catch(() => ""); let auf = "", schritte = [];
    const knopf = s.page.locator(`${ROW} [data-geste="folgen-uebernehmen"]`).first();
    if (await knopf.count()) {
      schritte.push(["knopf", await knopf.innerText()]);
      await knopf.click(); const t1 = Date.now();
      while (Date.now() - t1 < 45000) {
        const ort = await s.page.evaluate(() => location.pathname); if (ort.startsWith("/mein_zwilling")) { schritte.push(["ort", ort, Date.now() - t1]); break; }
        const dlg = s.page.locator('[role="dialog"] button, .modal button, dialog button').filter({ hasText: /genehmigen|Bestätigen|Ja|OK/i }).first();
        if (await dlg.count().catch(() => 0)) { schritte.push(["frage", (await s.page.locator('[role="dialog"], .modal, dialog').first().innerText().catch(() => "")).replace(/\n/g, " / ").slice(0, 300)]); await dlg.click().catch(() => {}); }
        await s.page.waitForTimeout(400);
      }
      await s.page.waitForTimeout(2500); await s.ruhig(10000).catch(() => {});
      await s.bild(`${OUT}/${name}-feuille.png`);
      auf = await s.page.evaluate(() => { const l = [...document.querySelectorAll("h1,h2,h3,b,strong,p,div")].find((e) => /^Ersatz:/.test(e.innerText || "")); let e = l; for (let i = 0; e && i < 3; i++) e = e.parentElement; return (e || document.body).innerText; });

    }
    bericht.push({ name, art, zu, schritte, auf: auf.slice(0, 1500), konsole: s.konsole.slice(0, 6) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 300) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);

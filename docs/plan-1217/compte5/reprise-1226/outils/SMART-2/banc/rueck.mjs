// Banc T2 : Bestätigungen › Rückmeldung erfassen, la ligne « Wenn abgelehnt ». Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
// personne n'a encore répondu : chaque ligne porte « Rückmeldung erfassen »
async function weltFertig(db) { if (process.env.OHNEABW) { let v = ((await db.query("select value from public.app_state where key = 'state:antraege'")).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); console.error("[abw]", JSON.stringify((v || []).map((a) => [a.name, a.typ, a.status, a.von, a.bis]))); await db.query("update public.app_state set value = '[]'::jsonb, version = version + 1 where key = 'state:antraege'"); }
  if (process.env.KETTE) { const r = await db.query("update public.app_state set value = '{}'::jsonb, version = version + 1 where key in ('state:conf','state:conf2') returning key"); console.error("[welt]", JSON.stringify(r.rows)); } }
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "planspiel:fassung_geste_1223"], weltFertig });
const LINE = '[data-anker="zwilling.folgen"]', KNOPF = '[data-anker="einsatzleiter-unbest-rueckmeldung-erfassen"]', bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  let n = 0, versuche = [];
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/antr"); await s.ruhig(15000);
    { const l = s.page.locator(":visible").filter({ hasText: /^Bestätigungen$/ }).last(); await l.scrollIntoViewIfNeeded(); await l.click(); }
    await s.page.waitForTimeout(800); await s.ruhig(15000);
    const ort = await s.page.evaluate(() => location.pathname);
    const k = s.page.locator(KNOPF); await k.first().waitFor({ timeout: 25000 });
    n = await k.count(); versuche = []; const max = Math.min(n, Number(process.env.MAX || 8));
    for (let i = 0; i < max; i++) {
      await k.nth(i).scrollIntoViewIfNeeded(); await k.nth(i).click(); const t0 = Date.now(); let art = null;
      while (Date.now() - t0 < 12000) { art = await s.page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getAttribute("data-art") : null; }, LINE); if (art && art !== "rechnet") break; await s.page.waitForTimeout(300); }
      const text = await s.page.locator(LINE).first().innerText().catch(() => ""); versuche.push([i, art, text.replace(/\n/g, " / ").slice(0, 300)]);
      if ((art === "folgen" && (!process.env.KETTE || await s.page.locator('[data-geste="folgen-uebernehmen"]').count())) || i === max - 1) {
        const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, LINE); await s.page.waitForTimeout(400); };
        await zeigen(); await s.bild(`${OUT}/${name}-zu.png`);
        if (art === "folgen") { await s.page.locator('[data-geste="folgen-ansehen"]').first().click(); await zeigen(); await s.bild(`${OUT}/${name}-auf.png`); }
        break;
      }
      await k.nth(i).click(); await s.page.waitForTimeout(300);
    }
    if (process.env.KETTE) {
      const nk = () => s.page.locator('[data-geste="folgen-uebernehmen"]:visible').last();
      if ((await s.page.locator('[data-geste="folgen-ansehen"][aria-expanded="true"]:visible').count())) { await s.page.locator('[data-geste="folgen-ansehen"][aria-expanded="true"]:visible').last().click(); await s.page.waitForTimeout(600); }
      versuche.push(["knopf", await nk().innerText()]); await nk().click(); await s.page.waitForTimeout(700);
      versuche.push(["ohne Grund", await s.page.evaluate(() => [...document.querySelectorAll(".zfg-hinweis")].map((e) => e.innerText).join(" | ").slice(0, 200)), await s.page.evaluate(() => location.pathname)]);
      await s.bild(`${OUT}/${name}-hinweis.png`); versuche.push(["mass", JSON.stringify(await s.page.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [e.innerText.slice(0, 40).replace(/\n/g, " "), Math.round(b.left), Math.round(b.right), Math.round(b.width), Math.round(b.height)]; }; const k = document.querySelector(".ub-erf"); return { breite: innerWidth, dok: document.documentElement.scrollWidth, karte: r(k), innen: [k.clientWidth, k.scrollWidth], knoepfe: [...k.querySelectorAll("button")].slice(0, 9).map(r), zfg: [...k.querySelectorAll(".zfg")].map(r) }; }))]); await s.page.locator(".ub-erf textarea").first().fill("Übung: passt nicht"); await s.page.waitForTimeout(300); await s.bild(`${OUT}/${name}-bereit.png`); await nk().click(); const t3 = Date.now();
      while (Date.now() - t3 < 40000) { const p = await s.page.evaluate(() => location.pathname); if (p.startsWith("/mein_zwilling")) break;
        const j = s.page.locator('.frage-bg button').last(); if (await j.count()) { versuche.push(["frage", (await s.page.locator(".frage-bg").innerText()).replace(/\n+/g, " / ").slice(0, 300)]); await j.click().catch(() => {}); } await s.page.waitForTimeout(400); }
      versuche.push(["ort", await s.page.evaluate(() => location.pathname), Date.now() - t3]);
      await s.page.locator(".pfg-dialog [data-hand-ja], .pfg-dialog .psd-blatt-fuss").first().waitFor({ timeout: 15000 }).catch(() => {}); await s.page.waitForTimeout(3000); await s.bild(`${OUT}/${name}-feuille.png`);
      versuche.push(["feuille", (await s.page.locator(".pfg-dialog").innerText().catch(() => "keine")).replace(/\n+/g, " / ").slice(0, 1300)]);
    }
    bericht.push({ name, ort, n, versuche, konsole: [...new Set(s.konsole.filter((x) => /zfg-sonde/.test(x)))].slice(0, 8) });
  } catch (e) { bericht.push({ name, versuche, fehler: String((e && e.message) || e).slice(0, 400) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);

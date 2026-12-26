// Banc T2 lot 14 : bandeau du Wochenplan, « personne retirée » et « jour copié ». Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
let DB; const namen = async (d) => { let v = ((await DB.query("select value from public.app_state where key=$1", ["plan:week:21.12-27.12.26"])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return (v.blocks || []).slice(0, 1).map((b) => (b.p || b.pers || []).map((z) => JSON.stringify((z.perDay || z)[d]))); };
async function weltFertig(db) { DB = db;
  if (!process.env.URLAUB) return;
  const q = async (k) => { let v = ((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return v; };
  const sd = await q("app:stammdaten"), m = sd.mitarbeiter.find((x) => x.name === process.env.URLAUB), a = (await q("state:antraege")) || [];
  a.push({ id: "t2-u-so", typ: "urlaub", art: "Urlaub", maId: m.id, name: m.name, status: "genehmigt", erstellt: new Date().toISOString(), von: "2026-12-27", bis: "2026-12-27", detail: "Urlaub (Übung T2)" });
  await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:antraege", JSON.stringify(a)]);
}
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "planspiel:fassung_geste_1223"], weltFertig }), bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  for (const art of (process.env.ARTEN || "person_weg,tag_kopiert").split(",")) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}-${art}`, v = [], LINE = `[data-anker="zwilling.folgen"][data-geste="${art}"]`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/plan"); await s.ruhig(15000);
    const karten = await s.page.locator('[data-anker="wochenplan.karte"]').count(); v.push(["karten", karten]);
    await s.page.evaluate((k) => document.querySelectorAll('[data-anker="wochenplan.karte"]')[k].click(), Number(process.env.KARTENR || 4)); await s.page.waitForTimeout(1500);
    if (art === "tag_kopiert") {
      await s.page.evaluate(() => { const e = [...document.querySelectorAll('[data-anker="kasten.tag-duplizieren"],[data-anker="wochenplan.duplizieren"]')].find((x) => x.getBoundingClientRect().width > 0) || document.querySelector('[data-anker="wochenplan.duplizieren"]'); e.click(); });
      const b = s.page.locator('[data-anker="wochenplan.duplizieren-bogen"]'); await b.waitFor({ timeout: 8000 });
      v.push(["bogen", (await b.locator(".dup-quelle").innerText())]);
      for (const c of await b.locator(".dup-tage input[type=checkbox]:checked").all()) await c.uncheck();
      await b.locator(".dup-tag", { hasText: /frei/ }).last().locator("input").check();
      if (process.env.OHNETEAM) await b.locator(".dup-teile label", { hasText: "Team" }).locator("input").uncheck();
      await b.locator('[data-anker="wochenplan.duplizieren-ok"]').click();
    } else if (art === "schicht_absagen") {
      const w = s.page.locator(".k2-foot .st-sel:visible").nth(Number(process.env.SEL || 0)); await w.scrollIntoViewIfNeeded();
      if (process.env.FRAGE) { await s.page.locator('[data-geste="folgen-fragen"]:visible').first().click(); await s.page.locator(LINE).first().waitFor({ timeout: 15000 }); await s.page.waitForTimeout(2500); v.push(["vor der Absage", (await s.page.locator(LINE).first().innerText()).replace(/\n+/g, " / ")]); await s.bild(`${OUT}/${name}-frage.png`); }
      await w.click(); await s.page.waitForTimeout(400); await s.page.locator("[role=option]", { hasText: /^Storniert$/ }).first().click(); await s.page.waitForTimeout(900);
      const f = s.page.locator(".frage-bg").last(); if (await f.count()) { v.push(["frage", (await f.innerText()).replace(/\n+/g, " / ").slice(0, 260)]); const t = f.locator("textarea, input").last(); if (await t.count()) await t.fill("Übung"); await f.locator("button").last().click(); }
      await s.page.waitForTimeout(800);
    } else {
      const k = s.page.locator(process.env.WEG || 'button[title*="ersonenzeile"]:visible, button[aria-label*="ersonenzeile"]:visible').first(); v.push(["knopf", await k.count(), await k.getAttribute("title").catch(() => "")]);
      await k.scrollIntoViewIfNeeded(); await k.click(); await s.page.waitForTimeout(500);
      const f = s.page.locator('.frage-bg, [role="dialog"], [role="alertdialog"]').last(); v.push(["frage", (await f.innerText()).replace(/\n+/g, " / ").slice(0, 200)]);
      await f.locator("textarea, input").last().fill("Übung"); await f.getByRole("button", { name: /Zeile löschen/ }).click();
    }
    const t0 = Date.now(); let da = 0; while (Date.now() - t0 < 14000) { da = await s.page.locator(LINE).count(); if (da) break; await s.page.waitForTimeout(300); }
    v.push(["zeile", da, Date.now() - t0, da ? (await s.page.locator(LINE).first().innerText()).replace(/\n+/g, " / ") : (await s.page.locator('[data-anker="plan-wirkung"]').first().innerText().catch(() => "kein Band")).replace(/\n+/g, " / ").slice(0, 400)]);
    if (breite <= 414) { await s.page.evaluate(() => history.back()); await s.page.waitForTimeout(1200); }
    { const t2 = Date.now(); while (Date.now() - t2 < 25000 && await s.page.evaluate(() => /entfernt —|dupliziert|unsicher/i.test([...document.querySelectorAll('[class*="toast"]')].map((e) => e.innerText).join(" ")))) await s.page.waitForTimeout(500); v.push(["toasts weg", Date.now() - t2]); }
    await s.bild(`${OUT}/${name}-zu.png`);
    if (da) { await s.page.locator(`${LINE} [data-geste="folgen-ansehen"]`).first().click({ timeout: 5000 }); await s.page.waitForTimeout(600); await s.bild(`${OUT}/${name}-auf.png`); v.push(["auf", (await s.page.locator('[data-anker="zwilling.folgen.auf"]').first().innerText()).replace(/\n+/g, " / ").slice(0, 900)]); }
    if (da && process.env.NEHMEN) { if (process.env.WARTE) await s.page.waitForTimeout(Number(process.env.WARTE)); await s.page.locator(`${LINE} [data-geste="folgen-uebernehmen"]`).last().click(); await s.page.locator(".pfg-dialog [data-hand-ja], .pfg-dialog .psd-blatt-fuss").first().waitFor({ timeout: 15000 }).catch(() => {}); await s.page.waitForTimeout(3000); await s.bild(`${OUT}/${name}-feuille.png`); v.push(["feuille", (await s.page.locator(".pfg-dialog").innerText().catch(() => "keine")).replace(/\n+/g, " / ").slice(0, 1200)]); }
    if (process.env.JA && await s.page.locator("[data-hand-ja]").count()) {
      await s.page.locator("[data-hand-ja]").first().click(); const t = Date.now();
      while (Date.now() - t < 60000) { const st = await s.page.evaluate(() => { const h = document.querySelector(".pfg-dialog [data-hand]"); return { hand: h && h.getAttribute("data-hand"), busy: h && h.getAttribute("aria-busy") }; });
        if (await s.page.locator(".pfg-dialog .frage-bg button").count()) await s.page.locator(".pfg-dialog .frage-bg button").last().click().catch(() => {}); else if (st.hand && !["liste", "liest"].includes(st.hand) && st.busy !== "true") break; await s.page.waitForTimeout(300); }
      if (process.env.JA2 && await s.page.locator("[data-hand-ja]:visible").count()) { v.push(["zwischen", (await s.page.locator(".pfg-dialog").innerText()).replace(/\n+/g, " / ").slice(120, 330)]); const tr = s.page.locator(".pfg-dialog button", { hasText: "Trotzdem zustimmen" }); if (await tr.count()) await tr.first().click(); await s.page.waitForTimeout(400); await s.page.locator("[data-hand-ja]").first().click(); await s.page.waitForTimeout(2500); if (await s.page.locator(".pfg-dialog .frage-bg button").count()) await s.page.locator(".pfg-dialog .frage-bg button").last().click(); await s.page.waitForTimeout(8000); } await s.page.waitForTimeout(1000); await s.bild(`${OUT}/${name}-danach.png`); v.push(["nach dem Ja", (await s.page.locator(".pfg-dialog").innerText().catch(() => "")).replace(/\n+/g, " / ").slice(0, 1700)]);
    }
    if (process.env.ZURUECK) { const vor = JSON.stringify(await namen(4)); const z = s.page.locator(".pfg-dialog button", { hasText: /^Alles rückgängig$|^Rückgängig$/ }).last(); v.push(["knopf zurück", await z.innerText()]); await z.click(); for (let q = 0; q < 20; q++) { await s.page.waitForTimeout(500); const b = s.page.locator(".pfg-dialog .frage-bg button"); if (await b.count()) await b.last().click().catch(() => {}); } await s.bild(`${OUT}/${name}-zurueck.png`); v.push(["nach Rückgängig", (await s.page.locator(".pfg-dialog").innerText().catch(() => "")).replace(/\n+/g, " / ").slice(0, 900)]); v.push(["vorher", vor]); }
    if (process.env.JA) v.push(["DB Sonntag", JSON.stringify(await namen(4)), JSON.stringify(await namen(6))]);
    bericht.push({ name, v, konsole: s.konsole.filter((x) => !process.env.SONDE || /zfg-sonde/.test(x)).slice(0, 14) });
  } catch (e) { bericht.push({ name, v, fehler: String((e && e.message) || e).slice(0, 300) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu(); }
}
fs.writeFileSync(`${OUT}/bericht${process.env.NR || ""}.json`, JSON.stringify(bericht, null, 1)); process.exit(0);

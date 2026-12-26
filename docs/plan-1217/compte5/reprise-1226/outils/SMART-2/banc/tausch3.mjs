// Banc T2 lot 16 : « Schichttausch genehmigen » (Anträge), trois demandes inventées sur la même Schicht du vendredi.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env, TAG = 4, WT = "21.12-27.12.26";
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
let DB; const freitag = async () => { let v = ((await DB.query("select value from public.app_state where key=$1", ["plan:week:" + WT])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); if (process.env.ALLE) return v.blocks.map((b) => (b.p || b.pers).map((z) => [4, 5, 6].map((d) => ((c) => (Array.isArray(c) ? (c[2] || c[1]) : c && (c.abgerechnet || c.gemeldet)) || "-")((z.perDay || z)[d])).join(","))); const b = v.blocks[0]; return (b.p || b.pers).map((z) => JSON.stringify((z.perDay || z)[TAG])); };
async function weltFertig(db) { DB = db;
  const q = async (k) => { let v = ((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value; while (typeof v === "string") v = JSON.parse(v); return v; };
  if (process.env.ZEITEN) { const k = "plan:week:" + WT, wk = await q(k); console.error("DAYS", JSON.stringify((wk.blocks[3].days||wk.blocks[3].d)[4]), JSON.stringify((wk.blocks[5].days||wk.blocks[5].d)[5])); for (const z of JSON.parse(process.env.ZEITEN)) for (const f of Object.keys((wk.blocks[z[0]].days||wk.blocks[z[0]].d)[z[1]])) if (/\d{1,2}:\d\d/.test(String((wk.blocks[z[0]].days||wk.blocks[z[0]].d)[z[1]][f]))) { (wk.blocks[z[0]].days||wk.blocks[z[0]].d)[z[1]][f] = z[2]; console.error("ZEIT", f); }
    await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(wk)]);
    await db.query("delete from public.plan_wochen where tag = $1", [WT]); const { KONTEN } = await import(WURZEL + "/scripts/r33/boot-bank/welt.mjs");
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((x) => x.drole === "master").id, role: "authenticated" })]); await db.exec("set role authenticated");
    console.error("SCHREIBEN", JSON.stringify((await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [WT, JSON.stringify(wk)])).rows[0].r).slice(0, 200)); await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  const sd = await q("app:stammdaten"), z = (await db.query("select * from public.plan_bloecke where source_key like $1 order by source_key", [`plan:${WT}:b%`])).rows;
  if (process.env.SONDE) { const wk = await q("plan:week:" + WT); console.error("WK", Object.keys(wk), JSON.stringify((wk.blocks || []).map((b, i) => [i, (b.titles || b.t), (b.days || b.d || []).map((d) => d && (d.uhrzeit || d.u)), (b.pers || b.p || []).map((z) => (z.perDay || z.d || z).map((c) => (Array.isArray(c) ? (c[2] || c[1]) : c && c.gemeldet) || "-").join(","))]), null, 0)); console.error("[welt]", Object.keys(z[0]).join(","), JSON.stringify(z.map((b) => [b.source_key, b.personal || b.pers || b.p])).slice(0, 3500)); console.error(JSON.stringify(sd.mitarbeiter.map((m) => [m.id, m.name]))); process.exit(0); }
  const P = z.map((b) => b.personal || b.pers || b.p), an = (n) => sd.mitarbeiter.find((m) => m.name === n), von = an(process.env.VON), pi = Number(process.env.PI);
  const ref = { weekTag: WT, block: Number(process.env.BLOCK || 0), tag: TAG, pi, datum: "2026-12-25", baustelle: process.env.BAU || "Musterstadt Gbf", uhrzeit: process.env.UHR || "07:00-15:00", label: `Fr 25.12. · ${process.env.BAU || "Musterstadt Gbf"}` };
  const antraege = process.env.ZIELE.split(",").map((n, i) => ({ id: `t2-tausch-${i}`, typ: "tausch", name: von.name, mitarbeiterId: von.id, zielMitarbeiterId: an(n).id, zielName: n, status: "beantragt", kollegeAntwort: "ja", grund: "Übung T2", schichtRef: { ...ref }, erstellt: new Date(Date.now() - 36e5 * (i + 1)).toISOString() }));
  const wert = JSON.stringify({ antraege, abzuege: [], protokoll: [] });
  const r = await db.query("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", ["state:sonstige_antraege", wert]);
  if (!r.rows.length) await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["state:sonstige_antraege", wert]);
  if (process.env.URLAUB) { const m = an(process.env.URLAUB), a = (await q("state:antraege")) || []; a.push({ id: "t2-u", typ: "urlaub", art: "Urlaub", maId: m.id, name: m.name, status: "genehmigt", erstellt: new Date().toISOString(), von: "2026-12-25", bis: "2026-12-25", detail: "Urlaub (Übung T2)" }); await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:antraege", JSON.stringify(a)]); }
  console.error("[welt] posé", P.length);
}
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "zwilling:loest_alles_1224", "planspiel:fassung_geste_1223"], weltFertig }), bericht = [];
const LINE = '[data-anker="zwilling.folgen"][data-geste="tausch"]';
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2, ...(process.env.JETZT ? { uhr: new Date(process.env.JETZT) } : {}) }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`, v = [];
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/antr"); await s.ruhig(15000);
    const l = s.page.locator(LINE); const t0 = Date.now();
    if (!(await l.count())) { const tab = s.page.locator("button:visible, [role=tab]:visible").filter({ hasText: /Tausch/ }).first(); if (await tab.count()) { v.push(["tab", await tab.innerText()]); await tab.click(); } }
    await l.first().waitFor({ timeout: 25000 });
    while (Date.now() - t0 < 40000 && (await l.evaluateAll((x) => x.some((e) => e.dataset.art === "rechnet")))) await s.page.waitForTimeout(300);
    v.push(["ms", Date.now() - t0]); const n = await l.count();
    for (let i = 0; i < n; i++) { v.push([i, await l.nth(i).getAttribute("data-art"), (await l.nth(i).innerText()).replace(/\n+/g, " / ")]); await l.nth(i).evaluate((e) => { const c = document.querySelector(".toast-x, .ntf-x"); if (c) c.click(); e.scrollIntoView({ block: "nearest" }); e.scrollIntoView({ block: "center" }); }); await s.page.waitForTimeout(900); await s.bild(`${OUT}/${name}-${i}.png`); }
    const f = s.page.locator(`${LINE}[data-art="folgen"]`).first();
    if (await f.count()) { await f.locator('[data-geste="folgen-ansehen"]').first().click(); await s.page.waitForTimeout(700); const auf = s.page.locator('[data-anker="zwilling.folgen.auf"]').first(); await auf.evaluate((e) => e.scrollIntoView({ block: "center" })); await s.bild(`${OUT}/${name}-auf.png`); v.push(["auf", (await auf.innerText()).replace(/\n+/g, " / ").slice(0, 1200)]); }

    const st = async () => { let x = ((await DB.query("select value from public.app_state where key='state:sonstige_antraege'")).rows[0] || {}).value; while (typeof x === "string") x = JSON.parse(x); return x.antraege.map((a) => [a.id, a.status, a.bearbeitungNotiz || ""]); };
    const N = Number(process.env.N || 0), text = async (x) => (await s.page.locator(x).last().innerText().catch(() => "keine")).replace(/\n+/g, " / ").slice(0, 900);
    const jaBlatt = async () => { await s.page.locator(".pfg-dialog [data-hand-ja]").first().waitFor({ timeout: 45000 }); await s.page.waitForTimeout(2500); await s.bild(`${OUT}/${name}-feuille.png`); v.push(["feuille", await text(".pfg-dialog")]);
      if (!process.env.JA) return; await s.page.locator("[data-hand-ja]").first().click(); for (let q = 0; q < 40; q++) { await s.page.waitForTimeout(500); const f = s.page.locator(".pfg-dialog .frage-bg button"); if (await f.count()) await f.last().click().catch(() => {}); else if (/Alles erledigt|teilweise|Nichts/i.test(await text(".pfg-dialog"))) break; }
      await s.bild(`${OUT}/${name}-danach.png`); v.push(["nach dem Ja", await text(".pfg-dialog")]); };
    v.push(["DB vorher", JSON.stringify(await freitag())]);
    if (await s.page.locator('[data-geste="folgen-ansehen"][aria-expanded="true"]').count()) await s.page.locator('.zfg-zu:visible, [data-geste="folgen-ansehen"][aria-expanded="true"]:visible').last().click();
    await l.nth(N).evaluate((e) => e.scrollIntoView({ block: "center" })); await s.page.waitForTimeout(500);
    await l.nth(N).locator('[data-geste="folgen-uebernehmen"]').first().click();
    if (process.env.MODE === "zwei") { await s.page.waitForTimeout(1200); await s.bild(`${OUT}/${name}-frage.png`); v.push(["frage", await text(".frage-bg")]); await s.page.locator(".frage-bg button").last().click(); }
    const G = s.page.locator('[data-geste="tausch_getan"]').first(), t1 = Date.now(); await G.waitFor({ timeout: 60000 }); while (Date.now() - t1 < 60000 && /wird eingesetzt/.test(await G.innerText())) await s.page.waitForTimeout(400);
    v.push(["GETAN", Date.now() - t1, (await G.innerText()).replace(/\n+/g, " / ")]); await s.page.waitForTimeout(1500); await G.evaluate((e) => { const c = document.querySelector(".toast-x, .ntf-x"); if (c) c.click(); e.scrollIntoView({ block: "center" }); }); await s.page.waitForTimeout(600); await s.bild(`${OUT}/${name}-getan.png`);
    v.push(["DB", JSON.stringify(await freitag())]); v.push(["Anträge", JSON.stringify(await st())]);
    await G.locator('[data-geste="folgen-uebernehmen"]').click(); const t2 = Date.now(); while (Date.now() - t2 < 40000 && !/^Zurückgenommen|zurückgenommen/.test(await G.innerText())) await s.page.waitForTimeout(400); v.push(["ZURÜCK", Date.now() - t2, await G.innerText()]); await s.page.waitForTimeout(2500); v.push(["DB danach", JSON.stringify(await freitag())]); v.push(["Anträge", JSON.stringify(await st())]); await s.bild(`${OUT}/${name}-zurueck.png`);
    if (process.env.MODE === "ablehnen") { await s.page.locator(".pfg-dialog button", { hasText: "Schließen" }).last().click(); await s.page.waitForTimeout(2500); v.push(["zurück auf", s.page.url()]); if (!/antr/.test(s.page.url())) { await s.geh("/antr"); await s.ruhig(15000); }
      const b = s.page.locator('[data-geste="folgen-uebernehmen"]', { hasText: "Antrag ablehnen" }).first(); await b.waitFor({ timeout: 40000 }); await b.evaluate((e) => e.scrollIntoView({ block: "center" })); await s.page.waitForTimeout(700); await s.bild(`${OUT}/${name}-ersatz.png`);
      v.push(["zeilen", JSON.stringify(await l.allInnerTexts())]); await b.click(); await s.page.waitForTimeout(1200); await s.bild(`${OUT}/${name}-ablehnen.png`); v.push(["frage", await text(".frage-bg")]); await s.page.locator(".frage-bg button").last().click(); await s.page.waitForTimeout(3000); v.push(["Anträge", JSON.stringify(await st())]); await s.bild(`${OUT}/${name}-abgelehnt.png`); }
    bericht.push({ name, v, konsole: s.konsole.slice(0, 5) });
  } catch (e) { v.push(["zeilen", JSON.stringify(await s.page.locator(LINE).allInnerTexts())], ["DB", JSON.stringify(await freitag())], ["karten", (await s.page.locator(".kf-item").allInnerTexts()).join(" ## ").replace(/\n+/g, " / ").slice(0, 1500)], ["konsole", JSON.stringify(s.konsole.slice(-8))]); bericht.push({ name, v, fehler: String((e && e.message) || e).slice(0, 300) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht${process.env.NR || ""}.json`, JSON.stringify(bericht, null, 1)); process.exit(0);

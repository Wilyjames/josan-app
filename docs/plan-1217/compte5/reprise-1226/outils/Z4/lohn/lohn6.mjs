const { bankStarten } = await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs"); const { KONTEN: _k } = {};
const bank = await bankStarten({ karte: process.argv[2], dist: process.env.BANK_TMP + "/dist", bauen: false }); const q = async (s, p) => (await bank.db.query(s, p)).rows;
const text = async (k) => { const r = (await q("select value from app_state where key=$1", [k]))[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
const wart = async (f, ms = 60000) => { const b = Date.now() + ms; while (Date.now() < b) { const r = await f(); if (r) return r; await new Promise((x) => setTimeout(x, 700)); } return null; };
const sa = (await text("state:sonstige_antraege")) || {}; const l = Array.isArray(sa) ? sa : sa.antraege || [];
const ma = (await q("select id, name, mitarbeiter_id from profiles where role = 'mitarbeiter' limit 1"))[0]; console.log("Person", ma, "Anträge", l.length, Array.isArray(sa));
l.push({ id: "vs-bank-1", typ: "vorschuss", maId: ma.mitarbeiter_id, name: ma.name, betrag: 200, status: "genehmigt", createdAt: "2026-11-05T08:00:00Z", abzugFaellig: "2026-11", timeline: [], grund: "Übung" });
await q("insert into app_state (key, value) values ('state:sonstige_antraege', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(Array.isArray(sa) ? l : { ...sa, antraege: l })]);
{ const sp = (await q("select value from public.app_config where key='kv_spiegel'"))[0]; for (const x of Object.keys((sp && sp.value) || {})) await q("select public.kv_spiegel_angleichen($1, true)", [x]).catch(() => {}); }
const orders = () => q("select id, geste, stufe, status, entschieden_von, entwurf, ergebnis from zwilling_auftraege where geste like 'lo.%' order by erstellt_am");
const bild = async (s, n) => { await s.page.screenshot({ path: `${process.env.S}/lohnb/${n}.png`, fullPage: false }); };
const auf = async (s) => { await s.geh("/mein_zwilling"); await s.ruhig(15000); const p = s.page; await p.waitForTimeout(4000); if (!(await p.$('[data-anker="zn.lohn"] button, [data-ablauf="lohn"]'))) { await p.getByText("Zwilling-Steuerung", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(5000); const b = p.getByText(/^Abläufe$/).first(); await b.click().catch(async () => console.log("kein Abläufe", (await p.evaluate(() => document.body.innerText)).replace(/\n+/g, " | ").slice(900, 2400))); await p.waitForTimeout(3000); }
  const e = await p.waitForSelector('[data-ablauf="lohn"], [data-anker="zn.lohn"] button', { timeout: 40000 }).catch(() => null); if (!e) { console.log("Lohn nicht da:", (await p.evaluate(() => document.body.innerText)).replace(/\n+/g, " | ").slice(600, 2200)); return false; } await e.click(); await p.waitForTimeout(6000); await s.ruhig(10000); return true; };

const lex = []; const hoer = (s) => s.page.on("request", (r) => { if (/lexoffice|lexware/i.test(r.url())) lex.push(r.url()); });
const st = async () => (await q("select ablauf_id, stufe from zwilling_ablauf_stufe where ablauf_id like 'DL.%' order by 1")).map((x) => x.ablauf_id.split(".")[2] + "=" + x.stufe).join(" ");
const kurz = async () => (await orders()).map((o) => [o.geste.split(".").at(-1), o.stufe, o.status, o.ergebnis && (o.ergebnis.fehler || o.ergebnis.text || o.ergebnis.am || "ok")].join("/")).join(" · ");
const beide = async (s, n, sel) => { for (const b of [1440, 390]) { await s.page.setViewportSize({ width: b, height: 900 }); await s.page.waitForTimeout(1200); await s.page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await s.page.waitForTimeout(400); await bild(s, n + "-" + b); const u = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (u > 0) console.log("ÜBERBREIT", n, b, u); } await s.page.setViewportSize({ width: 1440, height: 900 }); };
const klick = async (s, sel, wort) => { const ok = await s.page.locator(sel).first().click({ timeout: 15000 }).then(() => true, (e) => String(e.message).slice(0, 120)); await s.page.waitForTimeout(3500); console.log(wort, ok); };
// 1 · der Administrator stellt am Schirm : alle vorbereiten, zwei selbst
const m = await bank.sitzung({ drole: "master", breite: 1440, planspiel: false }); hoer(m); await m.ruhig(12000); await m.geh("/tagesberichte_team"); await m.ruhig(12000); await m.page.getByText("Entscheidungen & Abläufe").first().click(); await m.page.waitForTimeout(6000); await m.ruhig(10000);
if (!(await m.page.$('[data-ablauf="lohn"]'))) { console.log("Tasten:", JSON.stringify(await m.page.evaluate(() => [...document.querySelectorAll("main button, main [role=tab], .zn button")].map((b) => b.innerText.slice(0, 40)).slice(0, 60)))); }
await m.page.locator('[data-ablauf="lohn"]').first().click({ timeout: 60000 }).catch((e) => console.log("Lohn-Zeile fehlt")); await m.page.waitForTimeout(6000);
await klick(m, '[data-geste="lohn-stufen"]', "Vorbereiten lassen :"); console.log("Stufen", await st());
await klick(m, '[data-geste="lohn-selbst"]', "Was der Zwilling darf :");
for (const n of ["Lohn freigeben", "Vorschuss abziehen"]) await klick(m, `.abn-lohn-selbst [aria-label="${n}"] [data-stufe="4"]`, n + " selbst :");
console.log("Stufen", await st()); await beide(m, "1-selbst", ".abn-lohn-selbst"); await m.zu();
await bank.zu(); process.exit(0);

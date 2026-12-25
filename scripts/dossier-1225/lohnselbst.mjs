// Z4 (25.12.2026) — LA PAIE RÉGLÉE À TOUS LES NIVEAUX, dans l'app montée (monde inventé, aucune vraie base) : l'Administrator règle, l'annonce, « Nicht machen », la fin du délai, « Rückgängig »,
//  puis la prüfung à deux : elle attend la session de la personne du Ja, et personne ne valide ses propres heures. KARTE (clés, avec vernetzung:wirkung_lohn_1217) DIST BANK_TMP : node … <images>
const { bankStarten } = await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, bauen: false }); const q = async (s, p) => (await bank.db.query(s, p)).rows;
const text = async (k) => { const r = (await q("select value from app_state where key=$1", [k]))[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
const wart = async (f, ms = 60000) => { const b = Date.now() + ms; while (Date.now() < b) { const r = await f(); if (r) return r; await new Promise((x) => setTimeout(x, 700)); } return null; };
const sa = (await text("state:sonstige_antraege")) || {}; const l = Array.isArray(sa) ? sa : sa.antraege || [];
const ma = (await q("select id, name, mitarbeiter_id from profiles where role = 'mitarbeiter' limit 1"))[0]; console.log("Person", ma, "Anträge", l.length, Array.isArray(sa));
l.push({ id: "vs-bank-1", typ: "vorschuss", maId: ma.mitarbeiter_id, name: ma.name, betrag: 200, status: "genehmigt", createdAt: "2026-11-05T08:00:00Z", abzugFaellig: "2026-11", timeline: [], grund: "Übung" });
await q("insert into app_state (key, value) values ('state:sonstige_antraege', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(Array.isArray(sa) ? l : { ...sa, antraege: l })]);
{ const sp = (await q("select value from public.app_config where key='kv_spiegel'"))[0]; for (const x of Object.keys((sp && sp.value) || {})) await q("select public.kv_spiegel_angleichen($1, true)", [x]).catch(() => {}); }
const orders = () => q("select id, geste, stufe, status, entschieden_von, entwurf, ergebnis from zwilling_auftraege where geste like 'lo.%' order by erstellt_am");
const bild = async (s, n) => { await s.page.screenshot({ path: `${process.argv[2]}/${n}.png`, fullPage: false }); };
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
// 2 · der Lohn sieht die Ankündigung ; eine stoppt er
const s = await bank.sitzung({ drole: "lohn", breite: 1440, planspiel: false }); hoer(s); await s.ruhig(12000); await auf(s);
await wart(async () => (await orders()).length >= 2, 90000); console.log("Aufträge :", await kurz());
for (let i = 0; i < 4 && !(await s.page.$('[data-geste="lohn-einspruch"]')); i += 1) { await auf(s); await s.page.waitForTimeout(4000); }
const karten = () => s.page.evaluate(() => [...document.querySelectorAll(".abn-lohn-ja[data-auftrag]")].map((x) => x.innerText.replace(/\n+/g, " | ")).join(" || "));
console.log("Karten :", await karten()); await beide(s, "2-angekuendigt", '[data-geste="lohn-einspruch"]');
const vs = (await orders()).find((o) => /vorschussAbziehen$/.test(o.geste)); await klick(s, `[data-auftrag="${vs.id}"] [data-geste="lohn-einspruch"]`, "Vorschuss « Nicht machen » :"); console.log("nach Einspruch :", await kurz()); await beide(s, "3-gestoppt", "[data-meldung]");
// 3 · die Frist ist vorbei
const frei = async () => { const f = (await text("state:lohnfreigabe")) || {}; const z = {}; for (const x of Object.values(f)) z[x.status + " von " + x.freigegebenVon] = (z[x.status + " von " + x.freigegebenVon] || 0) + 1; return JSON.stringify(z); };
console.log("Freigaben vorher", await frei());
await q("update zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where status = 'einspruch_frist' and geste like 'lo.%'"); console.log("tick", (await q("select public.vernetzung_tick() n"))[0].n);
await s.zu(); const t = await bank.sitzung({ drole: "lohn", breite: 1440, planspiel: false }); hoer(t); await t.ruhig(12000);
await wart(async () => (await orders()).some((o) => /sammelFreigeben$/.test(o.geste) && o.status === "ausgefuehrt"), 120000); console.log("nach der Frist :", await kurz(), await frei());
await auf(t); await t.page.waitForTimeout(3000); await beide(t, "4-getan", '[data-geste="lohn-zurueck"]'); await klick(t, '[data-geste="lohn-zurueck"]', "Rückgängig :"); await wart(async () => (await orders()).some((o) => o.status === "rueckgaengig"), 20000); console.log("danach :", await kurz(), await frei()); await beide(t, "5-zurueck", "[data-meldung]");
await t.zu();
// 4 · zwei Personen : die Prüfung der Büro-Stunden wartet auf die Sitzung der Person, die Ja sagte ; ihre eigenen Stunden prüft sie nie
const L = (await q("select id from profiles where email = 'p-rolle-lohn@bank.test'"))[0].id; const bu = (await text("state:buero")) || [];
const e = (id, akteur) => ({ id, maId: ma.mitarbeiter_id, datum: "2026-12-01", von: id === "b-eigen" ? "08:00" : "13:00", bis: id === "b-eigen" ? "12:00" : "17:00", stunden: 4, akteur, ts: "2026-12-01T17:00:00Z" });
await q("insert into app_state (key, value) values ('state:buero', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify([...bu, e("b-eigen", "P-Rolle-Lohn"), e("b-fremd", "Bernd Probe")])]);
for (const x of ["b-eigen", "b-fremd"]) await q("insert into zwilling_auftraege (geste, ablauf, schritt, entwurf, stufe, status, schluessel, entschieden_von, entschieden_am) values ('lo.DL.lohn.bueroStundenPruefen.bueroPruefen', 'DL.lohn.bueroStundenPruefen', 'lohn.bueroPruefen', $1, 3, 'faellig', $2, $3, now())", [JSON.stringify({ id: x, rolle: "lohn" }), "bank:" + x, L]);
const B = async () => (await text("state:buero")).filter((x) => /^b-(eigen|fremd)$/.test(x.id)).map((x) => x.id + ":" + (x.geprueft ? JSON.stringify(x.geprueft) : "offen")).join(" ") + " | " + (await q("select entwurf->>'id' i, status, ergebnis from zwilling_auftraege where schluessel like 'bank:%' order by 1")).map((x) => x.i + "=" + x.status + (x.ergebnis ? " " + JSON.stringify(x.ergebnis) : "")).join(" ");
for (const d of ["chefin", "lohn"]) { const u = await bank.sitzung({ drole: d, breite: 1440, planspiel: false }); hoer(u); await u.ruhig(12000); await u.geh("/mein_zwilling"); await wart(async () => (await q("select 1 from zwilling_auftraege where schluessel like 'bank:%' and status <> 'faellig'")).length >= 2, d === "chefin" ? 40000 : 120000); console.log("zwei Personen, offen ist", d, ":", await B()); await u.zu(); }
console.log("Lexoffice-Aufrufe :", lex.length); await bank.zu(); process.exit(0);

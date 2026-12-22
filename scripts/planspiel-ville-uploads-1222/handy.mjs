// ============================================================
//  K4 · 22.12.2026 — VOM HANDY INS BÜRO, in der montierten App : ein Mitarbeiter (390) schickt mit echten Klicks einen Tankbeleg, das Büro
//  (1440) hat das Gebäude Kraftstoff offen und fasst nichts an. Base et photo INVENTÉES. La sonnette du serveur (app_state_signal) est
//  imitée par le banc : elle part pour chaque clé que le téléphone a écrite pour de vrai ; --ohne-klingel : elle ne part pas (témoin).
//  node scripts/planspiel-ville-uploads-1222/handy.mjs --karte <tsv> [--aus <captures>] [--dist <dir>] [--ohne-klingel]
// ============================================================
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const AUS = path.resolve(arg("aus", "/tmp/planspiel-abnahme/ville-uploads")), STUMM = process.argv.includes("--ohne-klingel");
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:ville_uploads_1222"], dist: arg("dist"), bauen: !arg("dist") });
const lies = async (k) => { const v = ((await bank.db.query("select value from public.app_state where key=$1", [k])).rows[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; };
const T = (h) => new Date(Date.now() - h * 3600000).toISOString();
const ma = (await bank.db.query("select mitarbeiter_id as id from public.profiles where email='p-rolle-mitarbeiter@bank.test'")).rows[0].id;
const person = (await lies("app:stammdaten")).mitarbeiter.find((m) => String(m.id) === String(ma));
const F = await lies("state:fuelreq"), alt = F.anfragen.find((a) => a.id === "pa-kf-4");
F.anfragen.push({ ...alt, id: "vu-h1", maId: person.id, name: person.name, status: "angenommen", createdAt: T(20) }); F.transaktionen.push({ ...F.transaktionen[0], id: "vu-ht1", anfrageId: "vu-h1", gesendetAm: T(18) });
F.belege.push({ id: "vu-hb1", transaktionId: "vu-ht1", dateiId: null, belegBetrag: null, betragGesendet: 1, status: "fehlt", erinnerungsStufe: 0, createdAt: T(18) });
await bank.db.query("update public.app_state set value=$2, version=version+1 where key=$1", ["state:fuelreq", JSON.stringify(F)]);

const B = {}, [buero, handy] = await Promise.all([bank.sitzung({ drole: "chefin", breite: 1440, skala: 2 }), bank.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false, skala: 2 })]);
const kopf = () => buero.page.evaluate(() => { const e = document.querySelector("[data-ville-uploads]"); return e && { neu: (e.querySelector(".vu-neu") || {}).innerText, kopf: [...e.querySelectorAll("h2, .el-kopf p")].map((x) => x.innerText).join(" | "), schilder: [...e.querySelectorAll(".gb-schild")].map((x) => x.innerText.replace(/\s+/g, " ")) }; });
B.klick = await buero.klick("bed.kraftstoff"); await buero.page.waitForSelector("[data-ville-uploads] .gb-plan", { timeout: 15000 });
await buero.page.evaluate(() => document.querySelector("[data-ville-uploads]").scrollIntoView({ block: "start" })); await buero.page.waitForTimeout(800);
B.vorher = await kopf(); await buero.bild(path.join(AUS, "live-1-buero-vorher.png"));

const p = handy.page, tipp = async (re) => { const e = await p.evaluateHandle((r) => [...([...document.querySelectorAll(".mx-sheet")].find((x) => x.innerText.trim()) || document).querySelectorAll("button,a,[role=button]")].filter((x) => x.getBoundingClientRect().width && !x.disabled).find((x) => new RegExp(r, "i").test(x.innerText || x.getAttribute("aria-label") || "")), re); const el = e.asElement(); if (!el) return false; await el.scrollIntoViewIfNeeded(); await el.tap(); await p.waitForTimeout(700); return true; };
const sagt = async () => (await p.evaluate(() => ([...document.querySelectorAll(".mx-sheet")].find((x) => x.innerText.trim()) || document.body).innerText)).replace(/\s+/g, " ").slice(0, 500);
await p.waitForFunction(() => [...document.querySelectorAll("nav button")].some((b) => /^Tank/.test(b.innerText)), null, { timeout: 40000 }).catch(() => {}); B.tank = await tipp("^Tank"); B.tankSeite = await sagt(); await p.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => /^\s*Senden\s*$/.test(b.innerText)), null, { timeout: 15000 }).catch(() => {}); B.senden = await tipp("^\\s*Senden\\s*$"); await p.waitForSelector(".mx-sheet input[type=file]", { state: "attached", timeout: 8000 }).catch(() => {}); B.blatt = await sagt();
const foto = await (async () => { const c = await handy.ctx.newPage(); await c.setContent("<body style='margin:0;background:#fff;font:28px monospace;padding:24px'>TANKSTELLE UEBUNG<br>erfundener Beleg<br>Diesel<br>Danke</body>"); const b = await c.screenshot({ clip: { x: 0, y: 0, width: 390, height: 300 } }); await c.close(); return b; })();
const feld = await p.$(".mx-sheet input[type=file]"); B.dateifeld = !!feld;
if (feld) { await feld.setInputFiles({ name: "beleg.png", mimeType: "image/png", buffer: foto }); await p.waitForTimeout(2500);
  for (const f of await p.$$(".mx-sheet input:not([type=file]):not([type=checkbox])")) if (!(await f.inputValue())) { await f.fill(/km/i.test(await f.evaluate((e) => (e.closest("label,.mx-fld") || e.parentElement).innerText + (e.getAttribute("aria-label") || ""))) ? "12345" : "1"); }
  await handy.bild(path.join(AUS, "live-2-handy.png")); const vor = handy.schreiben.length, t0 = Date.now(); B.abgeschickt = await tipp("^\\s*Beleg senden"); if (await p.$(".mx-sheet input[type=file]")) B.nachfrage = await sagt();
  await handy.ruhig(10000); B.handyDanach = await sagt(); const keys = [...new Set(handy.schreiben.slice(vor).flatMap((x) => x.body.match(/(state:[a-z_]+|file:)/g) || []))]; B.geschrieben = keys;
  B.kanaele = STUMM ? 0 : keys.filter((k) => k.startsWith("state:")).map((k) => buero.klingel(k));
  B.angekommen = await buero.page.waitForFunction(() => /Gerade angekommen/.test((document.querySelector(".vu-neu") || {}).innerText || ""), null, { timeout: STUMM ? 8000 : 20000 }).then(() => `nach ${Math.round((Date.now() - t0) / 100) / 10} s`, () => false);
  await buero.page.waitForTimeout(600); B.nachher = await kopf(); await buero.bild(path.join(AUS, "live-3-buero-nachher.png")); }
const X = await lies("state:fuelreq"); B.beleg = X.belege.filter((b) => b.transaktionId === "vu-ht1").map((b) => ({ status: b.status, dateien: (b.dateien || [b.dateiId]).filter(Boolean).length }));
B.http4 = [...new Set([...handy.http4, ...buero.http4])].slice(0, 6); B.bueroSchreibt = buero.schreiben.filter((x) => /fuelreq/.test(x.body)).map((x) => `${x.pfad} ${x.body.slice(0, 120)}`);
console.log(JSON.stringify(B, null, 1)); await bank.zu(); process.exit(0);

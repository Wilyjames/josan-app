// ZWILLING-SMART-4 · 26.12.2026 — DREI PLÄNE : DIE LISTE DER NACHWEISE GELESEN UND NICHT GELESEN, in der gebauten App (erfundene Welt).
//  Eine Person, die ein Plan einsetzt, hat einen abgelaufenen Titel in state:qualis. 1) gelesen : « Nachweis abgelaufen » steht am Plan.
//  2) jede Lesung von state:qualis fällt (503) : jeder Plan schreibt « Nachweise nicht gelesen », unten steht der Satz dazu, und kein Plan tut, als wäre alles gut.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-ungelesen-1226.mjs --karte <CLES.tsv> --dist <dist> [--bilder d] [--breite 390]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", UNGELESEN = "Nachweise nicht gelesen";
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, an: ["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224", "zwilling:ziel_nachweise_1226"] }), db = bank.db;
const lies = async (k) => { const v = ((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; }, qAlt = (await lies("state:qualis")) || [], leute = (await lies("app:stammdaten")).mitarbeiter.filter((m) => m && m.id);
await db.query("select set_config('request.jwt.claims', '', false)"); await db.exec("set session_replication_role = replica");
await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:qualis'", [JSON.stringify([...qAlt, ...leute.map((m) => ({ id: `zn-${m.id}`, maId: m.id, name: "Titel (Übung)", fuerFunktionen: ["100", "150", "200", "300"], ablauf: "2026-12-01" }))])]); await db.exec("set session_replication_role = origin");
for (const faellt of [false, true]) {
  const m = faellt ? "nicht-gelesen" : "gelesen"; let gefallen = 0;
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1, stoerung: (pfad, methode, alles) => { const f = faellt && /state:qualis/u.test(alles) && !/client_fehler/u.test(pfad); if (f) gefallen += 1; return f; } }), p = s.page;
  try {
    await s.geh("/plan"); await s.ruhig(); await s.geh("/zwilling_regler"); await s.ruhig();
    await (await p.waitForSelector('[data-tab="vergleich"]', { timeout: 20000 })).click(); await p.waitForSelector("[data-ziel-aendern] summary", { timeout: 60000 }); await p.click("[data-ziel-aendern] summary"); await p.fill("[data-ziel-baustelle]", ORT); await p.press("[data-ziel-baustelle]", "Tab");
    await p.waitForFunction((o) => { const t = document.querySelector("[data-ziel-titel]"); return t && t.textContent.includes(o) && document.querySelector("[data-plan]") && !document.querySelector(".zp [aria-busy=true]"); }, ORT, { timeout: 90000 }); await s.ruhig(8000, 1500);
    const r = await p.evaluate(() => ({ plaene: [...document.querySelectorAll("[data-plan]")].map((a) => ({ b: a.dataset.plan, t: a.textContent.replace(/\s+/g, " ") })), satz: (document.querySelector("[data-ziel-nachweis]") || {}).textContent || "" })), mit = r.plaene.filter((q) => q.t.includes(UNGELESEN)).map((q) => q.b).join(""), alt = r.plaene.filter((q) => /mit abgelaufenem Nachweis/u.test(q.t)).map((q) => q.b).join(""), alle = r.plaene.map((q) => q.b).join("");
    if (faellt) { ok("Lesung gefallen : jeder Plan schreibt es", alle.length > 0 && mit === alle && !alt, `Pläne ${alle} · mit dem Satz ${mit || "keiner"} · ${gefallen} Lesungen gefallen`); ok("und unten steht es", /Die Liste der Nachweise ist nicht gelesen/u.test(r.satz), r.satz); }
    else { ok("gelesen : die abgelaufenen stehen an jedem Plan, « nicht gelesen » an keinem", alle.length > 0 && alt === alle && !mit, `Pläne ${alle} · abgelaufen ${alt || "keiner"}`); ok("und der Satz sagt nicht « nicht gelesen »", !!r.satz && !/nicht gelesen/u.test(r.satz), r.satz); }
    if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.locator("[data-plan]").first().evaluate((e) => e.scrollIntoView({ block: "start" })); await p.evaluate(() => scrollBy(0, -90)); await p.waitForTimeout(600); await p.screenshot({ path: path.join(arg("bilder"), `${breite}-${m}.png`) }); }
  } catch (e) { ok(m, false, e.message.slice(0, 300)); if (arg("bilder")) await p.screenshot({ path: path.join(arg("bilder"), `${breite}-${m}-fehler.png`) }).catch(() => {}); } finally { await s.zu(); }
}
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);

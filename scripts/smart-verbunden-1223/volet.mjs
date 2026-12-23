// S4-VERBUNDEN · 23.12.2026 — LE VOLET DANS L'APP MONTÉE (coque, connexion, base PGlite INVENTÉE ; aucune requête dehors).
//   BANK_TMP=<d> node scripts/smart-verbunden-1223/volet.mjs --karte <CLES-PROD.tsv> --bilder <d> [--breite 360] [--dunkel 1] [--aus 1] [--drole chefin]
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const breite = Number(arg("breite", 360)), AUS = arg("bilder", "/tmp/verbunden"), aus = arg("aus"), drole = arg("drole", "chefin"); fs.mkdirSync(AUS, { recursive: true });
let rot = 0; const ok = (n, w, m = "") => { if (!w) rot++; console.log(w ? "ok  " : "ROT ", n, m); };
const bank = await bankStarten({ karte: arg("karte"), an: aus ? [] : ["josan:zwilling_eins_1223"] });
const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page, F = []; p.on("pageerror", (e) => F.push(e.message.slice(0, 200)));
if (arg("dunkel")) await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
const name = (n) => path.join(AUS, `verbunden-${n}-${breite}${arg("dunkel") ? "-dunkel" : ""}${aus ? "-aus" : ""}.png`);
const messen = async (n, sel) => {
  await p.waitForSelector(sel, { timeout: 30000 }); await s.ruhig(8000);
  const m = await p.evaluate((q) => { const e = document.querySelector(q), r = e.getBoundingClientRect();
    return { text: e.innerText.replace(/\s+/g, " ").slice(0, 900), zeilen: e.querySelectorAll('[data-anker="verbunden-gehzu"]').length, ueber: [...e.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().right > innerWidth + 1).length, klein: [...e.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().height < 43.5).length, breit: Math.round(r.width) }; }, sel);
  ok(`${n}: kein Überlauf, Ziele ≥ 44`, !m.ueber && !m.klein, JSON.stringify(m)); await p.locator(sel).first().scrollIntoViewIfNeeded(); await p.locator(sel).first().evaluate((e) => e.scrollIntoView({ block: "start" })); await p.screenshot({ path: name(n) }); return m; };
const V = aus ? ".vb" : ".vbe";
const versuch = async (n, fn) => { try { await fn(); } catch (e) { ok(n, false, String(e.message).split("\n")[0]); await p.screenshot({ path: name(n + "-FEHLER") }).catch(() => {}); } };
await versuch("person", async () => { await s.geh("/stamm"); await s.ruhig(8000);
  const k = p.locator('button[title="Alles, was mit dieser Person verbunden ist"]').first(); await k.waitFor({ state: "attached", timeout: 30000 }); const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const ms = await k.evaluate((e, q) => new Promise((gut) => { const t = performance.now(); let lang = 0; const po = new PerformanceObserver((l) => l.getEntries().forEach((x) => { lang = Math.max(lang, x.duration); })); po.observe({ type: "longtask" }); e.click();
    const sieh = () => (document.querySelector(q + " button, " + q + " li") ? setTimeout(() => { po.disconnect(); gut({ ms: Math.round(performance.now() - t - 300), lang: Math.round(lang) }); }, 300) : performance.now() - t > 20000 ? gut({ ms: -1, lang }) : requestAnimationFrame(sieh)); sieh(); }), V);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); ok("person: brauchbar in 2 s (CPU ×4)", ms.ms >= 0 && ms.ms < 2000, JSON.stringify(ms)); await messen("person", V); });
await versuch("fahrzeug", async () => { await s.geh("/fzliste"); await s.ruhig(6000); const k = p.locator('[data-objekt="fahrzeug"] [data-anker="verbunden-oeffnen"]').first(); await k.waitFor({ timeout: 20000 }); await k.click(); await messen("fahrzeug", V); });
await versuch("monat", async () => { await s.geh("/lohnauto"); await s.ruhig(6000); const k = p.locator('[data-objekt="monat"] [data-anker="verbunden-oeffnen"]').first(); await k.waitFor({ timeout: 20000 }); await k.click(); await messen("monat", V); });
if (!aus) {
  await versuch("ln", async () => { await p.locator('[data-gruppe="ln"] button').first().click(); await p.waitForSelector('[data-such-key^="box:"]', { timeout: 20000 }); await s.ruhig(4000);
    const z = await p.locator("[data-suchziel]").first().getAttribute("data-such-key", { timeout: 4000 }).catch(() => null); ok("klick vom Monat: die LN-Karte selbst", /^box:/.test(z || ""), z);
    await p.locator(`[data-such-key="${z}"] [data-anker="verbunden-oeffnen"]`).click(); await messen("ln", V); });
  await versuch("dokument", async () => { await s.geh("/dokumente"); await s.ruhig(6000); await p.locator('[data-such-key="mitarbeiter:arvid-brachfeld"]').first().evaluate((e) => (e.querySelector("button") || e).click()); await s.ruhig(4000);
    const k = p.locator('[data-objekt="dokument"] [data-anker="verbunden-oeffnen"]').first(); await k.waitFor({ state: "attached", timeout: 15000 }); await k.evaluate((e) => e.click()); await messen("dokument", V); });
  await versuch("schicht", async () => { await s.geh("/stamm"); await s.ruhig(5000); await p.locator('button[title="Alles, was mit dieser Person verbunden ist"]').first().evaluate((e) => e.click()); await p.waitForSelector('[data-gruppe="schichten"] button', { timeout: 20000 });
    await p.locator('[data-gruppe="schichten"] button').first().click(); await s.ruhig(6000); ok("klick: der Kasten steht offen", /plan/.test(p.url()) && /kasten/.test(p.url()), p.url().replace(/^.*?\/\/[^/]+/, "")); await p.screenshot({ path: name("klick-kasten") });
    await p.getByRole("button", { name: "Schicht-Details" }).nth(2).evaluate((e) => e.click()); await p.locator('[data-anker="plan.schicht-verbunden"] button').click(); await messen("schicht", V); });
  await versuch("baustelle", async () => { await p.locator('[data-gruppe="baustelle"] button').first().click(); await p.locator('[data-objekt="baustelle"] [data-anker="verbunden-oeffnen"]').first().click({ timeout: 30000 }); await messen("baustelle", V); });
}
if (!aus) await versuch("dossier", async () => { await s.geh("/entscheidungen"); await s.ruhig(6000); await p.locator('[data-anker="entscheidungen.dossier"]').first().evaluate((e) => e.click()); await s.ruhig(4000);
  const k = p.locator('[data-objekt="dossier"] [data-anker="verbunden-oeffnen"]').first(); await k.waitFor({ state: "attached", timeout: 15000 }); await k.click(); await messen("dossier", V); });
ok("keine Fehler in der Seite", !F.length, F.slice(0, 3).join(" | "));
await s.zu(); await bank.zu(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);

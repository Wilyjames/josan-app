#!/usr/bin/env node
// ============================================================
//  K3-COCKPIT-29 · Die schreibende Kette am Schirm (Staging), Schicht « TEST-COCKPIT K29 » in KW 49.
//  Schritte (--schritt) : el-anlegen, el-sehen, el-plus, el-karte, el-fuellen, el-person, ma-sehen
//    el-anlegen    EL : Kasten « TEST-COCKPIT K29 » benennen, Montag, Tagschicht, Felder lesen
//  Nur Einträge mit Präfix TEST-COCKPIT ; nichts gelöscht, nichts Fremdes überschrieben.
//  Fotos nur lokal (--fotos).
// ============================================================
import { chromium } from "playwright";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
const FOTOS = arg("fotos", ""); const SCHRITT = arg("schritt", "el-anlegen"); const KW = arg("kw", "49");
const NAME = "TEST-COCKPIT K29";
// Der Name des Testmitarbeiters (Konto p-rolle-mitarbeiter) — nur lesend aus Staging, nie ausgegeben.
async function testMaName() {
  const sql = "select m->>'name' n from profiles p join auth.users u on u.id=p.id, app_state a, jsonb_array_elements(a.value::jsonb->'mitarbeiter') m where u.email='p-rolle-mitarbeiter@josan-test.invalid' and a.key='app:stammdaten' and m->>'id'=p.mitarbeiter_id";
  const r = await fetch("https://api.supabase.com/v1/projects/sbiwnyrmfroabvnbjslj/database/query", { method: "POST",
    headers: { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ query: sql }) });
  const j = await r.json(); if (!Array.isArray(j) || !j[0] || !j[0].n) throw new Error("Testmitarbeiter nicht gefunden"); return j[0].n;
}
const b = await chromium.launch();
const foto = async (p, n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/kette-${n}.png` }).catch(() => {}); };
const felder = (p) => p.evaluate(() => [...document.querySelectorAll("input,textarea,select,button")].filter((e) => e.offsetParent && e.closest(".kasten-edit,.wm-edit,[class*='kasten'],[class*='editor']"))
  .map((e) => `${e.tagName}[${e.getAttribute("data-anker") || ""}] ${e.placeholder ? "ph=" + e.placeholder.slice(0, 40) : ""} ${(e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 30)} ${e.value ? "v=" + String(e.value).slice(0, 25) : ""}`));
async function anmelden(rolle, w = 1280) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const p = await ctx.newPage(); await p.goto("https://josan-app-staging.josan-cockpit.workers.dev/");
  const r = await anmeldenVt2609ImFenster(p, { karte: { konto: `p-rolle-${rolle}@josan-test.invalid` }, sekunden: 90 });
  if (!r.lebt) throw new Error("Anmeldung " + rolle + ": " + r.zustand);
  await p.waitForTimeout(4000); return { ctx, p };
}
const kopf = (p) => p.evaluate(() => (document.body.innerText.match(/KW \d+ · [\d.]+-[\d.]+/) || [""])[0]);
async function zurWoche(p) {
  await p.locator("[data-anker='menue-eintrag-plan']").first().click(); await p.waitForTimeout(3000);
  for (let i = 0; i < 12 && !(await kopf(p)).startsWith("KW " + KW + " "); i++) { await p.getByRole("button", { name: /^›$|Nächste Woche/i }).first().click(); await p.waitForTimeout(1500); }
  if (!(await kopf(p)).startsWith("KW " + KW + " ")) throw new Error("KW nicht erreicht");
}
const gespeichert = async (p) => { for (let i = 0; i < 30; i++) { const w = await p.evaluate(() => /Änderung(en)? wart/.test(document.body.innerText)); if (!w) return true; await p.waitForTimeout(1000); } return false; };

try {
  if (SCHRITT === "el-anlegen") {
    const { p } = await anmelden("einsatzleiter"); await zurWoche(p);
    const stand = await p.evaluate(() => (document.body.innerText.match(/\d+\/\d+ bestätigt/) || [""])[0]);
    const ohne = p.getByText("(ohne Namen)", { exact: true });
    console.log("Stand", stand, "namenlose Kästen", await ohne.count());
    if ((await ohne.count()) !== 1) throw new Error("erwarte genau den einen namenlosen Kasten von K29");
    await ohne.first().click(); await p.waitForTimeout(2000);
    const name = p.getByPlaceholder("Baustellen-Name …");
    if ((await name.inputValue()) !== "") throw new Error("Name schon gesetzt");
    await name.fill(NAME); await name.press("Tab"); await p.waitForTimeout(1500);
    await p.getByRole("button", { name: "Mo", exact: true }).last().click(); await p.waitForTimeout(1500);
    await p.getByRole("button", { name: "+ Tag", exact: true }).last().click().catch(async () => { await p.getByText("+ Tag", { exact: true }).last().click(); });
    await p.waitForTimeout(2500);
    console.log("gespeichert", await gespeichert(p));
    await foto(p, "1-el-angelegt");
    console.log((await felder(p)).join("\n"));
  }
  if (SCHRITT === "el-sehen") {
    const { p } = await anmelden("einsatzleiter"); await zurWoche(p);
    const k = p.getByText(NAME, { exact: false }).first();
    console.log("Kasten da", await k.count()); await k.click().catch(() => {}); await p.waitForTimeout(2500);
    await foto(p, "0-el-sehen");
    const kn = await p.evaluate(() => [...document.querySelectorAll("button,input")].filter((e) => e.offsetParent && !e.closest("#side-nav,.side-nav"))
      .map((e) => `${e.tagName}[${e.getAttribute("data-anker") || ""}] ${(e.innerText || e.placeholder || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30)}${e.value ? " v=" + String(e.value).slice(0, 20) : ""}`));
    console.log(kn.join("\n"));
  }
  if (SCHRITT === "el-plus") {
    const { p } = await anmelden("einsatzleiter"); await zurWoche(p);
    await p.getByText(NAME, { exact: false }).first().scrollIntoViewIfNeeded().catch(() => {});
    const tag = p.locator("[data-anker='wochenplan.zwilling-tag']").first();
    const plus = tag.locator("xpath=following::button[normalize-space(.)='＋'][1]");
    console.log("plus", await plus.count()); await plus.click(); await p.waitForTimeout(2500);
    await foto(p, "2-el-plus");
    const neu = await p.evaluate(() => { const d = document.querySelector("[role='dialog'],.modal,.sheet,.popover,.bottom-sheet") || document.body;
      return [...d.querySelectorAll("button,input,select,textarea")].filter((e) => e.offsetParent && !e.closest("#side-nav,.side-nav"))
      .map((e) => `${e.tagName}[${e.getAttribute("data-anker") || ""}] ${(e.innerText || e.placeholder || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)}`).slice(0, 80); });
    console.log(neu.join("\n"));
  }
  if (SCHRITT === "el-karte") {
    const { p } = await anmelden("einsatzleiter"); await zurWoche(p);
    await p.getByText("ohne Uhrzeit", { exact: true }).first().click(); await p.waitForTimeout(2500);
    await p.mouse.wheel(0, 600); await p.waitForTimeout(800);
    await foto(p, "3-el-karte");
    const neu = await p.evaluate(() => [...document.querySelectorAll("button,input,select,textarea")].filter((e) => e.offsetParent && !e.closest("#side-nav,.side-nav") && e.getBoundingClientRect().top > 300)
      .map((e) => `${e.tagName}[${e.getAttribute("data-anker") || ""}] ${(e.innerText || e.placeholder || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)}${e.value ? " v=" + String(e.value).slice(0, 20) : ""}`).slice(0, 90));
    console.log(neu.join("\n"));
  }
  if (SCHRITT === "el-fuellen") {
    const { p } = await anmelden("einsatzleiter"); await zurWoche(p);
    await p.getByText("ohne Uhrzeit", { exact: true }).first().click(); await p.waitForTimeout(2500);
    const uhr = p.getByPlaceholder("07:00-15:00").first();
    if ((await uhr.inputValue()) === "") { await uhr.fill("07:00-15:30"); await uhr.press("Tab"); await p.waitForTimeout(1500); }
    const tp = p.getByPlaceholder("Treffpunkt").first();
    if ((await tp.inputValue()) === "") { await tp.fill("TEST-COCKPIT Treffpunkt Nord"); await tp.press("Tab"); await p.waitForTimeout(1500); }
    await p.getByRole("button", { name: "+ Mitarbeiter", exact: true }).first().click(); await p.waitForTimeout(2000);
    console.log("gespeichert", await gespeichert(p));
    await foto(p, "4-el-fuellen");
    const neu = await p.evaluate(() => [...document.querySelectorAll("button,input,select,textarea")].filter((e) => e.offsetParent && !e.closest("#side-nav,.side-nav") && e.getBoundingClientRect().top > 250)
      .map((e) => `${e.tagName}[${e.getAttribute("data-anker") || ""}] ${(e.innerText || e.placeholder || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)}${e.value ? " v=" + String(e.value).slice(0, 20) : ""}`).slice(0, 60));
    console.log(neu.join("\n"));
  }
  if (SCHRITT === "el-person") {
    const ma = await testMaName();
    const { p } = await anmelden("einsatzleiter"); await zurWoche(p);
    await p.getByText("07:00-15:30", { exact: false }).first().click().catch(async () => { await p.getByText("ohne Uhrzeit", { exact: true }).first().click(); });
    await p.waitForTimeout(2500);
    const tp = p.locator("[data-anker='kasten-treffpunkt']").first();
    if ((await tp.inputValue()) === "") { await tp.click(); await tp.pressSequentially("TEST-COCKPIT Treffpunkt Nord", { delay: 30 }); await tp.press("Enter"); await p.waitForTimeout(2000); }
    if (!(await p.locator("[data-anker='k2-funktion']").count())) { await p.getByRole("button", { name: "+ Mitarbeiter", exact: true }).first().click(); await p.waitForTimeout(2000); }
    const fn = p.locator("[data-anker='k2-funktion']").first();
    const opts = await fn.evaluate((s) => [...s.options].map((o) => o.value + "=" + o.text));
    const helfer = opts.find((o) => /Helfer/i.test(o)) || opts[1];
    await fn.selectOption(helfer.split("=")[0]); await p.waitForTimeout(1200);
    const nf = p.locator("[data-anker='k2-gemeldet-feld']").first();
    if ((await nf.inputValue()) !== ma) { await nf.click(); await nf.fill(""); await nf.pressSequentially(ma, { delay: 150 }); await p.waitForTimeout(2000);
      const vor = p.locator("[role='option'],[role='listbox'] *,.vorschlag,.dropdown-item,.ac-item,datalist option").filter({ hasText: ma });
      console.log("Vorschläge", await vor.count());
      if (await vor.count()) await vor.first().click().catch(() => {});
      await p.waitForTimeout(1500); await p.locator("[data-anker='kasten-ansprechpartner']").first().click(); await p.waitForTimeout(4000); }
    console.log("Funktion", helfer.split("=")[1], "Treffpunkt", await tp.inputValue(), "Name gesetzt", (await nf.inputValue()) === ma);
    console.log("gespeichert", await gespeichert(p));
    await foto(p, "5-el-person");
  }
  if (SCHRITT === "ma-sehen") {
    const { p } = await anmelden("mitarbeiter", 390);
    await p.locator("[data-anker='ma-tab-plan']").first().click(); await p.waitForTimeout(3000);
    const txt = () => p.evaluate(() => document.body.innerText);
    for (let i = 0; i < 8 && !(await txt()).includes(NAME); i++) {
      const w = p.getByRole("button", { name: /›|Nächste|weiter/i }).and(p.locator(":enabled")).first(); if (!(await w.count())) break; await w.click({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(1500); }
    const t = await txt(); const i = t.indexOf(NAME);
    console.log("gefunden", i >= 0, i >= 0 ? t.slice(Math.max(0, i - 120), i + 300).replace(/\n/g, " | ").replace(/[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+(?= \|)/g, "<NAME>") : "");
    await p.getByText(NAME).first().scrollIntoViewIfNeeded().catch(() => {}); await foto(p, "6-ma-sehen");
    const kn = await p.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.offsetParent).map((e) => `[${e.getAttribute("data-anker") || ""}] ${(e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30)}`));
    console.log(kn.filter((k) => /bestät|ablehn|kann nicht|‹|›/i.test(k)).join("\n"));
  }
} finally { await b.close(); }

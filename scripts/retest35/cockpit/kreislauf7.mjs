#!/usr/bin/env node
// ============================================================
//  RETEST 3.5 · Teil B · Kreislauf 7 « Cockpit & Schreiben ohne Geste ».
//  Gegen Staging (NUR https://josan-app-staging.josan-cockpit.workers.dev).
//  Rollen master, chefin, teamleiter, projektmanager, einsatzleiter.
//    · Cockpit « HEUTE IM EINSATZ » fluchtet (1280 / 1700 / 390), helles Thema
//    · Rentabilität öffnen = 0 Schreibversuche ; erste Geste ≤ 1 glocke_senden
//    · Geo-Cache ≤ 1 Versuch je Schlüssel
//    · Rundgang aller Menüs ohne pageerror / 42501
//  Netz nur als Zählung (Methode, Pfad, Status, Schlüssel) — keine Header,
//  keine Cookies, keine Tokens. Das Passwort liest allein die Porte
//  (anmeldenVt2609ImFenster → JOSAN_V10_KAMPAGNE_PASSWORT) ; die Anmeldung
//  wird nie fotografiert.
//    node scripts/retest35/cockpit/kreislauf7.mjs <dossier> [--rollen a,b]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { createHash } from "node:crypto";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";
import { istLeseRpc, istLeseFunktion } from "../../../src/lib/leseAufrufe.js";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const args = process.argv.slice(2);
const DIR = args.find((a) => !a.startsWith("--")) || "docs/AUTOPILOT/RETEST35/cockpit";
const ROLLEN = (args.includes("--rollen") ? args[args.indexOf("--rollen") + 1] : "master,chefin,teamleiter,projektmanager,einsatzleiter").split(",");
fs.mkdirSync(DIR, { recursive: true });
const NAV = "nav.side-nav button, nav.side-nav a";
const ZIEL_VERSION = "491b1039";

function istSchreib(pfad, m, body) {
  if (pfad.startsWith("/rest/v1/rpc/")) return !istLeseRpc(pfad.slice(13));
  if (pfad.startsWith("/rest/v1/")) return m !== "GET" && m !== "HEAD";
  if (pfad.startsWith("/functions/v1/")) return !["GET", "HEAD", "OPTIONS"].includes(m) && !istLeseFunktion(pfad.slice(14), body);
  return false;
}
function schluessel(u, body) {
  let k = u.searchParams.get("key") || "";
  if (!k && body) { try { const j = JSON.parse(body); const o = Array.isArray(j) ? j[0] : j; k = (o && (o.key || o.p_key || o.schluessel)) || ""; } catch { /* kein JSON */ } }
  return String(k).replace(/^eq\./, "").slice(0, 80);
}
const anon = (k) => k.replace(/^(geo|route|geoadr):.*/, "$1:*");

async function rolle(browser, drole) {
  const out = { rolle: drole, schritte: [] };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();
  const netz = []; const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message || e).slice(0, 160)));
  page.on("response", async (r) => {
    const req = r.request(); let u; try { u = new URL(req.url()); } catch { return; }
    if (!/supabase\.co$/.test(u.hostname)) return;
    if (u.pathname.startsWith("/auth/v1/")) return;          // Porte der Sitzung : nie mitgeschnitten
    const m = req.method(); const body = req.postData() || "";
    const e = { t: Date.now(), m, p: u.pathname.slice(0, 80), st: r.status(), k: anon(schluessel(u, body)), w: istSchreib(u.pathname, m, body), geo: /^(geo|route|geoadr):/.test(schluessel(u, body)) };
    if (e.geo) e.gk = createHash("sha256").update(schluessel(u, body)).digest("hex").slice(0, 8);
    if (r.status() >= 400) { try { const tx = await r.text(); if (/42501/.test(tx)) e.c42501 = true; } catch { /* Körper weg */ } }
    netz.push(e);
  });
  await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
  let a = await anmeldenVt2609ImFenster(page, { karte: { konto: `p-rolle-${drole}@josan-test.invalid` }, sekunden: 45 });
  // master bootet am längsten (230 Menüknöpfe) : erst auf die Seitenleiste warten, dann erst neu laden.
  if (!a.lebt && a.zustand !== "anmeldeformular") { const t0 = Date.now(); while (Date.now() - t0 < 150000) { if (await page.evaluate((s) => document.querySelectorAll(s).length > 0 && !document.querySelector("input[type=password]"), NAV)) { a = { lebt: true, zustand: "seitenleiste", grund: `Seitenleiste nach ${Math.round((Date.now() - t0) / 1000)} s Nachwarten` }; break; } await page.waitForTimeout(2000); } }
  if (!a.lebt) { await page.reload({ waitUntil: "domcontentloaded" }); a = await anmeldenVt2609ImFenster(page, { karte: { konto: `p-rolle-${drole}@josan-test.invalid` }, sekunden: 60 }); }
  out.anmeldung = { lebt: a.lebt, zustand: a.zustand, grund: a.grund };
  if (!a.lebt) { await ctx.close(); return out; }
  await page.waitForTimeout(4000);
  // Version : die App, der Inhalt, die Kopfzeile
  out.version = await page.evaluate((v) => { const t = document.body.innerText; const m = t.match(/[Vv]ersion[^\n]{0,40}|Build[^\n]{0,40}/); return { ziel_im_text: t.includes(v), zeile: m ? m[0] : null }; }, ZIEL_VERSION);
  const ruhig = async (ms = 2500, max = 8) => { let n = -1; for (let i = 0; i < max && n !== netz.length; i++) { n = netz.length; await page.waitForTimeout(ms); } };
  const klick = (re) => page.evaluate(({ sel, src }) => { const r = new RegExp(src, "i"); const el = [...document.querySelectorAll(sel)].find((x) => r.test((x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0])); if (el) { el.click(); return true; } return false; }, { sel: NAV, src: re.source });
  await ruhig();

  // ① Cockpit « HEUTE IM EINSATZ »
  for (const breite of [1280, 1700, 390]) {
    await page.setViewportSize({ width: breite, height: 900 });
    const da = await klick(/^Cockpit$/);
    await page.waitForTimeout(2500);
    const m = await page.evaluate(() => {
      const sec = [...document.querySelectorAll(".cock-cols .sec")].find((s) => /HEUTE IM EINSATZ/.test(s.innerText));
      if (!sec) return null;
      const rows = [...sec.querySelectorAll(".drow")];
      const rel = (r, el) => { if (!el) return null; const a = r.getBoundingClientRect(), b = el.getBoundingClientRect(); return { l: Math.round(b.left - a.left), r: Math.round(b.right - a.left) }; };
      return rows.map((r) => { const name = r.children[1]; const lh = parseFloat(getComputedStyle(name).lineHeight) || 20;
        const mk = [...r.querySelectorAll(".heute-marken > *")].map((el) => el.getBoundingClientRect()).filter((b) => b.width > 0);
        return { name: rel(r, name), name_zeilen: Math.round(name.getBoundingClientRect().height / lh), fn: rel(r, r.querySelector(".tagfn")), bst: rel(r, r.querySelector(".fns")),
          marken_r: mk.length ? Math.round(Math.max(...mk.map((b) => b.right)) - r.getBoundingClientRect().left) : null, h: Math.round(r.getBoundingClientRect().height), w: Math.round(r.getBoundingClientRect().width) }; });
    });
    const gleich = (v) => { v = v.filter((x) => x != null); return v.length < 2 || Math.max(...v) - Math.min(...v) <= 1; };
    const pruef = m ? { zeilen: m.length, name_x: gleich(m.map((z) => z.name && z.name.l)), fn_x: gleich(m.map((z) => z.fn && z.fn.l)), bst_x: gleich(m.map((z) => z.bst && z.bst.l)),
      marken_rechts: gleich(m.map((z) => z.marken_r)), name_eine_zeile: m.every((z) => z.name_zeilen <= 1), hoehe_gleich: gleich(m.map((z) => z.h)),
      kein_ueberlauf: m.every((z) => [z.name, z.fn, z.bst].every((x) => !x || x.r <= z.w + 1)) } : null;
    const ok = !!pruef && Object.entries(pruef).every(([k, v]) => k === "zeilen" || v === true);
    const shot = `${drole}_cockpit_heute_${breite}.png`;
    const sec = page.locator(".cock-cols .sec").filter({ hasText: "HEUTE IM EINSATZ" }).first();
    if (m) await sec.screenshot({ path: path.join(DIR, shot) }).catch(() => page.screenshot({ path: path.join(DIR, shot) }));
    else await page.screenshot({ path: path.join(DIR, shot) });
    out.schritte.push({ schritt: `Cockpit HEUTE ${breite}`, ok: m ? ok : null, menue: da, pruef, shot: m ? shot : shot + " (Abschnitt fehlt)" });
  }
  await page.setViewportSize({ width: 1280, height: 900 });

  // ② Rentabilität öffnen = 0 Schreibversuche ; erste Geste ≤ 1 Glocke
  { const n0 = netz.length;
    const da = await klick(/^Rentabilit/);
    await ruhig(3000);
    const offen = netz.slice(n0).filter((x) => x.w);
    const shot = `${drole}_rentab_offen.png`; await page.screenshot({ path: path.join(DIR, shot) });
    out.schritte.push({ schritt: "Rentabilität öffnen", ok: da ? offen.length === 0 : null, menue: da, schreib: offen.map((x) => `${x.st} ${x.m} ${x.p}${x.k ? "[" + x.k + "]" : ""}`), shot });
    if (da) {
      const n1 = netz.length;
      const box = await page.evaluate(() => { const el = document.querySelector("main h1, main h2, .content h1, .content h2, main"); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left + 10, y: b.top + 8 }; });
      if (box) await page.mouse.click(box.x, box.y); else await page.keyboard.press("Shift");
      await ruhig(3000);
      const neu = netz.slice(n1).filter((x) => x.w);
      const glocken = neu.filter((x) => /glocke_senden/.test(x.p)).length;
      out.schritte.push({ schritt: "Rentabilität erste Geste", ok: glocken <= 1 && neu.every((x) => /glocke_senden/.test(x.p)), glocken, schreib: neu.map((x) => `${x.st} ${x.m} ${x.p}${x.k ? "[" + x.k + "]" : ""}`) });
    } }

  // ③ Rundgang aller Menüs
  { const punkte = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0]).filter((t, i, a) => t && !/abmelden|logout/i.test(t) && a.indexOf(t) === i), NAV);
    const f0 = fehler.length; const n0 = netz.length; const je = [];
    for (const t of punkte) { const nA = netz.length; const fA = fehler.length;
      await page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (el) el.click(); }, { sel: NAV, t });
      await page.waitForTimeout(400); await ruhig(1200, 3);
      const w = netz.slice(nA).filter((x) => x.w); const c = netz.slice(nA).filter((x) => x.c42501);
      if (w.length || c.length || fehler.length > fA) je.push({ ansicht: t, schreib: w.map((x) => `${x.st} ${x.m} ${x.p}${x.k ? "[" + x.k + "]" : ""}`), c42501: c.map((x) => `${x.st} ${x.m} ${x.p}`), pageerror: fehler.slice(fA) });
    }
    const shot = `${drole}_rundgang_ende.png`; await page.screenshot({ path: path.join(DIR, shot) });
    const c42501 = netz.slice(n0).filter((x) => x.c42501).length;
    out.schritte.push({ schritt: "Rundgang aller Menüs", ok: fehler.length === f0 && c42501 === 0, menuepunkte: punkte.length, pageerror: fehler.length - f0, c42501, auffaellig: je, shot }); }

  // ④ Geo-Cache ≤ 1 Versuch je Schlüssel (ganze Sitzung ; Schlüssel nur als Kurz-Hash)
  { const je = {}; for (const x of netz) if (x.w && x.geo) je[x.gk] = (je[x.gk] || 0) + 1;
    const max = Math.max(0, ...Object.values(je));
    out.schritte.push({ schritt: "Geo-Cache", ok: max <= 1, versuche: Object.values(je).reduce((a, n) => a + n, 0), schluessel: Object.keys(je).length, max_je_schluessel: max }); }
  out.pageerror_gesamt = fehler.slice(0, 10);
  out.netz = { anfragen: netz.length, schreib: netz.filter((x) => x.w).length, c42501: netz.filter((x) => x.c42501).length };
  await ctx.close();
  return out;
}

const browser = await chromium.launch();
const ergebnis = [];
for (const r of ROLLEN) { try { const e = await rolle(browser, r); ergebnis.push(e); console.log(JSON.stringify({ rolle: r, anmeldung: e.anmeldung, version: e.version, schritte: (e.schritte || []).map((s) => ({ s: s.schritt, ok: s.ok })) })); }
  catch (e) { ergebnis.push({ rolle: r, fehler: String(e.message).slice(0, 200) }); console.log(r, "FEHLER", String(e.message).slice(0, 200)); } }
await browser.close();
fs.writeFileSync(path.join(DIR, "kreislauf7.json"), JSON.stringify(ergebnis, null, 1));

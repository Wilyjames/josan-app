#!/usr/bin/env node
// ============================================================
//  K4-DUPLIKAT-KOLLISION · 29.10.2026 — ZWEI GERÄTE DUPLIZIEREN DENSELBEN
//  KASTEN, AUF STAGING (Teil b). Gegenstück zur PGlite-Bank
//  src/__tests__/k4/duplikat-zwei-geraete-pglite.test.js (Teil a).
//
//  Zwei Browser-Kontexte (Playwright, Chromium) = zwei Geräte, zwei
//  VT2609-Testkonten. Beide öffnen dieselbe VT2609-Woche, klicken auf
//  „Duplizieren“ am selben VT2609-Testkasten und bestätigen im selben
//  Augenblick (innerhalb der Entprellung von 400 ms). Erwartet : genau EINE
//  neue Kopie, und das andere Gerät liest „Es wurde nichts dupliziert“.
//
//  WIRD VOM DEPLOY-AGENTEN GESTARTET, nie von der Bank. Schreibt nur
//  VT2609-Testdaten (eine Kopie des genannten VT2609-Kastens).
//
//    K4_ZIEL_REF=sbiwnyrmfroabvnbjslj \
//    K4_KONTO_A_EMAIL=… K4_KONTO_A_PASSWORT=… K4_KONTO_B_EMAIL=… K4_KONTO_B_PASSWORT=… \
//    K4_WOCHE=… K4_KASTEN=VT2609… [K4_STAGING_URL=…] \
//      node scripts/k4/duplikat-zwei-geraete-staging.mjs
//
//  K4_WOCHE   : Text der Woche im Wochenwähler (Teilstring genügt).
//  K4_KASTEN  : Titel des Testkastens, MUSS mit „VT2609“ beginnen.
//  Konten     : MÜSSEN VT2609-Testkonten sein (E-Mail enthält „vt2609“).
//  K4_STAGING_URL (sonst JOSAN_STAGING_URL, sonst die Staging-Adresse).
//  K4_SANDKASTEN=1 nur in der Bank (Chromium ohne Namensauflösung).
//
//  AUSGANG :
//    0  Sicherung hält : 1 Kopie, sichtbare Absage auf dem anderen Gerät.
//    1  Konten oder Testangaben fehlen / sind keine VT2609-Daten (vor jedem Netz).
//    2  Ziel-Ref ist nicht Staging (Prod-Ref oder jede andere) — vor jedem
//       Netzaufruf (K4_ZIEL_REF), und erneut vor JEDER Anfrage der Browser
//       und vor jedem eigenen Schreib-Klick (beobachtete Ref).
//    3  Sicherung KAPUTT : zwei Kopien, oder keine sichtbare Absage.
//    4  Bank kaputt : Anmeldung, Woche oder Kasten nicht gefunden.
//  Muster : scripts/staging-konten.mjs (Konten aus der Umgebung, Exit 1),
//  scripts/r355/lohn-buero-e2e.mjs (Schritt-Tabelle, Abbruch).
//  Passwörter werden nie ausgegeben.
// ============================================================
import process from "node:process";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
const STAGING_APP = "https://josan-app-staging.josan-cockpit.workers.dev";
const ABSAGE = /nichts dupliziert/i;

const env = process.env;
const txt = (v) => String(v == null ? "" : v).trim();

// ---------- 1. DIE ZIEL-REF, VOR ALLEM ANDEREN (kein Netz) ----------
export function refPruefen(ref) {
  const r = txt(ref);
  if (r === PRODUKTION) return { exit: 2, grund: "Ziel-Ref ist die PRODUKTION — abgebrochen, nichts gelesen, nichts geschrieben." };
  if (r !== STAGING) return { exit: 2, grund: "Ziel-Ref ist nicht Staging (sbiwnyrmfroabvnbjslj) — abgebrochen, nichts gelesen, nichts geschrieben." };
  return null;
}
const halt = refPruefen(env.K4_ZIEL_REF);
if (halt) { console.error(halt.grund); process.exit(halt.exit); }

// ---------- 2. KONTEN UND TESTANGABEN AUS DER UMGEBUNG (kein Netz) ----------
const KONTEN = [
  { name: "A", email: txt(env.K4_KONTO_A_EMAIL), passwort: env.K4_KONTO_A_PASSWORT || "" },
  { name: "B", email: txt(env.K4_KONTO_B_EMAIL), passwort: env.K4_KONTO_B_PASSWORT || "" },
];
const WOCHE = txt(env.K4_WOCHE);
const KASTEN = txt(env.K4_KASTEN);
if (KONTEN.some((k) => !k.email || !k.passwort) || !WOCHE || !KASTEN) {
  console.error("K4_KONTO_A_EMAIL, K4_KONTO_A_PASSWORT, K4_KONTO_B_EMAIL, K4_KONTO_B_PASSWORT, K4_WOCHE und K4_KASTEN müssen gesetzt sein.");
  process.exit(1);
}
if (KONTEN.some((k) => !/vt2609/i.test(k.email)) || KONTEN[0].email === KONTEN[1].email) {
  console.error("Nur zwei verschiedene VT2609-Testkonten (E-Mail enthält „vt2609“).");
  process.exit(1);
}
if (!/^VT2609/.test(KASTEN)) {
  console.error("K4_KASTEN muss ein VT2609-Testkasten sein (Titel beginnt mit „VT2609“).");
  process.exit(1);
}
const APP = txt(env.K4_STAGING_URL || env.JOSAN_STAGING_URL || STAGING_APP).replace(/\/+$/, "");
const APP_ORIGIN = new URL(APP).origin;

const { chromium } = await import("playwright");

// ---------- 3. DIE WACHE VOR JEDER ANFRAGE ----------
const gesehen = new Set();   // beobachtete Supabase-Refs
function zielWache(url, methode) {
  let u; try { u = new URL(url); } catch { return "Adresse unlesbar"; }
  const m = u.hostname.match(/^([a-z0-9]{20})\.supabase\.co$/i);
  if (m) { gesehen.add(m[1].toLowerCase()); return refPruefen(m[1].toLowerCase()) ? `Anfrage an Ref ${m[1].slice(0, 4)}… (nicht Staging)` : null; }
  if (/supabase\.(co|in)$/i.test(u.hostname)) return "Supabase-Adresse ohne lesbare Ref";
  // Ein schreibender Aufruf an eine dritte Adresse (eigene Domäne vor der Basis) : nicht erlaubt.
  if (!["GET", "HEAD", "OPTIONS"].includes(methode) && u.origin !== APP_ORIGIN) return `schreibender Aufruf an ${u.hostname}`;
  return null;
}
function vorSchreiben(was) {
  // Vor jedem eigenen Schreib-Klick : die App hat bis hier NUR mit Staging gesprochen.
  const refs = [...gesehen];
  if (refs.length !== 1 || refs[0] !== STAGING) {
    console.error(`Vor „${was}“ : beobachtete Ref(s) ${refs.map((r) => r.slice(0, 4) + "…").join(", ") || "keine"} — nur Staging erlaubt. Abgebrochen.`);
    process.exit(2);
  }
}

const tabelle = [];
const schritt = (nr, was, ok, beleg) => { tabelle.push({ nr, was, ok: !!ok }); console.log(`${ok ? "GRÜN" : "ROT "} · ${nr} · ${was} · ${String(beleg || "").replace(/\s+/g, " ").slice(0, 240)}`); };
const bankKaputt = async (browser, was) => { console.error("Bank kaputt :", was); await browser.close().catch(() => {}); process.exit(4); };

async function geraet(browser, konto) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.route("**/*", (route) => {
    const r = route.request();
    const nein = zielWache(r.url(), r.method());
    if (nein) { console.error(`Gerät ${konto.name} : ${nein} — abgebrochen (Exit 2).`); route.abort().catch(() => {}); process.exit(2); }
    return route.continue();
  });
  // Auch der Echtzeit-Kanal (WebSocket) geht nur an Staging.
  await ctx.routeWebSocket(/.*/, (ws) => {
    const nein = zielWache(ws.url().replace(/^ws/, "http"), "GET");
    if (nein) { console.error(`Gerät ${konto.name} : WebSocket ${nein} — abgebrochen (Exit 2).`); process.exit(2); }
    ws.connectToServer();
  });
  const page = await ctx.newPage();
  const toasts = [];
  await page.exposeFunction("__k4Toast", (typ, text) => { toasts.push([typ, text]); });
  await page.addInitScript(() => {
    new MutationObserver(() => {
      for (const t of document.querySelectorAll("[data-testid=toast]:not([data-k4])")) { t.setAttribute("data-k4", "1"); window.__k4Toast(t.getAttribute("data-typ") || "", t.textContent || ""); }
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", konto.passwort);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  return { ctx, page, toasts, name: konto.name };
}

// Die Kästen mit dem Testtitel : Index (data-id) je Karte mit genau einem Duplizieren-Knopf.
const kaestenMitTitel = (page) => page.evaluate((titel) => {
  const out = [];
  for (const k of document.querySelectorAll("[data-anker='kasten.duplizieren']")) {
    let karte = k;
    while (karte.parentElement && karte.parentElement.querySelectorAll("[data-anker='kasten.duplizieren']").length === 1) karte = karte.parentElement;
    if ((karte.textContent || "").includes(titel)) out.push(Number(k.getAttribute("data-id")));
  }
  return out;
}, KASTEN);

async function wocheOeffnen(D) {
  const plan = D.page.locator("[data-view='plan']").first();
  await plan.waitFor({ timeout: 60000 });
  await plan.click();
  await D.page.locator("[aria-label='Woche wählen']").first().click();
  await D.page.locator("[role=option]", { hasText: WOCHE }).first().click();
  await D.page.waitForTimeout(2500);
}

// K4_SANDKASTEN=1 : nur für die Bank (src/__tests__/k4/duplikat-staging-skript.test.js) —
// Chromium löst keinen Namen außer 127.0.0.1 auf ; was der Wache entkäme, käme nirgends an.
const startArgs = { args: env.K4_SANDKASTEN === "1" ? ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"] : [] };
const browser = await chromium.launch(startArgs).catch(() => chromium.launch({ ...startArgs, executablePath: "/opt/pw-browsers/chromium" }));   // Muster r355/buero-satz-neuladen
try {
  const A = await geraet(browser, KONTEN[0]);
  const B = await geraet(browser, KONTEN[1]);
  for (const D of [A, B]) await wocheOeffnen(D).catch(() => bankKaputt(browser, `Gerät ${D.name} : Woche nicht geöffnet`));
  const vorA = await kaestenMitTitel(A.page);
  const vorB = await kaestenMitTitel(B.page);
  schritt(1, "beide Geräte sehen den Testkasten gleich oft", vorA.length > 0 && vorA.length === vorB.length, `A ${vorA.length} · B ${vorB.length}`);
  if (!vorA.length || vorA.length !== vorB.length) await bankKaputt(browser, "Testkasten nicht (gleich) sichtbar");
  const bi = vorA[0];

  // Beide klicken „Duplizieren“, beide Fragen stehen offen …
  for (const D of [A, B]) {
    vorSchreiben(`Duplizieren öffnen (Gerät ${D.name})`);
    await D.page.locator(`[data-anker='kasten.duplizieren'][data-id='${bi}']`).first().click();
    await D.page.locator(".frage-bg .btn-prim").first().waitFor({ timeout: 30000 });
  }
  // … und beide bestätigen im selben Augenblick.
  vorSchreiben("Duplizieren bestätigen (beide Geräte)");
  await Promise.all([A, B].map((D) => D.page.locator(".frage-bg .btn-prim").first().click()));
  await A.page.waitForTimeout(6000);

  // Wahrheit des Servers : beide neu laden und zählen.
  for (const D of [A, B]) { await D.page.reload({ waitUntil: "domcontentloaded" }); await wocheOeffnen(D).catch(() => bankKaputt(browser, `Gerät ${D.name} : Woche nach dem Neuladen nicht geöffnet`)); }
  const nachA = await kaestenMitTitel(A.page);
  const nachB = await kaestenMitTitel(B.page);
  const neu = nachA.length - vorA.length;
  const absageA = A.toasts.some(([, t]) => ABSAGE.test(t));
  const absageB = B.toasts.some(([, t]) => ABSAGE.test(t));
  schritt(2, "genau EINE neue Kopie (beide Geräte nach dem Neuladen)", neu === 1 && nachA.length === nachB.length, `vorher ${vorA.length} · nachher A ${nachA.length} · B ${nachB.length}`);
  schritt(3, "genau ein Gerät liest „nichts dupliziert“", absageA !== absageB, `A ${absageA ? "Absage" : "keine Absage"} · B ${absageB ? "Absage" : "keine Absage"}`);
  const rot = tabelle.filter((z) => !z.ok);
  console.log(rot.length ? `SICHERUNG KAPUTT : ${rot.map((z) => z.nr).join(", ")} rot` : "SICHERUNG HÄLT : 1 Kopie, sichtbare Absage auf dem anderen Gerät");
  await browser.close();
  process.exit(rot.length ? 3 : 0);
} catch (e) {
  await bankKaputt(browser, String((e && e.message) || e).slice(0, 200));
}

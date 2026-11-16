#!/usr/bin/env node
// ============================================================
//  RETEST 3.5.5 · RETEST-355-5 · Handy-Fußleiste (28.10.2026)
//
//  Koordinator #33 6479556219 : « letzte Zeile voll über der Fußleiste » für Bestätigungen und die übrigen
//  Tafeln. Inhaber #33 6479588650 : nicht lang, kein zusätzlicher Puffer. Gemessen wird je Rolle × Viewport
//  (390x844, 360x800, 414x896) × Tafel mit Fußleiste, bis ans Listenende gescrollt :
//    (1) erreicht  = elementFromPoint an Mitte und beiden unteren Ecken der letzten Zeile trifft die Zeile,
//                    nicht .mobbar / .maapp>.tabbar, nicht den J-Knopf (.jd-knopf) und kein anderes fest stehendes Element;
//    (2) Abstand   = Unterkante letzte Zeile → Oberkante Fußleiste am Scrollende ≤ 8 px (nur bei scrollender Seite).
//  Desktop (1280x900) : eine Stichprobe ; dort gibt es keine Fußleiste, geprüft wird nur, dass keine .mobbar steht.
//  Telefon-Emulation : isMobile + hasTouch. Nur lesen/scrollen, nichts angelegt, nichts geändert.
//
//    RETEST355_ZIEL=lokal|staging  (Standard lokal)      lokal = vite + PGlite-Double, Demo-Welten, kein Netz
//    JOSAN_V10_KAMPAGNE_PASSWORT   nur Staging, nur gelesen, nie ausgegeben
//    node scripts/retest355/handy/handy-fussleiste.mjs [--rollen mitarbeiter,teamleiter,qm,einsatzleiter,lohn,master]
//                                                      [--vp 390x844,360x800,414x896] [--nur <Tafelname>] [--dump <dir>]
//  Ausgang 0 = alles grün ; 1 = ROT ; 2 = Bank/Anmeldung kaputt.
//  Staging : NUR VT2609-Testkonten. Screenshots (--dump) nur im lokalen Lauf (erfundene Daten).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ZIEL = (process.env.RETEST355_ZIEL || "lokal").toLowerCase();
const LOKAL = ZIEL !== "staging";
const VP = arg("vp", "390x844,360x800,414x896").split(",").map((x) => x.split("x").map(Number));
const ROLLEN = arg("rollen", "mitarbeiter,teamleiter,qm,einsatzleiter,lohn,master").split(",");
const NUR = arg("nur", "");
const DUMP = LOKAL ? arg("dump", "") : "";
const STAGING = (process.env.RETEST354_URL || process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const KONTO = (r) => `p-rolle-${r}@josan-test.invalid`;
const PHONE_MAX = 620;
const GRENZE = 8;

// Tafeln mit ihrem Schalter/Reiter (Menü-id = data-view). Alles weitere, was die Rolle im Menü hat, wird zusätzlich gemessen.
const SCHALTER = {
  unbest: [{ name: "Bestätigungen (KW)", reiter: null }, { name: "Bestätigungen (Nur unbestätigte zeigen)", reiter: "Nur unbestätigte zeigen" }],
  plan: [{ name: "Wochenplan" }],
  durchfuehrung: [{ name: "Durchführung" }, { name: "Zeiterfassung (Durchführung › Zeit)", reiter: "df-volet-zeit" }],
  lohnmonat: [{ name: "Lohn-Monat" }, { name: "Zeiterfassung (Lohn-Monat › Zeit)", reiter: "lm-volet-zeit" }],
  abwesenheiten: [{ name: "Abwesenheiten" }, { name: "Zeiterfassung (Abwesenheiten › Zeit)", reiter: "abw-volet-zeit" }],
  lohnauto: [{ name: "Lohn › Büro", reiter: "Büro" }],
  msgs: [{ name: "Postfach/Chat (Mitteilungen)" }],
  postfach: [{ name: "Baustellen-Postfach" }],
  fzpostfach: [{ name: "Fahrzeugpostfach" }],
  fuel: [{ name: "Kraftstoff" }],
  lohn: [{ name: "Lohn" }],
  stamm: [{ name: "Stammdaten" }, { name: "Stammdaten › Funktionen", bereich: "[data-anker='stammdaten.funktionen']" }],
  dokumente: [{ name: "Dokumente & Befähigungen (Papierkorb)" }],
  unterkunft: [{ name: "Unterkunft" }], ln: [{ name: "Leistungsnachweise" }], projekte: [{ name: "Projekte & Nachträge" }],
};
const MA_TABS = [{ name: "MA › Heute", reiter: "ma-tab-heute" }, { name: "MA › Plan", reiter: "ma-tab-plan" }, { name: "MA › Stunden", reiter: "ma-tab-stunden" }, { name: "MA › Chat", reiter: "ma-tab-chat" }];

// ---------- im Browser : misst, was das Auge über der Fußleiste sieht (übernommen aus EXT-24 design.scroll-ueberall-2, 486253912,
// ergänzt um den J-Knopf und die Zeile selbst an Mitte/Ecken ; EXT-24 28.10.2026 : sticky im Fluss = Inhalt, Entscheid B) ----------
function messen(grenze) {
  // EXT-24, 28.10.2026 (Leitstand-Entscheid B zu RETEST-355-5 Punkt 1) : ein sticky-Element, das am Scrollende an seinem
  // natuerlichen Platz im Fluss steht (z. B. die Aktionsleiste .ze-unten der Zeiterfassung), ist Inhalt der Liste und
  // verdeckt nichts ; es zaehlt nicht mehr als « fest ». Verschoben klebende sticky-Elemente und position:fixed zaehlen weiter.
  // Dafuer zusaetzlich zugesichert (unten) : die Leiste ueberdeckt die letzte Karte nicht, die Fussleiste ueberdeckt die Leiste nicht.
  const imFluss = (a) => { const vor = a.getBoundingClientRect().top; const alt = a.style.position; a.style.position = "static"; const nat = a.getBoundingClientRect().top; a.style.position = alt; return Math.abs(vor - nat) < 1; };
  const fest = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === "fixed" || (p === "sticky" && !imFluss(a))) return true; } return false; };
  const leiste = [...document.querySelectorAll(".mobbar,.maapp>.tabbar")].find((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom >= innerHeight - 2 && getComputedStyle(e).position === "fixed"; });
  if (!leiste) return { fehlt: "keine Fußleiste" };
  const oben = leiste.getBoundingClientRect().top;
  const wurzel = document.querySelector(".macontent") || document.querySelector(".content");
  if (!wurzel) return { fehlt: "kein Inhalt" };
  const flaeche = (h) => h === wurzel || !wurzel.contains(h) || h.matches(".mobbar-platz");
  let zeile = null;
  for (let y = oben - 1; y > oben - 400 && !zeile; y -= 2) for (const fx of [0.15, 0.5, 0.85]) {
    const h = document.elementFromPoint(innerWidth * fx, y);
    if (h && !flaeche(h) && !fest(h)) { zeile = h; break; }
  }
  if (!zeile) return { fehlt: "kein Inhalt über der Leiste" };
  let kasten = zeile;
  for (let a = zeile.parentElement; a && a !== wurzel; a = a.parentElement) { if (Math.abs(a.getBoundingClientRect().bottom - kasten.getBoundingClientRect().bottom) < 2) kasten = a; }
  const r = kasten.getBoundingClientRect();
  let rand = 0; for (let a = kasten; a && a !== wurzel; a = a.parentElement) rand = Math.max(rand, parseFloat(getComputedStyle(a).marginBottom) || 0);
  const beschr = (h) => h.tagName.toLowerCase() + "." + String(h.className).trim().split(/\s+/).slice(0, 2).join(".");
  const yu = Math.min(r.bottom, oben) - 3;
  const verdeckt = [];
  for (const x of [r.left + r.width / 2, r.left + 6, r.right - 6]) {
    const h = document.elementFromPoint(Math.max(1, Math.min(innerWidth - 1, x)), Math.max(1, yu));
    if (!h) continue;
    if (h.closest(".jd-knopf")) verdeckt.push("J-Knopf");
    else if (leiste.contains(h) || h === leiste) { if (r.bottom > oben + 1) verdeckt.push("Fußleiste"); }
    else if (fest(h)) verdeckt.push(beschr(h));
  }
  if (r.bottom > oben + 1) verdeckt.push(`Fußleiste (${Math.round(r.bottom - oben)} px darunter)`);
  // J-Knopf, der über dem Kasten schwebt (Rechteck-Schnitt), auch wenn die Punkte ihn knapp verfehlen
  for (const j of document.querySelectorAll(".jd-knopf")) {
    const q = j.getBoundingClientRect(); const cs = getComputedStyle(j);
    if (q.width > 0 && cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0" && q.left < r.right && q.right > r.left && q.top < Math.min(r.bottom, oben) && q.bottom > Math.min(r.bottom, oben) - 24) verdeckt.push("J-Knopf (Rechteck)");
  }
  // Leisten im Fluss (sticky an ihrem Platz) nahe der Fussleiste : letzte Karte darueber voll sichtbar, Leiste selbst frei
  // nur unten klebende Leisten (bottom gesetzt) ; oben/links klebende Tabellenkoepfe und -spalten sind keine Leiste (EXT-24 28.10.2026)
  for (const s of [...wurzel.querySelectorAll("*")].filter((a) => { const c = getComputedStyle(a); return c.position === "sticky" && c.bottom !== "auto"; })) {
    const q = s.getBoundingClientRect();
    if (q.height === 0 || q.bottom < oben - 400 || q.top > oben || !imFluss(s)) continue;
    if (q.bottom > oben + 1) verdeckt.push(`Fußleiste über Leiste ${beschr(s)} (${Math.round(q.bottom - oben)} px)`);
    for (const x of [q.left + q.width / 2, q.left + 6, q.right - 6]) { const h = document.elementFromPoint(x, Math.min(q.bottom, oben) - 3); if (h && !s.contains(h)) verdeckt.push(`Leiste ${beschr(s)} verdeckt von ${h.closest(".jd-knopf") ? "J-Knopf" : beschr(h)}`); }
    let karte = null;
    for (let y = q.top - 1; y > q.top - 300 && !karte; y -= 2) { const h = document.elementFromPoint(innerWidth / 2, y); if (h && !flaeche(h) && !h.contains(s) && !fest(h)) karte = h; }
    if (!karte) continue;
    for (let a = karte.parentElement; a && a !== wurzel && !a.contains(s); a = a.parentElement) { if (Math.abs(a.getBoundingClientRect().bottom - karte.getBoundingClientRect().bottom) < 2) karte = a; }
    const k = karte.getBoundingClientRect();
    if (k.bottom > q.top + 1) verdeckt.push(`Leiste ${beschr(s)} über letzter Karte ${beschr(karte)} (${Math.round(k.bottom - q.top)} px)`);
    for (const x of [k.left + k.width / 2, k.left + 6, k.right - 6]) { const h = document.elementFromPoint(x, Math.min(k.bottom, q.top) - 3); if (h && !karte.contains(h)) verdeckt.push(`letzte Karte ${beschr(karte)} verdeckt von ${beschr(h)}`); }
  }
  const scrollt = document.scrollingElement.scrollHeight > innerHeight + 2;
  return { name: beschr(kasten), abstand: Math.round(oben - Math.min(r.bottom, oben) - rand), scrollt, verdeckt: [...new Set(verdeckt)],
    amEnde: Math.ceil(scrollY + innerHeight) >= document.scrollingElement.scrollHeight - 4, grenze };
}

const amEnde = (page) => page.evaluate(() => Math.ceil(window.scrollY + innerHeight) >= document.scrollingElement.scrollHeight - 4);
const stand = (page) => page.evaluate(() => window.scrollY + [...document.querySelectorAll("*")].reduce((s, e) => s + (e.scrollTop || 0), 0));

/** Dreht in Rucken, solange sich etwas bewegt (Notbremse n) ; Finger-Geste per Mausrad genügt für die Ende-Messung. */
async function ansEnde(page, vp) {
  for (let durchgang = 0; durchgang < 6 && !(await amEnde(page)); durchgang++) {
    await page.mouse.move(durchgang % 2 ? 8 : Math.round(vp.width / 2), Math.round(vp.height / 3));
    let vorher = -1; let still = 0;
    for (let k = 0; k < 3000 && still < 3; k++) {
      await page.mouse.wheel(0, 500);
      await page.waitForTimeout(160);
      const j = await stand(page); still = Math.abs(j - vorher) < 1 ? still + 1 : 0; vorher = j;
    }
  }
  await page.waitForTimeout(250);
}

// EXT-24, 28.10.2026 (Leitstand) : gemessen wird erst an der bereiten Ansicht - kein sichtbares Lade-Skelett (.skel-*) mehr im
// Inhalt. Unter Last stand « Ansicht diagnose » (360) beim Messen noch als Skelett da und wuchs danach. Gleicher Grenzwert ;
// bleibt das Skelett 30 s stehen, ist das ROT (Ansicht laedt nicht), nicht « nicht messbar ».
const bereit = (page) => page.waitForFunction(() => ![...document.querySelectorAll(".content [class*='skel-'],.macontent [class*='skel-']")].some((e) => e.getBoundingClientRect().height > 0), null, { timeout: 30000 }).then(() => true).catch(() => false);

async function tafelMessen(page, ruhig, vp, z) {
  const ok = z.ansicht
    ? await page.waitForFunction((id) => { const b = document.querySelector(`[data-view="${id}"],[data-anker="menue-eintrag-${id}"]`); if (b) b.click(); return !!b; }, z.ansicht, { timeout: 15000 }).then(() => true).catch(() => false)
    : true;
  if (!ok) return { nicht: `Menüeintrag « ${z.ansicht} » fehlt` };
  await ruhig(1500);
  if (z.reiter) {
    const hat = await page.waitForFunction((t) => { const b = document.querySelector(`[data-anker="${t}"]`) || [...document.querySelectorAll("button,label,input[type=checkbox]")].find((x) => (x.innerText || x.getAttribute("aria-label") || "").replace(/^[^\wÄÖÜäöü]+/, "").trim() === t); if (b) { b.click(); return true; } return false; }, z.reiter, { timeout: 12000 }).then(() => true).catch(() => false);
    if (!hat) return { nicht: `Reiter/Schalter « ${z.reiter} » nicht vorhanden in dieser Welt` };
    await ruhig(900);
  }
  await bereit(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  // EXT-24, 28.10.2026 (Entscheid B) : unterwegs (oben, eine Rad-Raste) darf keine klebende Leiste unter der Fussleiste stecken
  // (486253912 : .aktionen-unten klebte mit bottom:0 hinter der .mobbar).
  await page.mouse.move(Math.round(vp.width / 2), Math.round(vp.height / 3)); await page.mouse.wheel(0, 300); await page.waitForTimeout(400);
  const unterwegs = await page.evaluate(() => {
    const leiste = [...document.querySelectorAll(".mobbar,.maapp>.tabbar")].find((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom >= innerHeight - 2 && getComputedStyle(e).position === "fixed"; });
    const wurzel = document.querySelector(".macontent") || document.querySelector(".content");
    if (!leiste || !wurzel) return [];
    const oben = leiste.getBoundingClientRect().top; const aus = [];
    for (const s of wurzel.querySelectorAll("*")) {
      const cs = getComputedStyle(s); if (cs.position !== "sticky" || cs.bottom === "auto") continue;
      const q = s.getBoundingClientRect(); if (q.height === 0 || q.top > innerHeight || q.bottom < oben - 200) continue;
      const h = document.elementFromPoint(q.left + q.width / 2, Math.min(q.bottom, innerHeight) - 3);
      if (q.bottom > oben + 1 || (h && !s.contains(h))) aus.push(`klebende Leiste ${s.tagName.toLowerCase()}.${String(s.className).trim().split(/\s+/).slice(0, 2).join(".")} unter der Fußleiste (${Math.round(q.bottom - oben)} px)`);
    }
    return aus;
  });
  await ansEnde(page, vp);
  const geladen = await bereit(page);
  await ansEnde(page, vp);
  const m = await page.evaluate(messen, GRENZE);
  if (m.fehlt) return { nicht: m.fehlt };
  const rot = [...unterwegs];
  if (!geladen) rot.push("Ansicht lädt nicht (Lade-Skelett nach 30 s noch sichtbar)");
  if (m.verdeckt.length) rot.push(`letzte Zeile ${m.name} verdeckt von ${m.verdeckt.join(", ")}`);
  if (!m.amEnde) rot.push(`Scrollende nicht erreicht (${m.name})`);
  if (m.scrollt && m.abstand > GRENZE) rot.push(`Abstand ${m.abstand} px über der Fußleiste (höchstens ${GRENZE})`);
  if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); await page.screenshot({ path: path.join(DUMP, `${z.name.replace(/[^a-z0-9]/gi, "_")}-${vp.width}.png`) }).catch(() => {}); }
  return { rot, abstand: m.abstand, scrollt: m.scrollt, kasten: m.name };
}

// ---------- Sitzungen ----------
const telefonOpt = (vp) => vp.width <= PHONE_MAX ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {};
const bericht = []; let code = 0;
function zeile(rolle, vp, z, e) {
  const k = `${vp.width}x${vp.height}`;
  if (e.nicht) { bericht.push(`—    ${rolle} ${k} ${z.name} : NICHT MESSBAR (${e.nicht})`); return; }
  bericht.push(`${e.rot.length ? "ROT " : "grün"} ${rolle} ${k} ${z.name} : Abstand ${e.scrollt ? e.abstand + " px" : "— (Seite scrollt nicht)"}, Kasten ${e.kasten}` + e.rot.map((b) => "\n       · " + b).join(""));
  if (e.rot.length) code = Math.max(code, 1);
}

async function chromeStarten(lokalHost) {
  const CHROME = process.env.CHROME_PATH || "/opt/pw-browsers/chromium";
  return chromium.launch({ ...(fs.existsSync(CHROME) ? { executablePath: CHROME } : {}), args: ["--no-sandbox", ...(lokalHost ? [`--host-resolver-rules=MAP ${lokalHost} 127.0.0.1`] : [])] });
}

/** Alle Menüeinträge, die die Rolle sieht (data-view), in fester Reihenfolge der Tafeln oben, Rest danach. */
const ansichten = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("[data-view]")].map((b) => b.dataset.view))]);
function tafelnVon(ids) {
  const aus = [];
  for (const id of ids) for (const s of SCHALTER[id] || [{ name: `Ansicht ${id}` }]) aus.push({ ...s, ansicht: id });
  return aus.filter((z) => !NUR || z.name.includes(NUR));
}

async function lokalLauf() {
  const { viteStarten } = await import("../../r354/_harness.mjs");
  const { HOST } = await import("../../r354/_harness.mjs");
  const vite = await viteStarten();
  const browser = await chromeStarten(HOST);
  try {
    for (const vp0 of [...VP, [1280, 900]]) {
      const vp = { width: vp0[0], height: vp0[1] };
      // Dispo-Demo-Welt (Administrator) = alle Tafeln der Dispo-Rollen ; MA-Demo-Welt für die Fußleiste des Mitarbeiters
      for (const welt of ["dispo", "ma"]) {
        if (welt === "ma" && vp.width > PHONE_MAX) continue;
        const ctx = await browser.newContext({ viewport: vp, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...telefonOpt(vp) });
        await ctx.route("**/*", (r) => (r.request().url().startsWith(`http://${HOST}:${vite.port}`) ? r.continue() : r.abort()));
        const page = await ctx.newPage();
        const ruhig = async (ms = 1500) => { await page.waitForTimeout(ms); };
        if (welt === "dispo") {
          await page.goto(`http://${HOST}:${vite.port}/?dev=dispo`, { waitUntil: "domcontentloaded" });
          await page.getByText("Administrator", { exact: true }).click({ timeout: 120000 });
          await page.waitForSelector("[data-view]", { state: "attached", timeout: 120000 });
          await page.waitForTimeout(2500);
          await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
          const ids = await ansichten(page);
          if (vp.width > PHONE_MAX) { // Desktop-Stichprobe : keine Fußleiste, nichts verändert
            const n = await page.evaluate(() => [...document.querySelectorAll(".mobbar")].filter((e) => e.getBoundingClientRect().height > 0).length);
            bericht.push(`${n ? "ROT " : "grün"} lokal ${vp.width}x${vp.height} Desktop unverändert : ${n} sichtbare .mobbar`); if (n) code = Math.max(code, 1);
            await ctx.close(); continue;
          }
          for (const z of tafelnVon(ids)) zeile("lokal-dispo", vp, z, await tafelMessen(page, ruhig, vp, z));
        } else {
          await page.goto(`http://${HOST}:${vite.port}/?dev=ma&mid=sverre-morgental`, { waitUntil: "domcontentloaded" });
          if (!(await page.waitForSelector("[data-anker^='ma-tab-']", { state: "attached", timeout: 120000 }).catch(() => null))) { bericht.push(`BANK ${vp.width}x${vp.height} MA-Ansicht erscheint nicht`); code = 2; await ctx.close(); continue; }
          await page.waitForTimeout(2500);
          for (const z of MA_TABS.filter((t) => !NUR || t.name.includes(NUR))) zeile("lokal-ma", vp, z, await tafelMessen(page, ruhig, vp, z));
        }
        await ctx.close();
      }
    }
  } finally { await browser.close().catch(() => {}); vite.beenden(); }
}

async function stagingLauf() {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
  const browser = await chromeStarten(null);
  try {
    for (const rolle of ROLLEN) for (const vp0 of [...VP, [1280, 900]]) {
      const vp = { width: vp0[0], height: vp0[1] };
      let ctx; let page; let r = { lebt: false };
      for (let v = 0; v < 3 && !r.lebt; v++) {
        if (ctx) await ctx.close().catch(() => {});
        ctx = await browser.newContext({ viewport: vp, colorScheme: "light", locale: "de-DE", serviceWorkers: "block", ...telefonOpt(vp) });
        page = await ctx.newPage();
        try { await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO(rolle) }, sekunden: 90 }); }
        catch (e) { r = { lebt: false, zustand: "fehler", grund: String(e.message).split("\n")[0] }; }
      }
      if (!r.lebt) { bericht.push(`BANK ${rolle} ${vp.width}x${vp.height} : Anmeldung nicht offen (${r.zustand})`); code = 2; await ctx.close(); continue; }
      await page.waitForTimeout(3000);
      await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
      const ruhig = async (ms = 1500) => { await page.waitForTimeout(ms); };
      if (vp.width > PHONE_MAX) {
        const n = await page.evaluate(() => [...document.querySelectorAll(".mobbar")].filter((e) => e.getBoundingClientRect().height > 0).length);
        bericht.push(`${n ? "ROT " : "grün"} ${rolle} ${vp.width}x${vp.height} Desktop unverändert : ${n} sichtbare .mobbar`); if (n) code = Math.max(code, 1);
        await ctx.close(); continue;
      }
      const ma = await page.evaluate(() => !!document.querySelector("[data-anker^='ma-tab-']"));
      const tafeln = ma ? MA_TABS.filter((t) => !NUR || t.name.includes(NUR)) : tafelnVon(await ansichten(page));
      if (!tafeln.length) { bericht.push(`BANK ${rolle} ${vp.width}x${vp.height} : keine Menüeinträge`); code = Math.max(code, 2); }
      for (const z of tafeln) zeile(rolle, vp, z, await tafelMessen(page, ruhig, vp, z));
      await ctx.close();
    }
  } finally { await browser.close().catch(() => {}); }
}

try {
  if (LOKAL) await lokalLauf(); else await stagingLauf();
  console.log(bericht.join("\n"));
  const rot = bericht.filter((b) => b.startsWith("ROT ")).length, gruen = bericht.filter((b) => b.startsWith("grün")).length;
  console.log(`${code === 0 ? "OK" : code === 1 ? "ROT" : "BANK KAPUTT"} — handy-fussleiste (${ZIEL}) : grün ${gruen} / rot ${rot}`);
} catch (e) { console.log(bericht.join("\n")); console.error("BANK KAPUTT :", (e && e.stack) || e); code = 2; }
process.exit(code);

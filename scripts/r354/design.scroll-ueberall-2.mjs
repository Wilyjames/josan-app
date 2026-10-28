#!/usr/bin/env node
// ============================================================
//  R3.5.4 · EXT-24 · design.scroll-ueberall-2 (28.10.2026) — SCROLLEN ÜBERALL, TEIL 2.
//
//  Inhaber 28.10 (~15:00Z) : « ajoute la possibilité de scroller dans tous
//  les nouveaux écrans ajoutés ». Teil 1 (EXT-22, design.scroll-ueberall) :
//  Rechte-Seite und Stammdaten. Teil 2 (hier) : Büro-Personal (EXT-15),
//  Papierkorb (EXT-21), Zeiterfassung Soll/Ist (EXT-20), Postfach/Chat
//  (EXT-04) und die übrigen in R3.4/3.5 neuen Tafeln.
//
//  Gemessen wird wie ein Mensch : die Maus steht ÜBER einer begrenzten Liste
//  (jeder Scroll-Container im Inhalt), das Mausrad dreht nach unten. Grün,
//  wenn (1) das Seitenende erreicht wird, egal über welcher Liste die Maus
//  steht, und (2) der letzte Eintrag der Tafel sichtbar wird. Rot, wenn das
//  Rad an einer Liste hängen bleibt (overscroll-behavior:contain) oder ein
//  Container abschneidet (overflow:hidden ohne scrollbaren Vorfahren).
//  Viewports : 1280x800, 1920x1080, 768x1024, 390x844.
//
//  Die App läuft unter `npx vite` ; Supabase beantwortet das PostgREST-Double
//  (scripts/r33/boot-bank/pgrest.mjs) gegen PGlite mit ALLEN Migrationen.
//  Alles andere wird abgebrochen : nichts verlässt die Maschine.
//
//    node scripts/r354/design.scroll-ueberall-2.mjs [--dump <dir>] [--vp 1280x800,...] [--nur <Ziel>]
//  Ausgang 0 = grün ; 1 = Befund (rot) ; 2 = Bank kaputt.
//  DONNÉES INVENTÉES. Kein echtes Konto, kein Netz.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, viteStarten, anmelden, telefon, HOST } from "./_harness.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DUMP = arg("dump", "");
const VP = arg("vp", "1280x800,1920x1080,768x1024,390x844,360x800,414x896").split(",").map((x) => x.split("x").map(Number));

const MASTER = { id: "00000000-0000-4000-8000-000003540002", email: "master@r354.test", role: "disposition", drole: "master", maId: null };
const ma = [];
for (let i = 1; i <= 45; i++) ma.push({ id: "m-" + i, name: `Muster ${String(i).padStart(2, "0")}`, tel: "0151-" + i, funktionen: ["300"],
  ...(i > 15 ? { einsatzbereich: "buero", bueroFunktion: "Büro" } : {}) });
const papierkorb = [];
for (let i = 1; i <= 40; i++) papierkorb.push(`insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, quelle, grund)
  values ('dokumente', 'state:dokumente', 'd-${i}', '{"id":"d-${i}","name":"Dokument ${i}"}', '{"id":"d-${i}","name":"Dokument ${i}"}', 'loeschgeste', 'Grund ${i}');`);
const WERTE = { "app:stammdaten": { mitarbeiter: ma, baustellen: [{ id: "bs1", name: "Nord" }] } };

// Ziel : Menüeintrag [> Reiter (data-anker oder Knopftext)] ; letzter = Selektor des letzten Eintrags der Tafel (wo die Welt ihn füllt).
const ZIELE = [
  { name: "Büro-Personal (Lohn › Büro)", nav: "Lohn", reiter: "Büro", letzter: "[data-anker='lohn.buero-personal'] tbody tr:last-child" },
  { name: "Papierkorb (Dokumente & Befähigungen)", nav: "Dokumente & Befähigungen", letzter: "[data-testid=papierkorb-zeile]:last-child", wurzel: "[data-testid=papierkorb]" },
  { name: "Zeiterfassung (Lohn-Monat › Zeit)", nav: "Lohn-Monat", reiter: "lm-volet-zeit" },
  { name: "Zeiterfassung (Durchführung › Zeit)", nav: "Durchführung", reiter: "df-volet-zeit", optional: "der Reiter erscheint erst mit einer geplanten Woche" },
  { name: "Zeiterfassung (Abwesenheiten › Zeit)", nav: "Abwesenheiten", reiter: "abw-volet-zeit" },
  { name: "Postfach/Chat (Mitteilungen)", nav: "Mitteilungen", letzter: ".msgs-list > :last-child" },
  { name: "Fahrzeugpostfach", nav: "Fahrzeugpostfach" },
  { name: "Kraftstoff", nav: "Kraftstoff" },
  { name: "Unterkunft", nav: "Unterkunft" },
  { name: "Leistungsnachweise", nav: "Leistungsnachweise" },
  { name: "Projekte & Nachträge", nav: "Projekte & Nachträge" },
  // 3.5.5 (Koordinator #20, Befund RETEST-354b #19) : Stammdaten › Funktionen, die lange Funktionsliste mit
  // einer Wahlliste « Von Hand zuordnen » je Zeile — bei 390 hielt das Rad über der Wahlliste.
  { name: "Stammdaten › Funktionen", nav: "Stammdaten", bereich: "[data-anker='stammdaten.funktionen']", hoechstens: 6,
    letzter: "[data-anker='funktionsliste.liste'] > :last-child",
    // Entscheid A (Koordinator #33 6479014714, 28.10.2026) : am Telefon (bis 620 px) keine Liste in der Liste —
    // die Funktionsliste ist dort KEINE eigene Scrollfläche, die Seite scrollt ; die Wahllisten bleiben begrenzt.
    keineScrollflaeche: { bis: 620, sel: "[data-anker='funktionsliste.liste']" } },
];
// Zweiter Durchgang : die Demo-Welt der App (?dev=dispo, Profil Administrator, Daten im Speicher) — dort
// gibt es geplante Wochen : Planungsassistent (.pa2-koerper), Zeiterfassung in der Durchführung,
// das Baustellen-Postfach (EXT-04 PF2) und volle Listen auf den übrigen Tafeln.
const DEMO_ZIELE = [
  { name: "Planungsassistent (Wochenplan)", menue: "plan" },
  { name: "Zeiterfassung (Durchführung › Zeit)", menue: "durchfuehrung", reiter: "df-volet-zeit" },
  { name: "Zeiterfassung (Lohn-Monat › Zeit)", menue: "lohnmonat", reiter: "lm-volet-zeit" },
  { name: "Zeiterfassung (Abwesenheiten › Zeit)", menue: "abwesenheiten", reiter: "abw-volet-zeit" },
  { name: "Büro-Personal (Lohn › Büro)", menue: "lohnauto", reiter: "Büro" },
  { name: "Papierkorb (Dokumente & Befähigungen)", menue: "dokumente" },
  { name: "Postfach/Chat (Mitteilungen)", menue: "msgs", letzter: ".msgs-list > :last-child" },
  { name: "Baustellen-Postfach", menue: "postfach" },
  { name: "Fahrzeugpostfach", menue: "fzpostfach" },
  { name: "Kraftstoff", menue: "fuel" },
  { name: "Unterkunft", menue: "unterkunft" },
  { name: "Leistungsnachweise", menue: "ln" },
  { name: "Projekte & Nachträge", menue: "projekte" },
  // 3.5.5 : Tafeln mit Fußleiste am Telefon (Koordinator #33 6479556219)
  { name: "Bestätigungen (nur unbestätigte)", menue: "unbest", reiter: "Nur unbestätigte zeigen", optional: "kein Schalter « Nur unbestätigte zeigen »" },
  { name: "Lohnabrechnungen", menue: "lohn" },
  { name: "Stammdaten › Funktionen", menue: "stamm", bereich: "[data-anker='stammdaten.funktionen']", hoechstens: 6 },
];
// MA-Ansicht (?dev=ma) : der Plan des Mitarbeiters und seine übrigen Reiter, am Telefon.
const MA_ZIELE = [
  { name: "MA › Heute", reiter: "ma-tab-heute" }, { name: "MA › Plan", reiter: "ma-tab-plan" },
  { name: "MA › Stunden", reiter: "ma-tab-stunden" }, { name: "MA › Chat", reiter: "ma-tab-chat" },
];
const nurDiese = (z) => !arg("nur", "") || z.name.includes(arg("nur", ""));

// Das Double kennt keine JSON-Pfade im select (« vorlage:daten->>vorlage ») : die Liste des Papierkorbs
// liest die Bank selbst aus PGlite, in der Form, die PostgREST liefert. Es geht hier um das Layout, nicht um RLS
// (die prüft die EXT-21-Bank).
async function papierkorbLesen({ method, url }) {
  if (method !== "GET" || !/\/rest\/v1\/papierkorb\?/.test(url)) return null;
  const r = await db.query(`select id, domaene, eintrag_id, daten->>'vorlage' as vorlage, daten->>'akte' as akte, entfernt_am, rolle, grund, quelle, wiederhergestellt_am
    from public.papierkorb order by entfernt_am desc limit 200`);
  return { status: 200, body: JSON.stringify(r.rows) };
}

/** Im Browser : alle Scroll-Container des Inhalts (ohne Seitenleiste, Eingabefelder). */
function container(bereich) {
  const aus = [];
  const wurzel = (bereich && document.querySelector(bereich)) || document.body;
  // jede scrollende Box der Seite wird beobachtet (die Bewegung zählt, wo immer die Maus gerade steht)
  for (const el of document.querySelectorAll("body *")) { const oy = getComputedStyle(el).overflowY; if (oy === "auto" || oy === "scroll") el.dataset.r354s = "1"; }
  const sel = (el) => el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (el.dataset.anker ? `[${el.dataset.anker}]` : "");
  let i = 0;
  for (const el of wurzel.querySelectorAll("*")) {
    if (el.closest(".side,.nbell-panel,.mobbar,[aria-hidden=true]") || /^(TEXTAREA|SELECT|INPUT)$/.test(el.tagName)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || el.clientHeight < 90) continue;
    const oy = cs.overflowY;
    const scrollt = oy === "auto" || oy === "scroll";
    const schneidet = (oy === "hidden" || oy === "clip") && el.scrollHeight - el.clientHeight > 8;
    if (!scrollt && !schneidet) continue;
    el.dataset.r354 = String(i);
    aus.push({ i: i++, sel: sel(el), sh: el.scrollHeight, ch: el.clientHeight, oy, ob: cs.overscrollBehaviorY, schneidet });
  }
  return aus;
}

// Die Maus nie über eine fest stehende Leiste am unteren Rand (Telefon : .mobbar, die Reiterleiste) —
// dort dreht kein Mensch am Rad über dem Inhalt ; der untere freie Rand der Seite :
const UNTEN = `(() => { let u = innerHeight - 40; for (const e of document.querySelectorAll("body *")) { const q = getComputedStyle(e);
  if (q.position !== "fixed" || q.display === "none") continue; const r = e.getBoundingClientRect();
  if (r.height > 0 && r.width > innerWidth / 2 && r.bottom >= innerHeight - 2 && r.top > innerHeight / 2) u = Math.min(u, r.top - 20); } return u; })()`;

async function zumAnfang(page) {
  await page.evaluate(() => { window.scrollTo(0, 0); for (const el of document.querySelectorAll("[data-r354],[data-r354s]")) el.scrollTop = 0; });
  await page.waitForTimeout(60);
}
// 28.10.2026 (3.5.5, RETEST-354b #19 Fußnote 1) : keine feste Rundengrenze mehr. 60 Rucke reichten für
// innere Listen bis ~73 000 px nicht (Papierkorb, Lohn-Monat › Zeit mit Produktionsdaten) und meldeten
// falsches ROT. Gedreht wird, solange sich etwas bewegt ; n ist nur noch die Notbremse. Die Zusicherung
// bleibt : ROT, wenn die Seite vor ihrem Ende STEHT.
async function rad(page, x, y, n = 3000) {
  // Ein Mensch dreht in Rucken : zwischen zwei Rucken 220 ms Ruhe, damit Chromium die Geste nicht an der
  // inneren Liste festhält (wheel latching) — an ihrem Ende muss das Rad die Seite weiterdrehen
  // (overscroll-behavior:auto) ; contain hält auch dann fest. « Steht » = drei Prüfungen ohne Bewegung.
  await page.mouse.move(x, y);
  const stand = () => page.evaluate(() => window.scrollY + [...document.querySelectorAll("[data-r354],[data-r354s]")].reduce((s, e) => s + e.scrollTop, 0));
  let vorher = -1; let still = 0;
  for (let k = 0; k < n && still < 3; k++) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(220);
    const jetzt = await stand();
    still = Math.abs(jetzt - vorher) < 1 ? still + 1 : 0; vorher = jetzt;
  }
  await page.waitForTimeout(300);
}
const amEnde = (page) => page.evaluate(() => Math.ceil(window.scrollY + innerHeight) >= document.scrollingElement.scrollHeight - 4);

// 3.5.5 (Inhaber, Prod 3.5.4.1, Handy, Koordinator #33 6479556219 / 6479588650, 28.10.2026) : am Telefon
// gilt das Ende erst als erreicht, wenn die LETZTE ZEILE frei über der Fußleiste liegt — elementFromPoint an
// Mitte und unteren Ecken trifft die Zeile, nicht die Fußleiste (.mobbar) und nicht den J-Knopf — und der
// Abstand von ihrer Unterkante bis zur Oberkante der Fußleiste ist am Scrollende höchstens 8 px (kein Puffer).
function telefonEnde() {
  // sichtbar = nicht in einem Vorfahren mit overflow abgeschnitten, nicht in einem zugeklappten details
  const frei = (e, r) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
    if (a.tagName === "DETAILS" && !a.open && !(e.closest("summary"))) return false;
    const oy = getComputedStyle(a).overflowY; if (oy === "visible") continue; const q = a.getBoundingClientRect();
    if (r.bottom > q.bottom + 1 || r.top < q.top - 1) return false; } return true; };
  const fest = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === "fixed" || p === "sticky") return true; } return false; };
  // die Fußleiste : .mobbar (Dispo) oder die Reiterleiste der MA-Ansicht (.maapp > .tabbar) ; ohne Leiste nichts zu prüfen
  const leiste = [...document.querySelectorAll(".mobbar,.maapp>.tabbar")].find((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom >= innerHeight - 2 && getComputedStyle(e).position === "fixed"; });
  if (!leiste) return { fehlt: "keine Fußleiste" };
  const oben = leiste ? leiste.getBoundingClientRect().top : innerHeight;
  const wurzel = document.querySelector(".macontent") || document.querySelector(".content");
  if (!wurzel) return { fehlt: "kein Inhalt" };
  // die letzte Zeile : das Element mit Text, dessen Unterkante am tiefsten liegt (Zeile = nächster Block)
  let best = null; let bestUnten = -1e9;
  for (const e of wurzel.querySelectorAll("*")) {
    if (e.closest("[aria-hidden=true],.mobbar-platz") || fest(e)) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) && !/^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(e.tagName)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    if (r.bottom > bestUnten && frei(e, r)) { bestUnten = r.bottom; best = e; }
  }
  if (!best) return { fehlt: "keine Zeile" };
  const zeile = best.closest("tr,li,.drow,.card,.ln-card,.antrag-row,.kf-item,.psa-row,button,label,[class*=zeile],[class*=row],[class*=item]") || best;
  const r = zeile.getBoundingClientRect();
  // Unterkante des tiefsten sichtbaren Kastens im Inhalt (die Karte um die Zeile zählt mit)
  let unten = r.bottom;
  for (const e of wurzel.querySelectorAll("*")) { if (e.closest("[aria-hidden=true],.mobbar-platz") || fest(e)) continue; const q = e.getBoundingClientRect(); if (q.height > 0 && q.width > 0 && q.bottom > unten && q.top < r.bottom + 400 && frei(e, q)) unten = q.bottom; }
  const punkte = [[r.left + r.width / 2, (r.top + r.bottom) / 2], [r.left + 6, r.bottom - 3], [r.right - 6, r.bottom - 3]];
  const treffer = punkte.map(([x, y]) => { const h = document.elementFromPoint(Math.max(1, Math.min(innerWidth - 1, x)), Math.max(1, Math.min(innerHeight - 1, y)));
    // verdeckt heißt : ein FEST stehendes Element (Fußleiste, J-Knopf, Leisten, Toasts) liegt darüber
    return !h ? "nichts" : (zeile.contains(h) || !fest(h)) ? "" : (h.tagName.toLowerCase() + "." + String(h.className).trim().split(/\s+/).slice(0, 2).join(".") + (h.dataset.anker ? `[${h.dataset.anker}]` : "")); });
  const name = zeile.tagName.toLowerCase() + "." + String(zeile.className).trim().split(/\s+/).slice(0, 2).join(".");
  // der Außenabstand des tiefsten Kastens (die Karte) ist Layout, kein Puffer : er zählt nicht mit
  let rand = 0; let tief = null;
  for (const e of wurzel.querySelectorAll("*")) { if (e.closest("[aria-hidden=true],.mobbar-platz") || fest(e)) continue; const q = e.getBoundingClientRect(); if (q.height > 0 && Math.abs(q.bottom - unten) < 1) { tief = e; break; } }
  for (let a = tief; a && a !== wurzel; a = a.parentElement) rand = Math.max(rand, parseFloat(getComputedStyle(a).marginBottom) || 0);
  const scrollt = document.scrollingElement.scrollHeight > innerHeight + 2;
  return { name, abstand: Math.round(oben - unten - rand), scrollt, verdeckt: treffer.filter(Boolean), amEnde: Math.ceil(scrollY + innerHeight) >= document.scrollingElement.scrollHeight - 4 };
}

async function telefonPruefen(page, vp) {
  if (vp.width > 620) return [];
  // ans Seitenende drehen (Maus in der Mitte des Inhalts), dann messen
  await rad(page, Math.round(vp.width / 2), Math.round(vp.height / 3));
  for (let k = 0; k < 6 && !(await amEnde(page)); k++) await rad(page, 8, Math.round(vp.height / 3));
  const t = await page.evaluate(telefonEnde);
  if (t.fehlt) return [];
  const aus = [];
  if (t.verdeckt.length) aus.push(`letzte Zeile ${t.name} am Ende verdeckt von ${[...new Set(t.verdeckt)].join(", ")}`);
  if (!t.amEnde) aus.push(`Seitenende am Telefon nicht erreicht (letzte Zeile ${t.name})`);
  if (t.scrollt && t.abstand > 8) aus.push(`unter der letzten Zeile ${t.name} ${t.abstand} px bis zur Fußleiste (höchstens 8)`);
  if (t.abstand < -1) aus.push(`letzte Zeile ${t.name} reicht ${-t.abstand} px unter die Fußleiste`);
  return aus;
}

async function zielMessen(page, ruhig, z) {
  const ok = !z.menue && !z.nav ? true : z.menue
    ? await page.waitForFunction((id) => { const b = document.querySelector(`[data-anker="menue-eintrag-${id}"]`); if (b) b.click(); return !!b; }, z.menue, { timeout: 15000 }).then(() => true).catch(() => false)
    : await page.evaluate((l) => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.replace(/\s+\d+$/, "").trim() === l); if (b) b.click(); return !!b; }, z.nav);
  if (!ok) return { kaputt: `Menüeintrag « ${z.menue || z.nav} » fehlt` };
  await ruhig();
  if (z.reiter) {
    const finde = (t) => { const b = document.querySelector(`[data-anker="${t}"]`) || [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === t); if (b) b.click(); return !!b; };
    const r = await page.waitForFunction(finde, z.reiter, { timeout: 15000 }).then(() => true).catch(() => false);
    if (!r) return z.optional ? { nichtMessbar: z.optional } : { kaputt: `Reiter « ${z.reiter} » fehlt` };
    await ruhig(800);
  }
  const befunde = [];
  // die Tafel muss stehen, bevor ihre Listen gezählt werden (Stammdaten : die Funktionsliste kommt spät)
  if (z.letzter) await page.waitForSelector(z.letzter, { state: "attached", timeout: 30000 }).catch(() => null);
  if (z.keineScrollflaeche && page.viewportSize().width <= z.keineScrollflaeche.bis) {
    const k = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return "fehlt"; const cs = getComputedStyle(e);
      return /auto|scroll/.test(cs.overflowY) ? `overflow-y:${cs.overflowY}, max-height:${cs.maxHeight}, ${e.scrollHeight}/${e.clientHeight}` : ""; }, z.keineScrollflaeche.sel);
    if (k) befunde.push(`${z.keineScrollflaeche.sel} ist am Telefon eine eigene Scrollfläche (Liste in der Liste, Entscheid A) — ${k}`);
  }
  const alle = await page.evaluate(container, z.bereich || "");
  // viele gleichartige Listen (eine Wahlliste je Zeile) : die ersten, die mittlere und die letzte genügen
  const liste = z.hoechstens && alle.length > z.hoechstens
    ? [...alle.slice(0, z.hoechstens - 2), alle[Math.floor(alle.length / 2)], alle[alle.length - 1]] : alle;
  const vp = page.viewportSize();
  for (const c of liste) {
    if (c.schneidet) { befunde.push(`${c.sel} schneidet ab (overflow-y:${c.oy}, ${c.sh}/${c.ch})`); continue; }
    await zumAnfang(page);
    // die Liste gerade eben in den Blick holen (ihr oberer Rand 160 px über dem unteren Bildrand),
    // damit unter ihr noch Seite liegt ; dann die Maus über ihren sichtbaren Teil
    const p = await page.evaluate(({ i, u }) => { const el = document.querySelector(`[data-r354="${i}"]`); const r0 = el.getBoundingClientRect();
      if (r0.top > innerHeight - 160) window.scrollBy(0, r0.top - (innerHeight - 160));
      const r = el.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 200), y: (Math.max(r.top, 0) + Math.min(r.bottom, eval(u))) / 2, sichtbar: Math.min(r.bottom, eval(u)) - Math.max(r.top, 0) > 30 && r.width > 0 }; }, { i: c.i, u: UNTEN });
    if (!p.sichtbar) continue;
    if (await amEnde(page)) continue;   // unter dieser Liste liegt keine Seite mehr : nichts zu prüfen
    // Tafeln, die beim Scrollen nachrendern (Zeiterfassung : die Seite wächst), schieben ihr Ende vor sich her :
    // weiterdrehen, solange sich die Seite noch bewegt (höchstens 12 Runden). ROT heißt : die Seite STEHT
    // vor ihrem Ende (das Rad hängt) ; bewegt sie sich nach 12 Runden noch, hängt nichts.
    let steht = false;
    for (let runde = 0, y0 = -1; runde < 12 && !(await amEnde(page)); runde++) {
      const y1 = await page.evaluate(() => window.scrollY);
      if (y1 === y0) { steht = true; break; } y0 = y1;
      await rad(page, Math.min(Math.max(p.x, 5), vp.width - 5), p.y);
    }
    if (!steht && !(await amEnde(page))) {
      const y1 = await page.evaluate(() => window.scrollY);
      await rad(page, Math.min(Math.max(p.x, 5), vp.width - 5), p.y);
      steht = (await page.evaluate(() => window.scrollY)) === y1 && !(await amEnde(page));
    }
    if (steht) {
      // was steht JETZT unter der Maus (die Seite hat sich bewegt, eine andere Liste kann darunter gerutscht sein)
      const st = await page.evaluate(([x, y]) => { let e = document.elementFromPoint(x, y); let fest = "";
        for (; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/auto|scroll/.test(cs.overflowY) && cs.overscrollBehaviorY !== "auto") { fest = e.tagName.toLowerCase() + "." + String(e.className).trim().split(/\s+/).slice(0, 2).join(".") + " (" + cs.overscrollBehaviorY + ")"; break; } }
        return `${Math.round(window.scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}` + (fest ? `, unter der Maus hält ${fest}` : ""); }, [Math.min(Math.max(p.x, 5), vp.width - 5), p.y]);
      befunde.push(`Rad hängt, Maus begann über ${c.sel} (overscroll-behavior:${c.ob}, Liste ${c.sh}/${c.ch}) — Seite bleibt bei ${st} px`);
    }
  }
  // der letzte Eintrag der Tafel
  let letzter = "—";
  if (z.letzter) {
    await zumAnfang(page);
    const da = await page.waitForSelector(z.letzter, { state: "attached", timeout: 20000 }).catch(() => null);
    if (!da) { letzter = "fehlt in der Welt (" + (await page.evaluate((w) => { const e = w && document.querySelector(w); return e ? e.innerText.replace(/\s+/g, " ").slice(140, 400) : "Tafel nicht im DOM"; }, z.wurzel || "")) + ")"; code = Math.max(code, 2); }
    else {
      // Schritt für Schritt drehen, bis er ganz im Bild steht (und in keinem Vorfahren abgeschnitten) ;
      // steckt er in einer eigenen Liste, steht die Maus ab dann über dieser Liste
      // Erreicht = das UNTERE ENDE des letzten Eintrags steht im Bild und in keinem Vorfahren abgeschnitten.
      // 28.10.2026 (3.5.5) : vorher « ganz im Bild » — eine Zeile der Funktionsliste ist bei 390 höher als
      // das Fenster ihrer Liste (506 px) und konnte nie ganz darin stehen. Das Ende muss weiter erreichbar sein.
      const sichtbar = () => page.evaluate((s) => { const el = document.querySelector(s); const r = el.getBoundingClientRect();
        let ok = r.height > 0 && r.bottom <= innerHeight + 1 && r.bottom >= 1;
        for (let a = el.parentElement; a && ok; a = a.parentElement) { const oy = getComputedStyle(a).overflowY; if (oy === "visible") continue; const q = a.getBoundingClientRect(); if (r.bottom > q.bottom + 1 || r.bottom < q.top + 1) ok = false; }
        return ok; }, z.letzter);
      let sicht = await sichtbar();
      // wie rad() : drehen, solange sich etwas bewegt (fünf Rucke ohne Bewegung = steht), Notbremse 3000
      const stand = () => page.evaluate(() => window.scrollY + [...document.querySelectorAll("[data-r354],[data-r354s]")].reduce((a, e) => a + e.scrollTop, 0));
      for (let k = 0, vorher = -1, still = 0; k < 3000 && !sicht && still < 5; k++) {
        const m = await page.evaluate(({ s, u }) => { const c = document.querySelector(s).closest("[data-r354]"); if (!c) return null; const r = c.getBoundingClientRect();
          if (Math.min(r.bottom, eval(u)) - Math.max(r.top, 0) < 30) return null; return { x: r.left + Math.min(r.width / 2, 200), y: (Math.max(r.top, 0) + Math.min(r.bottom, eval(u))) / 2 }; }, { s: z.letzter, u: UNTEN });
        const mx = m ? m.x : Math.round(vp.width * 0.6); const my = m ? m.y : Math.round(vp.height / 3);
        await page.mouse.move(mx, my);
        await page.evaluate((q) => { window.__r354maus = q; }, [mx, my]);
        await page.mouse.wheel(0, 400);
        await page.waitForTimeout(120);
        sicht = await sichtbar();
        const jetzt = await stand(); still = Math.abs(jetzt - vorher) < 1 ? still + 1 : 0; vorher = jetzt;
      }
      letzter = sicht ? "erreichbar" : "NICHT erreichbar";
      if (!sicht) {
        const wo = await page.evaluate(() => { const aus = []; const p = window.__r354maus || [0, 0];
          for (let e = document.elementFromPoint(p[0], p[1]); e && e !== document.documentElement; e = e.parentElement) { const cs = getComputedStyle(e);
            if (/auto|scroll/.test(cs.overflowY)) aus.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/)[0]}${e.dataset.anker ? "[" + e.dataset.anker + "]" : ""} ${Math.round(e.scrollTop)}/${e.scrollHeight - e.clientHeight} ob:${cs.overscrollBehaviorY}`); }
          return `Seite ${Math.round(scrollY + innerHeight)}/${document.scrollingElement.scrollHeight} · unter der Maus : ${aus.join(" < ") || "—"}`; });
        befunde.push(`letzter Eintrag (${z.letzter}) per Mausrad nicht erreichbar — ${wo}`);
      }
    }
  }
  if (!z.ohneTelefon) befunde.push(...await telefonPruefen(page, page.viewportSize()));
  return { befunde, container: liste.length, letzter };
}

let vite; let browser; let db; let code = 0;
const bericht = [];
try {
  db = await weltBauen([MASTER], WERTE, [papierkorb.join("\n")]);
  vite = await viteStarten();
  // 3.5.5 (Koordinator #20, Befund EXT-14 #19) : in Cloud-Containern fehlt die Headless-Shell, die Playwright
  // standardmäßig sucht — ist /opt/pw-browsers/chromium vorhanden, wird er genommen, sonst der Standard.
  const CHROME = process.env.CHROME_PATH || "/opt/pw-browsers/chromium";
  browser = await chromium.launch({ ...(fs.existsSync(CHROME) ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  for (const [w, h] of VP) {
    const s = await anmelden(browser, db, vite.port, MASTER, [MASTER], { width: w, height: h }, papierkorbLesen);
    await s.page.waitForSelector(".side", { timeout: 120000, state: "attached" });
    await s.ruhig();
    await s.page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
    for (const z of ZIELE.filter(nurDiese)) {
      const e = await zielMessen(s.page, s.ruhig, z);
      if (e.nichtMessbar) { bericht.push(`—    ${w}x${h} ${z.name} : nicht messbar in dieser Welt (${e.nichtMessbar})`); continue; }
      if (e.kaputt) { bericht.push(`BANK ${w}x${h} ${z.name} : ${e.kaputt}`); code = Math.max(code, 2); continue; }
      const zeile = `${e.befunde.length ? "ROT " : "grün"} ${w}x${h} ${z.name} : ${e.container} Container, letzter Eintrag ${e.letzter}`;
      bericht.push(zeile + e.befunde.map((b) => "\n       · " + b).join(""));
      if (e.befunde.length) code = Math.max(code, 1);
      if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); await s.page.screenshot({ path: path.join(DUMP, `${z.nav.replace(/[^a-z0-9]/gi, "_")}-${w}.png`) }); }
    }
    if (s.fremd.length) { bericht.push("BANK : Aufrufe außerhalb : " + s.fremd.slice(0, 3).join(", ")); code = 2; }
    await s.ctx.close();
  }
  if (!process.argv.includes("--ohne-demo")) for (const [w, h] of VP) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...telefon({ width: w }) });
    const fremd = [];
    await ctx.route("**/*", (r) => { const u = r.request().url(); if (u.startsWith(`http://${HOST}:${vite.port}`)) return r.continue(); fremd.push(u.slice(0, 100)); return r.abort(); });
    const page = await ctx.newPage();
    await page.goto(`http://${HOST}:${vite.port}/?dev=dispo`, { waitUntil: "domcontentloaded" });
    await page.getByText("Administrator", { exact: true }).click({ timeout: 120000 });
    await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached", timeout: 120000 });
    await page.waitForTimeout(2500);
    await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
    const ruhig = async (ms = 1500) => { await page.waitForTimeout(ms); };
    for (const z of DEMO_ZIELE.filter(nurDiese)) {
      const e = await zielMessen(page, ruhig, z);
      if (e.nichtMessbar) { bericht.push(`—    ${w}x${h} DEMO ${z.name} : nicht messbar (${e.nichtMessbar})`); continue; }
      if (e.kaputt) { bericht.push(`BANK ${w}x${h} DEMO ${z.name} : ${e.kaputt}`); code = Math.max(code, 2); continue; }
      bericht.push(`${e.befunde.length ? "ROT " : "grün"} ${w}x${h} DEMO ${z.name} : ${e.container} Container, letzter Eintrag ${e.letzter}` + e.befunde.map((b) => "\n       · " + b).join(""));
      if (e.befunde.length) code = Math.max(code, 1);
      if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); await page.screenshot({ path: path.join(DUMP, `demo-${z.menue}-${w}.png`) }); }
    }
    await ctx.close();
  }
  // MA-Ansicht am Telefon (?dev=ma, Demo-Welt) : der Mitarbeiter mit seiner Fußleiste.
  if (!process.argv.includes("--ohne-demo")) for (const [w, h] of VP.filter(([vw]) => vw <= 620)) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...telefon({ width: w }) });
    await ctx.route("**/*", (r) => (r.request().url().startsWith(`http://${HOST}:${vite.port}`) ? r.continue() : r.abort()));
    const page = await ctx.newPage();
    await page.goto(`http://${HOST}:${vite.port}/?dev=ma&mid=milan-alder`, { waitUntil: "domcontentloaded" });
    const da = await page.waitForSelector("[data-anker^='ma-tab-']", { state: "attached", timeout: 120000 }).catch(() => null);
    if (!da) { bericht.push(`BANK ${w}x${h} MA : MA-Ansicht erscheint nicht`); code = Math.max(code, 2); await ctx.close(); continue; }
    await page.waitForTimeout(2500);
    await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
    for (const z of MA_ZIELE.filter(nurDiese)) {
      const e = await zielMessen(page, async (ms = 1500) => { await page.waitForTimeout(ms); }, z);
      if (e.kaputt) { bericht.push(`—    ${w}x${h} ${z.name} : nicht messbar (${e.kaputt})`); continue; }
      bericht.push(`${e.befunde.length ? "ROT " : "grün"} ${w}x${h} ${z.name} : ${e.container} Container` + e.befunde.map((b) => "\n       · " + b).join(""));
      if (e.befunde.length) code = Math.max(code, 1);
      if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); await page.screenshot({ path: path.join(DUMP, `ma-${z.reiter}-${w}.png`) }); }
    }
    await ctx.close();
  }
  console.log(bericht.join("\n"));
  console.log(code === 0 ? "OK — design.scroll-ueberall-2 : jede Tafel scrollt bis zum Ende, auch mit der Maus über einer Liste."
    : code === 1 ? "ROT — design.scroll-ueberall-2 : Befund oben." : "BANK KAPUTT — siehe oben.");
} catch (e) {
  console.log(bericht.join("\n"));
  console.error("BANK KAPUTT :", (e && e.stack) || e); code = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (vite) vite.beenden();
  if (db) await db.close().catch(() => {});
}
process.exit(code);

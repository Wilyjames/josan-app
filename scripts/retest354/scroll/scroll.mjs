#!/usr/bin/env node
// ============================================================
//  RETEST 3.5.4 · Teil « Scrollen » (RETEST-354b) — gegen STAGING, Rolle master (VT2609-Testkonto).
//  Messlogik kopiert aus scripts/r354/design.scroll-ueberall-2.mjs (container, rad, amEnde, zielMessen) :
//  Maus über jeder Liste im Inhalt, Mausrad nach unten. ROT = die Seite steht vor ihrem Ende, weil das
//  Rad an einer Liste hängt, oder ein Container schneidet ab, oder der letzte Eintrag / das Ende einer
//  Stammdaten-Sektion ist per Rad nicht erreichbar. Nur lesen/scrollen : nichts wird geschrieben.
//  Ausgabe ohne Personennamen (nur Selektoren, Zahlen). Keine Bildschirmfotos (Staging zeigt Echtdaten).
//    node scripts/retest354/scroll/scroll.mjs [--vp desktop,telefon] [--nur <Name>]
//  Ausgang 0 = grün ; 1 = rot ; 2 = Lauf kaputt.
// ============================================================
import { oeffnen, STAGING } from "./tuer.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const GERAETE = arg("vp", "desktop,telefon").split(",");
const nurDiese = (z) => !arg("nur", "") || z.name.includes(arg("nur", ""));

const ZIELE = [
  { name: "Postfach/Chat (Mitteilungen)", menue: "msgs", letzter: ".msgs-list > :last-child" },
  { name: "Baustellen-Postfach", menue: "postfach" },
  { name: "Planungsassistent (Wochenplan)", menue: "plan" },
  { name: "Unterkunft", menue: "unterkunft" },
  { name: "Leistungsnachweise", menue: "ln" },
  { name: "Projekte & Nachträge", menue: "projekte" },
  { name: "Büro-Personal (Lohn › Büro)", menue: "lohnauto", reiter: "Büro", letzter: "[data-anker='lohn.buero-personal'] tbody tr:last-child" },
  { name: "Papierkorb (Dokumente & Befähigungen)", menue: "dokumente", reiter: "Papierkorb", reiterOptional: true, letzter: "[data-testid=papierkorb-zeile]:last-child" },
  { name: "Zeiterfassung (Durchführung › Zeit)", menue: "durchfuehrung", reiter: "df-volet-zeit", optional: "Reiter erscheint erst mit einer geplanten Woche" },
  { name: "Zeiterfassung (Lohn-Monat › Zeit)", menue: "lohnmonat", reiter: "lm-volet-zeit" },
  { name: "Zeiterfassung (Abwesenheiten › Zeit)", menue: "abwesenheiten", reiter: "abw-volet-zeit" },
  { name: "Fahrzeugpostfach", menue: "fzpostfach" },
  { name: "Kraftstoff", menue: "fuel" },
  { name: "Stammdaten (alle Sektionen inkl. ALLE RECHTE)", menue: "stamm", stamm: true },
];

/** Im Browser : alle Scroll-Container des Inhalts (ohne Seitenleiste, Eingabefelder). */
function container() {
  const aus = [];
  const sel = (el) => el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (el.dataset.anker ? `[${el.dataset.anker}]` : "");
  let i = 0;
  for (const el of document.querySelectorAll("[data-r354]")) delete el.dataset.r354;
  for (const el of document.querySelectorAll("body *")) {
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

const UNTEN = `(() => { let u = innerHeight - 40; for (const e of document.querySelectorAll("body *")) { const q = getComputedStyle(e);
  if (q.position !== "fixed" || q.display === "none") continue; const r = e.getBoundingClientRect();
  if (r.height > 0 && r.width > innerWidth / 2 && r.bottom >= innerHeight - 2 && r.top > innerHeight / 2) u = Math.min(u, r.top - 20); } return u; })()`;

async function zumAnfang(page) {
  await page.evaluate(() => { window.scrollTo(0, 0); for (const el of document.querySelectorAll("[data-r354]")) el.scrollTop = 0; });
  await page.waitForTimeout(60);
}
async function rad(page, x, y, n = 60) {
  await page.mouse.move(x, y);
  const stand = () => page.evaluate(() => window.scrollY + [...document.querySelectorAll("[data-r354]")].reduce((s, e) => s + e.scrollTop, 0));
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

async function sichtbarMachen(page, s, vp) {
  const sichtbar = () => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return false; const r = el.getBoundingClientRect();
    let ok = r.bottom <= innerHeight + 1 && r.height > 0 && r.bottom >= 0;
    for (let a = el.parentElement; a && ok; a = a.parentElement) { const oy = getComputedStyle(a).overflowY; if (oy === "visible") continue; const q = a.getBoundingClientRect(); if (r.bottom > q.bottom + 1 || r.bottom < q.top) ok = false; }
    return ok; }, s);
  let sicht = await sichtbar();
  for (let k = 0; k < 200 && !sicht; k++) {
    const m = await page.evaluate(({ s, u }) => { const c = document.querySelector(s)?.closest("[data-r354]"); if (!c) return null; const r = c.getBoundingClientRect();
      if (Math.min(r.bottom, eval(u)) - Math.max(r.top, 0) < 30) return null; return { x: r.left + Math.min(r.width / 2, 200), y: (Math.max(r.top, 0) + Math.min(r.bottom, eval(u))) / 2 }; }, { s, u: UNTEN });
    await page.mouse.move(m ? m.x : Math.round(vp.width * 0.6), m ? m.y : Math.round(vp.height / 3));
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(100);
    sicht = await sichtbar();
  }
  return sicht;
}

async function zielMessen(page, z) {
  const ok = await page.waitForFunction((id) => { const b = document.querySelector(`[data-anker="menue-eintrag-${id}"]`); if (b) b.click(); return !!b; }, z.menue, { timeout: 15000 }).then(() => true).catch(() => false);
  if (!ok) return { kaputt: `Menüeintrag « ${z.menue} » fehlt` };
  await page.waitForTimeout(3500);
  if (z.reiter) {
    const finde = (t) => { const b = document.querySelector(`[data-anker="${t}"]`) || [...document.querySelectorAll("button,[role=tab]")].filter((x) => !x.closest(".side")).find((x) => x.innerText.replace(/\s+\d+$/, "").trim() === t); if (b) b.click(); return !!b; };
    const r = await page.waitForFunction(finde, z.reiter, { timeout: 15000 }).then(() => true).catch(() => false);
    if (!r && !z.reiterOptional) return z.optional ? { nichtMessbar: z.optional } : { kaputt: `Reiter « ${z.reiter} » fehlt` };
    await page.waitForTimeout(2000);
  }
  if (z.stamm) {
    await page.waitForSelector("section.sec[data-anker]", { timeout: 30000 }).catch(() => {});
    // ALLE RECHTE : alle Gruppen aufklappen (nur Ansicht, kein Recht wird geändert) — so ist die Liste am längsten
    await page.evaluate(() => { for (const d of document.querySelectorAll("[data-anker='rechte.matrix'] details")) d.open = true; });
    await page.waitForTimeout(1500);
  }
  const befunde = [];
  const liste = await page.evaluate(container);
  const vp = page.viewportSize();
  for (const c of liste) {
    if (c.schneidet) { befunde.push(`${c.sel} schneidet ab (overflow-y:${c.oy}, ${c.sh}/${c.ch})`); continue; }
    await zumAnfang(page);
    const p = await page.evaluate(({ i, u }) => { const el = document.querySelector(`[data-r354="${i}"]`); if (!el) return { sichtbar: false }; const r0 = el.getBoundingClientRect();
      if (r0.top > innerHeight - 160) window.scrollBy(0, r0.top - (innerHeight - 160));
      const r = el.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 200), y: (Math.max(r.top, 0) + Math.min(r.bottom, eval(u))) / 2, sichtbar: Math.min(r.bottom, eval(u)) - Math.max(r.top, 0) > 30 && r.width > 0 }; }, { i: c.i, u: UNTEN });
    if (!p.sichtbar) continue;
    if (await amEnde(page)) continue;
    const mx = Math.min(Math.max(p.x, 5), vp.width - 5);
    let steht = false;
    for (let runde = 0, y0 = -1; runde < 12 && !(await amEnde(page)); runde++) {
      const y1 = await page.evaluate(() => window.scrollY);
      if (y1 === y0) { steht = true; break; } y0 = y1;
      await rad(page, mx, p.y);
    }
    if (!steht && !(await amEnde(page))) {
      const y1 = await page.evaluate(() => window.scrollY);
      await rad(page, mx, p.y);
      steht = (await page.evaluate(() => window.scrollY)) === y1 && !(await amEnde(page));
    }
    if (steht) {
      const st = await page.evaluate(([x, y]) => { let e = document.elementFromPoint(x, y); let fest = "";
        for (; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/auto|scroll/.test(cs.overflowY) && cs.overscrollBehaviorY !== "auto") { fest = e.tagName.toLowerCase() + "." + String(e.className).trim().split(/\s+/).slice(0, 2).join(".") + " (" + cs.overscrollBehaviorY + ")"; break; } }
        return `${Math.round(window.scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}` + (fest ? `, unter der Maus hält ${fest}` : ""); }, [mx, p.y]);
      befunde.push(`Rad hängt, Maus begann über ${c.sel} (overscroll-behavior:${c.ob}, Liste ${c.sh}/${c.ch}) — Seite bleibt bei ${st} px`);
    }
  }
  // Seitenende aus der Mitte des Inhalts
  await zumAnfang(page);
  await rad(page, Math.round(vp.width * (vp.width > 1000 ? 0.6 : 0.5)), Math.round(vp.height * 0.5), 120);
  for (let k = 0; k < 5 && !(await amEnde(page)); k++) await rad(page, Math.round(vp.width * (vp.width > 1000 ? 0.6 : 0.5)), Math.round(vp.height * 0.5), 120);
  const ende = await amEnde(page);
  if (!ende) befunde.push(`Seitenende per Rad (Maus Mitte) nicht erreicht: ${await page.evaluate(() => `${Math.round(scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}`)} px`);
  let letzter = "—";
  if (z.letzter) {
    await zumAnfang(page);
    const da = await page.waitForSelector(z.letzter, { state: "attached", timeout: 15000 }).catch(() => null);
    if (!da) letzter = "nicht vorhanden auf Staging (Liste leer/anders)";
    else { const s = await sichtbarMachen(page, z.letzter, vp); letzter = s ? "erreichbar" : "NICHT erreichbar"; if (!s) befunde.push(`letzter Eintrag (${z.letzter}) per Mausrad nicht erreichbar`); }
  }
  let sektionen = "";
  if (z.stamm) {
    const ids = await page.evaluate(() => [...document.querySelectorAll("section.sec[data-anker]")].map((e) => e.getAttribute("data-anker")));
    const verloren = [];
    for (const id of ids) {
      await zumAnfang(page);
      if (!(await sichtbarMachen(page, `section.sec[data-anker="${id}"]`, vp))) verloren.push(id);
    }
    sektionen = ` · ${ids.length - verloren.length}/${ids.length} Sektionen bis zum Ende erreichbar` + (ids.includes("stammdaten.alle_rechte") ? " (inkl. stammdaten.alle_rechte)" : " (stammdaten.alle_rechte FEHLT)");
    for (const v of verloren) befunde.push(`Sektion ${v}: Ende per Mausrad nicht erreichbar`);
  }
  return { befunde, container: liste.length, letzter, sektionen };
}

let code = 0;
const bericht = [];
try {
  const html = await (await fetch(STAGING + "/")).text();
  const client = (html.match(/index-[A-Za-z0-9_-]+\.js/) || ["?"])[0];
  console.log("Client:", client);
  if (client !== "index-CN8obe6d.js") { console.log("BLOQUÉ falscher Client"); process.exit(2); }
  for (const g of GERAETE) {
    const { browser, page } = await oeffnen("master", g);
    const vp = page.viewportSize();
    for (const z of ZIELE.filter(nurDiese)) {
      let e;
      try { e = await zielMessen(page, z); } catch (err) { e = { kaputt: "Fehler: " + err.message.split("\n")[0] }; }
      let zeile;
      if (e.nichtMessbar) zeile = `—    ${vp.width}x${vp.height} ${z.name} : NICHT MÖGLICH (${e.nichtMessbar})`;
      else if (e.kaputt) { zeile = `ROT  ${vp.width}x${vp.height} ${z.name} : NICHT MÖGLICH/kaputt (${e.kaputt})`; code = Math.max(code, 1); }
      else {
        zeile = `${e.befunde.length ? "ROT " : "grün"} ${vp.width}x${vp.height} ${z.name} : ${e.container} Container, letzter Eintrag ${e.letzter}${e.sektionen}` + e.befunde.map((b) => "\n       · " + b).join("");
        if (e.befunde.length) code = Math.max(code, 1);
      }
      console.log(zeile); bericht.push(zeile);
    }
    await browser.close();
  }
} catch (e) { console.error("LAUF KAPUTT:", e.message.split("\n")[0]); code = 2; }
console.log(code === 0 ? "OK — RETEST 3.5.4 scroll grün" : code === 1 ? "ROT — Befund oben" : "KAPUTT");
process.exit(code);

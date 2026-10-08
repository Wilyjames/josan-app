// ============================================================
//  WORTLAUT 455, LOT H : l'outillage commun des recettes jouées en local.
//  « teste en temps reel ». Un navigateur, Vite sur 5249, `?dev=dispo`,
//  une tuile de « Profil wählen ». Le verdict d'une recette passe par la
//  SEULE porte prévue (rezeptErgebnis, schirm/proben/_u-beweis.mjs) : un PASS
//  sans lecture est refusé, un FAIL ou un BLOCKED dit sa raison.
//  Une recette lit par ANCRE data-anker, jamais par mot.
// ============================================================
import puppeteer from "puppeteer-core";
import { rezeptErgebnis } from "../schirm/proben/_u-beweis.mjs";

export const BASE = process.env.LOTH_BASE || "http://localhost:5249";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LADEN = /Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă/;

export async function starten(breite = 1280, hoehe = 900) {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"],
    defaultViewport: { width: breite, height: hoehe },
  });
  const page = await browser.newPage();
  const fehler = [];
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => fehler.push("pageerror: " + String(e.message || e).slice(0, 300)));
  return { browser, page, fehler };
}

/** Ouvre le harnais et choisit la tuile `name` (texte de .pw-role). */
export async function profilWaehlen(page, name, url = BASE + "/?dev=dispo", vorGoto = null) {
  // Un monde propre : le stockage de la page précédente ne doit pas faire croire à la démo qu elle est déjà semée.
  try { await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); } catch { /* page vide */ }
  if (vorGoto) { try { await vorGoto(); } catch { /* page vide */ } }
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector(".pw-tile, .side-wechsel, .content", { timeout: 120000 });
  await warte(1200);
  if (!(await page.$(".pw-tile"))) {
    const k = await page.$(".side-wechsel");
    if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
  }
  const ok = await page.evaluate((n) => {
    const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === n);
    if (!t) return false; t.click(); return true;
  }, name);
  if (!ok) throw new Error("tuile absente : " + name);
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await bereit(page);
}

export async function bereit(page, sek = 20, sel = ".content") {
  const t0 = Date.now();
  for (;;) {
    const t = await page.evaluate((s) => { const c = document.querySelector(s); return c ? c.textContent.replace(/\s+/g, " ").slice(0, 400) : ""; }, sel);
    if (t && !LADEN.test(t)) return true;
    if (Date.now() - t0 > sek * 1000) return false;
    await warte(300);
  }
}

/** Ouvre une vue du menu par data-view. */
export async function vue(page, id) {
  const ok = await page.evaluate((v) => { const b = document.querySelector(`.side-grp-items [data-view="${v}"]`); if (!b) return false; b.click(); return true; }, id);
  if (!ok) return false;
  await warte(400);
  await bereit(page);
  await warte(500);
  return true;
}

/** Attend qu'un ancre existe. */
export async function ankerDa(page, a, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await page.evaluate((s) => !!document.querySelector(`[data-anker="${s}"]`), a)) return true;
    await warte(250);
  }
  return false;
}

/** Clic JS sur un élément d'ancre (jamais sur un point de l'écran). */
export async function klick(page, a, nth = 0) {
  return page.evaluate((s, n) => { const e = document.querySelectorAll(`[data-anker="${s}"]`)[n]; if (!e) return false; e.click(); return true; }, a, nth);
}

/** Lit l'état d'un ancre : présence, texte, title, disabled, attributs. */
export async function lies(page, a, nth = 0) {
  return page.evaluate((s, n) => {
    const e = document.querySelectorAll(`[data-anker="${s}"]`)[n];
    const alle = document.querySelectorAll(`[data-anker="${s}"]`).length;
    if (!e) return { da: false, n: alle };
    return { da: true, n: alle, text: e.textContent.replace(/\s+/g, " ").trim().slice(0, 600), title: e.getAttribute("title") || "",
      disabled: !!e.disabled || e.getAttribute("aria-disabled") === "true", cls: e.className && String(e.className).slice(0, 120),
      stand: e.getAttribute("data-stand"), value: e.value ?? null, hoehe: Math.round(e.getBoundingClientRect().height), breite: Math.round(e.getBoundingClientRect().width) };
  }, a, nth);
}

export async function tippe(page, a, wert, nth = 0) {
  return page.evaluate((s, v, n) => {
    const e = document.querySelectorAll(`[data-anker="${s}"]`)[n]; if (!e) return false;
    const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : e.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(e, v);
    e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, a, wert, nth);
}

export async function ankerListe(page, praefix) {
  return page.evaluate((p) => [...new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")).filter((x) => x.startsWith(p)))], praefix);
}

/** Le verdict d'une recette : la porte unique. */
export function urteil(schirm, rezept, profil, statut, lu, grund) {
  return rezeptErgebnis(null, { schirm, rezept, profil, statut, lu: lu || null, grund: grund || "",
    text: `${schirm} › ${rezept} (lokal, ?dev=dispo, Wortlaut 455 Lot H)` });
}

/** Joue une recette : `fn` rend {statut, lu, grund}; une exception devient BLOCKED, jamais un PASS. */
export async function spielen(schirm, rezept, profil, fn, tally) {
  let r;
  try { r = await fn(); } catch (e) { r = { statut: "BLOCKED", lu: null, grund: "exception : " + String((e && e.message) || e).slice(0, 240) }; }
  if (r.statut === "PASS" && (!r.lu || !Object.keys(r.lu).length)) r = { statut: "BLOCKED", grund: "PASS sans lecture", lu: null };
  urteil(schirm, rezept, profil, r.statut, r.lu, r.grund);
  tally && (tally[r.statut] = (tally[r.statut] || 0) + 1);
  console.log(`${r.statut.padEnd(8)} ${rezept} ${r.grund ? "— " + r.grund.slice(0, 200) : ""}`);
  return r;
}

/** Les toasts à l'écran (texte + type). */
export const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')].map((t) => ({ typ: t.getAttribute("data-typ"), text: t.textContent.trim() })));
/** Attend un toast qui contient `teil` (texte exact de la maison). */
export async function toastDa(page, teil, ms = 5000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const t = (await toasts(page)).find((x) => x.text.includes(teil));
    if (t) return t;
    await warte(150);
  }
  return null;
}
/** Lit la boîte de question (Bestaetigen.jsx) ouverte. */
export const frageLesen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box"); if (!b) return null;
  const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
  return { titel: t(b.querySelector(".modal-h")), text: t(b.querySelector(".frage-t")), details: b.querySelector(".frage-det") ? b.querySelector(".frage-det").innerText : "",
    felder: [...b.querySelectorAll(".frage-blk")].map((x) => t(x)), knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({ t: t(x), off: x.disabled })),
    gefahr: !!b.querySelector(".btn-prim[style*='background']") };
});
export const frageKlick = (page, nr) => page.evaluate((n) => { const b = document.querySelectorAll(".frage-box .m-actions button")[n]; if (!b || b.disabled) return false; b.click(); return true; }, nr);
/** Pose une valeur dans le champ n de la boîte. */
export const frageTippe = (page, wert, nth = 0) => page.evaluate((v, n) => {
  const e = document.querySelectorAll(".frage-box input.frage-voll, .frage-box textarea.frage-voll")[n]; if (!e) return false;
  const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); return true;
}, wert, nth);
/** Pose une valeur dans un élément cherché par sélecteur CSS (setter natif). */
export const setzeSel = (page, sel, wert, nth = 0) => page.evaluate((s, v, n) => {
  const e = document.querySelectorAll(s)[n]; if (!e) return false;
  const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : e.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(e, v);
  e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true;
}, sel, wert, nth);
export const klickSel = (page, sel, nth = 0) => page.evaluate((s, n) => { const e = document.querySelectorAll(s)[n]; if (!e) return false; e.click(); return true; }, sel, nth);
export const textSel = (page, sel, nth = 0) => page.evaluate((s, n) => { const e = document.querySelectorAll(s)[n]; return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel, nth);

/** Simule les trois services d'adresse (Nominatim, Photon, OSRM) : aucune adresse ne part du poste.
 *  modus "ok" : coordonnées et 12,3 km ; modus "leer" : adresse introuvable. */
export const geo = { modus: "ok" };
export async function geoMock(page) {
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    const json = (o) => req.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
    if (/nominatim\.openstreetmap\.org\/search/.test(u)) return json(geo.modus === "ok" ? [{ lat: "49.3", lon: "8.4" }] : []);
    if (/photon\.komoot\.io/.test(u)) return json(geo.modus === "ok" ? { features: [{ geometry: { coordinates: [8.4, 49.3] } }] } : { features: [] });
    if (/router\.project-osrm\.org/.test(u)) return json({ routes: [{ distance: 12300 }] });
    req.continue();
  });
}

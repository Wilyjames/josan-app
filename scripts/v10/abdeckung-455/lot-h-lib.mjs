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
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

export const BASE = process.env.LOTH_BASE || "http://localhost:5249";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LADEN = /Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă/;

// UN SEUL CHROME À LA FOIS (banc v10.ecluse-navigateur, lot H2 du 08.10) : l'écluse se prend avant le lancement
// et se rend à la sortie du processus, quoi qu'il arrive. Sans elle, ce lanceur neuf faisait rougir la suite.
const MOI = `lot-h-${process.pid}`;
let jeton = null;
export async function starten(breite = 1280, hoehe = 900) {
  if (!jeton) {
    const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
    if (!j.genommen) throw new Error("Écluse CHROME non obtenue : " + (j.grund || "occupée"));
    jeton = j;
    process.on("exit", () => gib("CHROME", MOI, j.marke));
  }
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
    text: `${schirm} › ${rezept} (lokal, ?dev=dispo, ${process.env.LOTH_LOS || "Wortlaut 455 Lot H"})` });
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

/** WORTLAUT 473, LOT H2 : le journal des ancres PEINTES. Un état bref (« Wird geladen », « nicht gemessen »
 *  avant la première lecture) existe à l'écran puis disparaît : on ne le simule pas, on le RELÈVE au moment
 *  où le navigateur le peint. Posé avant le chargement ; `gesehen(page)` rend { anker: [{t, text}] }. */
export async function beobachten(page) {
  await page.evaluateOnNewDocument(() => {
    const log = (window.__gesehen = {});
    const t0 = performance.now();
    const merke = (e) => {
      const a = e.getAttribute && e.getAttribute("data-anker"); if (!a) return;
      const l = (log[a] = log[a] || []);
      if (l.length < 6) l.push({ t: Math.round(performance.now() - t0), text: (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200) });
    };
    const lauf = (n) => { if (n.nodeType !== 1) return; merke(n); n.querySelectorAll && n.querySelectorAll("[data-anker]").forEach(merke); };
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === "attributes") merke(m.target); m.addedNodes.forEach(lauf); if (m.type === "characterData" && m.target.parentElement) { const p = m.target.parentElement.closest("[data-anker]"); if (p) merke(p); } } })
      .observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-anker"], characterData: true });
  });
}
export const gesehen = (page, praefix = "") => page.evaluate((p) => Object.fromEntries(Object.entries(window.__gesehen || {}).filter(([k]) => k.startsWith(p))), praefix);
export const gesehenLeeren = (page) => page.evaluate(() => { for (const k of Object.keys(window.__gesehen || {})) delete window.__gesehen[k]; });

/** Choisit dans une liste JosanWahl (clause 459 : jamais un select natif). `sel` vise le conteneur `.jw`
 *  (ou un ancêtre) ; `wahl` est soit le texte exact de l'option, soit son rang (nombre). Rend le texte choisi. */
export async function josanWahl(page, sel, wahl) {
  const auf = await page.evaluate((s) => { const c = document.querySelector(s); const k = c && (c.matches(".jw") ? c : c.querySelector(".jw"))?.querySelector(".jw-knopf"); if (!k) return false; k.click(); return true; }, sel);
  if (!auf) return null;
  await warte(300);
  return page.evaluate((w) => {
    const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    const o = typeof w === "number" ? z[w] : z.find((x) => x.textContent.replace(/\s+/g, " ").trim().replace(/✓$/, "").trim() === w);
    if (!o) return null; const t = o.querySelector(".jw-zeile-t").textContent; o.click(); return t;
  }, wahl);
}

// ------------------------------------------------------------
//  WORTLAUT 473, LOT H2 : LE VERDICT D'UNE FONCTION DU DOCUMENT (les 469 du bloc BE), joué en local.
//  Même doctrine que rezeptErgebnis : un PASS sans lecture est refusé, un FAIL ou un BLOCKED dit sa raison.
//  Le registre du banc (seiten-abdeckung.test.js) lit tout BEWEIS-*.jsonl de docs/AUTOPILOT/VT2609 et
//  colore une fonction par l'ancre que le geste nomme (`be`). Les lignes vont dans un fichier À PART
//  (PROBE/H2/BEWEIS-H2-<profil>.jsonl) sous un identifiant à part (« H2|… ») : un rejeu local ne
//  réécrit jamais une ligne du staging, il s'y ajoute.
// ------------------------------------------------------------
import { appendFileSync as _anf, mkdirSync as _mkd } from "node:fs";
import { join as _join, dirname as _dirname } from "node:path";
import { fileURLToPath as _f2p } from "node:url";
const _H2 = _join(_dirname(_f2p(import.meta.url)), "..", "..", "..", "docs", "AUTOPILOT", "VT2609", "PROBE", "H2");
export function beUrteil(anker, profil, statut, lu, grund, text) {
  if (!["PASS", "FAIL", "BLOCKED"].includes(statut)) throw new Error("verdict inconnu " + statut);
  if (statut === "PASS" && (!lu || !Object.keys(lu).length)) throw new Error(anker + " : un PASS sans lecture n'est pas un PASS");
  if (statut !== "PASS" && !String(grund || "").trim()) throw new Error(anker + " : un " + statut + " dit sa raison");
  const jetzt = new Date();
  const zeile = { id: `H2|${profil}|${anker}`, tag: jetzt.toISOString().slice(0, 10), profil_geste: profil, spieler: profil,
    rezept: "lot-h2-be", familie: "be-lokal", text: text || `${anker} (lokal, ?dev=dispo, ${process.env.LOTH_LOS || "Wortlaut 473 Lot H2"})`,
    ref: { anker }, be: [anker], statut, grund: statut === "PASS" ? "" : String(grund), lu: lu || null, zeit: jetzt.toISOString() };
  _mkd(_H2, { recursive: true });
  _anf(_join(_H2, `BEWEIS-H2-${profil}.jsonl`), JSON.stringify(zeile) + "\n");
  return zeile;
}
/** Joue une fonction du document : `fn` rend {statut, lu, grund} ; une exception devient BLOCKED. */
export async function beSpielen(anker, profil, fn, tally) {
  let r;
  try { r = await fn(); } catch (e) { r = { statut: "BLOCKED", lu: null, grund: "exception : " + String((e && e.message) || e).slice(0, 240) }; }
  if (r.statut === "PASS" && (!r.lu || !Object.keys(r.lu).length)) r = { statut: "BLOCKED", grund: "PASS sans lecture", lu: null };
  beUrteil(anker, profil, r.statut, r.lu, r.grund);
  tally && (tally[r.statut] = (tally[r.statut] || 0) + 1);
  console.log(`${r.statut.padEnd(8)} ${anker} ${r.grund ? "— " + r.grund.slice(0, 220) : ""}`);
  return r;
}
/** Change de profil SANS recharger la page : le monde de démo en mémoire survit (une scène montée
 *  sous un profil se lit sous un autre). Passe par la porte de la coque (.side-wechsel). */
export async function profilWechseln(page, name) {
  const k = await page.$(".side-wechsel");
  if (!k) return false;
  await k.evaluate((e) => e.click());
  await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {});
  const ok = await page.evaluate((n) => {
    const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === n);
    if (!t) return false; t.click(); return true;
  }, name);
  if (!ok) return false;
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await bereit(page);
  return true;
}

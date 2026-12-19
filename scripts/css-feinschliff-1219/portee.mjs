#!/usr/bin/env node
// K-CSS (K-REVUE-2 D-1) — portée des règles de PAGE de css:v2_feinschliff_1219, clé AN, app LOCALE (vite dev 127.0.0.1,
// données démo, tout autre hôte coupé). Pour chaque écran : combien de sélecteurs de page (hors `.v2e…`) touchent un nœud.
// Attendu : > 0 sur lage et mein_zwilling (écrans V2 de la liste fermée) ; 0 partout ailleurs (Planspiel, app MA, hôtes V1).
import { chromium } from "playwright";
import { karte } from "./karte.mjs";
import { FEIN_REGELN } from "../../src/modules/v2/ansicht/feinschliff1219.js";
const BASIS = "http://127.0.0.1:5199/";
const sel = [];
for (const r of FEIN_REGELN) { if (r.startsWith(".v2e") || r.startsWith("@container v2e")) continue; const innen = r.startsWith("@") ? r.slice(r.indexOf("{") + 1, r.lastIndexOf("}")) : r; for (const m of innen.matchAll(/([^{}]+)\{[^{}]*\}/g)) sel.push(m[1].trim().replace(/::before$/, "")); }
const FAELLE = [["admin", "lage", true], ["admin", "mein_zwilling", true], ["admin", "assistent", false], ["admin", "entscheidungen", false], ["admin", "mein_zwilling+Planspiel", false], ["admin", "plan", false], ["admin", "fuel", false], ["admin", "gfcockpit", false], ["admin", "tagesberichte_team", false], ["ma", "heute", false]];
const b = await chromium.launch(); let rot = 0;
for (const breite of [390, 1280]) for (const [profil, v, soll] of FAELLE) {
  const mobil = breite < 600;
  const ctx = await b.newContext({ viewport: { width: breite, height: 844 }, isMobile: mobil, hasTouch: mobil, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.route(/.*/, (r) => (r.request().url().startsWith(BASIS) ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  await p.goto(BASIS + (profil === "ma" ? "?dev=ma&mid=enno-sandmark" : "?dev=dispo"), { waitUntil: "networkidle", timeout: 120000 });
  await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte({ fein: true }));
  if (profil !== "ma") await p.getByText("Administrator", { exact: true }).first().click();
  await p.waitForTimeout(3500);
  const [vv, tab] = v.split("+");
  await p.evaluate((v) => { const e = document.querySelector(`[data-view="${v}"]`) || [...document.querySelectorAll(".mx-tabbar button,.tabbar button,nav button")].find((x) => (x.innerText || "").trim().split("\n")[0].toLowerCase() === v); if (e) e.click(); }, vv);
  await p.waitForTimeout(2500);
  if (tab) { await p.evaluate((t) => { const x = [...document.querySelectorAll("button,[role=tab]")].find((y) => (y.innerText || "").trim() === t); if (x) x.click(); }, tab); await p.waitForTimeout(3000); }
  const r = await p.evaluate((sel) => ({ treffer: sel.filter((s) => document.querySelector(s)).length, karten: document.querySelectorAll(".v2e-karte").length, fein: [...document.querySelectorAll("style")].some((s) => s.textContent.includes("6875rem")) }), sel);
  const ok = soll ? r.treffer > 0 : r.treffer === 0; if (!ok) rot += 1;
  console.log(`${ok ? "OK " : "ROUGE"} ${profil}·${v}·${breite} : règles de page qui touchent = ${r.treffer}/${sel.length} (cartes V2 ${r.karten}, feuille du lot ${r.fein ? "posée" : "absente"}) — attendu ${soll ? "> 0" : "0"}`);
  await ctx.close();
}
await b.close(); process.exit(rot ? 1 : 0);

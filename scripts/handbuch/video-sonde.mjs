// Sonde du film (08.10) : ouvre un profil de démo comme video-szenen.mjs, va sur un
// onglet et rend le résultat d'une expression JS (aucune capture, aucune écriture).
//   node scripts/handbuch/video-sonde.mjs "<profil>" <onglet> "<expression JS>"
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";
const BASE = process.env.JOSAN_URL || "http://localhost:5211";
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe"].find((c) => existsSync(c));
const [name, tab, expr] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
try {
  const page = await b.newPage();
  await page.setViewport({ width: 1600, height: 1000 });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => sessionStorage.setItem("josan_demo", "1"));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".drp-btn", { timeout: 120000 });
  await sleep(2500);
  await page.evaluate(() => document.querySelector(".drp-btn")?.click());
  await sleep(400);
  await page.evaluate((n) => [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(n))?.click(), name);
  await sleep(2200);
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await sleep(900);
  if (tab) { await page.evaluate((i) => document.querySelector(`[data-anker="ma-tab-${i}"]`)?.click(), tab); await sleep(1500); }
  console.log(JSON.stringify(await page.evaluate(expr), null, 1));
} finally { await b.close(); }

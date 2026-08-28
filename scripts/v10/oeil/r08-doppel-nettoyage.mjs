// V10 · R08 — RENDRE LE SOL apres r08-phantomkarte-2-probe.mjs.
// La sonde a supprime la carte FANTOME (Montag) : `delSchicht` a vide
// `titles[0]`, mais le vrai Kasten (Donnerstag, 07:00-15:00) est reste.
// Ici on supprime le Kasten ENTIER par la cascade normale (mot LÖSCHEN),
// puis on relit le mosaique — et on verifie que l'heritee n'a pas bouge.
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = process.env.R08_NOM || "P-R08-DOPPEL";

const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
  $c = Import-Clixml '${COFFRE}'
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
  try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
async function stabil(p, minMs = 700) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < 25 && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0; avant = n;
    if (calme < 2) await warten(700);
  }
}
async function klick(p, txt) {
  const ok = await p.evaluate((txt) => {
    const els = [...document.querySelectorAll("button, a, [role=button], li, label")]
      .filter((e) => ((e.innerText || "").trim()).includes(txt))
      .sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false; els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt);
  if (ok) await stabil(p);
  return ok;
}
const karten = (p, nom) => p.evaluate((nom) => [...document.querySelectorAll(".wm-col")].flatMap((col) => {
  const jour = ((col.querySelector(".wm-d") || {}).textContent || "?").trim();
  return [...col.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom))
    .map((c) => ({ jour, texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 70) }));
}), nom);

const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 } });
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]"); await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]"); await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) { await warten(1000); dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto")); }
  if (!dedans) throw new Error("connexion impossible");
  await klick(page, "PLANUNG"); await warten(500);
  await klick(page, "Wochenplan"); await stabil(page);

  console.log("AVANT :: " + JSON.stringify(await karten(page, NOM)));
  for (let tour = 0; tour < 4; tour++) {
    const reste = await karten(page, NOM);
    if (!reste.length) break;
    await page.evaluate((nom) => {
      const c = [...document.querySelectorAll(".wm-card")].find((x) => (x.innerText || "").includes(nom));
      const x = c && c.querySelector(".wm-del");
      if (x) { x.scrollIntoView({ block: "center" }); x.click(); }
    }, NOM);
    await stabil(page, 500);
    const boite = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      return m ? (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160) : null;
    });
    console.log("BOITE :: " + boite);
    await page.evaluate(() => {
      const inp = document.querySelector(".modal-bg .modal input[placeholder]");
      if (!inp) return;
      const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      s.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await warten(400);
    await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      const b = m && [...m.querySelectorAll("button")].find((x) => /löschen|OK/i.test(x.innerText || "") && !x.disabled);
      if (b) b.click();
    });
    await stabil(page);
  }
  await warten(1500);
  console.log("APRES :: " + JSON.stringify(await karten(page, NOM)));
  console.log("HERITEE :: " + JSON.stringify(await karten(page, "P-R08-BAUSTELLE")));
  await page.screenshot({ path: "r08-p10-sol-rendu-doppel.jpeg", type: "jpeg", quality: 80 });
} finally { await nav.close(); }

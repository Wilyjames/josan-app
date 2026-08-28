// URGENCE : le finally de r08-a6-repetition-probe.mjs a cherche sa page
// via nav.pages() (le contexte PAR DEFAUT), alors que la session vivait
// dans un contexte ISOLE cree par nav.createBrowserContext() — jamais
// liste par nav.pages(). Le nettoyage n'a donc RIEN nettoye : la
// Baustelle P-R08-A6 (et son eventuelle carte fantome n400, l'ordre
// nom-puis-jour ayant ete rejoue par erreur) reste en PRODUCTION.
// Ce script se connecte a nouveau (contexte isole, meme role) et
// supprime TOUTES les cartes portant ce nom, en boucle, jusqu'a zero.
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = "P-R08-A6";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  return pw;
}
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, d) => p.screenshot({ path: d, type: "jpeg", quality: 80 });
async function stabil(p) {
  await warten(700);
  let avant = -1, calme = 0;
  for (let i = 0; i < 25 && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(700);
  }
}
async function klickTexte(p, txt) {
  const ok = await p.evaluate((txt) => {
    const els = [...document.querySelectorAll("button, a, [role=button], [role=tab], li, div[onclick], summary, label")]
      .filter((e) => (e.innerText || "").trim().includes(txt)).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt);
  if (ok) await stabil(p);
  return ok;
}
async function chercher(page, valeur) {
  return page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", valeur);
}
async function planLesen(p, nom) {
  return p.evaluate(async (nom) => {
    if (!window.storage) return { fehler: "window.storage absent" };
    const rec = await window.storage.get("state:wa");
    const wa = rec && rec.value;
    const weeks = (wa && wa.weeks) || [];
    const treffer = [];
    weeks.forEach((w, wi) => (w.blocks || []).forEach((b, bi) => {
      if ((b.titles || []).some((t) => String(t || "").includes(nom))) treffer.push({ weekTag: w.tag, wi, bi, titles: b.titles });
    }));
    return { version: rec && rec.version, treffer };
  }, nom);
}

const pw = geheimnis();
const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: "new", args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 } });
const rapport = { am: new Date().toISOString(), passes: [] };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") (rapport.erreurs_console ||= []).push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => (rapport.erreurs_console ||= []).push("PAGEERROR " + String(e).slice(0, 300)));

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) { await warten(1000); dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto")); }
  if (!dedans) throw new Error("connexion impossible");

  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await stabil(page);
  await chercher(page, NOM);
  await stabil(page);

  for (let tour = 0; tour < 10; tour++) {
    const cartes = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).length, NOM);
    rapport.passes.push({ tour, cartes_avant: cartes });
    if (!cartes) break;
    const okCroix = await page.evaluate((nom) => {
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
      const x = carte && carte.querySelector(".wm-del");
      if (!x) return false;
      x.scrollIntoView({ block: "center" }); x.click(); return true;
    }, NOM);
    await warten(500);
    if (!okCroix) { rapport.passes[rapport.passes.length - 1].croix_introuvable = true; break; }
    const boite = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      return m ? { texte: (m.innerText || "").slice(0, 200), exige_un_mot: !!m.querySelector("input[placeholder]") } : null;
    });
    rapport.passes[rapport.passes.length - 1].boite = boite;
    if (boite && boite.exige_un_mot) {
      await page.evaluate(() => {
        const inp = document.querySelector(".modal-bg .modal input[placeholder]");
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await warten(400);
    }
    await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      const b = m && [...m.querySelectorAll("button")].find((x) => /löschen|OK/i.test(x.innerText || "") && !x.disabled);
      if (b) b.click();
    });
    await stabil(page);
  }

  await bild(page, "r08-a6-URGENCE-apres-nettoyage.jpeg");
  let reste = null;
  for (let i = 0; i < 15; i++) {
    reste = await planLesen(page, NOM);
    if (reste.treffer && !reste.treffer.length) break;
    await warten(1000);
  }
  rapport.sol_rendu_state_wa = reste;
  rapport.sol_rendu_mosaik = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).length, NOM);
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  await nav.close();
}
writeFileSync(join(process.cwd(), "docs", "AUTOPILOT", "V10", "R08-A6-NETTOYAGE-URGENCE.json"), JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify({ ok: !rapport.ERREUR, sol_rendu_mosaik: rapport.sol_rendu_mosaik, sol_rendu_state_wa: rapport.sol_rendu_state_wa }, null, 2));

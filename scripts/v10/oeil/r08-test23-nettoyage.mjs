// Nettoyage cible : supprime la Schulung P-R08-TEST23-SCHULUNG-SPERRE
// laissee par r08-test23-team-vortag-probe.mjs (la confirmation "OK, löschen"
// n'a pas abouti dans le tick precedent), et revérifie le plan (Sonntag
// desactive si vide, Samstag intact avec P-R01-VOLLZEIT — le semis fixe
// du dossier R08).
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const THEMA = "P-R08-TEST23-SCHULUNG-SPERRE";
const NOM_TEST = "P-R08-BAUSTELLE";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  return p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = {};

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
  }
  if (!dedans) throw new Error("connexion master : le menu ne s'est jamais rendu");

  await klickTexte(page, "PERSONAL & KOSTEN");
  await warten(500);
  await klickTexte(page, "Schulungen", { genau: false });
  await warten(1200);
  await bild(page, "r08-nettoyage-a-avant.jpeg");

  let reste = await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA);
  constats.presente_au_depart = reste;

  let tentatives = 0;
  while (reste && tentatives < 4) {
    tentatives++;
    const clicOk = await page.evaluate((thema) => {
      const rows = [...document.querySelectorAll(".tbl tbody tr")];
      const row = rows.find((r) => (r.innerText || "").includes(thema));
      const btn = row ? [...row.querySelectorAll("button.linkbtn")].find((b) => b.textContent.includes("🗑")) : null;
      if (!btn) return false;
      btn.click(); return true;
    }, THEMA);
    await warten(700);
    await bild(page, `r08-nettoyage-b-tentative${tentatives}-apres-clic-corbeille.jpeg`);
    const confirmOk = await klickTexte(page, "OK, löschen");
    await warten(1200);
    await bild(page, `r08-nettoyage-c-tentative${tentatives}-apres-confirmation.jpeg`);
    reste = await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA);
    constats[`tentative_${tentatives}`] = { clicOk, confirmOk, reste_apres: reste };
  }
  constats.schulung_supprimee_final = !reste;
  await bild(page, "r08-nettoyage-d-final.jpeg");

  // Re-verif du plan : Sonntag doit etre revenu vide/inactif, Samstag intact.
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await page.evaluate((placeholderBit, val) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle", NOM_TEST);
  await warten(1200);
  const cartes = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).map((c) => c.innerText.slice(0, 200)), NOM_TEST);
  constats.mosaik_final = cartes;
  await bild(page, "r08-nettoyage-e-mosaik-final.jpeg");

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}

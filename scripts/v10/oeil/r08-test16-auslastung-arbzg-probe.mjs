// ============================================================
//  V10 · R08 — TEST 16 : AUSLASTUNG, ARBZG, JOUE AU MOMENT DE LA SAISIE
//  (dossier R08, etalons n172 "le compte dit CE QUI fait le rouge",
//  n178 "le panneau compte des problemes, pas des lignes", n179 "la
//  pastille de repos suit le JOUR").
//
//  Continue le dossier R08 (commit bb7be153, K-0076) : reprend
//  P-R08-BAUSTELLE, Kasten "Samstag" (07:00-15:00), et rouvre le
//  Planungs-Assistent DEJA prouve vert par K-0076 (6 candidats libres,
//  69 gesperrt nommes). Ce tick lit, SANS RIEN PLANIFIER, si chaque
//  candidat libre porte deja son propre chip Auslastung (Sigma h/W) et
//  son eventuel badge ArbZG -- la preuve que TEST 16 exige : le signal
//  se voit AU MOMENT DE LA SAISIE (dans l'assistant, avant tout clic
//  "einplanen"), pas seulement dans un ecran de controle separe.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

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

const constats = { test16: null, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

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
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickTexte(page, "PLANUNG");
  await warten(600);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);
  const t1 = await texte(page);
  if (!/Wochenplan|KW /.test(t1)) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);

  const clique = await klickTexte(page, "Assistent", { tag: "button" });
  if (!clique) throw new Error("clic sur le bouton Assistent a echoue");
  await warten(1000);
  await bild(page, "r08-t16-a-assistent-ouvert.jpeg");

  // Lire, pour chaque candidat libre du panneau, son chip Sigma h/W et son
  // eventuel badge ArbZG — sans cliquer sur "einplanen".
  const releve = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    const lignes = [...panneau.querySelectorAll(".team-pill")];
    const details = lignes.map((l) => {
      const nom = (l.innerText || "").split("\n")[0].trim();
      const sigma = [...l.querySelectorAll("em, .fns")].map((e) => e.innerText.trim()).find((t) => /h\/W/.test(t)) || null;
      const arbzgBadge = [...l.querySelectorAll(".wchip")].map((e) => e.innerText.trim()).find((t) => /ArbZG/i.test(t)) || null;
      return { nom, chip_auslastung_h_par_semaine: sigma, badge_arbzg: arbzgBadge, html_snippet: l.innerHTML.slice(0, 400) };
    });
    return { total_lignes: lignes.length, details, texte_complet: panneau.innerText.slice(0, 2000) };
  });
  if (!releve) throw new Error("panneau .frei-list absent apres clic — l'assistant ne s'est pas ouvert");

  constats.test16 = releve;
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}

// ============================================================
//  V10 · R08 — TEST 15 : PRÉALABLE MANQUANT, POSÉ UNE FOIS.
//
//  Le premier passage de r08-test15-adressen-matrix-probe.mjs (28.08)
//  a mesuré que les SOUS-TESTS ② (n174, adresse absurde) et ③ (cas
//  positif) rendaient tous deux « Für diese Baustelle ist keine
//  Adresse hinterlegt » — la MÊME réponse que le sous-test ①, qui la
//  déclenche EXPRÈS. Cause : P-R08-BAUSTELLE existe bien dans le plan
//  (K-0073, Kasten Samstag 07:00-15:00) mais son adresse n'a JAMAIS été
//  saisie dans le carnet `sd.baustellenAdr` (Kraftstoff → Auswertung →
//  📍 Adressen, App.jsx l.6290) — un champ SÉPARÉ de « la Baustelle
//  existe dans le plan ». Le dossier hérité (K-0073) confirmait le
//  premier fait, jamais le second ; l'hypothèse du tick mort qui a
//  écrit le probe ("adresse réelle, posée au tick K-0073") était fausse.
//
//  CE SCRIPT POSE CETTE ADRESSE UNE FOIS, COMME LE SOL P-* DES
//  MITARBEITER (Wortlaut 174/175, préalable qui RESTE pour toute la
//  campagne) : une saisie normale, par le rôle kraftstoff/master, dans
//  l'écran prévu à cet effet — aucune écriture directe en base, aucun
//  contournement de l'UI. Adresse choisie DIFFÉRENTE de celle des
//  sous-tests Unterkunft (Mannheim) pour que le calcul de distance du
//  cas positif soit un VRAI calcul, pas un aller-retour sur la même
//  adresse.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const BAUSTELLE = "P-R08-BAUSTELLE";
const ADRESSE_BAUSTELLE = "Hauptstraße 1, 69117 Heidelberg, Deutschland";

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
  page.on("console", (m) => { if (m.type() === "error") (constats.erreurs_console ||= []).push(m.text().slice(0, 300)); });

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

  await klickTexte(page, "Kraftstoff", { genau: false });
  await warten(1200);
  await klickTexte(page, "Auswertung (Wochen-Tabelle)", { genau: false });
  await warten(800);
  await klickTexte(page, "Adressen", { genau: false });
  await warten(800);
  await bild(page, "r08-t15-h-adressen-avant.jpeg");

  const avant = await page.evaluate((baustelle) => {
    const row = [...document.querySelectorAll("table.tbl tr")].find((tr) => (tr.querySelector("td")?.textContent || "").trim() === baustelle);
    return row ? (row.querySelectorAll("td")[1]?.querySelector("input")?.value ?? null) : "ROW_INTROUVABLE";
  }, BAUSTELLE);
  constats.adresse_avant = avant;

  if (!avant) {
    const pose = await page.evaluate((baustelle, adresse) => {
      const row = [...document.querySelectorAll("table.tbl tr")].find((tr) => (tr.querySelector("td")?.textContent || "").trim() === baustelle);
      const inp = row?.querySelectorAll("td")[1]?.querySelector("input");
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, adresse);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      // React 17+ délègue onBlur via « focusout » (qui bubble), pas « blur »
      // (qui ne bubble jamais) — sans focus() réel au préalable, un « blur »
      // seul ne remonte jamais jusqu'au listener délégué à la racine.
      inp.focus();
      inp.dispatchEvent(new Event("focusout", { bubbles: true }));
      inp.blur();
      return true;
    }, BAUSTELLE, ADRESSE_BAUSTELLE);
    constats.pose_tentee = pose;
    await warten(600);
  } else {
    constats.pose_tentee = "deja_presente_rien_pose";
  }

  await bild(page, "r08-t15-i-adressen-apres.jpeg");
  const apres = await page.evaluate((baustelle) => {
    const row = [...document.querySelectorAll("table.tbl tr")].find((tr) => (tr.querySelector("td")?.textContent || "").trim() === baustelle);
    return row ? (row.querySelectorAll("td")[1]?.querySelector("input")?.value ?? null) : "ROW_INTROUVABLE";
  }, BAUSTELLE);
  constats.adresse_apres = apres;

  // Recharge et relit : preuve que ce n'est pas seulement local au champ,
  // mais bien commis à sd.baustellenAdr (state), donc persistant.
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(4000);
  let dedans2 = false;
  for (let i = 0; i < 20 && !dedans2; i++) {
    await warten(500);
    dedans2 = await page.evaluate(() => document.body.innerText.includes("Wochenplan") || document.body.innerText.includes("Kraftstoff"));
  }
  constats.rechargement_menu_rendu = dedans2;
  const c1 = await klickTexte(page, "Kraftstoff", { genau: false });
  constats.clic_kraftstoff = c1;
  await warten(1200);
  const c2 = await klickTexte(page, "Auswertung (Wochen-Tabelle)", { genau: false });
  constats.clic_auswertung = c2;
  await warten(800);
  const c3 = await klickTexte(page, "Adressen", { genau: false });
  constats.clic_adressen = c3;
  await warten(800);
  const relu = await page.evaluate((baustelle) => {
    const row = [...document.querySelectorAll("table.tbl tr")].find((tr) => (tr.querySelector("td")?.textContent || "").trim() === baustelle);
    return row ? (row.querySelectorAll("td")[1]?.querySelector("input")?.value ?? null) : "ROW_INTROUVABLE";
  }, BAUSTELLE);
  constats.adresse_apres_rechargement = relu;
  await bild(page, "r08-t15-j-adressen-apres-reload.jpeg");

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}

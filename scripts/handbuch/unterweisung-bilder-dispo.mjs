// ============================================================
//  Unterweisungen — captures des profils de la Disposition, en allemand.
//    node scripts/handbuch/unterweisung-bilder-dispo.mjs [profils]
//  Necessite Chrome + puppeteer-core et le serveur de dev lance.
//
//  Les 498 captures des notices sont FRANCAISES : seuls le Mitarbeiter et
//  l'ecran de connexion existent en allemand. Une Unterweisung allemande ne
//  peut pas montrer un ecran francais, elle demanderait de reconnaitre des
//  mots que personne ne verra. Cette campagne prend donc, pour chaque
//  profil, les SEULS ecrans que son Unterweisung nomme. Une trentaine
//  d'images au lieu de cinq cents.
//
//  Masquage (exigence du 10.09.2026) : « Gemeldet als », « Abgerechnet als »
//  et tout ce qui touche au titre de sejour disparaissent avant le cliche.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { maskieren, MASK_CSS } from "./maskieren.mjs";
import { DROLE_LABEL } from "../../src/lib/roles.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const CHROMES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
const BASE = process.env.JOSAN_URL || "http://localhost:5173";
const OUT = resolve(ICI, "../../docs/handbuch/bilder");

// Les ecrans que chaque Unterweisung nomme, et leur libelle dans le menu
// allemand. Le libelle sert au clic : l'identifiant interne n'est pas rendu.
const PLAN = ["plan", "Wochenplan"];
const CAMPAGNE = [
  ["einsatzleiter", [PLAN, ["unbest", "Bestätigungen"], ["durchfuehrung", "Durchführung"], ["antr", "Anträge"]]],
  ["teamleiter", [["koord", "Koordination"], ["todosall", "Alle Aufgaben"], ["ziele", "Ziele"], ["ueberwachung", "Überwachung"]]],
  ["chefin", [["gfcockpit", "Zahlen-Cockpit"], ["berichte", "Berichte"], ["ueberwachung", "Überwachung"]]],
  ["master", [["stamm", "Stammdaten"], ["verlauf", "Verlauf (wer hat was getan)"], ["diagnose", "System-Health"], ["datencenter", "Datencenter"]]],
  ["kraftstoff", [["fuel", "Kraftstoff"], PLAN]],
  ["fuhrpark", [["fzliste", "Fahrzeugliste"], ["fzwartung", "TÜV & Wartung"], ["fzprotokoll", "Übergabe-Protokolle"], ["fzfuehrerschein", "Führerscheine"]]],
  ["material", [["material", "Material"], ["matverfolgung", "Material-QR"]]],
  ["lnb", [["ln", "Leistungsnachweise"], ["speicher", "Speicher"]]],
  ["verwaltung", [["dokumente", "Dokumente & Befähigungen"], ["urlaubverw", "Urlaub"], ["schulungen", "Schulungen"], ["medizinisch", "Medizin. Unterlagen"]]],
  ["lohn", [["lohnauto", "Lohn (automatisch)"], ["lohnmonat", "Lohn-Monat"], ["loehne", "Stundenlöhne"]]],
  ["statistiker", [["rentab", "Rentabilität je Baustelle"], ["defizit", "Defizit-Analyse"], ["statzuord", "Kosten-Zuordnung"]]],
  ["projektmanager", [["projekte", "Projekte & Nachträge"]]],
  // 11.09.2026 : Unterkunft et Fahrgemeinschaft sont des PROFILS a part
  // entiere (decision du 08.08), pas seulement des modules. Les avoir pris
  // pour des sujets transversaux, comme dans la collection des notices,
  // avait laisse deux comptes sans consigne ecrite.
  ["unterkunft", [["unterkunft", "Unterkunft"], ["abwesenheiten", "Abwesenheiten"]]],
  ["fahrgemeinschaft", [["fahrgemeinschaft", "Fahrgemeinschaft"], ["fzzuord", "Auto ↔ Mitarbeiter"]]],
];

const SHOT_CSS = `
body.shot .demo-bar{display:none!important}
body.shot .demoact .mainbar,body.shot.demoact .mainbar{top:0!important}
body.shot .wtoast{display:none!important}
/* Le bandeau de changement de role et les autres bulles : vrais dans
   l'instant, faux dans un document qui vivra un an. */
body.shot .toast,body.shot .toasts{display:none!important}
body.shot .bday-banner{display:none!important}
${MASK_CSS}
`;

// La machine porte la campagne V10 (des dizaines de Chrome) : une
// navigation peut demander plusieurs minutes. Le delai est donc reglable.
const TO = +process.env.JOSAN_TIMEOUT || 180000;
const H_HERO = 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const faits = [];
const rates = [];
mkdirSync(OUT, { recursive: true });

async function setLangue(page, code) {
  await page.evaluate((l) => {
    for (const s of document.querySelectorAll("select.lang-sel")) {
      if (s.value === l) continue;
      const proto = Object.getPrototypeOf(s);
      const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (setter) setter.call(s, l); else s.value = l;
      s.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, code);
  await sleep(700);
}

/** Zone a photographier : le contenu seul, sans la barre laterale. */
async function zone(page) {
  return page.evaluate(() => {
    const m = document.querySelector(".main");
    const s = document.querySelector(".side");
    const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    if (m && s) { const b = m.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), h }; }
    return { x: 0, w: window.innerWidth, h };
  });
}

async function cliche(page, nom, z) {
  await maskieren(page);
  await page.evaluate(() => document.body.classList.add("shot"));
  await sleep(160);
  const buf = await page.screenshot({
    clip: { x: z.x, y: 0, width: z.w, height: H_HERO }, type: "webp", quality: 82,
  });
  await page.evaluate(() => document.body.classList.remove("shot"));
  const f = "uwd__" + nom + ".webp";
  try { writeFileSync(resolve(OUT, f), buf); } catch (e) { console.log("  !  " + f + " " + e.code); }
  faits.push(nom);
  console.log("  · " + nom.padEnd(30) + f);
}

async function main() {
  if (!CHROME) { console.error("Chrome introuvable, renseignez CHROME_PATH."); process.exit(1); }
  const NUR = process.argv[2] ? new Set(process.argv[2].split(",")) : null;
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--hide-scrollbars", "--font-render-hinting=none"],
    defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 1.5 },
  });
  const page = await browser.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("filechooser", (fc) => fc.cancel().catch(() => {}));

  console.log("-> " + BASE + " (mode demo, aucune ecriture vers la base)");
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: TO });
  await page.evaluate(() => sessionStorage.setItem("josan_demo", "1"));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: TO });
  await page.waitForSelector(".side-nav", { timeout: TO });
  await page.waitForSelector(".drp-btn", { timeout: TO });
  await sleep(2500);

  for (const [role, vues] of CAMPAGNE) {
    if (NUR && !NUR.has(role)) continue;
    const label = DROLE_LABEL[role];
    await setLangue(page, "de");
    await page.evaluate(() => document.querySelector(".drp-btn")?.click());
    await sleep(350);
    const pris = await page.evaluate((l) => {
      const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(l));
      if (!b) return false; b.click(); return true;
    }, label);
    if (!pris) { rates.push(role); console.log("  x profil introuvable : " + role + " (" + label + ")"); continue; }
    await sleep(1600);
    await setLangue(page, "de");
    await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});
    console.log("\n=== " + role + " (" + label + ")");

    // Tous les groupes du menu ouverts : le clic se fait ensuite au libelle,
    // sans dependre de l'ordre des groupes, qui change avec les droits.
    await page.evaluate(() => {
      for (const g of document.querySelectorAll(".side-grp:not(.mvs-grp)")) {
        if (!g.classList.contains("gopen")) g.querySelector(".side-grp-h")?.click();
      }
    });
    await sleep(500);

    for (const [id, lbl] of vues) {
      const ok = await page.evaluate((L) => {
        const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const b = [...document.querySelectorAll(".side-grp-items button")]
          .find((x) => norm(x.innerText) === norm(L) || norm(x.innerText).startsWith(norm(L)));
        if (!b) return false; b.click(); return true;
      }, lbl);
      if (!ok) { rates.push(role + "/" + id); console.log("  x " + id + " (" + lbl + ") introuvable"); continue; }
      await sleep(1600);
      const z = await zone(page);
      await cliche(page, role + "__" + id, z);
    }
  }

  await browser.close();
  console.log("\n" + faits.length + " captures dans " + OUT);
  if (rates.length) console.log("  manquantes : " + rates.join(", "));
}
main().catch((e) => { console.error(e); process.exit(1); });

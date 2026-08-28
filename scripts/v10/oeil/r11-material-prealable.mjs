// ============================================================
//  V10 · R11 — L'ÉTAT DU PRÉALABLE MATÉRIEL (Wortlaut 174/175).
//
//  Avant de jouer la batterie R11 (TEST 60-66), le préalable exige des
//  articles P-* à l'inventaire, des unités P-* étiquetées, une
//  Baustelle P-*. Cette sonde NE FAIT QUE LIRE (la porte de l'app,
//  `window.storage.get`, en tant que `master`) et dit CE QUI EXISTE
//  DÉJÀ, pour que le tick ne recrée jamais ce qui tient déjà.
//
//  Usage : node scripts/v10/oeil/r11-material-prealable.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto")
      && document.body.innerText.includes("Showroom"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }

  const lecture = await page.evaluate(async () => {
    const out = {};
    try {
      const rep = await window.storage.get("state:material", true);
      if (!rep || rep.value == null) { out.material = { da: false }; }
      else {
        const o = JSON.parse(rep.value);
        const inventar = Array.isArray(o.inventar) ? o.inventar : [];
        const bewegungen = Array.isArray(o.bewegungen) ? o.bewegungen : [];
        const rueckgaben = Array.isArray(o.rueckgaben) ? o.rueckgaben : [];
        const pArtikel = inventar.filter((a) => /^P-/i.test(a.name || a.id || ""));
        const pBewegungen = bewegungen.filter((b) => /^P-/i.test(b.artikelId || "") || /^P-/i.test(b.baustelle || ""));
        out.material = {
          da: true,
          zeichen: rep.value.length,
          allekeys: Object.keys(o),
          inventarGesamt: inventar.length,
          inventarP: pArtikel.map((a) => ({ id: a.id, name: a.name, bestand: a.bestand })),
          bewegungenGesamt: bewegungen.length,
          bewegungenP: pBewegungen.length,
          rueckgabenGesamt: rueckgaben.length,
        };
      }
    } catch (e) { out.material = { fehler: String(e).slice(0, 200) }; }
    try {
      const rep = await window.storage.get("app:stammdaten", true);
      const o = rep && rep.value ? JSON.parse(rep.value) : {};
      const adr = o.baustellenAdr ? Object.keys(o.baustellenAdr) : [];
      out.baustellenP = adr.filter((n) => /^P-/i.test(n));
      out.baustellenGesamt = adr.length;
    } catch (e) { out.baustellenP = []; out.fehlerBaustellen = String(e).slice(0, 200); }
    // 28.08 — CE QUE `baustellenAdr` MESURE N'EST PAS LE PREALABLE.
    // `baustellenAdr` ne porte qu'une ADRESSE optionnelle, tapee a la main
    // dans Stammdaten pour une Baustelle deja active — vide, elle dit
    // « personne n'a rempli l'adresse », pas « aucune Baustelle P-*
    // n'existe ». Le vrai signal qu'utilise l'ecran (`aktiveBaustellenNamen`,
    // src/lib/woche.js, lu par MaterialAktionSheet pour peupler son menu
    // deroulant) vient de `plan:index` + `plan:week:<tag>` : un titre de
    // Kasten dont AU MOINS un jour porte un horaire, un client ou un A-Nr.
    // Reimplemente ici (format PACKE : d[i] = [uhrzeit,kunde,anr,...]),
    // faute d'un pont expose vers le module reel.
    try {
      const tags = await window.storage.get("plan:index", true).then((r) => (r && r.value ? JSON.parse(r.value) : []));
      const noms = new Set();
      for (const tag of Array.isArray(tags) ? tags : []) {
        const rep = await window.storage.get("plan:week:" + tag, true);
        const w = rep && rep.value ? JSON.parse(rep.value) : null;
        for (const b of (w && w.blocks) || []) {
          const actif = (b.d || []).some((d) => (d[0] || d[1] || d[2]));
          if (!actif) continue;
          const titre = (b.t || []).find(Boolean);
          if (titre) noms.add(titre);
        }
      }
      out.baustellenAktifs = [...noms].sort();
      out.baustellenAktifsP = [...noms].filter((n) => /^P-/i.test(n)).sort();
    } catch (e) { out.baustellenAktifsP = []; out.fehlerBaustellenAktifs = String(e).slice(0, 200); }
    return out;
  });
  rapport.lecture = lecture;
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R11-PREALABLE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));

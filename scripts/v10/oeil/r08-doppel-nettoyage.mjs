// V10 · R08 — RENDRE LE SOL apres r08-phantomkarte-2-probe.mjs.
// La sonde a supprime la carte FANTOME (Montag) : `delSchicht` a vide
// `titles[0]`, mais le vrai Kasten (Donnerstag, 07:00-15:00) est reste.
// Ici on supprime le Kasten ENTIER par la cascade normale (mot de la boite),
// puis on relit le mosaique — et on verifie que l'heritee n'a pas bouge.
//
// 03.09.2026 — ADAPTATION (tick oeil-48). Trois defauts d'INSTRUMENT reperes
// en confrontant ce nettoyeur a src/ tel qu'il est cette nuit :
//  · le mot de confirmation etait ecrit en dur (« LÖSCHEN ») alors que la
//    boite le TRADUIT (App.jsx l.1009/2875 : `wort:tt("LÖSCHEN")`) et le porte
//    elle-meme dans le placeholder de son champ (Bestaetigen.jsx l.118-124,
//    seul champ de la boite en autocapitalize="characters") — si une sonde
//    precedente a laisse la session dans une autre langue, le nettoyage
//    echouait en silence et rendait un sol SALE. On lit le mot A L'ECRAN ;
//  · aucun retour n'etait verifie : `klick("PLANUNG")`/`klick("Wochenplan")`
//    pouvaient rendre false et le script imprimait « APRES :: [] » — un VERT
//    MENSONGER (l'ecran n'avait jamais ete ouvert) ;
//  · le cliche partait en chemin RELATIF (famille K-0997 : les chemins
//    relatifs ont fabrique R08/ et UserswilfrJosanV10profil/ a la racine) —
//    il est desormais ancre sur le depot, calcule depuis import.meta.url.
// Portee assumee : le mosaique ne montre QUE la semaine affichee (App.jsx
// l.4185+, `search` filtre `week.blocks`) — ce nettoyeur rend le sol de la
// semaine courante, pas des autres.
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = process.env.R08_NOM || "P-R08-DOPPEL";

const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
  $c = Import-Clixml '${COFFRE}'
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
  try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");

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

// 03.09.2026 — le mot exige est celui que la boite AFFICHE (placeholder du
// champ autocapitalize="characters", Bestaetigen.jsx l.120-124), jamais une
// constante allemande : la boite parle la langue de la session.
const CHAMP_MOT = 'input[autocapitalize="characters"]';
const motDeLaBoite = (p) => p.evaluate((sel) => {
  const m = document.querySelector(".modal-bg .modal");
  const inp = m && (m.querySelector(sel) || [...m.querySelectorAll("input[placeholder]")].pop());
  return inp ? (inp.getAttribute("placeholder") || "") : null;
}, CHAMP_MOT);

const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 } });
let reste = null;
const incidents = [];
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
  // 03.09.2026 — retours VERIFIES : sans cela, « APRES :: [] » pouvait dire
  // « sol rendu » alors que le Wochenplan n'avait jamais ete ouvert.
  if (!await klick(page, "PLANUNG")) throw new Error("entree de menu « PLANUNG » introuvable");
  await warten(500);
  if (!await klick(page, "Wochenplan")) throw new Error("entree « Wochenplan » introuvable");
  await stabil(page);
  if (!/KW /.test(await page.evaluate(() => document.body.innerText))) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

  console.log("AVANT :: " + JSON.stringify(await karten(page, NOM)));
  for (let tour = 0; tour < 4; tour++) {
    if (!(await karten(page, NOM)).length) break;
    const croix = await page.evaluate((nom) => {
      const c = [...document.querySelectorAll(".wm-card")].find((x) => (x.innerText || "").includes(nom));
      const x = c && c.querySelector(".wm-del");
      if (!x) return false;
      x.scrollIntoView({ block: "center" }); x.click(); return true;
    }, NOM);
    if (!croix) { incidents.push("tour " + tour + " : croix .wm-del absente de la carte"); break; }
    await stabil(page, 500);
    const boite = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      return m ? (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160) : null;
    });
    console.log("BOITE :: " + boite);
    if (!boite) { incidents.push("tour " + tour + " : aucune boite de confirmation apres la croix"); break; }
    const mot = await motDeLaBoite(page);
    if (mot) {
      await page.evaluate((sel, mot) => {
        const m = document.querySelector(".modal-bg .modal");
        const inp = m && (m.querySelector(sel) || [...m.querySelectorAll("input[placeholder]")].pop());
        if (!inp) return;
        const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        s.call(inp, mot); inp.dispatchEvent(new Event("input", { bubbles: true }));
      }, CHAMP_MOT, mot);
      await warten(400);
    }
    const okClique = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      const boutons = m ? [...m.querySelectorAll("button")].filter((x) => !x.disabled) : [];
      const b = boutons.find((x) => /löschen|supprim|delete|sil|usu|şterge|OK/i.test(x.innerText || ""))
        || boutons[boutons.length - 1];
      if (!b) return false;
      b.click(); return true;
    });
    if (!okClique) { incidents.push("tour " + tour + " : aucun bouton actif dans la boite (mot refuse ?)"); break; }
    await stabil(page);
  }
  await warten(1500);
  reste = await karten(page, NOM);
  console.log("APRES :: " + JSON.stringify(reste));
  console.log("HERITEE :: " + JSON.stringify(await karten(page, "P-R08-BAUSTELLE")));
  await page.screenshot({ path: join(repo, "r08-p10-sol-rendu-doppel.jpeg"), type: "jpeg", quality: 80 });
} finally { await nav.close(); }

// 03.09.2026 — un nettoyeur qui laisse des cartes n'est pas vert : il le dit
// et sort en 1, pour que la ronde ne prenne pas un sol sale pour un sol rendu.
if (incidents.length) console.log("INCIDENTS :: " + JSON.stringify(incidents));
const verdict = !!reste && !reste.length && !incidents.length;
console.log("VERDICT :: " + (verdict ? "sol rendu" : "SOL NON RENDU"));
if (!verdict) process.exitCode = 1;

// KOMM 08.11.2026 — RESPONSIVE de « Team » (Kommunikation, côté Dispo), sur le modèle de
// ma-groessen.mjs. Wilfrid : « Team remplace Showroom et Mitteilungen » (Anträge
// garde sa carte, 00:42Z) ; tout doit
// être responsive, quelle que soit la taille de l'écran.
// Lance `vite` en développement (harnais `?dev=dispo` : compte Disposition/master et données
// démo locales — aucune base, aucun réseau, jamais le staging ni la prod), ouvre Team (showroom),
// Mitteilungen (msgs), et, hors Team, Anträge (antr) et WhatsApp (wa), à 15 tailles, et mesure :
//   1. aucun défilement horizontal de la page ;
//   2. la bande Kommunikation : 6 cartes ; sur Team/Mitteilungen, la barre d'onglets
//      Team (Chats · Mitteilungen) est là, sur Anträge et WhatsApp elle n'y est pas ;
//   3. aucun élément de la bande hors écran (hors conteneur qui défile lui-même) ;
//   4. chaque onglet Team ATTEIGNABLE : amené dans la vue, son centre frappe bien l'onglet,
//      il fait au moins 44 px de haut, et son libellé n'est pas coupé ;
//   5. (B1, C.rel-css) chaque libellé d'onglet tient sur UNE ligne (Range.getClientRects), et la
//      barre d'onglets est SOUS les cartes (son haut sous le bas de la rangée des cartes) ;
//   6. (K1, C.rel-k4) Team = le chat seul : sur l'écran Team, rien entre la bande et le chat
//      (ni « Team online », ni bandeau, ni Gruppen au-dessus), et le chat est visible au PREMIER
//      écran (page en haut) : au moins 240 px du chat dans la fenêtre, sur toute taille ≥ 700 px de haut.
// Usage : node scripts/v10/komm-team-groessen.mjs (code 0 = 0 défaut).
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5197;
const GROESSEN = process.env.KT_GROESSE ? [process.env.KT_GROESSE.split("x").map(Number)] : [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const SCHIRME = [["showroom", true], ["msgs", true], ["antr", false], ["wa", false]];
const BASE = `http://127.0.0.1:${PORT}`;

const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const messen = ({ vw, vh, mitTeam, view }) => {
  const de = document.documentElement;
  de.style.scrollBehavior = "auto";
  const sichtbar = (e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden") return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth) return true; } return false; };
  const band = document.querySelector('[data-anker="zentrale.kommunikation"]');
  if (!band) return { fehlt: "bande" };
  const karten = [...band.querySelectorAll(".zentrale-glied")].filter(sichtbar).length;
  const leiste = band.querySelector('[data-anker="zentrale.kommunikation.team"]');
  const raus = [...band.querySelectorAll("*")].filter((e) => sichtbar(e) && !imScroll(e)
    && (e.getBoundingClientRect().right > vw + 1 || e.getBoundingClientRect().left < -1)).length;
  const fehler = [];
  if (mitTeam) {
    const reiter = leiste ? [...leiste.querySelectorAll("button")] : [];
    if (reiter.length !== 2) fehler.push("onglets " + reiter.length);
    for (const e of reiter) {
      e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const r = e.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!top || !(top === e || e.contains(top))) fehler.push("recouvert " + e.textContent);
      if (r.height < 43.5) fehler.push("bas " + e.textContent + " " + Math.round(r.height));
      if (e.scrollWidth > e.clientWidth + 1) fehler.push("coupé " + e.textContent);
      if (r.right > vw + 1 || r.left < -1) fehler.push("hors écran " + e.textContent);
      const rg = document.createRange(); rg.selectNodeContents(e);
      const zeilen = new Set([...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size;
      if (zeilen > 1) fehler.push(`« ${e.textContent} » sur ${zeilen} lignes`);
    }
    const glieder = band.querySelector(".zentrale-glieder");
    if (leiste && glieder && leiste.getBoundingClientRect().top < glieder.getBoundingClientRect().bottom - 1) fehler.push("onglets à côté des cartes, pas dessous");
  } else if (leiste) fehler.push("onglets Team sur un écran hors Team");
  window.scrollTo(0, 0);
  if (view === "showroom") {
    const chat = document.querySelector('[data-anker="team.chat"]');
    if (!chat) fehler.push("chat Team absent");
    else {
      const oben = chat.getBoundingClientRect().top;
      const bandUnten = band.getBoundingClientRect().bottom;
      const dazwischen = [...document.querySelectorAll('[data-anker="dispoteam.leiste"], [data-anker="team.gruppen"], [data-anker="team.push"]')]
        .filter((e) => sichtbar(e) && e.getBoundingClientRect().bottom <= oben + 1 && e.getBoundingClientRect().top >= bandUnten - 1);
      for (const e of dazwischen) fehler.push("au-dessus du chat : " + e.getAttribute("data-anker"));
      if (vh >= 700 && vh - oben < 240) fehler.push(`chat hors du premier écran (haut à ${Math.round(oben)} px sur ${vh})`);
    }
  }
  return { ueber: de.scrollWidth - de.clientWidth, karten, raus, fehler };
};

const browser = await chromium.launch();
let defekte = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
  if (await page.$(".pw-tile")) { await page.$eval(".pw-tile", (e) => e.click()); }
  await page.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
  for (const [vw, vh] of GROESSEN) {
    await page.setViewportSize({ width: vw, height: vh });
    for (const [view, mitTeam] of SCHIRME) {
      // Comme un utilisateur : l'entrée « Kommunikation » du menu (elle ouvre le premier écran
      // qui porte un compte, règle G1), puis la bande — l'onglet Team ou la carte de l'écran.
      if (!(await page.$('[data-anker="zentrale.kommunikation"]'))) await page.$eval('[data-view="showroom"]', (e) => e.click());
      await page.waitForSelector('[data-anker="zentrale.kommunikation"]', { timeout: 30000 }).catch(() => {});
      // Hors Team (ex. WhatsApp), la barre d'onglets n'existe pas : d'abord la carte Team.
      if (mitTeam && !(await page.$('[data-anker="zentrale.kommunikation.team"]'))) {
        await page.$eval('[data-anker="zentrale.kommunikation.showroom"]', (e) => e.click()).catch(() => {});
        await page.waitForSelector('[data-anker="zentrale.kommunikation.team"]', { timeout: 30000 }).catch(() => {});
      }
      const ziel = mitTeam ? `zentrale.kommunikation.team.${view}` : `zentrale.kommunikation.${view}`;
      await page.$eval(`[data-anker="${ziel}"]`, (e) => e.click()).catch(() => {});
      if (mitTeam) await page.waitForSelector(`[data-anker="zentrale.kommunikation.team.${view}"][aria-current="page"]`, { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(250);
      await page.evaluate(() => window.scrollTo(0, 0));
      const m = await page.evaluate(messen, { vw, vh, mitTeam, view });
      const probleme = [];
      if (m.fehlt) probleme.push("absente : " + m.fehlt);
      else {
        if (m.ueber > 0) probleme.push(`défilement horizontal ${m.ueber}px`);
        if (m.karten !== 6) probleme.push(`${m.karten} cartes`);
        if (m.raus) probleme.push(`${m.raus} éléments de la bande hors écran`);
        probleme.push(...m.fehler);
      }
      defekte += probleme.length;
      console.log(`${String(vw).padStart(4)}×${String(vh).padEnd(4)} ${view.padEnd(9)} ${probleme.length ? "✗ " + probleme.join(" · ") : "✓"}`);
    }
  }
} finally {
  await browser.close();
  vite.kill();
}
console.log(`\nKOMM Team responsive : ${defekte} défaut(s) sur ${GROESSEN.length} tailles × ${SCHIRME.length} écrans`);
process.exit(defekte ? 1 : 0);

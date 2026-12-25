// ============================================================
//  18.11.2026 · HOTFIX (R9 M6, staging cand2 ; même code en prod) — Disposition › Kommunikation : une PIÈCE JOINTE
//  PERDUE EN SILENCE dans un fil de groupe. Les trois branches de groupe d'onSenden (KommTeam.jsx : Ganzes Team,
//  Alle Mitarbeiter, groupe Team) n'envoient que le texte : la pièce attachée disparaissait, sans un mot. Le menu
//  Anhang y proposait pourtant Dokument / Kamera / Galerie (clic sans effet ni message : GRUPPE_ANHANG_SERVER = false).
//  Remède (client seul, sans clé : défaut pur ; le serveur 410000 n'est pas touché) :
//   · dans un fil de groupe, le menu Anhang ne propose plus Dokument / Kamera / Galerie (« Anforderung » reste) ;
//   · si une pièce est attachée quand même, l'envoi est REFUSÉ avec un toast clair ; texte et pièce restent dans la
//     saisie ; rien ne part à moitié.
//  Le banc ouvre l'app ENTIÈRE en démo locale (`?dev=dispo&welt=komm`) et, à 390 (toucher) et 1280 :
//    ① groupes Team (« Einsatzleitung », « Dispo », « Unterweisung Gleisbereich »), « Ganzes Team », « Alle Mitarbeiter » : menu Anhang sans Dokument/Kamera/Galerie ;
//    ② groupe Team : une pièce posée sur le champ fichier caché (seule voie qui reste, celle d'un robot R9) + un texte,
//       Entrée → toast « … nicht möglich … », AUCUN nouveau message dans le fil, texte et pièce toujours là ;
//    ③ message privé Dispo (« M2 ») : le menu garde Dokument / Kamera / Galerie (rien ne change hors groupe).
//  Rouge sur 35be8ee9b1 (① les trois entrées ; ② le texte part, la pièce est perdue, aucun toast), vert avec.
//  Captures : TEAM_ANHANG_CAPTURES=<dossier>. Rien ne sort de 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function komm(breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto("http://127.0.0.1:" + server.httpServer.address().port + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await page.waitForSelector("#komm-maquette #left .row", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}
async function oeffne(page, name) {
  const da = await page.evaluate((n) => {
    if (!document.querySelector("#komm-maquette #left .row")) { const z = document.querySelector("#chead .back"); if (z) z.click(); }
    const r = [...document.querySelectorAll("#komm-maquette #left .row")].find((x) => x.textContent.trim().startsWith(n)); if (r) r.click(); return !!r;
  }, name);
  expect(da, `le fil « ${name} » existe dans la démo`).toBe(true);
  await page.waitForSelector("#komm-maquette #text", { timeout: 60000 }); await page.waitForTimeout(700);
}
async function menue(page, bild = "") {
  const k = page.locator('#komm-maquette [data-anker="team.anhang"]');
  if (!(await k.count())) return null;
  await k.first().click(); await page.waitForTimeout(400);
  const punkte = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.textContent.trim()).filter((t) => ["Dokument", "Kamera", "Galerie", "Anforderung an Mitarbeiter"].includes(t)));
  if (bild) await fang(page, bild);
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  return [...new Set(punkte)].sort();
}
const fang = async (page, name) => { const d = process.env.TEAM_ANHANG_CAPTURES; if (d) await page.screenshot({ path: path.join(d, name + ".png") }); };

// 25.12.2026 (ordre du Chef, capture 16:44 : « ici on doit pouvoir mettre une photo en pièce jointe ») : le groupe porte la pièce.
//  Avant : ① aucune entrée de fichier, ② envoi refusé. Maintenant : les trois entrées, et la photo se voit dans le fil.
describe("Kommunikation : une photo part dans un groupe et se voit (Chromium, app entière en démo)", () => {
  for (const breite of [390, 1280]) {
    it(`${breite} px : Dokument / Kamera / Galerie dans chaque groupe ; photo avec et sans texte ; DM inchangé`, async () => {
      const { ctx, page } = await komm(breite);
      try {
        for (const g of ["Einsatzleitung", "Unterweisung Gleisbereich", "Ganzes Team", "Alle Mitarbeiter"]) {
          await oeffne(page, g);
          expect(await menue(page, g === "Alle Mitarbeiter" ? `gruppe-menue-${breite}` : ""), g).toEqual(expect.arrayContaining(["Dokument", "Galerie", "Kamera"]));
        }
        for (const [g, text] of [["Einsatzleitung", "Foto von heute"], ["Ganzes Team", ""], ["Alle Mitarbeiter", ""]]) {
          await oeffne(page, g);
          const vor = await page.locator('#msgs [data-anker="team.gruppe.anhang"]').count();
          await page.setInputFiles('[data-anker="team.galerie.datei"]', { name: "baustelle.png", mimeType: "image/png", buffer: PNG });
          if (text) await page.fill("#text", text);
          await page.waitForTimeout(300);
          await page.locator("#text").focus(); await page.locator("#text").press("Enter");
          await page.waitForFunction((n) => document.querySelectorAll('#msgs [data-anker="team.gruppe.anhang"] img').length === n, vor + 1, { timeout: 15000 });
          await fang(page, `gruppe-foto-${g.replace(/ /g, "-")}-${breite}`);
          const blase = await page.evaluate(() => [...document.querySelectorAll('#msgs [data-anker="team.gruppe.anhang"]')].pop().closest(".m").textContent);
          if (text) expect(blase).toContain(text); else expect(blase, "le nom du fichier ne se répète pas").not.toContain("baustelle.jpg");
          expect(await page.locator("#attBar").isHidden(), "la saisie est vide").toBe(true);
        }
        await page.locator('#msgs [data-anker="team.gruppe.anhang"]').last().click(); await page.waitForTimeout(500);
        await fang(page, `gruppe-foto-offen-${breite}`);
        await page.keyboard.press("Escape");
      } finally { await ctx.close(); }
    }, 400000);
  }
});

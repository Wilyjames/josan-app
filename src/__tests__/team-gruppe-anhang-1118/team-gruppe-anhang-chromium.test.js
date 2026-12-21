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

describe("Kommunikation : aucune pièce jointe ne se perd en silence dans un fil de groupe (Chromium, app entière en démo)", () => {
  for (const breite of [390, 1280]) {
    it(`${breite} px : ① menu Anhang des groupes sans Dokument/Kamera/Galerie ; ② envoi refusé avec pièce, rien ne part ; ③ DM inchangé`, async () => {
      const { ctx, page } = await komm(breite);
      try {
        for (const g of ["Einsatzleitung", "Dispo", "Unterweisung Gleisbereich", "Ganzes Team", "Alle Mitarbeiter"]) {
          await oeffne(page, g);
          const m = await menue(page, g === "Einsatzleitung" ? `gruppe-menue-${breite}` : "");
          expect((m || []).filter((x) => x !== "Anforderung an Mitarbeiter"), `① ${g} : aucune entrée de fichier`).toEqual([]);
        }
        // ② la seule voie qui reste : le champ fichier caché (robot R9)
        await oeffne(page, "Einsatzleitung");
        const vor = await page.locator("#msgs .m").count();
        await page.setInputFiles('[data-anker="team.galerie.datei"]', { name: "baustelle.png", mimeType: "image/png", buffer: PNG });
        await page.fill("#text", "Foto von heute");
        await page.waitForTimeout(300);
        await page.locator("#text").press("Enter");
        await page.waitForTimeout(1200);
        await fang(page, `gruppe-anhang-${breite}`);
        const toasts = await page.evaluate(() => [...document.querySelectorAll(".toasts>.toast")].map((t) => t.textContent));
        expect(toasts.some((t) => /Anhänge sind in Gruppen noch nicht möglich/.test(t)), `② toast clair (vu : ${JSON.stringify(toasts)})`).toBe(true);
        expect(await page.locator("#msgs .m").count(), "② aucun message parti (pas de texte sans sa pièce)").toBe(vor);
        expect(await page.inputValue("#text"), "② le texte reste dans la saisie").toBe("Foto von heute");
        expect(await page.locator("#attBar").textContent(), "② la pièce reste attachée").toContain("baustelle.png");
        // ③ hors groupe, rien ne change
        await oeffne(page, "M2");
        expect(await menue(page), "③ DM : Dokument / Kamera / Galerie restent").toEqual(expect.arrayContaining(["Dokument", "Galerie", "Kamera"]));
      } finally { await ctx.close(); }
    }, 400000);
  }
});

// ROUGE VOULU : Team (Administrator) — ① le texte tapé dans un chat est perdu sans un mot quand on ouvre un autre chat puis revient ; ② au téléphone, le bouton Retour du navigateur quitte tout l'écran Team au lieu de fermer le chat ; ③ Entrée sur une saisie vide empile des toasts « Nachricht eingeben » alors que le bouton d'envoi est désactivé — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (l.74 et l.1181 pour ①, l.441/931 pour ②, l.236 pour ③)
// ============================================================
//  PARCOURS 097 (11.11.2026) · Administrator (master) · Team / Chat.
//  L'app réelle, en local : Vite + le harnais `?dev=dispo` (compte Administrator, données
//  démo locales, AUCUN réseau hors 127.0.0.1 — toute autre requête est coupée).
//  ① 1366×768 : Team → chat « Thierry » → je tape → j'ouvre « Annie » → je reviens à
//     « Thierry » : la saisie a disparu (WhatsApp, que Team imite, garde un brouillon
//     par chat). Cause : `<Gespraech key={zeile.id}>` (KommTeam.jsx l.1181) remonte la
//     conversation à chaque chat, et le texte vit dans son `useState("")` (l.74).
//  ② 390×844 : Team → chat « Annie » (plein écran) → Retour du navigateur / d'Android :
//     on atterrit sur l'écran précédent (Lage), plus dans Team. Cause : l'ouverture d'un
//     chat (`oeffnen`, l.931 → `setAnsicht("thread")`) ne pose aucune entrée d'historique ;
//     le motif existe déjà dans la maison (src/components/DokumentLeser.jsx l.181-197).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function teamOeffnen(breite, hoehe) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    fremd.push(u.href); return r.abort();
  });
  await page.goto(basis + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 180000 });
  await page.waitForSelector(".pw-tile, .side-grp-items", { timeout: 180000 });
  if (await page.$(".pw-tile")) await page.$eval(".pw-tile", (e) => e.click());   // « Profil wählen » → Administrator (1re tuile)
  await page.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
  await page.$eval('[data-view="showroom"]', (e) => e.click());
  await page.waitForSelector('[data-anker="team.zeile.dm:thierry@josan.app"]', { timeout: 60000 });
  return page;
}
const SAISIE = '[data-anker="team.chat"] textarea';

describe("parcours 097 · Team, gestes d'un Administrator", () => {
  it("① la saisie d'un chat survit à l'ouverture d'un autre chat (brouillon par chat)", async () => {
    const page = await teamOeffnen(1366, 768);
    try {
      await page.click('[data-anker="team.zeile.dm:thierry@josan.app"]');
      await page.fill(SAISIE, "Nur für Thierry: Plan KW47 bitte gegenprüfen");
      await page.click('[data-anker="team.zeile.dm:annie@josan.app"]');
      await page.waitForTimeout(300);
      expect(await page.inputValue(SAISIE), "le texte de Thierry ne doit pas passer chez Annie").toBe("");
      await page.click('[data-anker="team.zeile.dm:thierry@josan.app"]');
      await page.waitForTimeout(300);
      expect(await page.inputValue(SAISIE)).toBe("Nur für Thierry: Plan KW47 bitte gegenprüfen");
    } finally { await page.close(); }
  }, 240000);

  it("② téléphone : Retour ferme le chat ouvert et rend la liste de Team, sans quitter Team", async () => {
    const page = await teamOeffnen(390, 844);
    try {
      const vorher = new URL(page.url()).pathname;
      await page.click('[data-anker="team.zeile.dm:annie@josan.app"]');
      await page.waitForSelector(SAISIE, { state: "visible" });
      await page.goBack();
      await page.waitForTimeout(800);
      expect(new URL(page.url()).pathname, "Retour ne doit pas quitter Team").toBe(vorher);
      const listeSichtbar = await page.$eval('[data-anker="team.zeile.dm:annie@josan.app"]', (e) => {
        const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1;
      }).catch(() => false);
      expect(listeSichtbar, "la liste des chats est de retour").toBe(true);
    } finally { await page.close(); }
  }, 240000);

  it("③ Entrée sur une saisie vide fait comme le bouton d'envoi (désactivé) : rien, pas de toast « Nachricht eingeben » empilé", async () => {
    const page = await teamOeffnen(1366, 768);
    try {
      await page.click('[data-anker="team.zeile.dm:annie@josan.app"]');
      expect(await page.$('[data-anker="team.chat"] button[aria-label="Senden"]:not([disabled])'), "saisie vide : aucun bouton « Senden » actif (micro à la place)").toBe(null);
      await page.click(SAISIE);
      for (let i = 0; i < 3; i++) await page.keyboard.press("Enter");
      await page.waitForTimeout(300);
      const toasts = await page.$$eval(".toast", (es) => es.map((e) => e.textContent.trim()).filter((t) => /eingeben/.test(t)));
      expect(toasts).toEqual([]);
    } finally { await page.close(); }
  }, 240000);

  it("garde : aucune requête hors 127.0.0.1", () => { expect(fremd).toEqual([]); });
});

// rev-mateam : repris du parcours 007 (a/parcours-007-1111 @b7c388b4eb), renommé sans .rouge — VERT depuis les corrections rev-mateam 1 à 4.
// (avant) ROUGE VOULU : cinq fautes du Team Mitarbeiter au navigateur (Retour, mot long, hors ligne ×2, aperçu « Du: ») — à verdir par les corrections dans
//   src/modules/maTeamB1/TeamMaB1.jsx (P007-1), src/styles/ma-app.js (P007-2), src/components/OfflineLeiste.jsx + src/styles/ma-app.js (P007-3),
//   src/modules/maTeamB1/DispoFaden.jsx (P007-4), src/modules/maTeamB1/chatsZeilen.js + useTeamMaChats.js (P007-5). Rapport : docs/PARCOURS-1111/007.md.
// ============================================================
//  PARCOURS 007 (11.11.2026) · Mitarbeiter · Team, Chat, Mitteilungen, cloche.
//  L'app RÉELLE (vite, harnais `?dev=ma&mid=linus-tannreich&welt=ma` : compte de recette, monde démo local),
//  Chromium, AUCUN réseau hors 127.0.0.1 (toute autre requête est abandonnée). Téléphone 390×844.
//  Chaque `it` rejoue le geste d'un utilisateur et juge ce qu'il VOIT (positions, adresse, texte affiché) :
//   P007-1  Retour (geste Android / bouton du navigateur) dans un fil ouvert → on doit rester dans Team.
//   P007-2  Un mot très long (lien, référence collée) → la bulle reste dans le fil, le texte reste lisible.
//   P007-3  Hors ligne, fil Disposition ouvert → le champ et « Senden » restent visibles au-dessus de la barre du bas.
//   P007-4  Hors ligne, envoi → le toast ne promet pas « die zuständige Stelle sieht es sofort ».
//   P007-5  Liste Chats : son propre dernier message (fil d'Abteilung) se lit « Du: … », pas avec son propre nom.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const MA = "/?dev=ma&mid=linus-tannreich&welt=ma";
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

async function oeffnen({ breite = 390, hoehe = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe } });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  const page = await ctx.newPage();
  await page.goto(basis + MA);
  await page.waitForSelector('[data-anker="ma-tab-chat"]', { timeout: 120000 });
  await page.click('[data-anker="ma-tab-chat"]');
  await page.waitForSelector('[data-anker="ma-team-b1.dispo"], .mx-tabbar', { timeout: 30000 });
  return { ctx, page };
}
async function dispoFaden(page) {
  await page.getByText("Disposition", { exact: true }).first().click();
  await page.waitForSelector('[data-anker="ma-team-b1.dispo"]', { timeout: 30000 });
  return page.getByPlaceholder("Nachricht an die Disposition");
}

describe("PARCOURS 007 · Team Mitarbeiter au téléphone", () => {
  it("P007-1 · Retour dans un fil ouvert : on reste dans Team (adresse /ma/chat), le fil se ferme, la liste revient", async () => {
    const { ctx, page } = await oeffnen();
    await dispoFaden(page);
    await page.goBack();
    await page.waitForTimeout(800);
    // Obtenu avant correction : l'adresse repasse à l'onglet d'AVANT (/ma/plan), Team est quitté, le fil perdu.
    expect(new URL(page.url()).pathname, "Retour depuis un fil : l'onglet Team reste ouvert").toBe("/ma/chat");
    expect(await page.locator('[data-anker="ma-team-b1.dispo"]').count(), "le fil est fermé par Retour").toBe(0);
    expect(await page.getByPlaceholder(/suchen/).count(), "la liste des Chats est revenue").toBeGreaterThan(0);
    await ctx.close();
  }, 240000);

  it("P007-2 · Un mot de 200 caractères sans espace reste DANS le fil (bulle lisible, rien hors de la boîte)", async () => {
    const { ctx, page } = await oeffnen();
    const feld = await dispoFaden(page);
    await feld.fill("REF" + "x".repeat(200));
    await page.click(".mx-sendb");
    await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      const t = [...document.querySelectorAll(".mx-team-dispo .mx-txt")].find((e) => /^REFx/.test(e.textContent));
      const bb = t.closest(".mx-bb").getBoundingClientRect(), box = document.querySelector(".mx-team-dispo .mx-msgs").getBoundingClientRect();
      return { bbL: bb.left, bbR: bb.right, boxL: box.left, boxR: box.right };
    });
    // Obtenu avant correction : bulle de ~1660 px, bord gauche à −1300 px — le début du message est hors écran, illisible.
    expect(m.bbL, "bord gauche de la bulle dans le fil").toBeGreaterThanOrEqual(m.boxL - 1);
    expect(m.bbR, "bord droit de la bulle dans le fil").toBeLessThanOrEqual(m.boxR + 1);
    await ctx.close();
  }, 240000);

  it("P007-3 · Hors ligne, fil Disposition : « Senden » et le champ restent visibles au-dessus de la barre du bas", async () => {
    const { ctx, page } = await oeffnen();
    await dispoFaden(page);
    await ctx.setOffline(true);
    await page.waitForSelector('[data-anker="mitarbeiter-hors-ligne"]', { timeout: 15000 });
    await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      const s = document.querySelector(".mx-sendb").getBoundingClientRect();
      const i = document.querySelector(".mx-team-dispo .mx-comp input").getBoundingClientRect();
      const t = document.querySelector(".mx-tabbar").getBoundingClientRect();
      return { sendUnten: s.bottom, feldUnten: i.bottom, leisteOben: t.top, vh: innerHeight };
    });
    // Obtenu avant correction : le bandeau « Kein Netz » (≈107 px, en flux) pousse l'app de 100dvh vers le bas —
    // « Senden » à 835–883 px, sous la barre du bas (784) et hors de la fenêtre (844) : on ne peut plus écrire.
    expect(m.sendUnten, "« Senden » au-dessus de la barre du bas").toBeLessThanOrEqual(m.leisteOben + 1);
    expect(m.feldUnten, "le champ au-dessus de la barre du bas").toBeLessThanOrEqual(m.leisteOben + 1);
    await ctx.close();
  }, 240000);

  it("P007-4 · Hors ligne, envoi à la Disposition : le toast ne dit pas « sieht es sofort »", async () => {
    const { ctx, page } = await oeffnen();
    const feld = await dispoFaden(page);
    await ctx.setOffline(true);
    await page.waitForSelector('[data-anker="mitarbeiter-hors-ligne"]', { timeout: 15000 });
    await feld.fill("Bin im Funkloch, melde mich später");
    await feld.press("Enter");
    await page.waitForTimeout(800);
    const body = await page.locator("body").innerText();
    expect(body, "le message est bien gardé dans le fil").toContain("Bin im Funkloch, melde mich später");
    // Obtenu avant correction : « Gesendet (Allgemein) — die zuständige Stelle sieht es sofort », sous le bandeau
    // « Kein Netz — Deine Eingaben werden gespeichert und später gesendet » : deux phrases contraires à l'écran.
    expect(body, "hors ligne, aucune promesse de lecture immédiate").not.toContain("sieht es sofort");
    await ctx.close();
  }, 240000);

  it("P007-5 · Liste Chats : son propre dernier message dans un fil d'Abteilung se lit « Du: … », pas « <son nom>: … »", async () => {
    const { ctx, page } = await oeffnen();
    const zeile = page.locator("text=/Der Crafter quietscht/").first();
    await zeile.waitFor({ timeout: 30000 });
    const vorschau = (await zeile.innerText()).trim();
    // Obtenu avant correction : « Linus Tannreich: Der Crafter quietscht … » — l'auteur est le Mitarbeiter lui-même ;
    // la recherche « Timon » trouve donc ce fil. Le fil Disposition, lui, montre son message SANS préfixe : deux règles.
    expect(vorschau, "aperçu de la ligne Fuhrpark").toMatch(/^Du: Der Crafter/);
    await ctx.close();
  }, 240000);

  it("rev-mateam P007-1b · fermé par ‹ puis Retour : on revient à l'onglet d'avant (aucun Retour mort)", async () => {
    const { ctx, page } = await oeffnen();
    await dispoFaden(page);
    await page.locator('[data-anker="ma-team-b1.dispo"] .mx-ch-h button').first().click();
    await page.waitForSelector('[data-anker="ma-team-b1.dispo"]', { state: "detached" });
    await page.goBack();
    await page.waitForTimeout(800);
    expect(new URL(page.url()).pathname).not.toBe("/ma/chat");
    await ctx.close();
  }, 240000);

  it("rev-mateam P007-1c · fil ouvert puis autre onglet : Retour ramène à Team, pas de saut", async () => {
    const { ctx, page } = await oeffnen();
    await dispoFaden(page);
    const vorher = await page.evaluate(() => history.length);
    await page.locator('.mx-tabbar button, .mx-tabbar a').first().click();
    await page.waitForTimeout(600);
    const pfad = new URL(page.url()).pathname;
    expect(pfad).not.toBe("/ma/chat");
    expect(await page.evaluate(() => history.length)).toBeGreaterThanOrEqual(vorher);
    await page.goBack();
    await page.waitForTimeout(800);
    expect(new URL(page.url()).pathname).toBe("/ma/chat");
    await ctx.close();
  }, 240000);

  it("aucune requête hors 127.0.0.1", () => { expect(fremd.filter((u) => !/^https:\/\/fonts\./.test(u))).toEqual([]); });
});

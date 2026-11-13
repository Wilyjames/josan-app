// Repris du parcours 067 (a/parcours-067-1111 @1bec4e06a6) par la revue dispoteam, sans .rouge : P067-1a/b (Schwarzes Brett dans Team) et P067-5
// (bandeau Push). Les cas P067-2 (cloche → fil du Postfach) et P067-3 (la Lage compte le Postfach) attendent leur part App.jsx (Lot C : fokusKonvId /
// onFokusVerbraucht à l'appel de TeamChat, et postfachUngelesen à App.jsx:4335) ; ils restent rouges sur la branche du parcours. La part dispoteam
// est prouvée par p067-2-3-postfach-fokus.test.jsx.
//   src/modules/dispoteam/komm/KommTeam.jsx:933 (P067-1 : « Schwarzes Brett » ouvre Anfragen), src/legacy/App.jsx:4124 + :6139 et
//   src/modules/dispoteam/komm/KommTeam.jsx:444 (P067-2 : « Öffnen » d'une « Neue Nachricht » ouvre Anfragen, pas le fil),
//   src/legacy/App.jsx:4335 (P067-3 : la Lage compte l'ancien state:msgs, « Alle Nachrichten gelesen » avec un message non lu),
//   src/modules/dispoteam/komm/KommTeam.jsx:1119 (P067-5 : « …Nachrichten erhaltenIm Browser blockiert… »). Rapport : docs/PARCOURS-1111/067.md.
// ============================================================
//  PARCOURS 067 (11.11.2026) · Geschäftsführung (compte p-rolle-chefin du monde de banc) · Team, Chat, Mitteilungen, cloche.
//  L'app RÉELLE : build de prod, PGlite avec toutes les migrations, RLS par compte (_welt.mjs), Chromium, AUCUN réseau
//  hors 127.0.0.1 / double local. Chaque `it` rejoue le geste et juge ce que la personne VOIT.
//   P067-1  Team › ligne épinglée « Schwarzes Brett » → les Aushänge (liste, Veröffentlichen), pas « Anfragen ».
//   P067-2  Un Mitarbeiter écrit à « Geschäftsführung » ; la GF ouvre la cloche « Neue Nachricht » → le FIL de ce message
//           (champ « Antwort an den Mitarbeiter … »), pas la file Anfragen (qui ne montre plus aucune Nachricht).
//   P067-3  Même monde : la Lage ne dit pas « Alle Nachrichten gelesen » pendant que la cloche annonce ce message non lu.
//   P067-5  Notifications bloquées dans le navigateur : le bandeau de Team sépare ses deux phrases (pas « erhaltenIm »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten, teamOeffnenBuero, teamOeffnenTelefon } from "./_welt.mjs";

let W;

beforeAll(async () => { W = await weltStarten(); }, 300000);
afterAll(async () => { if (W) await W.schliessen(); });


/* RÉÉCRITURE DÉCLARÉE (zéro rouge, train 34 ; A.u-app1, ordre de A 06:21Z) : depuis le hotfix Team 88504a86bd (ordre de
   Proprietaire), le bloc du haut de Team (rubriques, bandeau Push, recherche, puces) s'ouvre REPLIÉ au bureau (kommAnsicht.js kopfZuStart).
   On le déplie d'abord par son chevron, et on attend l'ÉTAT data-kopf="auf", pas un délai. Étape ajoutée ; aucune assertion touchée. */
async function kopfAuf(page) {
  await page.waitForSelector("#komm-maquette #app[data-kopf]", { state: "attached", timeout: 30000 });
  if (await page.evaluate(() => document.querySelector("#komm-maquette #app").getAttribute("data-kopf") === "zu"))
    await page.click('[data-anker="team.kopf.umschalten.liste"]');
  await page.waitForSelector('#komm-maquette #app[data-kopf="auf"]', { state: "attached", timeout: 15000 });
  return page.evaluate(() => document.querySelector("#komm-maquette #app").getAttribute("data-kopf"));
}
describe("PARCOURS 067 · Geschäftsführung · Team, cloche, Lage", () => {
  it("P067-1a · bureau 1366×768 : la ligne « Schwarzes Brett » ouvre les Aushänge, pas la file « Anfragen »", async () => {
    const { ctx, page } = await W.neueSeite();
    await W.anmelden(page, "chefin");
    await teamOeffnenBuero(page);
    await page.locator("button.row", { hasText: "Schwarzes Brett" }).first().click();
    await page.waitForTimeout(1500);
    const aushaenge = await page.locator('[data-anker="teamleiter-schwarzes-brett"]:visible, [data-anker="pm-aushang-veroeffentlichen"]:visible').count();
    // Obtenu avant correction : KommTeam.oeffnen(FIX.brett) → go("msgs") → App.jsx:4124 → Team › Anfragen
    // (« Anfragen · 1 dringend · Alle · 3 »), et l'écran qui porte <SchwarzesBrett> (MsgsView) n'est plus jamais rendu.
    expect(aushaenge, "les Aushänge (liste ou « Veröffentlichen ») sont à l'écran").toBeGreaterThan(0);
    expect(await page.locator('[aria-label="Anfragen durchsuchen"]:visible').count(), "pas la file Anfragen").toBe(0);
    await ctx.close();
  }, 240000);

  it("P067-1b · téléphone 390×844 : même geste, même attente", async () => {
    const { ctx, page } = await W.neueSeite({ breite: 390, hoehe: 844, telefon: true });
    await W.anmelden(page, "chefin");
    await teamOeffnenTelefon(page);
    await page.locator("button.row", { hasText: "Schwarzes Brett" }).first().tap();
    await page.waitForTimeout(1500);
    expect(await page.locator('[data-anker="teamleiter-schwarzes-brett"]:visible, [data-anker="pm-aushang-veroeffentlichen"]:visible').count()).toBeGreaterThan(0);
    expect(await page.locator('[aria-label="Anfragen durchsuchen"]:visible').count()).toBe(0);
    await ctx.close();
  }, 240000);

  it("P067-5 · notifications bloquées : le bandeau de Team ne colle pas « erhalten » et « Im Browser »", async () => {
    const { ctx, page } = await W.neueSeite();
    await W.anmelden(page, "chefin");
    await teamOeffnenBuero(page);
    expect(await kopfAuf(page), "le bloc du haut est déplié").toBe("auf");
    const band = page.locator('[data-anker="team.push"]').first();
    await band.waitFor({ timeout: 30000 });
    const text = await band.evaluate((e) => e.innerText);
    expect(text).toContain("Im Browser blockiert");
    // Obtenu avant correction : « Benachrichtigungen über neue Nachrichten erhaltenIm Browser blockiert — … »
    expect(text).not.toMatch(/erhaltenIm/);
    await ctx.close();
  }, 240000);

  it("garde : aucune requête n'a quitté la machine", () => {
    expect(W.fremd.filter((u) => !/^(data:|blob:)/.test(u))).toEqual([]);
  });
});

// ROUGE VOULU : quatre fautes de la Geschäftsführung dans Team / cloche / Lage, rejouées au navigateur — à verdir par les corrections dans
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
import { weltStarten, teamOeffnenBuero, teamOeffnenTelefon } from "./p067-_welt.mjs";

const FRAGE = "Frage an die GF: Wer genehmigt meinen Urlaub?";
let W;
let maHatGeschrieben = false;

beforeAll(async () => { W = await weltStarten(); }, 300000);
afterAll(async () => { if (W) await W.schliessen(); });

/** Le Mitarbeiter (compte p-rolle-mitarbeiter) écrit à l'Abteilung « Geschäftsführung » depuis son Team, une seule fois. */
async function maSchreibtAnGf() {
  if (maHatGeschrieben) return;
  const { ctx, page } = await W.neueSeite({ breite: 390, hoehe: 844, telefon: true });
  await W.anmelden(page, "mitarbeiter");
  await page.locator("button", { hasText: /^Team/ }).first().click();
  await page.getByText("Geschäftsführung", { exact: true }).last().click();
  const feld = page.locator('input[placeholder="Nachricht"]:visible').first();
  await feld.fill(FRAGE);
  await feld.press("Enter");
  await page.getByText(FRAGE).first().waitFor({ timeout: 30000 });
  await ctx.close();
  maHatGeschrieben = true;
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

  it("P067-3 · la Lage ne dit pas « Alle Nachrichten gelesen » quand un message de Mitarbeiter attend la GF", async () => {
    await maSchreibtAnGf();
    const { ctx, page } = await W.neueSeite();
    await W.anmelden(page, "chefin");
    // La cloche l'annonce (contrôle que le monde est le bon) …
    await page.locator('button[aria-label^="Benachrichtigungen"]:visible').first().click();
    await page.getByText(FRAGE, { exact: false }).first().waitFor({ timeout: 30000 });
    await page.keyboard.press("Escape");
    // … et la Lage, au même moment, ne peut pas dire le contraire.
    const lage = await page.evaluate(() => document.body.innerText);
    // Obtenu avant correction : « Alle Nachrichten gelesen » (App.jsx:4335 compte state:msgs ; le fil d'Abteilung est dans chat:konv:*).
    expect(lage).not.toContain("Alle Nachrichten gelesen");
    await ctx.close();
  }, 300000);

  it("P067-2 · cloche « Neue Nachricht: Geschäftsführung » › Öffnen → le fil du message, prêt à répondre", async () => {
    await maSchreibtAnGf();
    const { ctx, page } = await W.neueSeite();
    await W.anmelden(page, "chefin");
    await page.locator('button[aria-label^="Benachrichtigungen"]:visible').first().click();
    const karte = page.locator(".nc-main", { hasText: FRAGE }).first();
    await karte.waitFor({ timeout: 30000 });
    await karte.locator("button", { hasText: /^Öffnen$/ }).first().click();
    await page.waitForTimeout(2500);
    // Obtenu avant correction : Team › Anfragen (« Alle · 3 », Abwesenheiten/Anträge) — le message n'y est pas
    // (NICHT_IN_TEAM), la konvId de la cloche (chatZiel) n'est lue que par DispoChatFaeden, dans le portail mort.
    expect(await page.getByText(FRAGE).filter({ visible: true }).count(), "le message est à l'écran").toBeGreaterThan(0);
    expect(await page.locator('textarea[placeholder^="Antwort an den Mitarbeiter"]:visible').count(), "le fil est ouvert, prêt à répondre").toBe(1);
    await ctx.close();
  }, 300000);

  it("P067-5 · notifications bloquées : le bandeau de Team ne colle pas « erhalten » et « Im Browser »", async () => {
    const { ctx, page } = await W.neueSeite();
    await W.anmelden(page, "chefin");
    await teamOeffnenBuero(page);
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

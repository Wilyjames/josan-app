// ============================================================
//  REVUE 11.11.2026 · LA RÉPONSE TARDIVE DE L'IA, AU VRAI NAVIGATEUR.
//
//  Une phrase que le moteur ne comprend pas part à l'IA (« Josan denkt
//  nach … ») ; la personne CONTINUE pendant ce temps. Quand la réponse arrive,
//  elle remplace son attente et ne touche à rien d'autre.
//  ① le champ où la personne tape déjà et l'onglet qu'elle a ouvert restent
//    (correction de l'audit, mod-assistent 4 — jusqu'ici prouvée par aucun
//    rendu) ;
//  ② la ligne de résultat d'un geste fait entre-temps reste : « Die Anfrage
//    ist gesendet » disparaissait au retour de l'IA (`setErgebnis(null)`
//    sans condition), le relais paraissait n'avoir rien fait.
//  ③ un relais parti ne repart pas au second clic (avant : « Ja, fragen »
//    restait actif et renvoyait la même question, une 2e trace au livre).
//  ④ R5 : l'entrée du Verlauf posée par la citation du manuel prend l'heure de l'écran.
//  ⑤ D1 (TRANCHÉ 11.11) : « Erlauben » sur un appareil qui refuse d'écrire ne se tait plus.
//  Chromium et Vite locaux, monde inventé, tout autre hôte est coupé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/assistent/__tests__/browser/bank.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(rolle, extra = "") {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?rolle=" + rolle + extra);
  await page.waitForSelector('[data-anker="assistent.eingabe"]', { timeout: 90000 });
  return { page, fehler, feld: page.locator('[data-anker="assistent.eingabe"]') };
}
const fragen = async (feld, q) => { await feld.fill(q); await feld.press("Enter"); };

describe("la réponse tardive de l'IA ne touche qu'à son attente", () => {
  it("① le champ en cours de frappe et l'onglet ouvert restent ; l'attente est remplacée", async () => {
    const { page, fehler, feld } = await oeffnen("einsatzleiter");
    await fragen(feld, "Blorp quatsch zzz");
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(1);
    await feld.fill("ich tippe weiter");
    await page.locator('[data-anker="assistent.reiter-favoriten"]').click();
    await page.evaluate(() => window.__kiLoesen("Wer arbeitet heute?"));
    await page.waitForTimeout(200);
    expect(await feld.inputValue()).toBe("ich tippe weiter");
    expect(await page.locator('[data-anker="assistent.reiter-favoriten"]').getAttribute("aria-pressed")).toBe("true");
    await page.locator('[data-anker="assistent.reiter-gespraech"]').click();
    expect(await page.getByText("Wily denkt nach").count()).toBe(0);
    expect(await page.getByText("Verstanden als").count()).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);

  it("① bis la KI n'a rien : l'onglet ouvert et le texte en cours restent aussi", async () => {
    const { page, fehler, feld } = await oeffnen("einsatzleiter");
    await fragen(feld, "Blorp quatsch zzz");
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(1);
    await feld.fill("ich tippe weiter");
    await page.locator('[data-anker="assistent.reiter-favoriten"]').click();
    await page.evaluate(() => window.__kiLoesen(null));
    await page.waitForTimeout(500);
    expect(await feld.inputValue()).toBe("ich tippe weiter");
    expect(await page.locator('[data-anker="assistent.reiter-favoriten"]').getAttribute("aria-pressed")).toBe("true");
    await page.locator('[data-anker="assistent.reiter-gespraech"]').click();
    expect(await page.getByText("Wily denkt nach").count()).toBe(0);
    expect(await page.getByText("Das habe ich nicht verstanden").count()).toBe(1);
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);

  it("② la ligne « Die Anfrage ist gesendet » d'un relais fait entre-temps reste", async () => {
    const { page, fehler, feld } = await oeffnen("mitarbeiter");
    await fragen(feld, "Blorp quatsch zzz");
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(1);
    const spaet = await page.evaluateHandle(() => window.__kiSpaeter());   // 24.12 (ordre du Chef) : l'IA lit chaque question d'abord ; la première attente reste ouverte
    await fragen(feld, "Wer arbeitet heute?");
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(2);
    await page.evaluate(() => window.__kiLoesen(null));
    await page.locator('[data-anker="assistent.relais-ja"]').last().click();
    const ergebnis = page.locator('[data-anker="assistent.ergebnis"]');
    await expect.poll(() => ergebnis.allTextContents(), { timeout: 10000 }).toEqual(["Die Anfrage ist gesendet und im Verlauf vermerkt."]);
    expect(await page.getByText("Wily denkt nach").count()).toBe(1);
    await spaet.evaluate((f) => f(null));   // l'IA n'a rien : le refus d'avant remplace l'attente
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(0);
    await expect.poll(() => page.getByText("Das habe ich nicht verstanden").count()).toBe(1);
    expect((await page.locator('[data-anker="assistent.frage"]').allTextContents()).map((x) => x.replace(/[☆★]/gu, "").trim()).slice(-2), "die späte Antwort bleibt an ihrem Platz").toEqual(["Blorp quatsch zzz", "Wer arbeitet heute?"]);
    expect(await ergebnis.allTextContents()).toEqual(["Die Anfrage ist gesendet und im Verlauf vermerkt."]);
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);

  it("③ un relais parti ne repart pas : « Ja, fragen » s'éteint, un 2e clic n'envoie rien", async () => {
    const { page, fehler, feld } = await oeffnen("mitarbeiter");
    await fragen(feld, "Wer arbeitet heute?");
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(1);
    await page.evaluate(() => window.__kiLoesen(null));   // 24.12 : l'IA d'abord, elle n'a rien
    const ja = page.locator('[data-anker="assistent.relais-ja"]').last();
    await ja.click();
    //  On attend la FIN de l'envoi (la ligne de résultat) : pendant l'envoi, le
    //  bouton est éteint par `laeuft`, et ce n'est pas ce qu'on mesure.
    await expect.poll(() => page.locator('[data-anker="assistent.ergebnis"]').allTextContents(), { timeout: 10000 }).toEqual(["Die Anfrage ist gesendet und im Verlauf vermerkt."]);
    expect(await page.evaluate(() => window.__gesendet)).toBe(1);
    expect(await ja.isDisabled()).toBe(true);
    await ja.click({ force: true });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__gesendet)).toBe(1);
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);

  it("④ (R5) le Verlauf d'une citation du manuel venue après l'IA porte l'heure de l'écran", async () => {
    const { page, fehler, feld } = await oeffnen("einsatzleiter", "&speicher=ja");
    await fragen(feld, "Urlaubsantrag Fristen");
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(1);
    await page.evaluate(() => window.__kiLoesen(null));   // l'IA n'a rien : les manuels répondent
    await expect.poll(() => page.getByText("Wily denkt nach").count()).toBe(0);
    const verlauf = JSON.parse(await page.evaluate(() => window.__speicher.get("josan:assistent:verlauf")));
    expect(verlauf[0].text).toBe("Urlaubsantrag Fristen");
    expect(verlauf[0].zeit).toBe(new Date(2026, 10, 11, 9).toISOString());   // l'heure du banc, pas celle de la machine
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);

  it("⑤ « Erlauben » quand l'appareil refuse d'écrire : l'accord vaut pour la session, le micro s'ouvre (25.12, avant : il restait éteint)", async () => {
    const { page, fehler } = await oeffnen("einsatzleiter", "&speicher=voll&diktat=1");
    const mikro = page.locator('[data-anker="assistent.mikro"]');
    await mikro.click();
    expect(await mikro.getAttribute("aria-pressed")).toBe("false");   // rien avant l'accord
    await page.locator('[data-anker="assistent.zustimmung-ja"]').click();
    await expect.poll(() => mikro.getAttribute("aria-pressed")).toBe("true");
    expect(await page.locator('[data-anker="assistent.stimme-fehlt"]').count()).toBe(0);
    await mikro.click();
    await expect.poll(() => mikro.getAttribute("aria-pressed")).toBe("false");
    await mikro.click();
    await expect.poll(() => mikro.getAttribute("aria-pressed")).toBe("true");   // on ne redemande pas dans la même session
    expect(await page.locator('[data-anker="assistent.zustimmung-ja"]').count()).toBe(0);
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);

  it("aucune requête hors de la machine", () => { expect(fremd).toEqual([]); });
});

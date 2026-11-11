// ============================================================
//  11.11.2026 · REVUE DU DOMAINE « durchfuehrung » (REV-DF-1111) — R2
//  UNE AUSFALLSCHICHT PAYÉE CONSTATÉE N'EST PAS UNE CONTRADICTION.
//
//  Une « Ausfallschicht bezahlt » reste dans la liste de travail (logic.js,
//  `istAbgesagt` — « le constat commande la paie ») : l'Einsatzleitung la
//  constate « ✓ Durchgeführt » pour la sortir de la liste. Le board passait
//  alors l'horaire du PLAN comme heures RÉELLES à `widersprueche` : chaque
//  Ausfall payée constatée affichait « Status „Ausfallschicht bezahlt“, aber
//  2 Mitarbeiter mit Zeiten erfasst » — alors que personne n'avait saisi une
//  seule minute. La contradiction (famille 08, S185) parle d'heures SAISIES :
//  seule une Ist-Zeit confirmée (`st:"ok"`) la lève.
//
//  R4 · LE VERROU ANTI-DOUBLE-TAP EST PAR LIGNE, PAS PAR ÉCRAN (suite de
//  MOD-DF-1111 ④ ⑧). Le verrou de l'audit était UN SEUL pour tout l'écran :
//  « ✓ Durchgeführt » sur Eins puis, pendant l'écriture, sur Zwei — le second
//  tap était avalé sans un mot (bouton sans effet). Idem 🟢 anwesend dans la
//  Präsenz-Kontrolle. Le second tap sur la MÊME ligne reste, lui, sans effet.
//  Le vrai écran (browser/bank.jsx), des données inventées, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/durchfuehrung/__tests__/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function alleKonstatieren(param) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1"
    || r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="df.alle-bestaetigen"]', { timeout: 90000 });
  await page.locator('[data-anker="df.alle-bestaetigen"]').click();
  await page.waitForFunction(() => window.__bank.fragen.length > 0, null, { timeout: 15000 });
  await page.evaluate(() => window.__bank.antworte(true));
  await page.waitForFunction(() => window.__bank.toasts.length > 0, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  return page;
}
const toasts = (page) => page.evaluate(() => window.__bank.toasts);
const widerspruchText = (page) => page.evaluate(() =>
  (document.querySelector('[data-anker="df.widersprueche"]') || {}).innerText || "");

describe("R2 · Ausfallschicht bezahlt, constatée « durchgeführt »", () => {
  it("sans aucune Ist-Zeit saisie : pas de contradiction « mit Zeiten erfasst »", async () => {
    const page = await alleKonstatieren("tagstatus=" + encodeURIComponent("Ausfallschicht bezahlt"));
    expect(await page.locator('[data-anker="df.zeile"]').count()).toBe(0);   // filtre « offen » : tout est constaté
    expect(await widerspruchText(page)).not.toContain("Ausfallschicht");
    await page.close();
  }, 120000);

  it("avec une Ist-Zeit CONFIRMÉE : la contradiction se montre toujours", async () => {
    const page = await alleKonstatieren("ist=ok&tagstatus=" + encodeURIComponent("Ausfallschicht bezahlt"));
    expect(await widerspruchText(page)).toContain("Ausfallschicht bezahlt");
    await page.close();
  }, 120000);

  it("Schicht normale « Erfolgreich » : rien ne change", async () => {
    const page = await alleKonstatieren("tagstatus=Erfolgreich");
    expect(await widerspruchText(page)).toBe("");
    await page.close();
  }, 120000);
});

async function oeffnen(param = "") {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1"
    || r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="df.zeile"]', { timeout: 90000 });
  await page.waitForSelector(".pkx-card", { timeout: 30000 });
  return page;
}

describe("R4 · deux lignes différentes, tapées coup sur coup", () => {
  it("board : « ✓ Durchgeführt » sur deux personnes — les deux sont constatées", async () => {
    const page = await oeffnen();
    await page.evaluate(() => { for (const b of document.querySelectorAll('[data-anker="df.durchgefuehrt"]')) b.click(); });
    await page.waitForFunction(() => window.__bank.toasts.length >= 2, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    const log = await page.evaluate(() => window.__bank.verlauf());
    expect(log.filter((x) => x.aktion === "durchfuehrung_durchgefuehrt").map((x) => x.ref.name).sort())
      .toEqual(["Erfundene Zwei", "Erfundener Eins"]);
    await page.close();
  }, 120000);

  it("board : le second tap sur la MÊME ligne reste sans effet", async () => {
    const page = await oeffnen();
    await page.locator('[data-anker="df.durchgefuehrt"]').first().evaluate((b) => { b.click(); b.click(); });
    await page.waitForFunction(() => window.__bank.toasts.length > 0, null, { timeout: 15000 });
    await page.waitForTimeout(500);
    expect((await page.evaluate(() => window.__bank.verlauf())).length).toBe(1);
    await page.close();
  }, 120000);

  it("Präsenz : 🟢 anwesend sur deux personnes — les deux sont écrites", async () => {
    const page = await oeffnen();
    await page.evaluate(() => { const b = [...document.querySelectorAll(".anw")].filter((x) => x.textContent.includes("anwesend") && !x.textContent.includes("abwesend")); b.forEach((x) => x.click()); });
    await page.waitForFunction(() => window.__bank.anwRufe.length >= 2, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    expect((await page.evaluate(() => window.__bank.anwRufe)).length).toBe(2);
    await page.close();
  }, 120000);
});

// ============================================================
//  SECOND TOUR — le champ Ist de la Präsenz-Kontrolle (bank : ?ist=offen,
//  Erfundener Eins 07:00–15:40 en magasin).
//  F04 ② : « 7:00 » tapé sur un « 07:00 » enregistré se réaffiche « 07:00 ».
//  P012-2 : Beginn = Ende refusé, rien d'écrit, la raison dite.
//  P092-2 : plus de 14 h → la question, et rien ne part sans le « oui ».
// ============================================================
async function feld(page, label, wert) {
  const f = page.getByLabel(label).first();
  await f.fill(wert);
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.waitForTimeout(400);
  return f;
}

describe("Second tour · le champ Ist de la Präsenz-Kontrolle", () => {
  it("F04 ② « 7:00 » sur « 07:00 » : rien d'écrit, le champ montre « 07:00 »", async () => {
    const page = await oeffnen("ist=offen");
    const f = await feld(page, "Ist von", "7:00");
    expect(await f.inputValue()).toBe("07:00");
    expect(await page.evaluate(() => window.__bank.istRufe)).toEqual([]);
    await page.close();
  }, 120000);

  it("P012-2 Beginn = Ende : refusé, rien d'écrit, la raison dite, l'heure d'avant revient", async () => {
    const page = await oeffnen("ist=offen");
    const f = await feld(page, "Ist bis", "07:00");
    expect(await page.evaluate(() => window.__bank.istRufe)).toEqual([]);
    expect(await f.inputValue()).toBe("15:40");
    expect((await toasts(page)).map((t) => t.text).join(" ")).toContain("Beginn und Ende sind gleich");
    await page.close();
  }, 120000);

  it("P092-2 plus de 14 h : « non » n'écrit rien ; « oui » écrit", async () => {
    const page = await oeffnen("ist=offen");
    const f = page.getByLabel("Ist bis").first();
    await f.fill("23:30");
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.waitForFunction(() => window.__bank.fragen.length > 0, null, { timeout: 15000 });
    expect(await page.evaluate(() => window.__bank.fragen[0].text)).toContain("Mehr als 14 Std.");
    await page.evaluate(() => window.__bank.antworte(false));
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__bank.istRufe)).toEqual([]);
    expect(await f.inputValue()).toBe("15:40");
    await f.fill("23:30");
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.waitForFunction(() => window.__bank.fragen.length > 0, null, { timeout: 15000 });
    await page.evaluate(() => window.__bank.antworte(true));
    await page.waitForFunction(() => window.__bank.istRufe.length > 0, null, { timeout: 15000 });
    const [rufe, id] = await page.evaluate(() => [window.__bank.istRufe, window.__bank.id(0)]);
    expect(rufe[0].neu[id]).toMatchObject({ von: "07:00", bis: "23:30" });
    await page.close();
  }, 120000);
});

// ============================================================
//  SECOND TOUR · D4 (TRANCHÉ) — la boîte de « Nicht durchgeführt » ne promet
//  plus une cloche qui ne partira pas. Sans profil trouvé pour ce nom, le
//  repository n'envoie ni cloche ni note (il n'a pas de maId) : la boîte le
//  dit au lieu d'affirmer « Der Mitarbeiter wird benachrichtigt ».
// ============================================================
async function ausfallBoxDetails(param) {
  const page = await oeffnen(param);
  const z = page.locator('[data-anker="df.zeile"]', { hasText: "Erfundener Eins" });
  await z.locator('[data-anker="df.nicht-durchgefuehrt"]').click();
  await z.locator(".jw-knopf").click();
  await page.locator('[role="option"][data-wert="krank"]').click();
  await z.locator(".kf-lt-form .bst-ok").click();
  await page.waitForFunction(() => window.__bank.fragen.length > 0, null, { timeout: 15000 });
  const d = await page.evaluate(() => window.__bank.fragen[0].details);
  await page.close();
  return d;
}

describe("Second tour · D4 · la boîte dit si le Mitarbeiter sera prévenu", () => {
  it("sans profil : « keine Benachrichtigung », plus de promesse", async () => {
    const d = await ausfallBoxDetails("");
    expect(d).not.toContain("wird benachrichtigt");
    expect(d).toContain("keine Benachrichtigung");
    expect(d).toContain("nicht vergütet");
  }, 120000);
  it("avec profil : la phrase d'hier, mot pour mot", async () => {
    const d = await ausfallBoxDetails("ma=1");
    expect(d).toContain("Die Schicht wird nicht vergütet. Der Mitarbeiter wird benachrichtigt.");
  }, 120000);
});

// ============================================================
//  SECOND TOUR · D2 (TRANCHÉ) — la liste des Schichten finies suit l'horloge.
//  La liste se calculait une fois : une Schicht qui finit à 10:02 pendant
//  que l'écran est ouvert depuis 10:00 n'y entrait qu'au prochain
//  rafraîchissement. L'horloge du navigateur est pilotée (page.clock).
// ============================================================
describe("Second tour · D2 · une Schicht qui finit pendant que l'écran est ouvert", () => {
  it("entre dans la liste à la minute qui suit sa fin", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.clock.install({ time: new Date(2026, 10, 11, 10, 0, 0) });   // mercredi 11.11.2026, 10:00
    await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1"
      || r.request().url().startsWith("data:") ? r.continue() : r.abort()));
    await page.goto(basis + SEITE + "?heute=" + encodeURIComponent("08:00-10:02"));
    await page.waitForSelector(".pkx-card", { timeout: 90000 });
    await page.clock.runFor(1000);
    expect(await page.locator('[data-anker="df.zeile"]').count()).toBe(0);   // pas encore finie
    await page.clock.runFor(3 * 60 * 1000);   // 10:03
    await page.waitForSelector('[data-anker="df.zeile"]', { timeout: 15000 });
    expect(await page.locator('[data-anker="df.zeile"]').count()).toBe(2);
    await page.close();
  }, 120000);
});

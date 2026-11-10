// ============================================================
//  11.11.2026 · AUDIT MODUL papierkorb — DAS VERHALTEN DER ANSICHT, IM BROWSER.
//  Die echte Ansicht (browser/bank.jsx), Chromium, Vite ; erfundene Zeilen,
//  kein Netz außer localhost. Was dieser Banc hält (rot vor dem Fix) :
//   ① ZWEI ZEILEN ZUGLEICH : « Wiederherstellen » auf A, dann auf B — der
//     Knopf von A wurde wieder frei (ein einziger `laeuft`-Wert) und ein
//     zweiter Druck schickte A ein zweites Mal ; war A fertig, wurde B frei,
//     obwohl B noch lief.
//   ② « ENDGÜLTIG LÖSCHEN » ZWEIMAL GEDRÜCKT : zwei Fragen für dieselbe Zeile
//     standen an (die zweite kam nach der Löschung noch einmal).
//   ③ DIE LESUNG FÄLLT : der Schirm sagte « Der Papierkorb ist leer. » — unter
//     dem englischen Rohtext « Failed to fetch » ; kein Weg, es erneut zu
//     versuchen. Leer ist nur, was gelesen wurde.
//   ④ MEHR ALS 200 ZEILEN : die Liste endete stumm bei 200 ; was älter war
//     (und noch in der Frist), war am Schirm nicht wiederherstellbar.
//   ⑥ DAS GANZE OBJEKT : « Wiederherstellen » auf einem Projekt holte das
//     Projekt OHNE seine Nachträge zurück (getrennte Zeilen, eine Porte je
//     Zeile) — und sagte es nicht.
//   ⑤ TELEFON 360 px : die Seite läuft nicht in die Breite (die Tabelle rollt
//     in ihrem Rahmen).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/mod-papierkorb-1111/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(param, breite = 1280, hoehe = 900) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-testid="papierkorb"]', { timeout: 90000 });
  return page;
}
const zeilen = (page) => page.locator('[data-testid="papierkorb-zeile"]').count();
/** Ein Druck wie der Finger : `el.click()` — ein gesperrter Knopf schluckt ihn. */
const druck = (page, id, knopf) => page.evaluate(([i, k]) => {
  const tr = [...document.querySelectorAll('[data-testid="papierkorb-zeile"]')].find((x) => x.dataset.id === i);
  const b = tr && tr.querySelector(`[data-testid="${k}"]`);
  if (b) b.click();
  return !!b && !b.disabled;
}, [id, knopf]);
const rufe = (page, art, id) => page.evaluate(([a, i]) => window.__bank.rufe.filter((r) => r[0] === a && r[1] === i).length, [art, id]);

describe("① zwei Zeilen zugleich wiederherstellen", () => {
  it("A läuft, B wird gedrückt : A bleibt gesperrt, kein zweiter Ruf für A ; A fertig : B bleibt gesperrt", async () => {
    const page = await oeffnen("n=4&langsam=600");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    await druck(page, "e-0", "papierkorb-wiederherstellen");
    await page.waitForTimeout(250);
    await druck(page, "e-1", "papierkorb-wiederherstellen");
    await page.waitForTimeout(60);
    await druck(page, "e-0", "papierkorb-wiederherstellen");      // A noch unterwegs
    await page.waitForTimeout(400);                                 // A ist fertig (600), B läuft noch (bis 850)
    const bFrei = await page.evaluate(() => {
      const tr = [...document.querySelectorAll('[data-testid="papierkorb-zeile"]')].find((x) => x.dataset.id === "e-1");
      const b = tr.querySelector('[data-testid="papierkorb-wiederherstellen"]');
      return b ? !b.disabled : null;
    });
    await druck(page, "e-1", "papierkorb-wiederherstellen");
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="papierkorb-zurueck"]').length === 2, null, { timeout: 5000 });
    expect(await rufe(page, "wiederherstellen", "pk-0"), "A einmal").toBe(1);
    expect(bFrei, "B ist noch unterwegs, sein Knopf bleibt gesperrt").toBe(false);
    expect(await rufe(page, "wiederherstellen", "pk-1"), "B einmal").toBe(1);
    const fehler = await page.evaluate(() => window.__bank.toasts.filter((t) => t[1] === "err"));
    expect(fehler, "kein « Bereits wiederhergestellt » aus einem Doppeldruck").toEqual([]);
    await page.close();
  }, 60000);

  it("derselbe Knopf zweimal im selben Augenblick : ein Ruf", async () => {
    const page = await oeffnen("n=2&langsam=200");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    await page.evaluate(() => { const b = document.querySelector('[data-testid="papierkorb-wiederherstellen"]'); b.click(); b.click(); });
    await page.waitForSelector('[data-testid="papierkorb-zurueck"]');
    expect(await rufe(page, "wiederherstellen", "pk-0")).toBe(1);
    await page.close();
  }, 60000);
});

describe("② « Endgültig löschen » zweimal gedrückt", () => {
  it("eine Frage, ein Ruf ; nach « Nein » ist der Knopf wieder frei", async () => {
    const page = await oeffnen("n=3");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    await druck(page, "e-0", "papierkorb-endgueltig");
    await druck(page, "e-0", "papierkorb-endgueltig");
    expect(await page.evaluate(() => window.__bank.fragen.length), "eine Frage für eine Zeile").toBe(1);
    await page.evaluate(() => window.__bank.fragen[0].antworten(false));
    await page.waitForTimeout(100);
    expect(await rufe(page, "endgueltig", "pk-0"), "Nein löscht nichts").toBe(0);
    expect(await druck(page, "e-0", "papierkorb-endgueltig"), "nach Nein wieder frei").toBe(true);
    expect(await page.evaluate(() => window.__bank.fragen.length)).toBe(2);
    await page.evaluate(() => window.__bank.fragen[1].antworten(true));
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="papierkorb-zeile"]').length === 2, null, { timeout: 5000 });
    expect(await rufe(page, "endgueltig", "pk-0")).toBe(1);
    expect(await page.evaluate(() => window.__bank.fragen[1].wort)).toBe("LÖSCHEN");
    await page.close();
  }, 60000);
});

describe("③ die Lesung fällt", () => {
  it("kein « leer », ein deutscher Satz, « Erneut laden » holt die Liste", async () => {
    const page = await oeffnen("n=3&lesefehler=1");
    await page.waitForSelector('[data-testid="papierkorb-fehler"]');
    const text = await page.locator('[data-testid="papierkorb"]').innerText();
    expect(await page.locator('[data-testid="papierkorb-leer"]').count(), "nicht gelesen ist nicht leer").toBe(0);
    expect(text).not.toMatch(/Failed to fetch|TypeError/);
    expect(text).toMatch(/Keine Verbindung/);
    await page.evaluate(() => { window.__bank.leseOk = true; });
    await page.click('[data-testid="papierkorb-erneut"]');
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    expect(await zeilen(page)).toBe(3);
    expect(await page.locator('[data-testid="papierkorb-fehler"]').count()).toBe(0);
    await page.close();
  }, 60000);

  it("wirklich leer : der Satz steht, ohne Fehler", async () => {
    const page = await oeffnen("n=0");
    await page.waitForSelector('[data-testid="papierkorb-leer"]');
    expect(await page.locator('[data-testid="papierkorb-fehler"]').count()).toBe(0);
    await page.close();
  }, 60000);
});

describe("④ mehr als 200 Zeilen", () => {
  it("450 im Papierkorb : 200 gezeigt UND gesagt ; « Ältere Einträge laden » holt 400, dann alle", async () => {
    const page = await oeffnen("n=450");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    expect(await zeilen(page)).toBe(200);
    const hinweis = page.locator('[data-testid="papierkorb-mehr"]');
    expect(await hinweis.count(), "die Liste sagt, dass sie gekürzt ist").toBe(1);
    expect(await hinweis.innerText()).toContain("200");
    await page.click('[data-testid="papierkorb-aeltere"]');
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="papierkorb-zeile"]').length === 400, null, { timeout: 5000 });
    await page.click('[data-testid="papierkorb-aeltere"]');
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="papierkorb-zeile"]').length === 450, null, { timeout: 5000 });
    expect(await page.locator('[data-testid="papierkorb-mehr"]').count(), "alles da : kein Hinweis mehr").toBe(0);
    // die älteste Zeile ist jetzt wiederherstellbar
    await druck(page, "e-449", "papierkorb-wiederherstellen");
    await page.waitForSelector('[data-testid="papierkorb-zurueck"]');
    expect(await rufe(page, "wiederherstellen", "pk-449")).toBe(1);
    expect(await zeilen(page), "nach der Tat bleibt die geladene Tiefe").toBe(450);
    await page.close();
  }, 60000);

  it("genau 200 oder weniger : kein Hinweis", async () => {
    const page = await oeffnen("n=3");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    expect(await page.locator('[data-testid="papierkorb-mehr"]').count()).toBe(0);
    await page.close();
  }, 60000);
});

describe("⑤ Telefon 360 px", () => {
  it("die Seite läuft nicht in die Breite", async () => {
    const page = await oeffnen("n=6", 360, 740);
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    const m = await page.evaluate(() => ({ seite: document.documentElement.scrollWidth, fenster: window.innerWidth }));
    expect(m.seite).toBeLessThanOrEqual(m.fenster);
    await page.close();
  }, 60000);
});

describe("⑥ das ganze Objekt : ein Projekt kommt mit seinen Nachträgen zurück", () => {
  it("die zwei mit ihm gelöschten Nachträge kommen mit ; der früher einzeln gelöschte und der fremde bleiben", async () => {
    const page = await oeffnen("szene=projekt");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]');
    expect(await page.locator('[data-testid="papierkorb"]').innerText(), "die Zeilen nennen sich").toContain("Mehrmenge Schotter · N-01");
    await druck(page, "pr-1", "papierkorb-wiederherstellen");
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="papierkorb-zurueck"]').length === 3, null, { timeout: 5000 });
    const b = await page.evaluate(() => ({ rufe: window.__bank.rufe.map((r) => r[1]), toasts: window.__bank.toasts }));
    expect(b.rufe[0], "das Projekt zuerst").toBe("pk-pr1");
    expect(b.rufe.slice(1).sort()).toEqual(["pk-n1", "pk-n2"]);
    expect(b.toasts.map((t) => t[0]).join(" | ")).toContain("Mit dem Projekt wiederhergestellt: 2 Nachträge.");
    expect(b.toasts.filter((t) => t[1] === "err")).toEqual([]);
    // der einzeln gelöschte Entwurf und der fremde Nachtrag liegen weiter da, mit ihrem Knopf
    for (const id of ["n-0", "n-9"]) expect(await druck(page, id, "papierkorb-wiederherstellen"), id).toBe(true);
    await page.close();
  }, 60000);
});

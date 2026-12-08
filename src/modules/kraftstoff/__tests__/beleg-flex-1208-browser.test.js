// ============================================================
//  M3 (08.12.2026, 2e passage) — au VRAI navigateur (Chromium), scène buehne-zuschnitt (VRAI LeitstandBelege, magasin
//  démo, supabase doublé, aucun réseau). Clé kraftstoff:beleg_zuschneiden_1208 AN (?an=1), ce qui allume aussi le
//  rafraîchissement du statut (kraftstoff:lexoffice_status_frisch_1208) :
//   ① souris : chacun des 8 griffes bouge SON côté (bords) ou ses deux côtés (coins), seul ; le cadre va jusqu'au bord
//      EXACT ; dedans = déplacement ; dehors = cadre neuf ; cibles ≥ 44 px ;
//   ② doigt (vrais événements tactiles CDP → pointer events) : un coin, un bord ; la page ne défile pas ;
//   ③ « 4 Ecken » : un coin tiré seul, PDF redressé enregistré ;
//   ④ une passe : Korrigieren ouvert + montant saisi, rognage → « Eingabe behalten » libre sans rouvrir la pièce, montant
//      gardé ; carte remontée : idem ;
//   ⑤ pièce déjà rognée : « An Lexoffice freigeben » → le formulaire directement (aucun rognage) ; Freigabe → « wartet
//      auf Versand (alle 5 Min.) » ; la ligne passe gesendet au serveur → retour sur l'onglet → « an Lexoffice gesendet ✓ » ;
//   ⑥ aufgegeben : le motif en clair ; AUS : ni motif ni heure (l'écran d'hier).
//  BANC_BILDER=<dossier> : captures 440 / 1280, clair / sombre (deviceScaleFactor 1). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(ICI, "../../../..");
const STUB = path.join(ICI, "buehne-zuschnitt", "supabase-stub.js");
const SEITE = "/src/modules/kraftstoff/__tests__/buehne-zuschnitt/zuschnitt.html";
const BILDER = process.env.BANC_BILDER || "";
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

function doublure() {
  return { name: "zuschnitt-doublure", enforce: "pre", resolveId(src, importer) {
    if (importer && importer !== STUB && /(^|\/)supabase\.js$/.test(src) && /kraftstoff/.test(importer)) return STUB;
    return null;
  } };
}

let server, browser, basis, grund = "";
beforeAll(async () => {
  try {
    server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", plugins: [doublure()],
      server: { port: 0, host: "127.0.0.1", hmr: false } });
    await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 180000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const oeffnen = async ({ an = true, breite = 440, dunkel = false, touch = null } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 956 : 900 }, isMobile: mobil, hasTouch: touch ?? mobil, deviceScaleFactor: 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${an ? "an=1&" : ""}${dunkel ? "dunkel=1" : ""}`);
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 90000 });
  await page.locator(".kf-item").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const karte = (page, name) => page.locator(".kf-item", { hasText: name }).first();
const datei = (page, id) => page.evaluate((k) => { const m = window.__MEM; const key = Object.keys(m).find((x) => x === "file:" + k || x.endsWith(":file:" + k)); return key ? m[key] : null; }, id);
const dialogBereit = async (page) => { await page.locator("[data-anker='kraftstoff.zuschnitt-flaeche'] [data-griff]").first().waitFor({ timeout: 60000 }); };
/** Le cadre en % de l'image : { l, t, r, b }. */
const rahmen = (page) => page.locator("[data-anker='kraftstoff.zuschnitt-rahmen']").evaluate((e) => {
  const l = parseFloat(e.style.left), t = parseFloat(e.style.top);
  return { l, t, r: l + parseFloat(e.style.width), b: t + parseFloat(e.style.height) };
});
const mitte = async (loc) => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
const maus = async (page, von, dx, dy) => {
  await page.mouse.move(von.x, von.y); await page.mouse.down();
  await page.mouse.move(von.x + dx, von.y + dy, { steps: 6 }); await page.mouse.up();
};
const griff = (page, g) => page.locator(`[data-anker='kraftstoff.zuschnitt-flaeche'] [data-griff='${g}']`);
const nah = (a, b) => Math.abs(a - b) < 0.05;
const bild = async (page, name) => { if (!BILDER) return; await page.waitForTimeout(600); fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, name + ".png"), fullPage: false }); };

describe("2e passage · navigateur", () => {
  it("① souris : 8 griffes, chacun seul ; bord exact ; déplacer ; cadre neuf", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 1280 });
    await karte(page, "Probe Fahrer A").locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
    await dialogBereit(page);
    const ids = await page.locator("[data-anker='kraftstoff.zuschnitt-flaeche'] [data-griff]").evaluateAll((l) => l.map((e) => e.dataset.griff).sort());
    expect(ids).toEqual(["e", "n", "ne", "nw", "s", "se", "sw", "w"]);
    for (const g of ids) { const b = await griff(page, g).boundingBox(); expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44); }
    // « Ganze Seite » puis on rentre chaque côté par son bord : un seul côté bouge à chaque fois
    await page.locator("[data-anker='kraftstoff.zuschnitt-ganz']").click();
    const zuege = { n: [0, 40, "t"], s: [0, -40, "b"], w: [40, 0, "l"], e: [-40, 0, "r"] };
    for (const [g, [dx, dy, seite]] of Object.entries(zuege)) {
      const vor = await rahmen(page);
      await maus(page, await mitte(griff(page, g)), dx + 15 * (dy ? 1 : 0), dy + 15 * (dx ? 1 : 0));   // le geste dévie : seul l'axe du bord compte
      const nach = await rahmen(page);
      for (const k of ["l", "t", "r", "b"]) {
        if (k === seite) expect(nah(nach[k], vor[k])).toBe(false);
        else expect(nah(nach[k], vor[k])).toBe(true);
      }
    }
    // un coin : ses deux côtés, pas les autres ; et jusqu'au bord EXACT de l'image
    let vor = await rahmen(page);
    await maus(page, await mitte(griff(page, "ne")), 30, -20);
    let nach = await rahmen(page);
    expect(nah(nach.r, vor.r) || nah(nach.t, vor.t)).toBe(false);
    expect(nah(nach.l, vor.l) && nah(nach.b, vor.b)).toBe(true);
    await maus(page, await mitte(griff(page, "nw")), -900, -900);
    nach = await rahmen(page);
    expect(nach.l).toBe(0); expect(nach.t).toBe(0);
    await maus(page, await mitte(griff(page, "se")), 900, 900);
    nach = await rahmen(page);
    expect(nach.r).toBeCloseTo(100, 2); expect(nach.b).toBeCloseTo(100, 2);
    // petit cadre (proportions libres), puis déplacé de l'intérieur sans changer de taille
    await maus(page, await mitte(griff(page, "se")), -180, -200);
    vor = await rahmen(page);
    const f = await page.locator("[data-anker='kraftstoff.zuschnitt-flaeche']").boundingBox();
    const innen = { x: f.x + f.width * (vor.l + vor.r) / 200, y: f.y + f.height * (vor.t + vor.b) / 200 };
    await maus(page, innen, 25, 35);
    nach = await rahmen(page);
    expect(nach.r - nach.l).toBeCloseTo(vor.r - vor.l, 1); expect(nach.b - nach.t).toBeCloseTo(vor.b - vor.t, 1);
    expect(nach.l).toBeGreaterThan(vor.l); expect(nach.t).toBeGreaterThan(vor.t);
    // dehors : un cadre neuf, tiré de bas-droite vers haut-gauche
    await maus(page, { x: f.x + f.width * 0.95, y: f.y + f.height * 0.95 }, -f.width * 0.3, -f.height * 0.2);
    nach = await rahmen(page);
    expect(nach.r).toBeCloseTo(95, 0); expect(nach.b).toBeCloseTo(95, 0);
    expect(nach.l).toBeCloseTo(65, 0); expect(nach.t).toBeCloseTo(75, 0);
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
    await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").waitFor({ state: "detached", timeout: 60000 });
    const z = await datei(page, "d-foto-zuschnitt");
    const doc = await PDFDocument.load(Buffer.from(String(z.data).split(",")[1], "base64"));
    const { width, height } = doc.getPage(0).getSize();
    expect(width / height).toBeCloseTo((0.3 * 1200) / (0.2 * 1600), 1);   // le cadre tiré, aux proportions libres
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 240000);

  it("② doigt : vrais événements tactiles — un coin, un bord ; la page ne défile pas", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 440, touch: true });
    const cdp = await ctx.newCDPSession(page);
    const wisch = async (von, dx, dy) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: von.x, y: von.y }] });
      for (let i = 1; i <= 6; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: von.x + dx * i / 6, y: von.y + dy * i / 6 }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await karte(page, "Probe Fahrer A").locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
    await dialogBereit(page);
    await page.locator("[data-anker='kraftstoff.zuschnitt-ganz']").click();
    const scroll0 = await page.evaluate(() => [window.scrollY, document.querySelector(".modal-bg").scrollTop]);
    let vor = await rahmen(page);
    await wisch(await mitte(griff(page, "s")), 0, -60);
    let nach = await rahmen(page);
    expect(nach.b).toBeLessThan(vor.b - 5);
    for (const k of ["l", "t", "r"]) expect(nach[k]).toBeCloseTo(vor[k], 6);
    vor = nach;
    await wisch(await mitte(griff(page, "nw")), 40, 30);
    nach = await rahmen(page);
    expect(nach.l).toBeGreaterThan(vor.l + 5); expect(nach.t).toBeGreaterThan(vor.t + 3);
    expect(nach.r).toBeCloseTo(vor.r, 6); expect(nach.b).toBeCloseTo(vor.b, 6);
    expect(await page.evaluate(() => [window.scrollY, document.querySelector(".modal-bg").scrollTop])).toEqual(scroll0);
    expect(await page.locator("[data-anker='kraftstoff.zuschnitt-zone']").evaluate((e) => getComputedStyle(e).touchAction)).toBe("none");
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 180000);

  it("③ 4 Ecken : un coin seul ; le PDF redressé est enregistré", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 1280 });
    await karte(page, "Probe Fahrer A").locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
    await dialogBereit(page);
    await page.locator("[data-anker='kraftstoff.zuschnitt-modus']").click();
    await expect(page.locator("[data-anker='kraftstoff.zuschnitt-flaeche']").getAttribute("data-modus")).resolves.toBe("ecken");
    expect(await page.locator("[data-anker='kraftstoff.zuschnitt-flaeche'] [data-griff]").count()).toBe(4);
    const p1 = await mitte(griff(page, "1")), p2 = await mitte(griff(page, "2"));
    await maus(page, await mitte(griff(page, "0")), 30, 25);
    expect(await mitte(griff(page, "1"))).toEqual(p1);
    expect(await mitte(griff(page, "2"))).toEqual(p2);
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
    await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").waitFor({ state: "detached", timeout: 60000 });
    const z = await datei(page, "d-foto-zuschnitt");
    expect(String(z.data)).toMatch(/^data:application\/pdf;base64,/);
    expect((await PDFDocument.load(Buffer.from(String(z.data).split(",")[1], "base64"))).getPageCount()).toBe(1);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 180000);

  it("④ une passe : la Prüfung reste où elle était après le rognage, et après remontage", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 440 });
    const a = karte(page, "Probe Fahrer A");
    const behalten = a.locator("[data-anker='kraftstoff.beleg-uebernehmen']");
    expect(await behalten.isDisabled()).toBe(true);
    const zuschneiden = async () => {
      await a.locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
      await dialogBereit(page);
      await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
      await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").waitFor({ state: "detached", timeout: 60000 });
    };
    await zuschneiden();
    expect(await behalten.isDisabled()).toBe(false);   // la pièce montrée entière au rognage vaut « ouverte » : rien à rouvrir
    await a.locator("[data-wert='korrigieren']").click();
    await a.locator("input.kf-betrag").fill("70");
    await zuschneiden();                               // « ✂ Neu zuschneiden » : on revient où l'on était
    expect(await behalten.isDisabled()).toBe(false);
    expect(await a.locator("input.kf-betrag").inputValue()).toMatch(/^70(,00)?$/);
    await bild(page, "pruefung-nach-zuschnitt-440-hell");
    await page.evaluate(() => window.__remount());
    await page.waitForTimeout(300);
    const a2 = karte(page, "Probe Fahrer A");
    expect(await a2.locator("[data-anker='kraftstoff.beleg-uebernehmen']").isDisabled()).toBe(false);
    expect(await a2.locator("input.kf-betrag").inputValue()).toMatch(/^70(,00)?$/);
    expect(await a2.locator("[data-anker='kraftstoff.zuschnitt'][data-wert='fertig']").count()).toBe(1);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 180000);

  it("⑤ pièce déjà rognée : le formulaire tout de suite ; puis wartet → gesendet ✓ sans recharger ; ⑥ le motif d'erreur", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 440 });
    const d = karte(page, "Probe Fahrer D");
    await d.locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await d.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor({ timeout: 30000 });
    expect(await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").count()).toBe(0);
    await d.locator("button[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
    const chip = d.locator("[data-anker='kraftstoff.lexoffice-status']");
    await expect.poll(() => chip.innerText(), { timeout: 15000 }).toMatch(/wartet auf Versand \(alle 5 Min\.\), ca\. \d\d:\d\d/);
    await bild(page, "versand-wartet-440-hell");
    // le serveur envoie (cron) : la ligne passe gesendet ; l'écran le voit au retour sur l'onglet, sans recharger
    await page.evaluate(() => { const z = window.__lexZeilen.find((x) => x.beleg_id === "bl-d"); Object.assign(z, { status: "gesendet", gesendet_am: new Date().toISOString(), lexoffice_voucher_id: "v-probe" }); });
    await page.waitForTimeout(4300);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect.poll(() => chip.innerText(), { timeout: 15000 }).toMatch(/^an Lexoffice gesendet ✓ \(\d\d:\d\d\)$/);
    await bild(page, "versand-gesendet-440-hell");
    const e = karte(page, "Probe Fahrer E");
    await expect(e.locator("[data-anker='kraftstoff.lexoffice-fehler']").innerText()).resolves.toBe("Grund: Dateityp wird von Lexoffice nicht angenommen (datei:typ)");
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 180000);

  it("⑤ bis : la minuterie de 20 s suffit aussi (sans focus)", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 1280 });
    const d = karte(page, "Probe Fahrer D");
    await d.locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await d.locator("button[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
    const chip = d.locator("[data-anker='kraftstoff.lexoffice-status']");
    await expect.poll(() => chip.innerText(), { timeout: 15000 }).toMatch(/wartet auf Versand/);
    await page.evaluate(() => { const z = window.__lexZeilen.find((x) => x.beleg_id === "bl-d"); Object.assign(z, { status: "gesendet", gesendet_am: new Date().toISOString() }); });
    await expect.poll(() => chip.innerText(), { timeout: 30000, intervals: [1000] }).toMatch(/^an Lexoffice gesendet ✓/);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 120000);

  it("⑥ AUS : ni motif ni heure ; aucun griffe", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: false, breite: 440 });
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-fehler']").count()).toBe(0);
    await expect(karte(page, "Probe Fahrer E").locator("[data-anker='kraftstoff.lexoffice-status']").innerText()).resolves.toBe("Fehler — bitte prüfen");
    expect(await page.locator("[data-griff]").count()).toBe(0);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 120000);

  it("captures 440 / 1280, clair / sombre (BANC_BILDER)", async () => {
    if (grund || !BILDER) return;
    for (const breite of [440, 1280]) for (const dunkel of [false, true]) {
      const t = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      const { page, ctx, fehler } = await oeffnen({ an: true, breite, dunkel });
      await karte(page, "Probe Fahrer A").locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
      await dialogBereit(page);
      await maus(page, await mitte(griff(page, "e")), -30, 0);
      await bild(page, "flex-rechteck-" + t);
      await page.locator("[data-anker='kraftstoff.zuschnitt-modus']").click();
      await maus(page, await mitte(griff(page, "0")), 25, 20);
      await bild(page, "flex-ecken-" + t);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
      await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").waitFor({ state: "detached", timeout: 60000 });
      const d = karte(page, "Probe Fahrer D");
      await d.locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
      await d.locator("button[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
      await expect.poll(() => d.locator("[data-anker='kraftstoff.lexoffice-status']").innerText(), { timeout: 15000 }).toMatch(/wartet auf Versand/);
      await d.scrollIntoViewIfNeeded();
      await bild(page, "versand-wartet-" + t);
      await karte(page, "Probe Fahrer E").scrollIntoViewIfNeeded();
      await bild(page, "versand-fehler-" + t);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect(fehler).toEqual([]);
      await ctx.close();
    }
  }, 400000);
});

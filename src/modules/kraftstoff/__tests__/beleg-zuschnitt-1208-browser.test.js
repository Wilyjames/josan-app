// ============================================================
//  M3 (08.12.2026) HOTFIX — kraftstoff:beleg_zuschneiden_1208, au VRAI navigateur (Chromium), sur la scène
//  buehne-zuschnitt/zuschnitt.html (VRAI LeitstandBelege, VRAIE feuille, magasin démo, supabase doublé, aucun réseau).
//   ① AN · photo → PDF au Tankbeleg : ✂ Zuschneiden, poignée tirée, « Als PDF speichern » → un PDF d'UNE
//      page (≤ A4, au format du cadre) sous `d-foto-zuschnitt` ; l'original `d-foto` intact ;
//   ② AN · PDF de deux pages : « An Lexoffice freigeben » ouvre le rognage (pas le formulaire, aucune rpc) ; page 2
//      tournée ; enregistré → le formulaire vient, la Freigabe part ; PDF rogné de deux pages ;
//   ③ AN · envoi bloqué : « Abbrechen » dans le rognage → ni formulaire ni rpc ; ensuite rogné → la Freigabe part ;
//      la pièce rognée est celle que l'edge (kern.js, mitZuschnitt) monte chez Lexware, l'original jamais ;
//   ④ AUS : aucun ✂, « An Lexoffice freigeben » ouvre le formulaire comme hier.
//  BANC_BILDER=<dossier> : captures 440 / 1280 px, clair / sombre (deviceScaleFactor 1). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";
import { verarbeiten, neuerTakt, mitZuschnitt } from "../../../../supabase/functions/lexoffice-tankbeleg/kern.js";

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

const oeffnen = async ({ an = true, breite = 440, dunkel = false } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 956 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${an ? "an=1&" : ""}${dunkel ? "dunkel=1" : ""}`);
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 90000 });
  await page.locator(".kf-item, .kf-lt-karte, [data-anker]").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const datei = (page, id) => page.evaluate((k) => { const m = window.__MEM; const key = Object.keys(m).find((x) => x === "file:" + k || x.endsWith(":file:" + k)); return key ? m[key] : null; }, id);
const karte = (page, belegName) => page.locator(".kf-item", { hasText: belegName }).first();
const pdfLesen = async (dataUrl) => PDFDocument.load(Buffer.from(String(dataUrl).split(",")[1], "base64"));
const dialogBereit = async (page) => { await page.locator("[data-anker='kraftstoff.zuschnitt-rahmen']").waitFor({ timeout: 60000 }); };
const ziehen = async (page, griff, dx, dy) => {
  const h = page.locator(`[data-anker='kraftstoff.zuschnitt-flaeche'] [data-griff='${griff}']`);
  const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, { steps: 5 }); await page.mouse.up();
};
const bild = async (page, name) => { if (!BILDER) return; await page.waitForTimeout(700); fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, name + ".png"), fullPage: false }); };

describe("kraftstoff:beleg_zuschneiden_1208 · navigateur", () => {
  it("① AN · photo → PDF au Tankbeleg, original gardé", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true });
    const a = karte(page, "Probe Fahrer A");
    await expect(a.locator("[data-anker='kraftstoff.zuschnitt-fehlt']").count()).resolves.toBe(1);
    await a.locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
    await dialogBereit(page);
    // les poignées : des cibles d'au moins 44 px
    for (const g of ["nw", "ne", "sw", "se"]) {
      const b = await page.locator(`[data-griff='${g}']`).boundingBox();
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    }
    // le cadre automatique a trouvé le ticket (pas l'image entière)
    const r0 = await page.locator("[data-anker='kraftstoff.zuschnitt-rahmen']").evaluate((e) => ({ w: parseFloat(e.style.width), h: parseFloat(e.style.height) }));
    expect(r0.w).toBeLessThan(80); expect(r0.h).toBeLessThan(95);
    await ziehen(page, "se", -10, -10);
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
    await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").waitFor({ state: "detached", timeout: 60000 });
    const z = await datei(page, "d-foto-zuschnitt");
    expect(z && z.type).toBe("application/pdf");
    expect(String(z.data)).toMatch(/^data:application\/pdf;base64,/);
    expect(z.quelle).toBe("d-foto");
    expect(z.name).toBe("tankbeleg-zugeschnitten.pdf");
    const doc = await pdfLesen(z.data);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(width).toBeLessThanOrEqual(595.28); expect(height).toBeLessThanOrEqual(841.89);
    expect(height / width).toBeGreaterThan(1.2);   // le ticket est haut et étroit, la photo entière ne l'était pas autant
    const orig = await page.evaluate(() => window.__original.foto);
    expect((await datei(page, "d-foto")).data).toBe(orig);   // l'original : intact
    await a.locator("[data-anker='kraftstoff.zuschnitt'][data-wert='fertig']").waitFor();
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 180000);

  it("② AN · PDF de deux pages : la Freigabe ouvre d'abord le rognage ; ③ cadre annulé = rien ne part ; la pièce rognée part chez Lexware", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: true });
    // ③ C : annuler le rognage → ni formulaire ni rpc
    const c = karte(page, "Probe Fahrer C");
    await c.locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await dialogBereit(page);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").count()).toBe(0);
    await page.locator("[data-anker='kraftstoff.zuschnitt-dialog'] button", { hasText: "Abbrechen" }).click();
    await page.waitForTimeout(300);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").count()).toBe(0);
    expect(await page.evaluate(() => window.__rpc.length)).toBe(0);
    // ② B : PDF, deux pages
    const b = karte(page, "Probe Fahrer B");
    await b.locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await dialogBereit(page);
    expect(await page.evaluate(() => window.__rpc.length)).toBe(0);
    await expect(page.locator("[data-anker='kraftstoff.zuschnitt-seiten']").innerText()).resolves.toMatch(/1\s*\/\s*2/);
    await bild(page, "an-pdf-dialog-440-hell");
    await page.locator("[data-anker='kraftstoff.zuschnitt-seiten'] button").last().click();
    await page.locator("[data-anker='kraftstoff.zuschnitt-drehen']").click();
    await page.waitForTimeout(300);
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
    await page.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor({ timeout: 60000 });
    const z = await datei(page, "d-pdf-zuschnitt");
    const doc = await pdfLesen(z.data);
    expect(doc.getPageCount()).toBe(2);
    const [s1, s2] = [doc.getPage(0).getSize(), doc.getPage(1).getSize()];
    expect(s1.height).toBeGreaterThan(s1.width);   // page 1 : le ticket (haut)
    expect(s2.width).toBeGreaterThan(s2.height);   // page 2 : tournée de 90°
    expect(s1.width).toBeLessThan(400);            // rogné : bien moins large qu'A4
    expect((await datei(page, "d-pdf")).data).toBe(await page.evaluate(() => window.__original.pdf));
    await page.locator("button[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
    await page.waitForFunction(() => window.__rpc.length === 1);
    expect(await page.evaluate(() => window.__rpc[0])).toMatchObject({ name: "kraftstoff_lexoffice_freigeben", args: { p_beleg_id: "bl-b" } });
    // C, à nouveau : rogné cette fois → la Freigabe part
    await c.locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await dialogBereit(page);
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
    await c.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor({ timeout: 60000 });
    await c.locator("button[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
    await page.waitForFunction(() => window.__rpc.length === 2);
    expect(await page.evaluate(() => window.__rpc[1].args.p_beleg_id)).toBe("bl-c");
    // l'edge (kern.js) : avec la clé AN, la pièce montée chez Lexware est le PDF ROGNÉ, jamais l'original
    const magasin = { "d-pdf": await datei(page, "d-pdf"), "d-pdf-zuschnitt": z };
    const gelesen = [];
    const laden = async (id) => { gelesen.push(id); return magasin[id] || null; };
    const hoch = [];
    const fetch = async (url, o = {}) => {
      if (String(url).endsWith("/v1/vouchers") && o.method === "POST") return new Response(JSON.stringify({ id: "v-1", version: 1 }), { status: 200 });
      if (/\/files$/.test(String(url))) { const f = o.body.get("file"); hoch.push({ typ: f.type, bytes: Buffer.from(await f.arrayBuffer()) }); return new Response(JSON.stringify({ id: "f-1" }), { status: 202 }); }
      return new Response("{}", { status: 404 });
    };
    let t = 0;
    const r = await verarbeiten({ env: { LEXOFFICE_API_KEY: "probe-schluessel" }, fetch, takt: neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; } }),
      auftrag: { id: 1, beleg_id: "bl-b", voucher_nummer: "TB-PROBE0001", betrag: "71.20", beleg_datum: "2026-12-08", kontakt_name: "Probe Fahrer B",
        lexoffice_voucher_id: null, datei_ids: ["d-pdf"], hochgeladen: {}, versuche: 1 },
      laden: mitZuschnitt(laden, true) });
    expect(hoch).toHaveLength(1);
    expect(hoch[0].typ).toBe("application/pdf");
    expect(hoch[0].bytes.equals(Buffer.from(z.data.split(",")[1], "base64"))).toBe(true);
    expect(gelesen).toEqual(["d-pdf-zuschnitt"]);
    expect(r).toMatchObject({ ergebnis: "gesendet" });
    expect(Object.keys(r.hochgeladen)).toEqual(["d-pdf"]);   // la ligne garde l'id d'origine
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 240000);

  it("④ AUS : aucun ✂, la Freigabe ouvre le formulaire comme hier", async () => {
    if (grund) { console.warn("SKIP " + grund); return; }
    const { page, ctx, fehler } = await oeffnen({ an: false });
    expect(await page.locator("[data-anker^='kraftstoff.zuschnitt']").count()).toBe(0);
    await karte(page, "Probe Fahrer B").locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await page.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor({ timeout: 10000 });
    expect(await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").count()).toBe(0);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 120000);

  it("captures 440 / 1280, clair / sombre (BANC_BILDER)", async () => {
    if (grund || !BILDER) return;
    for (const breite of [440, 1280]) for (const dunkel of [false, true]) {
      const t = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      const { page, ctx, fehler } = await oeffnen({ an: true, breite, dunkel });
      await karte(page, "Probe Fahrer A").scrollIntoViewIfNeeded();
      await bild(page, "an-karte-" + t);
      await karte(page, "Probe Fahrer A").locator("[data-anker='kraftstoff.zuschnitt-oeffnen']").click();
      await dialogBereit(page);
      await bild(page, "an-foto-dialog-" + t);
      await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
      await page.locator("[data-anker='kraftstoff.zuschnitt-dialog']").waitFor({ state: "detached", timeout: 60000 });
      await karte(page, "Probe Fahrer A").scrollIntoViewIfNeeded();
      await bild(page, "an-karte-fertig-" + t);
      await karte(page, "Probe Fahrer B").locator("button[data-anker='kraftstoff.lexoffice-freigeben']").click();
      await dialogBereit(page);
      await bild(page, "an-pdf-dialog-" + t);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect(fehler).toEqual([]);
      await ctx.close();
    }
  }, 300000);
});

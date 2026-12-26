// ============================================================
//  REVUE STAMMDATEN · 11.11.2026 — le panneau « Baustellen-Adressen » dans
//  un VRAI Chromium (react-dom/client, vrais focus/blur), là où l'audit
//  (mod-stammdaten 2) n'avait lu que les clés de l'arbre. ERFUNDENE DATEN.
//   S3 : un autre appareil change l'adresse ; on traverse la ligne sans rien
//        changer → AUCUNE écriture, et les champs montrent la nouvelle adresse
//        (avant l'audit : les vieilles valeurs du champ réécrivaient la neuve).
//   S4 : la Prüfung (géocodage) revient après une correction de l'adresse →
//        l'adresse corrigée reste, sans les coordonnées de l'ancienne ; la puce
//        « geprüft » ne reste pas collée à la nouvelle adresse.
//   R1 : le serveur refuse l'écriture → la saisie reste dans ses champs,
//        marquée « Nicht gespeichert. » ; le prochain départ réessaie et efface
//        la marque (régression de la clé ajoutée par l'audit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, page = null, bundle = "", grund = "";

beforeAll(async () => {
  try {
    const { build } = await import("vite");
    const react = (await import("@vitejs/plugin-react")).default;
    const geo = { name: "geo-attrappe", enforce: "pre",
      resolveId: (id) => (/\/lib\/geo\.js$/.test(id) ? "\0geo" : null),
      load: (id) => (id === "\0geo" ? "export const adressePruefen = (t) => window.__geo(t);" : null) };
    // 26.12.2026 : lib + iife legt sonst jeden `import()` der ganzen App in EINE Datei (über 11 GB Speicher). Was das Panel selbst später holt (geo.js), bleibt drin ;
    // draußen bleibt nur, was die Module DARUNTER erst später laden. Alles fest Importierte bleibt echt.
    const darunter = { name: "darunter-draussen", resolveDynamicImport: (z, von) => (/\/BaustellenAdressenPanel\.jsx$/.test(String(von)) ? null : { id: typeof z === "string" ? z : "darunter", external: true }) };
    const out = await build({ configFile: false, logLevel: "silent", root: process.cwd(), plugins: [geo, darunter, react()],
      define: { "process.env.NODE_ENV": JSON.stringify("development") },
      build: { write: false, minify: false, lib: { entry: path.resolve(process.cwd(), "src/__tests__/rev-stammdaten-1111/stand/panelBuehne.jsx"), formats: ["iife"], name: "Buehne" } } });
    bundle = (Array.isArray(out) ? out[0] : out).output.find((o) => o.type === "chunk").code;
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

const SD = () => ({ baustellenAdr: { "Gleis Nord": "Altweg 1, 67346 Speyer" },
  baustellenAdrFelder: { "Gleis Nord": { strasse: "Altweg 1", plz: "67346", ort: "Speyer", land: "Deutschland" } } });
async function buehne(start = SD()) {
  if (page) await page.close().catch(() => {});
  page = await browser.newPage();
  await page.route(/^https?:\/\//, (r) => r.abort());
  page.on("pageerror", (e) => { throw e; });
  await page.setContent(`<!doctype html><html><body><div id="app"></div><button id="weg">weg</button></body></html>`);
  await page.addScriptTag({ content: bundle });
  await page.evaluate((s) => window.__montiere(s), start);
  await page.waitForSelector('input[data-feld="strasse"]');
}
const feld = (k) => `input[aria-label="Gleis Nord · ${k}"]`;
const wert = (k) => page.$eval(feld(k), (e) => e.value);
const B = () => page.evaluate(() => ({ server: window.__b.server, n: window.__b.schreibungen, toasts: window.__b.toasts }));
const ohne = () => { if (!browser && PFAD) throw new Error("Bühne nicht gebaut: " + grund); if (!browser) { console.warn("[rev-stammdaten] kein Chromium/Bundle — übersprungen: " + grund); return true; } return false; };

describe("Revue Stammdaten · Baustellen-Adressen im echten Browser", () => {
  it("S3 · neuere Adresse von anderswo : durchtabben schreibt nichts, die Felder zeigen die neue", async () => {
    if (ohne()) return;
    await buehne();
    await page.evaluate(() => { const neu = { baustellenAdr: { "Gleis Nord": "Neuweg 7, 67346 Speyer" }, baustellenAdrFelder: { "Gleis Nord": { strasse: "Neuweg 7", plz: "67346", ort: "Speyer", land: "Deutschland" } } }; window.__b.server = neu; window.__b.setze(neu); });
    expect(await wert("Straße Nr.")).toBe("Neuweg 7");
    await page.focus(feld("Straße Nr.")); await page.keyboard.press("Tab"); await page.focus("#weg");
    await page.waitForTimeout(50);
    const b = await B();
    expect(b.n).toBe(0);
    expect(b.server.baustellenAdr["Gleis Nord"]).toBe("Neuweg 7, 67346 Speyer");
  });

  it("S3b · alter Text ohne Komma : durchtabben schreibt nichts", async () => {
    if (ohne()) return;
    await buehne({ baustellenAdr: { "Gleis Nord": "Werkstr. 5 67655 Kaiserslautern" } });
    await page.focus(feld("Straße Nr.")); await page.focus("#weg"); await page.waitForTimeout(50);
    expect((await B()).n).toBe(0);
  });

  it("S4 · Prüfung kommt nach einer Korrektur zurück : die Korrektur bleibt, keine fremden Koordinaten", async () => {
    if (ohne()) return;
    await buehne();
    await page.evaluate(() => { window.__geo = () => new Promise((r) => { window.__geoFertig = () => r({ status: "geprueft", lat: 49.31, lon: 8.43 }); }); });
    await page.click("text=prüfen");
    await page.fill(feld("Straße Nr."), "Neuweg 7"); await page.focus("#weg");
    await page.waitForFunction(() => window.__b.schreibungen === 1);
    await page.evaluate(() => window.__geoFertig()); await page.waitForTimeout(50);
    const b = await B();
    expect(b.server.baustellenAdr["Gleis Nord"]).toBe("Neuweg 7, 67346 Speyer");
    expect(b.server.baustellenAdrFelder["Gleis Nord"].lat).toBeUndefined();
    expect(await wert("Straße Nr.")).toBe("Neuweg 7");
    expect(await page.$$eval("text=geprüft", (e) => e.length)).toBe(0);
  });

  it("S4b · Prüfung ohne Korrektur : die Koordinaten stehen bei ihrer Adresse", async () => {
    if (ohne()) return;
    await buehne();
    await page.evaluate(() => { window.__geo = async () => ({ status: "geprueft", lat: 49.31, lon: 8.43 }); });
    await page.click("text=prüfen");
    await page.waitForFunction(() => window.__b.schreibungen === 1);
    const f = (await B()).server.baustellenAdrFelder["Gleis Nord"];
    expect(f).toMatchObject({ strasse: "Altweg 1", lat: 49.31, lon: 8.43 });
  });

  it("R1 · Server lehnt ab : die Eingabe bleibt sichtbar und markiert ; erneuter Versuch klappt", async () => {
    if (ohne()) return;
    await buehne();
    await page.evaluate(() => { window.__b.refus = true; });
    await page.fill(feld("Ort"), "Landau"); await page.focus("#weg");
    await page.waitForFunction(() => window.__b.toasts.length === 1);
    await page.waitForTimeout(30);
    expect(await wert("Ort")).toBe("Landau");
    expect(await page.$$eval('[data-anker="baustellen-adressen.nicht-gespeichert"]', (e) => e.length)).toBe(1);
    expect((await B()).server.baustellenAdr["Gleis Nord"]).toBe("Altweg 1, 67346 Speyer");
    await page.evaluate(() => { window.__b.refus = false; });
    await page.focus(feld("Ort")); await page.focus("#weg");
    await page.waitForFunction(() => window.__b.schreibungen === 1);
    await page.waitForTimeout(30);
    expect((await B()).server.baustellenAdr["Gleis Nord"]).toBe("Altweg 1, 67346 Landau");
    expect(await page.$$eval('[data-anker="baustellen-adressen.nicht-gespeichert"]', (e) => e.length)).toBe(0);
    expect(await wert("Ort")).toBe("Landau");
  });
});

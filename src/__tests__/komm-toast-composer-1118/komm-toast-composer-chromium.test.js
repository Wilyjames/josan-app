// ============================================================
//  18.11.2026 · R9 (M6, staging cand2, 390, Disposition › Kommunikation › groupe Team) — un toast d'erreur d'envoi
//  (« höchstens 20 … ») recouvrait TOUT le composeur pendant ~10 s (toast y 776–834, composeur 742–844) : on ne voyait
//  plus son texte. Remède (CSS seul, kommRahmen.css, ≤ 819 px, fil ouvert) : le toast se pose AU-DESSUS du composeur
//  (ancrage CSS sur #form.comp, repli fixe). Le bureau ne bouge pas.
//  Le banc ouvre l'app ENTIÈRE en démo locale (`?dev=dispo&welt=komm`), ouvre le groupe « Ganzes Team », pose un toast
//  d'erreur dans le conteneur réel `.toasts` (même balisage qu'App.jsx : div.toast.err[data-testid=toast]) et mesure :
//    ① 390, toucher, champ d'une ligne : le toast finit au-dessus du composeur (aucun recouvrement) ;
//    ② 390, brouillon de plusieurs lignes (le composeur grandit) : toujours au-dessus, le texte saisi reste visible ;
//    ③ 1280 : le conteneur des toasts garde sa place d'hier (bottom 18px).
//  Rouge sur 35be8ee9b1 (① recouvrement 776–834 / 742–844), vert avec. Rien ne sort de 127.0.0.1.
//  ACTE DE REGISTRE 18.11 · 1129i (d) (M6, 1280 : le toast se pose encore sur la droite du composeur) — ③ disait « au
//  bureau, rien ne bouge » ; c'était le défaut. ③ devient plus strict, rien n'est retiré : (i) sans composeur (écran
//  d'accueil, avant Kommunikation) la place d'hier tient toujours (bottom 18px) ; (ii) fil ouvert, le toast finit au-dessus du
//  composeur, reste dans l'écran et ne couvre pas le rond « J ». Rouge sur f89a34820a (toast 786–826 / composeur 744–844).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];
const ENTWURF = "Hallo zusammen, morgen früh treffen wir uns um sechs Uhr am Tor drei, bitte Warnwesten und Helme mitbringen, die Sperrung beginnt pünktlich und dauert bis mittags";

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function gruppeMitToast(breite, entwurf = "") {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto("http://127.0.0.1:" + server.httpServer.address().port + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForTimeout(2500);
  const ohneComp = await page.evaluate(() => (document.querySelector("#form.comp") ? null : (document.querySelector(".toasts") ? getComputedStyle(document.querySelector(".toasts")).bottom : "kein .toasts")));
  await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await page.waitForSelector("#komm-maquette #left .row", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  const da = await page.evaluate(() => { const r = [...document.querySelectorAll("#komm-maquette #left .row")].find((x) => /Ganzes Team/.test(x.textContent)); if (r) r.click(); return !!r; });
  expect(da, "le groupe « Ganzes Team » existe dans la démo").toBe(true);
  await page.waitForSelector("#komm-maquette #form.comp #text", { timeout: 60000 });
  if (entwurf) { await page.fill("#text", entwurf); await page.waitForTimeout(400); }
  await page.evaluate(() => { const c = document.querySelector(".toasts"); const d = document.createElement("div"); d.className = "toast err"; d.setAttribute("data-testid", "toast"); d.textContent = "Senden fehlgeschlagen: höchstens 20 Nachrichten pro Minute"; c.appendChild(d); });
  await page.waitForTimeout(300);
  return { ctx, page, ohneComp };
}
const messe = (page) => page.evaluate(() => {
  const r = (e) => { const x = e.getBoundingClientRect(); return { oben: Math.round(x.top), unten: Math.round(x.bottom) }; };
  const t = document.querySelector(".toasts>.toast"), f = document.querySelector("#komm-maquette #form.comp"), txt = document.querySelector("#text");
  return { toast: r(t), comp: r(f), text: r(txt), zeilen: Math.round(txt.scrollHeight / parseFloat(getComputedStyle(txt).lineHeight || "20")), bottom: getComputedStyle(document.querySelector(".toasts")).bottom };
});

describe("Kommunikation › groupe Team : le toast d'erreur ne cache plus le composeur (Chromium, app entière en démo)", () => {
  it("① 390, toucher, champ d'une ligne : le toast finit au-dessus du composeur", async () => {
    const { ctx, page } = await gruppeMitToast(390);
    try {
      const m = await messe(page);
      expect(m.toast.unten, `toast ${m.toast.oben}–${m.toast.unten}, composeur ${m.comp.oben}–${m.comp.unten}`).toBeLessThanOrEqual(m.comp.oben);
      expect(m.toast.oben, "le toast reste dans l'écran").toBeGreaterThanOrEqual(0);
    } finally { await ctx.close(); }
  }, 300000);

  it("② 390, brouillon de plusieurs lignes : le composeur grandit, le toast reste au-dessus", async () => {
    const { ctx, page } = await gruppeMitToast(390, ENTWURF);
    try {
      const m = await messe(page);
      expect(m.comp.unten - m.comp.oben, "le composeur a grandi (brouillon de plusieurs lignes)").toBeGreaterThan(110);
      expect(m.toast.unten, `toast ${m.toast.oben}–${m.toast.unten}, composeur ${m.comp.oben}–${m.comp.unten}`).toBeLessThanOrEqual(m.comp.oben);
    } finally { await ctx.close(); }
  }, 300000);

  it("③ 1280 : sans composeur, la place d'hier (18px) ; fil ouvert, le toast au-dessus du composeur, hors du rond « J »", async () => {
    const { ctx, page, ohneComp } = await gruppeMitToast(1280);
    try {
      expect(ohneComp, "sans composeur : la place des toasts est celle d'hier").toBe("18px");
      const m = await messe(page);
      expect(m.toast.unten, `toast ${m.toast.oben}–${m.toast.unten}, composeur ${m.comp.oben}–${m.comp.unten}`).toBeLessThanOrEqual(m.comp.oben);
      expect(m.toast.oben, "le toast reste dans l'écran").toBeGreaterThanOrEqual(0);
      const ueber = await page.evaluate(() => { const j = document.querySelector(".jd-knopf"); if (!j) return false; const a = j.getBoundingClientRect(), b = document.querySelector(".toasts>.toast").getBoundingClientRect(); return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom; });
      expect(ueber, "le toast ne couvre pas le rond « J »").toBe(false);
    } finally { await ctx.close(); }
  }, 300000);
});

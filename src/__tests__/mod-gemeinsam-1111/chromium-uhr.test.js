// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · n°186 (M6 ojns, F3) — BANC ROUGE PUIS VERT.
//  _chromium.js : les bancs navigateur gardaient l'heure RÉELLE de Chromium, même quand node était réglé à 2027
//  (constat ASM : 34/36 verts côté node, 2 bancs navigateur non concluants). Option : BANC_UHR (date ISO) fige
//  Date / Date.now() de chaque page ouverte par `seite` ; sans la variable, rien ne change.
//  ROUGE : avec BANC_UHR=2027-01-15T12:00:00+01:00, la page lit encore l'année réelle.   VERT : elle lit 2027.
//  TÉMOINS : sans BANC_UHR, la page lit l'heure réelle (± 1 jour de node) ; une valeur illisible est refusée net.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const ZIEL = "2027-01-15T12:00:00+01:00";
const vorher = process.env.BANC_UHR;
afterEach(() => { if (vorher === undefined) delete process.env.BANC_UHR; else process.env.BANC_UHR = vorher; vi.resetModules(); });

async function seitenZeit(uhr) {
  if (uhr === undefined) delete process.env.BANC_UHR; else process.env.BANC_UHR = uhr;
  vi.resetModules();
  const { chromiumOeffnen } = await import("./_chromium.js");
  const c = await chromiumOeffnen();
  if (c.grund) return { grund: c.grund };
  try {
    const page = await c.seite("window.__t = Date.now(); window.__j = new Date().getFullYear();");
    return { t: await page.evaluate(() => window.__t), jahr: await page.evaluate(() => window.__j) };
  } finally { await c.browser.close(); }
}

describe("n°186 · _chromium.js : horloge du navigateur réglable par BANC_UHR", () => {
  it("avec BANC_UHR=2027-01-15 : la page lit le 15.01.2027", async () => {
    const r = await seitenZeit(ZIEL);
    expect(r.grund, "Chromium disponible").toBeUndefined();
    expect(r.jahr).toBe(2027);
    expect(r.t).toBe(new Date(ZIEL).getTime());
  }, 120000);
  it("témoin : sans BANC_UHR, l'heure réelle (écart à node < 1 jour)", async () => {
    const r = await seitenZeit(undefined);
    expect(r.grund).toBeUndefined();
    expect(Math.abs(r.t - Date.now())).toBeLessThan(86400000);
  }, 120000);
  it("témoin : une valeur illisible est refusée au chargement", async () => {
    process.env.BANC_UHR = "pas une date"; vi.resetModules();
    await expect(import("./_chromium.js")).rejects.toThrow(/BANC_UHR illisible/);
  });
});

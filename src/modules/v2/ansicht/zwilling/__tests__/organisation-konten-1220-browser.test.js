// P-INNEN-ORGANISATION · 20.12.2026 — banc NAVIGATEUR de fix:planspiel_innen_organisation_1220 : l'écran Organisation monté par React
// dans Chromium (vite local, scène browser-org/, client factice : DONNÉES INVENTÉES ET PIÈGES, aucun réseau).
//  AUS : AUCUN appel, « Konten: nicht gelesen » 15/15 (l'écran d'avant) ; AN : un seul appel (zwilling_buero_offen_lesen), le nombre de
//  comptes des profils lus (chefin 1, einsatzleiter 2, verwaltung 0), les autres « nicht gelesen » (lohn compris), Personen « nicht
//  gelesen » partout ; aucun nom, e-mail, motif, montant ni ville ; Mitarbeiter : « Keine Berechtigung », aucun appel.
//  ORG_CAPTURE=<dossier> : captures 390 et 1440, AUS et AN.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const SEITE = "/src/modules/v2/ansicht/zwilling/__tests__/browser-org/org.html";
const FALLE = ["FALLE-NAME-777", "falle777@example.invalid", "Krankheit-FALLE-777", "9.777,77", "Kassel-FALLE-777", "k-a", "k-b"];
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen({ an, profil = "chefin", breite = 390 }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
  await p.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await p.goto(`${basis}${SEITE}?p=${profil}${an ? "&an=1" : ""}`, { timeout: 120000 });
  await p.waitForFunction(() => window.BEREIT === true, null, { timeout: 90000 });
  await p.waitForTimeout(600);
  const z = await p.evaluate(() => ({
    rufe: window.RUFE.slice(), text: document.body.innerText,
    konten: Object.fromEntries([...document.querySelectorAll("[data-org-zeile]")].map((a) => [a.getAttribute("data-profil"), (a.querySelector("[data-org-konten]") || {}).textContent || null])),
    personen: [...document.querySelectorAll("[data-org-personen]")].map((x) => x.textContent),
  }));
  return { ctx, p, z, fehler };
}

describe("fix:planspiel_innen_organisation_1220 · navigateur", () => {
  it("AUS : aucun appel, l'écran d'avant ; AN : les comptes lus, rien d'autre", async () => {
    const aus = await oeffnen({ an: false });
    expect(aus.fehler).toEqual([]);
    expect(aus.z.rufe).toEqual([]);
    expect(Object.keys(aus.z.konten).length).toBe(15);
    expect(Object.values(aus.z.konten).every((t) => t === "nicht gelesen")).toBe(true);
    const an = await oeffnen({ an: true });
    expect(an.fehler).toEqual([]);
    expect(an.z.rufe).toEqual(["zwilling_buero_offen_lesen"]);
    expect(an.z.konten.chefin).toBe("1");
    expect(an.z.konten.einsatzleiter).toBe("2");
    expect(an.z.konten.verwaltung).toBe("0");
    expect(an.z.konten.lohn).toBe("nicht gelesen");
    expect(an.z.konten.master).toBe("nicht gelesen");
    expect(an.z.personen.every((t) => t === "nicht gelesen")).toBe(true);
    for (const f of FALLE) expect(an.z.text).not.toContain(f);
    expect(an.z.text).not.toMatch(/Krankheit|Kassel/);
    const dir = process.env.ORG_CAPTURE;
    for (const [name, x] of [["aus", aus], ["an", an]]) {
      if (dir) for (const b of [390, 1440]) { await x.p.setViewportSize({ width: b, height: 900 }); await x.p.screenshot({ path: path.join(dir, `organisation-${name}-${b}.png`), fullPage: false }); }
      await x.ctx.close();
    }
  }, 180000);

  it("Mitarbeiter : « Keine Berechtigung », aucun appel (clé AN)", async () => {
    const m = await oeffnen({ an: true, profil: "mitarbeiter" });
    expect(m.z.rufe).toEqual([]);
    expect(m.z.text).toContain("Keine Berechtigung");
    await m.ctx.close();
  }, 120000);
});

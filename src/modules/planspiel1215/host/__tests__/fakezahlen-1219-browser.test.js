// ============================================================
//  HOTFIX 19.12. — fix:planspiel_keine_fakezahlen_1219 dans Chromium (scène browser/planspiel.jsx ?an=1&prod=1&fakezahlen=0|1, ville
//  générée ; prod=1 : les clés Planspiel/Leitstand AN dans la carte de prod relevée à 00:50Z). Clé AN : ni « erfunden » ni « Kopie »
//  à l'écran (étiquettes de la ville et fiche ouverte). Le relevé de PLANSPIEL (05:42Z) : un clic sur « Die nächsten Tage » (bed.gleis) traçait « 2 offen · … · 7 offen »,
//  les nombres du monde factice (docs/planspiel-1215/daten.json, bedingungen[].offen), pas ceux de l'app.
//   ① clé AUS (?fakezahlen=0, carte lue sans la clé) : la ville d'hier — bed.gleis montre encore « 7 offen » (Kraftstoff, daten.json) ;
//   ② clé AN, chefin / master / teamleiter / einsatzleiter / verwaltung × 390 / 1280 : bed.gleis, org.voraus, le Mitarbeiter
//      (prof.mitarbeiter) et une Bedingung (bed.kraftstoff) : aucune étiquette « n offen » dans la ville ; la fiche ne porte aucun
//      « n offen » ; la fiche du Mitarbeiter dit « nicht gemessen » ; aucune erreur de console ;
//   ③ clé AN : les histoires « Der Weg der Stunde » et « Der Mitarbeiter » (PL.spiel.geschichte) : aucun « (n) » ni « n offen » de
//      daten.json, « Was heute offen ist: nicht gemessen. » ; clé AUS : le texte d'hier (« Kraftstoff (7) »).
//  DONNÉES INVENTÉES (l'Übungswelt de la scène) ; seule la forme est vérifiée : aucun nombre de daten.json clé AN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ profil = "chefin", breite = 1280, fake = "1" } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 } });
  const page = await context.newPage();
  // la carte de prod (prod=1) : pour la Leitung (chefin, master), l'app ouvre ses canaux realtime, qui ne trouvent aucun serveur
  // dans la scène (Supabase = 127.0.0.1:9, port refusé par Chromium) : le WebSocket refusé et le constat de l'app « Kanal
  // abgewiesen (CHANNEL_ERROR) … transport failure ». Seules ces deux lignes-là sont écartées ; toute autre erreur de page ou de
  // console reste comptée.
  const SCENE_OHNE_REALTIME = [
    /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/v1\/websocket\?[^']*' failed: Error in connection establishment: net::ERR_UNSAFE_PORT$/,
    /^\[realtime\] [a-z_]+ : Kanal abgewiesen \(CHANNEL_ERROR\) — Echtzeit tot, Daten laufen nur noch über das 15-s-Netz channel error: transport failure$/,
  ];
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !SCENE_OHNE_REALTIME.some((r) => r.test(m.text()))) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&prod=1&fakezahlen=${fake}`, { timeout: 120000 });   // prod=1 : les clés Planspiel/Leitstand de la carte de prod (00:50Z)
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForTimeout(800);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { context, page, fehler };
};
// le geste d'un doigt sur l'élément (pointerdown, pointerup, click) : la fiche s'ouvre et la ville trace ses liens
const waehlen = async (page, id) => {
  const ok = await page.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  expect(ok, id).toBe(true);
  await page.waitForFunction(() => { const b = document.querySelector(".pl-seite:not([hidden]) .pl-blatt"); return !!b && b.innerText.trim().length > 0; }, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  return page.evaluate(() => ({
    etiketten: [...document.querySelectorAll(".ps1215 svg text")].map((t) => t.textContent.replace(/\s+/g, " ").trim()).filter((t) => /\b\d+ offen\b/.test(t)),
    blatt: (document.querySelector(".pl-seite:not([hidden])") || {}).textContent || "",
    erfunden: [...document.querySelectorAll(".ps1215 svg text, .pl-seite:not([hidden])")].map((t) => t.textContent).join(" ").match(/.{0,30}\b(erfunden|Kopie)\b.{0,20}/g) || [],
  }));
};
const zu = (page) => page.keyboard.press("Escape").then(() => page.waitForTimeout(300));
const OFFEN = /\b\d+ offen\b/;

describe("HOTFIX 19.12. · fix:planspiel_keine_fakezahlen_1219 · Chromium", () => {
  it("① clé AUS : la ville d'hier (bed.gleis : « 7 offen » de daten.json)", async () => {
    const { context, page, fehler } = await oeffnen({ fake: "0" });
    try {
      expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(false);
      const r = await waehlen(page, "bed.gleis");
      expect(r.etiketten).toContain("7 offen");
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  for (const profil of ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung"]) for (const breite of [390, 1280]) {
    it(`② clé AN · ${profil} · ${breite} : aucun « n offen » de daten.json (bed.gleis, org.voraus, Mitarbeiter, Bedingung)`, async () => {
      const { context, page, fehler } = await oeffnen({ profil, breite });
      try {
        expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(true);
        for (const id of ["bed.gleis", "org.voraus", "prof.mitarbeiter", "bed.kraftstoff"]) {
          const da = await page.evaluate((i) => !!document.querySelector(`.ps1215 .o[data-o="${i}"]`), id);
          if (!da) continue;   // un élément que ce profil ne voit pas
          const r = await waehlen(page, id);
          expect(r.etiketten, `${id} : étiquettes`).toEqual([]);
          expect(OFFEN.test(r.blatt), `${id} : fiche « ${(r.blatt.match(/.{0,40}\b\d+ offen\b.{0,20}/) || [""])[0]} »`).toBe(false);
          expect(r.erfunden, `${id} : « erfunden » / « Kopie » à l'écran`).toEqual([]);
          if (id === "prof.mitarbeiter" && /Die 8 Bedingungen betreffen ihn/.test(r.blatt)) expect(r.blatt).toContain("nicht gemessen");
          await zu(page);
        }
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }, 300000);
  }

  it("③ les histoires : clé AN « nicht gemessen », aucun nombre de daten.json ; clé AUS le texte d'hier", async () => {
    for (const fake of ["1", "0"]) {
      const { context, page, fehler } = await oeffnen({ fake });
      try {
        const g = await page.evaluate(() => ["stunde", "profil:mitarbeiter"].map((k) => { const s = window.PL.spiel.geschichte(k); return s ? s.schritte.map((x) => `${x.titel} · ${x.text} · ${JSON.stringify(x.zustand || {})}`).join("\n") : null; }));
        expect(g[0]).toBeTruthy(); expect(g[1]).toBeTruthy();
        if (fake === "1") {
          for (const t of g) { expect(OFFEN.test(t), t.match(/.{0,40}\b\d+ offen\b.{0,10}/)?.[0]).toBe(false); expect(t).not.toMatch(/Kraftstoff \(7\)|Fahrt \(3\)/); }
          expect(g[0]).toContain("Was heute offen ist: nicht gemessen.");
          expect(g[1]).toContain("Was heute offen ist: nicht gemessen.");
        } else {
          expect(g[0]).toContain("Kraftstoff (7)");
        }
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
  }, 300000);
});

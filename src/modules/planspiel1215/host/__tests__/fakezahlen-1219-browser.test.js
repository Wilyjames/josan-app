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
//   ④ LA FENÊTRE DE CHARGEMENT (relevé 07:27Z) : la ville est peinte AVANT les lectures ; lectures retardées de 15 s
//      (?langsam=15000) : clé AN, la marque PL_APP.ohneFakezahlen est posée AVANT la fin des lectures, et des clics PENDANT les
//      lectures (bed.gleis, org.voraus, Mitarbeiter, org.sinne) ne montrent aucun « n offen » ni nombre d'heures de daten.json ;
//      clé AUS, pendant les lectures : la ville d'hier (« 7 offen »), comme la prod ;
//   ④b (2e hotfix, PlanspielTor) : spaet.js +15 s — clé AN, la marque est là dès PL_BEREIT, aucun nombre de daten.json aux clics
//      pendant le chargement de spaet.js ; clé AUS : rien n'est posé, la ville d'hier ;
//   ⑤ clé AN, lectures en échec (?kaputt=1 : quellen = null) : la clé tient quand même (avant : q = {} la perdait).
//  Les ① ② ③ regardent l'état APRÈS les lectures (PL_APP.lesen posé) : la fenêtre est le sujet du ④ seul.
//  DONNÉES INVENTÉES (l'Übungswelt de la scène) ; seule la forme est vérifiée : aucun nombre de daten.json clé AN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";   import { paieAttrappe } from "../../../../../scripts/paie-attrappe/vite-plugin.mjs";   // PLANSPIEL-2 (COORD2 10:53Z) : modules de paie servis générés, jamais lus (la wache reste)
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false }, plugins: [paieAttrappe()] });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ profil = "chefin", breite = 1280, fake = "1", langsam = 0, spaet = 0, kaputt = false, lesen = true } = {}) => {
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
  // spaet (ms) : le morceau host/spaet.js (les données de la ville, import() de PlanspielTor) arrive plus tard — un réseau lent
  const verzoegert = { spaet: 0 };
  await page.route("**/*", async (r) => { const u = new URL(r.request().url()); if (u.hostname !== "127.0.0.1") return r.abort();
    if (spaet && /\/host\/spaet\.js$/.test(u.pathname)) { verzoegert.spaet++; await new Promise((ok) => setTimeout(ok, spaet)); }
    return r.continue(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&prod=1&fakezahlen=${fake}${langsam ? `&langsam=${langsam}` : ""}${kaputt ? "&kaputt=1" : ""}`, { timeout: 120000 });   // prod=1 : les clés Planspiel/Leitstand de la carte de prod (00:50Z)
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  if (lesen) await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 90000 });   // l'état APRÈS les lectures (④ : pendant)
  await page.waitForTimeout(800);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { context, page, fehler, verzoegert };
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

  // les nombres d'heures de daten.json qu'une fiche montrait (org.sinne : « 280,5 Std. · 211,5 Std. »)
  const STUNDEN = /\b(280,5|211,5|127,5|76,5)\b/;
  const lesenNochNicht = (page) => page.evaluate(() => !(window.PL_APP && window.PL_APP.lesen));
  it("④ fenêtre de chargement (spaet.js +3 s, lectures +15 s) : clé AN, la marque dès spaet.js, avant les lectures, aucun nombre de daten.json pendant ; clé AUS : la ville d'hier", async () => {
    for (const fake of ["1", "0"]) {
      const { context, page, fehler, verzoegert } = await oeffnen({ fake, langsam: 15000, spaet: 3000, lesen: false });
      try {
        expect(verzoegert.spaet, "spaet.js retardé").toBeGreaterThanOrEqual(1);
        expect(await lesenNochNicht(page), "les lectures ne doivent pas être finies").toBe(true);
        if (fake === "1") {
          await page.waitForFunction(() => window.PL_APP && window.PL_APP.ohneFakezahlen === true, null, { timeout: 60000 });   // spaet.js chargé : la clé est décidée
          expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(true);
          for (const id of ["bed.gleis", "org.voraus", "prof.mitarbeiter", "org.sinne"]) {
            const r = await waehlen(page, id);
            expect(r.etiketten, `${id} : étiquettes pendant les lectures`).toEqual([]);
            expect(OFFEN.test(r.blatt), `${id} : fiche « ${(r.blatt.match(/.{0,40}\b\d+ offen\b.{0,20}/) || [""])[0]} »`).toBe(false);
            expect(STUNDEN.test(r.blatt), `${id} : heures de daten.json « ${(r.blatt.match(/.{0,40}\b(280,5|211,5|127,5|76,5)\b.{0,20}/) || [""])[0]} »`).toBe(false);
            expect(r.erfunden, `${id} : « erfunden » / « Kopie »`).toEqual([]);
            await zu(page);
          }
          expect(await lesenNochNicht(page), "les clics doivent tomber PENDANT les lectures").toBe(true);
        } else {
          expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(false);
          expect(await page.evaluate(() => window.PL_APP && "ohneFakezahlen" in window.PL_APP)).toBe(false);   // AUS : rien n'est posé
          const r = await waehlen(page, "bed.gleis");
          expect(r.etiketten).toContain("7 offen");   // la ville d'hier pendant les lectures, comme la prod
          await zu(page);
        }
        await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 90000 });
        await page.waitForTimeout(800);
        if (fake === "1") {
          const r = await waehlen(page, "bed.gleis");
          expect(r.etiketten, "bed.gleis : étiquettes après les lectures").toEqual([]);
          await zu(page);
        }
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
  }, 300000);

  // 2e HOTFIX (accord COORD 07:34Z) : PlanspielTor pose la marque AVANT planspielStarten — plus de fenêtre du tout, même pendant
  // le chargement du morceau spaet.js (ici +15 s : appDatenLaden n'a pas encore tourné, aucune lecture n'a commencé).
  it("④b la marque avant planspielStarten (spaet.js +15 s) : clé AN, dès PL_BEREIT, aucun nombre de daten.json aux clics ; clé AUS : rien n'est posé, la ville d'hier", async () => {
    for (const fake of ["1", "0"]) {
      const { context, page, fehler, verzoegert } = await oeffnen({ fake, spaet: 15000, lesen: false });
      try {
        expect(verzoegert.spaet, "spaet.js retardé").toBeGreaterThanOrEqual(1);
        expect(await lesenNochNicht(page), "spaet.js ne doit pas être arrivé").toBe(true);
        if (fake === "1") {
          expect(await page.evaluate(() => window.PL_APP && window.PL_APP.ohneFakezahlen === true), "la marque dès PL_BEREIT").toBe(true);
          expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(true);
          for (const id of ["bed.gleis", "org.voraus", "prof.mitarbeiter", "org.sinne"]) {
            const r = await waehlen(page, id);
            expect(r.etiketten, `${id} : étiquettes pendant spaet.js`).toEqual([]);
            expect(OFFEN.test(r.blatt), `${id} : fiche « ${(r.blatt.match(/.{0,40}\b\d+ offen\b.{0,20}/) || [""])[0]} »`).toBe(false);
            expect(STUNDEN.test(r.blatt), `${id} : heures de daten.json`).toBe(false);
            expect(r.erfunden, `${id} : « erfunden » / « Kopie »`).toEqual([]);
            await zu(page);
          }
          expect(await lesenNochNicht(page), "les clics doivent tomber PENDANT le chargement de spaet.js").toBe(true);
        } else {
          expect(await page.evaluate(() => window.PL_APP && "ohneFakezahlen" in window.PL_APP)).toBe(false);   // AUS : rien n'est posé
          const r = await waehlen(page, "bed.gleis");
          expect(r.etiketten).toContain("7 offen");   // la ville d'hier, comme la prod
          await zu(page);
        }
        await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 90000 });
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
  }, 300000);

  it("⑤ clé AN, lectures en échec (quellen = null) : la clé tient, aucun « n offen » de daten.json", async () => {
    const { context, page, fehler } = await oeffnen({ kaputt: true });
    try {
      expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(true);
      for (const id of ["bed.gleis", "org.sinne"]) {
        const r = await waehlen(page, id);
        expect(r.etiketten, `${id} : étiquettes`).toEqual([]);
        expect(OFFEN.test(r.blatt) || STUNDEN.test(r.blatt), `${id} : fiche`).toBe(false);
        await zu(page);
      }
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);
});

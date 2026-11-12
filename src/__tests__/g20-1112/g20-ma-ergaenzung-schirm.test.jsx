// ROUGE VOULU : la seconde Meldung du Mitarbeiter non écrite par le serveur s'affiche « ergänzt » — à verdir par la FAUTE src/lib (kvEigen.js:169, audit/nichtkonformitaeten.js:97 et :573), envoyée à A.chef-lib
// ============================================================
//  G20 · 12.11.2026 (M1.ba-15, OUI M2 …hdqk) — « L'APP MENT » : LA SECONDE MELDUNG DU MITARBEITER,
//  NON ÉCRITE PAR LE SERVEUR, NE DOIT PAS S'AFFICHER « ergänzt ».
//
//  LA CHAÎNE JOUÉE, de l'écran au serveur, sans rien inventer au milieu :
//   écran réel  MaAbweichungMelden (vrais champs, vrai bouton « Senden »)
//   → porte réelle  nichtkonformitaetenRepository.erfassen (branche « ergänzt », zwilling ouvert)
//   → l'écriture du MA telle que src/supabase.js:355 la fait : eigenSchreiben(…, { streng: !eigenVorabAn() }),
//     avec eigenVorabAn("mitarbeiter") — la cale ne remplace QUE l'import de storage.js DANS
//     nichtkonformitaeten.js, pour la seule clé state:nichtkonformitaeten
//   → un serveur qui répond ce que app_state_eigen_schreiben répond quand il garde la fiche d'autrui
//     telle quelle : 200 { version, unveraendert: true } (banc serveur w4/luecke-g20, sonde 12.11).
//  ATTENDU : rien n'est écrit → le MA le lit en clair (toast « warn »), le panneau reste ouvert, sa
//  saisie reste dans les champs. ROUGE avant le correctif src/lib (FAUTE à A.chef-lib), VERT après.
//
//  NAVIGATEUR : lancé par vitest ; headless-shell par défaut de Playwright (pas d'executablePath) ;
//  toute requête http(s) et tout WebSocket coupés ; à jouer sous le lanceur-piège, env -u VITE_SUPABASE_*.
//  MONDE INVENTÉ : « Musterstadt Hbf », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd().split("\\").join("/");
const NK = "state:nichtkonformitaeten";
const ORT = "Musterstadt Hbf";
const TITEL = "Kabel liegt offen";

const CALE = `
import * as echt from "${RACINE}/src/lib/storage.js";
import { eigenSchreiben, eigenGedaechtnis } from "${RACINE}/src/lib/kvEigen.js";
import { eigenVorabAn } from "${RACINE}/src/lib/eigenVorab.js";
export * from "${RACINE}/src/lib/storage.js";
const merk = eigenGedaechtnis();
window.__server = [];
const server = { rpc: async (fn, args) => { window.__server.push(fn); return { data: { version: 2, unveraendert: true }, error: null, status: 200 }; } };
export async function sSet(k, val, teil) {
  if (k !== "${NK}") return echt.sSet(k, val, teil);
  merk.merken("konto-ma", "${NK}", { value: JSON.stringify(await echt.sGet("${NK}", [])), version: 1 });   // la part que le MA a lue
  await eigenSchreiben(server, "${NK}", JSON.stringify(val), { da: true, v: 1 }, { merk, konto: "konto-ma", streng: !eigenVorabAn("mitarbeiter") });
  // le serveur n'a rien écrit : le magasin ne bouge pas
}
`;

const EINGANG = `
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setDemo, sSet } from "src/lib/storage.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import MaAbweichungMelden from "src/modules/audit/components/MaAbweichungMelden.jsx";
const WOCHEN = [{ tag: "KW40", monday: "2026-09-28", blocks: [{ titles: ["", "", "", "${ORT}", "", "", ""],
  days: [{}, {}, {}, { uhrzeit: "07:00-15:00", kunde: "Musterbahn" }, {}, {}, {}], pers: [{ perDay: [{}, {}, {}, { gemeldet: "Theo Muster" }, {}, {}, {}] }] }] }];
const ZWILLING = { id: "NK-20261001-0001", titel: "${TITEL}", erfasstVon: "Gerda Muster", erfasstRolle: "mitarbeiter", erfasstAm: "2026-10-01T07:00:00.000Z",
  herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "${ORT}", bezeichnung: "${ORT}" }, beschreibung: "Kabel am Tor",
  bewertung: null, sofortmassnahme: null, ursache: null, abschluss: null, massnahmen: [], ergaenzungen: [] };
window.__toasts = [];
(async () => {
  setDemo(true);
  setVerlaufAkteur({ name: "Theo Muster", drole: "mitarbeiter" });
  await sSet("${NK}", [ZWILLING]);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  createRoot(document.getElementById("wurzel")).render(
    <QueryClientProvider client={qc}>
      <MaAbweichungMelden me={{ name: "Theo Muster" }} weeks={WOCHEN} palette jetzt={new Date("2026-10-01T09:00:00Z")}
        toast={(t, art) => window.__toasts.push([t, art || null])} />
    </QueryClientProvider>);
  window.__bereit = true;
})();
`;

async function buendeln() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".g20-1112-"));
  try {
    const cale = path.join(dir, "cale-storage.js"); writeFileSync(cale, CALE);
    const eingang = path.join(dir, "eingang.jsx"); writeFileSync(eingang, EINGANG.replace(/from "src\//g, `from "${RACINE}/src/`));
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [
        { name: "css-leer", load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } },
        { name: "g20-cale", resolveId(source, importer) {   // la SEULE substitution : storage.js vu depuis la porte NK
          return importer && /lib[\\/]audit[\\/]nichtkonformitaeten\.js$/.test(importer) && source === "../storage.js" ? cale : null; } },
      ],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

let browser, page, grund = "";
beforeAll(async () => {
  try {
    const skript = await buendeln();
    const { chromium } = await import("playwright");
    browser = await chromium.launch();   // headless-shell par défaut — JAMAIS d'executablePath
    const ctx = await browser.newContext({ viewport: { width: 420, height: 900 } });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    if (typeof ctx.routeWebSocket === "function") await ctx.routeWebSocket(/.*/, (ws) => ws.close());
    page = await ctx.newPage();
    page.fehler = [];
    page.on("pageerror", (e) => page.fehler.push(String(e && e.message)));
    await page.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body><div id="wurzel"></div></body></html>');
    await page.addScriptTag({ content: skript });
    await page.waitForFunction(() => window.__bereit === true && document.querySelector('[data-anker="ma.abweichung.panel"]'), null, { timeout: 30000 });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 180000);
afterAll(async () => { if (browser) await browser.close(); });

describe("G20 · écran du Mitarbeiter — la seconde Meldung que le serveur n'a pas écrite", () => {
  it("le serveur répond « unveraendert » : PAS de « ergänzt » ; un message clair ; le panneau et la saisie restent", async () => {
    expect(page, grund).toBeTruthy();
    await page.fill('[data-anker="ma.abweichung.was"] input', TITEL);
    await page.fill('[data-anker="ma.abweichung.text"] textarea', "Absperrung fehlt auch");
    await page.click('[data-anker="ma.abweichung.senden"]');
    await page.waitForFunction(() => window.__toasts.length > 0, null, { timeout: 15000 });
    const toasts = await page.evaluate(() => window.__toasts);
    const server = await page.evaluate(() => window.__server);
    expect(server, "l'écriture est bien partie au serveur (la chaîne est jouée jusqu'au bout)").toContain("app_state_eigen_schreiben");
    expect(toasts[0][0], `l'écran a dit : ${JSON.stringify(toasts)}`).not.toMatch(/ergänzt/);
    expect(toasts[0][1]).toBe("warn");
    expect(toasts[0][0]).toMatch(/nicht gespeichert/);
    expect(await page.locator('[data-anker="ma.abweichung.panel"]').count(), "le panneau reste ouvert").toBe(1);
    expect(await page.inputValue('[data-anker="ma.abweichung.text"] textarea'), "la saisie est gardée").toBe("Absperrung fehlt auch");
    expect(page.fehler).toEqual([]);
  }, 60000);
});

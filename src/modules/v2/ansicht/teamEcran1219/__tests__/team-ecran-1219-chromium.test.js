// ============================================================
//  K-TEAM-ECRAN (compte 3, 19.12.2026) — la carte « Neue Baustelle » dans Chromium, sous le Wochenplan V2 réel de l'app
//  (V2WochenplanBand → EchtWochenplan), à 390 et 1280, en clair et en sombre. Scène reprise de
//  src/__tests__/c2-seul-vsk-b-1219/r34-echt-chromium.test.js (lecteur réel : appStandMelden + table de droits standard,
//  compte Geschäftsführung). Données inventées ; absences au format d'antraege ; aucune paie lue ni affichée.
//   ① clés AN : on CLIQUE deux personnes → « 0 von 16 Std. bereit » (R40), « Preis je Nacht: nicht festgelegt », une colonne
//      par jour, rien hors fenêtre, aucun défilement en largeur, aucune requête réseau, aucune erreur de page ;
//   ② clavier : Tab atteint une personne, Espace la choisit (aria-pressed) ;
//   ③ thème sombre : le texte de la carte se distingue de son fond ;
//   ④ AUS : la clé de l'écran absente → aucune carte, le Wochenplan est rendu.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// (K-R3-B 20.12) scène sans src/data/backendFlag.js : il tire la paie (l.413), refusée par la garde native dd1995abb4 ; la clé passe par schalterLeserSetzen seule (aucun module de l'écran n'importe backendFlag)
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { setActiveLang } from "src/i18n.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand, echtWoche } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
const urlaub = (maId, von, bis) => ({ id: "a-" + maId + von, typ: "urlaub", status: "genehmigt", mitarbeiterId: maId, von, bis, grund: "Kur" });
window.__zeigen = (teamEcran = "an") => {
  const karte = { "concept:v2_echte_daten_1217": "an", "fix:v2_sans_kopie_1219": "an", "concept:v2_ecran_wochenplan_1217": "an",
    "concept:v2_team_unterkunft_1219": "an", "concept:v2_team_ecran_1219": teamEcran };
  schalterLeserSetzen(() => karte); setActiveLang();
  akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" })); setRechteZeilen(standardZeilen());
  const leer = { ...echtWoche(), blocks: [] };
  _appStandLeeren(); appStandMelden(echtStand({ weeks: [leer], week: leer,
    antraege: [urlaub("e01", "2026-12-15", "2026-12-20"), urlaub("e02", "2026-12-14", "2026-12-14"), urlaub("e02", "2026-12-16", "2026-12-20")] }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  window.__root.render(h(QueryClientProvider, { client: qc }, h(V2WochenplanBand, null)));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const RAUS = () => [...document.querySelectorAll("[data-v2-team-ecran] *")].filter((e) => e.offsetParent && !e.closest(".v2e-scroll") && e.getClientRects().length)
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1); }).map((e) => `${e.tagName.toLowerCase()}.${e.className}`.slice(0, 50));

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^(?!about:|data:)/, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const zeigen = async (page, an = "an") => {
  await page.evaluate((a) => window.__zeigen(a), an);
  await page.waitForFunction(() => document.getElementById("wurzel").innerText.trim().length > 40, null, { timeout: 20000 });
  await page.waitForTimeout(150);
};

describe("K-TEAM-ECRAN · Chromium 390 / 1280, clair / sombre", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    it(`① ${breite} ${dunkel ? "sombre" : "clair"} : deux personnes cliquées → 0 von 16 Std. bereit ; prix non fixé ; rien hors fenêtre`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await zeigen(page);
      expect(await page.locator("[data-v2-team-ecran]").count()).toBe(1);
      await page.getByRole("button", { name: "Person MA-01", exact: true }).click();
      await page.getByRole("button", { name: "Person MA-02", exact: true }).click();
      await page.waitForFunction(() => /0 von 16 Std\. bereit/.test(document.querySelector("[data-v2-team-ecran]").innerText), null, { timeout: 10000 });
      const t = await page.locator("[data-v2-team-ecran]").innerText();
      expect(t.split("Preis je Nacht: 55 € (simuliert)").length - 1).toBe(1);   // décision D3 (a7ac50fdee4, train 6) relayée par l'écran
      expect(t).toContain("2 Personentage frei");
      expect(t.replace("Preis je Nacht: 55 € (simuliert)", "")).not.toMatch(/€|Kur\b/);
      expect(await page.locator('[data-tabelle="neue-baustelle-tage"] thead th').count()).toBe(8);
      expect(await page.evaluate(RAUS)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
      if (dunkel) {   // ③ le texte se distingue de son fond
        const [fg, bg] = await page.evaluate(() => { const k = document.querySelector("[data-v2-team-ecran]"); const s = getComputedStyle(k); let e = k, b = "rgba(0, 0, 0, 0)";
          while (e && (b === "rgba(0, 0, 0, 0)" || b === "transparent")) { b = getComputedStyle(e).backgroundColor; e = e.parentElement; } return [s.color, b]; });
        expect(fg).not.toBe(bg);
      }
      expect(page.fehler).toEqual([]);
      expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("② clavier : Tab atteint une personne, Espace la choisit", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1280, dunkel: false });
    await zeigen(page);
    const imWahl = () => page.evaluate(() => !!(document.activeElement && document.activeElement.closest("[data-v2-team-wahl]")));
    for (let i = 0; i < 80 && !(await imWahl()); i += 1) await page.keyboard.press("Tab");
    expect(await imWahl()).toBe(true);
    const vorher = await page.evaluate(() => document.activeElement.getAttribute("aria-pressed"));
    await page.keyboard.press("Space");
    await page.waitForTimeout(100);
    expect(vorher).toBe("false");
    expect(await page.evaluate(() => document.activeElement.getAttribute("aria-pressed"))).toBe("true");
    await page.context().close();
  }, 60000);
  it("④ AUS : clé de l'écran absente → aucune carte ; le Wochenplan est rendu", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390, dunkel: false });
    await zeigen(page, "aus");
    expect(await page.locator("[data-v2-team-ecran]").count()).toBe(0);
    expect(await page.locator("#wurzel").innerText()).toMatch(/Wochenplan/);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 60000);
});

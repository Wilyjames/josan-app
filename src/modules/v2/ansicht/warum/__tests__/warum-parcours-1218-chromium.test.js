// ============================================================
//  V2-MZ · LOT C · F (E1-374, avec E1-179 et E1-239) — LE PARCOURS ENTIER dans Chromium, clé concept:v2_warum_1218 AN,
//  vrais composants, une coque qui relit l'adresse au popstate (comme la coque de l'app) :
//   ① le manque : la Lage montre B « nicht möglich » ;
//   ② le contrôle commun : « Warum? » sous B → les conditions (Besetzung offen), le lien du cas ;
//   ③ le cas ouvert par son lien dans le Wochenplan (/plan/kw51-2026?v2fall=…) : la ligne B, « aktuell », même id ;
//   ④ le dossier : « Im Dossier ansehen » → Dossier 17.2 de la même Schicht ; « Was hängt davon ab? » : les mêmes ids ;
//      « Dossier schließen » rend le focus à la ligne B ;
//   ⑤ le retour : Retour du navigateur → la Lage, « Warum? » de B rouvert (le point de départ reste sélectionné), focus sur
//      « Zurück zum Verdikt » ; puis « Zurück zum Verdikt » → focus sur le geste de départ de B ;
//   ⑥ aucune requête réseau, aucune erreur, pas de défilement en largeur.
//  Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";   // C 19.12 : einSkript (repli import() → statique, JSON en module)

// L'assemblage du banc commun (_chromium.buendeln), avec UNE différence : le pont de la vernetzung (lib/vernetzung/pont.js,
// chargé par import() depuis pontHoerer.js, que verlauf.js tire depuis la pose k) est remplacé par un module vide ; sa clé
// (vernetzung:pont_1218) n'est pas posée ici, il ne serait jamais chargé. Sans cela rolldown refuse l'IIFE (code-splitting).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".mz-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || ""))) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));   // C 19.12 : un morceau iife même si la scène tire un import() (repli de _chromium.einSkript)
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { fallUrl } from "src/modules/v2/ansicht/warum/adresse.js";
import { referenzVerdikte } from "src/modules/v2/ansicht/tranche172.js";
const KARTE = { "concept:v2_warum_1218": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
window.__ids = referenzVerdikte().map((v) => v.id);
window.__zustand = referenzVerdikte().map((v) => v.zustand);
// la coque : la vue suit l'adresse ; au popstate, elle relit l'adresse (comme la coque de l'app)
const szene = () => (location.pathname.startsWith("/plan/") ? h(V2WochenplanBand) : h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
window.__start = () => {
  history.replaceState(null, "", "/lage");
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(szene());
  window.addEventListener("popstate", () => window.__root.render(szene()));
};
// ouvrir le cas par son lien dans l'app : l'adresse de la maison + le paramètre du cas
window.__fallOeffnen = (i) => {
  // la coque lit la marque ?ort= une fois, la retire et va à cet écran (legacy/App.jsx, P060-F6) : la scène fait de même
  const u = new URL(fallUrl(referenzVerdikte()[i]));
  window.__ort = u.searchParams.get("ort"); u.searchParams.delete("ort");
  history.pushState(history.state, "", "/plan/kw51-2026" + u.search);
  dispatchEvent(new PopStateEvent("popstate", { state: null }));
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (rr) => { anfragen.push(rr.request().url()); return rr.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  // une vraie adresse (fictive, servie ici, aucun réseau) : le lien ?v2fall= et history.replaceState en ont besoin
  await page.route("https://josan.test/**", (rr) => rr.fulfill({ contentType: "text/html", body: `<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>` }));
  await page.goto("https://josan.test/");
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("V2-MZ Lot C·F · le parcours entier dans Chromium (clé AN)", () => {
  for (const [breite, dunkel] of [[390, false], [1280, true]]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`manque → contrôle commun → dossier → retour · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      const ids = await page.evaluate(() => window.__ids);
      const B = ids[1];
      await page.evaluate(() => window.__start());
      // ① le manque
      expect(await page.evaluate(() => window.__zustand[1])).toBe("nicht_moeglich");
      await page.locator("[data-v2-verdikte] > summary").click();
      const start = page.locator(`[data-warum-start="warum:${B}"]`);
      await start.waitFor();
      await knipsen(page, `parcours-1-manque-${wo}`);
      // ② le contrôle commun
      await start.click();
      const baum = page.locator(`[data-warum="${B}"]`);
      await baum.waitFor();
      expect(await baum.locator('[data-bedingung="besetzung"]').getAttribute("data-zustand")).toBe("offen");
      expect(await baum.locator("[data-fall-link]").getAttribute("data-fall-link")).toMatch(new RegExp(`^v2fall:1\\|${B}\\|`));
      await knipsen(page, `parcours-2-warum-${wo}`);
      // ③ le cas ouvert par son lien dans le Wochenplan
      await page.evaluate(() => window.__fallOeffnen(1));
      const ziel = page.locator(`[data-anker="v2.wochenplan.band"] [data-warum="${B}"]`);
      await ziel.waitFor();
      expect(await ziel.locator("[data-fall-ankunft]").innerText()).toContain("Über einen Link geöffnet · aktuell");
      expect(await page.evaluate(() => location.pathname)).toBe("/plan/kw51-2026");
      expect(await page.evaluate(() => window.__ort)).toBe("/lage");   // le lien dit l'écran d'où il vient : ouvert à froid, il y mène
      expect(await page.evaluate(() => location.search)).toMatch(/^\?v2fall=/);
      await knipsen(page, `parcours-3-link-${wo}`);
      // ④ le dossier de la même Schicht
      await page.locator('[data-anker="v2.wochenplan.band"] [data-geste="v2-dossier"]').click();
      const w = page.locator('[data-anker="v2.warum.dossier"]');
      await w.waitFor();
      expect(await w.getAttribute("data-schicht")).toBe(B);
      await w.locator('[data-person="X"]').click();
      expect(await w.locator("[data-posten]").evaluateAll((l) => l.map((x) => x.getAttribute("data-schicht")))).toEqual(ids);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `parcours-4-dossier-${wo}`);
      await page.locator('[data-anker="v2.dossier.172"] button', { hasText: "Dossier schließen" }).click();
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute("data-warum-start") === "wochenplan:B");
      // ⑤ le retour : Retour du navigateur → la Lage, le point de départ toujours sélectionné
      await page.evaluate(() => history.back());
      const wieder = page.locator(`[data-anker="v2.lage.kopf"] [data-warum="${B}"], [data-v2-verdikte] [data-warum="${B}"]`).first();
      await wieder.waitFor();
      expect(await page.evaluate(() => location.pathname + location.search)).toBe("/lage");
      expect(await page.locator("[data-v2-verdikte]").evaluate((d) => d.open)).toBe(true);
      expect(await wieder.locator("[data-fall-ankunft]").count(), "retour : pas « über einen Link »").toBe(0);
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute("data-geste") === "v2-warum-zurueck");
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `parcours-5-retour-${wo}`);
      await wieder.locator('[data-geste="v2-warum-zurueck"]').click();
      await page.waitForFunction((id) => document.activeElement && document.activeElement.getAttribute("data-warum-start") === `warum:${id}`, B);
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : le point de départ reprend le focus, visible`).toBe(true);
      // ⑥
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});

// ============================================================
//  M12 · audit Glocke, lot 3 (05.12) — clé fuhrpark:glocke_lot3_1205. Scène : browser/fuhrpark-lot3.html (VRAI
//  FuhrparkBereich, VRAIE feuille, données INVENTÉES, aucun réseau), carte du banc : la carte de la scène + la clé.
//   F4 : clé AN, aucun emoji dans les 13 vues du module (hors composants COMMUNS, listés : .vb-leiste « Verbunden »,
//        la loupe des champs de recherche communs). Clé AUS : les emoji d'hier sont là.
//   F5 : onglet ADAC, clé AN : la pastille suit la règle de la liste (J-20 : orange « in 20 Tagen ») ; AUS : vert d'hier.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m12-audit-glocke-1205/browser/fuhrpark-lot3.html";
const L3 = "fuhrpark:glocke_lot3_1205";
const KARTE = { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ui:zentrale_kopf": "an", "fuhrpark:tuev_60_server_1204": "an",
  "fuhrpark:fuehrerschein_60_server_1204": "an", "fuhrpark:adac_frist_1204": "an", "fuhrpark:fz02_fristen_glocken": "an", "fuhrpark:fahrzeug_akte": "an" };
const VIEWS = ["fzliste", "fzwartung", "fzadac", "fzbedarf", "fzereignis", "fzfahrten", "fzfuehrerschein", "fzkosten", "fzpostfach", "fzprotokoll", "fzversicherung", "fzzuord", "fzteam"];
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const messen = () => {
  const EMO = /[\p{Extended_Pictographic}➕＋✎]/u;
  const root = document.querySelector(".content");
  // ÉPINGLÉS par des bancs existants (texte source exact, intouchables) : laissés sous AN, listés à M3 —
  //  🗑 Ereignis / Versicherung / Kfz-Kosten et ✎ Kfz-Kosten (agenten-bauD A2-14/15/16, mobil-b/hinweis),
  //  ⛔ puce Sperre (mobil-b/hinweis), ⚠ bande fahrzeugWarnung (n408-n418 ⑥), ★ meilleur véhicule (agenten-format-welches-fahrzeug).
  const gepinnt = (e, t) => (t === "🗑" && e.matches("button") && /^(Löschen|Ereignis löschen|Vertrag löschen|Entfernen)/.test(e.getAttribute("aria-label") || e.getAttribute("title") || ""))
    || (t === "🗑" && e.matches("button") && !!e.closest("[data-anker*='ereignis'], [data-anker*='versicherung'], [data-anker*='kfz-kosten']"))
    || (t === "✎" && e.matches("button") && !!e.nextElementSibling && e.nextElementSibling.matches("[data-anker='fuhrpark.fuhrpark.kfz-kosten-loeschen']"))
    || (/^⛔/.test(t) && !!e.closest(".kf-chip.rot")) || (/^⚠/.test(t) && !!e.closest(".kf-abl.kf-hinweis")) || (/^★/.test(t) && !!e.closest(".kf-chip.gruen"));
  const gemeinsam = (e) => e.closest(".vb-leiste, .lf-feld, .such-feld, [data-gemeinsam]") || /^🔍/.test((e.textContent || "").trim()) && e.matches("span,i");
  const knoten = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue || ""; if (!EMO.test(t)) continue;
    const el = n.parentElement; if (!el || el.closest("style,script")) continue;
    const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) continue;
    knoten.push({ text: t.trim().slice(0, 40), gemeinsam: !!gemeinsam(el), gepinnt: !gemeinsam(el) && !!gepinnt(el, t.trim()) });
  }
  const adac = [...root.querySelectorAll(".kf-chip")].filter((c) => /ADAC ·/.test(c.innerText) && /T-0001/.test(c.innerText))
    .map((c) => ({ text: c.innerText.trim(), farbe: ["gruen", "orange", "rot"].find((k) => c.classList.contains(k)) }));
  return { emo: knoten.filter((k) => !k.gemeinsam && !k.gepinnt).map((k) => k.text), gepinnt: knoten.filter((k) => k.gepinnt).map((k) => k.text), gemeinsam: [...new Set(knoten.filter((k) => k.gemeinsam).map((k) => k.text))], adac };
};
// M13 (06.12) décision 139 : la scène date ses véhicules par rapport à l'horloge du navigateur (tag(n) : setDate + toISOString),
// rouge entre 00:00 et 01:00 Berlin (« in 19 » au lieu de « in 20 Tagen »). L'horloge de la page est FIGÉE au 05.12 12:00 Berlin.
const JETZT = "2026-12-05T11:00:00.000Z";   // M13 décision 139
const oeffnen = async (view, an) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.clock.setFixedTime(new Date(JETZT));   // M13 décision 139 : horloge de la page figée
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.addInitScript((k) => { sessionStorage.setItem("karte", k); }, JSON.stringify(an ? { ...KARTE, [L3]: "an" } : KARTE));
  await page.goto(`${basis}${SEITE}?view=${view}&theme=light`);
  await page.waitForFunction(() => window.__fertig, null, { timeout: 90000 });
  expect(await page.evaluate(() => new Date().toISOString()), "horloge de la page figée au 05.12 (garde, décision 139)").toBe(JETZT);
  await page.waitForSelector(".rf-fuhrpark, .content > *", { timeout: 30000 }); await page.waitForTimeout(500);
  const m = await page.evaluate(messen); m.seed = await page.evaluate(() => window.__seedFehler || []); await page.close();
  expect(fehler).toEqual([]);
  return m;
};

describe("lot 3 · F4 : les 13 vues du module", () => {
  const aus = {};
  for (const v of VIEWS) it(`${v} : clé AUS = les emoji d'hier ; clé AN = aucun emoji (hors communs)`, async () => {
    aus[v] = await oeffnen(v, false);
    const an = await oeffnen(v, true);
    expect(an.emo, `${v} : emoji sous la clé AN`).toEqual([]);
    for (const g of an.gepinnt) expect(g, `${v} : seuls les emoji épinglés par un banc restent`).toMatch(/^(🗑|✎|⛔|⚠|★)/u);
    if (process.env.LOT3_ZEIGEN) console.log(v, JSON.stringify({ aus: aus[v].emo, gemeinsam: an.gemeinsam, seed: an.seed }));
  }, 240000);
  it("au moins une vue montrait des emoji sous AUS (le banc voit ce qu'il retire)", () => {
    expect(Object.values(aus).reduce((s, m) => s + m.emo.length, 0)).toBeGreaterThan(5);
  });
});

describe("lot 3 · F5 : l'onglet ADAC suit la liste", () => {
  it("J-20 : AUS vert, sans échéance ; AN orange « in 20 Tagen »", async () => {
    const aus = await oeffnen("fzadac", false), an = await oeffnen("fzadac", true);
    expect(aus.adac).toHaveLength(1); expect(aus.adac[0].farbe).toBe("gruen"); expect(aus.adac[0].text).not.toMatch(/in \d+ Tagen/);
    expect(an.adac[0].farbe).toBe("orange"); expect(an.adac[0].text).toMatch(/bis \d{2}\.\d{2}\.\d{4} · in 20 Tagen/);
  }, 240000);
});

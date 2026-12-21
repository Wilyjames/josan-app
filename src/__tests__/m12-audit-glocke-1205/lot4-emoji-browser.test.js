// ============================================================
//  M12 · lot 4 « emoji Fuhrpark » (05.12) — clé fuhrpark:emoji_lot4_1205, empilé sur le lot 3. Même scène que le lot 3
//  (browser/fuhrpark-lot3.html : VRAI FuhrparkBereich, données INVENTÉES, aucun réseau) ; la clé du lot 3 est AN dans
//  les deux mondes, seule la clé du lot 4 change.
//   · clé lot 4 AUS : les emoji épinglés au lot 3 sont là (🗑 ✎ ⛔ ⚠ ★) — l'état du lot 3, à l'octet ;
//   · clé lot 4 AN : AUCUN emoji dans les 13 vues, hors composants COMMUNS (loupe 🔍, « 🔗 Verbunden »), non touchés.
//  Les toasts : banc lot4-emoji-toast (nœud).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m12-audit-glocke-1205/browser/fuhrpark-lot3.html";
const L3 = "fuhrpark:glocke_lot3_1205";
const L4 = "fuhrpark:emoji_lot4_1205";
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
const oeffnen = async (view, an) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.addInitScript((k) => { sessionStorage.setItem("karte", k); }, JSON.stringify(an ? { ...KARTE, [L3]: "an", [L4]: "an" } : { ...KARTE, [L3]: "an" }));
  await page.goto(`${basis}${SEITE}?view=${view}&theme=light`);
  await page.waitForFunction(() => window.__fertig, null, { timeout: 90000 });
  await page.waitForSelector(".rf-fuhrpark, .content > *", { timeout: 30000 }); await page.waitForTimeout(500);
  const m = await page.evaluate(messen); m.seed = await page.evaluate(() => window.__seedFehler || []); await page.close();
  expect(fehler).toEqual([]);
  return m;
};

describe("lot 4 · les emoji épinglés au lot 3, dans les 13 vues", () => {
  const aus = {};
  for (const v of VIEWS) it(`${v} : clé lot 4 AUS = l'état du lot 3 ; AN = aucun emoji, épinglés compris (hors communs)`, async () => {
    aus[v] = await oeffnen(v, false);
    expect(aus[v].emo, `${v} : sous lot 4 AUS, rien d'autre que les épinglés`).toEqual([]);
    const an = await oeffnen(v, true);
    expect(an.emo, `${v} : emoji sous la clé AN`).toEqual([]);
    expect(an.gepinnt, `${v} : plus aucun emoji épinglé sous la clé AN`).toEqual([]);
  }, 240000);
  it("sous lot 4 AUS, les épinglés étaient bien là (le banc voit ce qu'il retire) : 🗑 ✎ ⛔ ⚠ (★ : l'outil « Welches Fahrzeug », fermé dans ces vues — banc lot4-emoji-toast, fz4I)", () => {
    const alle = new Set(Object.values(aus).flatMap((m) => m.gepinnt.map((t) => [...t][0])));
    for (const e of ["🗑", "✎", "⛔", "⚠"]) expect(alle.has(e), e).toBe(true);
  });
});

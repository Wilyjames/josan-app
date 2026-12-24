// COUVERTURE 1218 (C24) — banc chromium de la clé stammdaten:start_suche (rapport docs/couverture-1218 : les Stammdaten
// ouvertes sur la personne du Zahlen-Cockpit, sans passage dans un vrai navigateur). Le vrai écran Stammdaten, monté.
// L'écran est pris par l'hôte (src/legacy/App.jsx réexporte Stammdaten) : l'ordre d'initialisation est celui de l'app.
// La scène fait ce que fait l'hôte (App.jsx, `go("stamm", ziel)`) : sous la clé, le nom du but sème la recherche.
//  ① AUS : la recherche est vide, les trois lignes sont là (l'écran d'hier) ;
//  ② AN : le champ porte « Bruno Erfunden », UNE ligne visible, « 1 / 3 » ; « Suche leeren » rend les trois ;
//  ③ « aus » écrit en toutes lettres = AUS ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, pas de défilement en largeur.
// Le client src/supabase.js est remplacé, pour CETTE scène seulement, par un client muet (greffon d'assemblage).
// DONNÉES INVENTÉES (« Alma/Bruno/Cora Erfunden », adresses d'exemple ; aucune paie, aucun nom réel).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd().split("\\").join("/");
const ZIEL = `${WURZEL}/src/supabase.js`;
const ERSATZ = `
const leer = () => { const p = new Proxy(function () {}, { get: (_, k) => (k === "then" ? (f) => f({ data: [], error: null }) : p), apply: () => p }); return p; };
export const UMGEBUNG = "staging";
export const IST_STAGING = true;
export const supabaseSpeicher = "";
export function sitzungOertlichSchliessen() {}
export const supabase = new Proxy({}, { get: () => leer() });
`;
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stammdaten } from "src/legacy/App.jsx";   // par l'hôte, comme anciens-39/a1 : l'ordre d'initialisation de l'app (storage.js)
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { STAMM_START_SUCHE_SCHALTER, stammdatenStartSucheAn, stammStartSuche, stammZielFuer } from "src/modules/koordination/stammZiel.js";
const MA = [{ id: "t-1", name: "Alma Erfunden", start: "Musterweg 1, 10115 Berlin" },
  { id: "t-2", name: "Bruno Erfunden", start: "Musterweg 2, 10115 Berlin" },
  { id: "t-3", name: "Cora Erfunden", start: "Musterweg 3, 10115 Berlin" }];
const K = window.__k ? { [STAMM_START_SUCHE_SCHALTER]: window.__k } : {};
_readFromFuerBank(K); schalterLeserSetzen(() => K);
const ziel = stammZielFuer(MA[1])[1];
const startSuche = stammdatenStartSucheAn() ? stammStartSuche(ziel) : "";   // le geste de l'hôte (App.jsx, go("stamm", ziel))
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
const nichts = () => {};
const data = { stammdaten: { mitarbeiter: MA, baustellenAdr: {} }, weeks: [] };
flushSync(() => createRoot(document.getElementById("wurzel")).render(h(QueryClientProvider, { client: qc },
  h(Stammdaten, { data, setStammdaten: nichts, mutiereStammdaten: nichts, onExport: nichts, onImport: nichts, drole: "chefin", startSuche,
    toast: nichts, qualis: [], setQualis: nichts, clearWeeks: nichts, importSharePoint: nichts, demoOn: false, setDemoMode: nichts,
    updateWeek: nichts, mitarbeiterUmbenennen: nichts }))));
`;

// L'assemblage d'un seul morceau (einSkript, iife) de TOUT l'hôte appelle init_storage avant de l'avoir défini
// (« init_storage is not a function » ; même défaut pour anciens-39/a1-stamm-konten-404 sur cette base). Ici : ESM
// découpé en morceaux, servis à la page depuis une origine fictive (http://buehne.test/) — aucun autre hôte n'est servi.
const ORIGIN = "http://buehne.test/";
async function assembler() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".couverture-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, BUEHNE.replace(/from "src\//g, `from "${WURZEL}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "css-leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&[a-z]+)*$/.test(src) ? "\0leer:" + src : null) },
      { name: "supabase-muet", load(id) { return id === ZIEL ? { code: ERSATZ, moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const out = await b.generate({ format: "esm", entryFileNames: "eingang.js", chunkFileNames: "[name]-[hash].js" });
    const dateien = new Map(out.output.filter((o) => o.type === "chunk").map((o) => [o.fileName, o.code]));
    dateien.set("index.html", `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
    return dateien;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

let c, dateien;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) dateien = await assembler(); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const lesen = (page) => page.evaluate(() => {
  const w = document.getElementById("wurzel"); const f = w.querySelector('[data-anker="stammdaten.mitarbeiter-suche"]');
  return { feld: f ? f.value : null, zeilen: [...w.querySelectorAll("tr[data-ma]")].map((z) => z.getAttribute("data-ma")),
    zahl: /(?<!\d)1 \/ 3(?!\d)/.test(w.textContent), breit: [document.documentElement.scrollWidth, window.innerWidth] };
});

async function lauf(breite, k, geste = null) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
  const anfragen = []; await kx.route(/^https?:\/\//, (q) => {
    const u = q.request().url();
    if (u.startsWith(ORIGIN)) { const d = dateien.get(u.slice(ORIGIN.length).split("?")[0]); if (d != null) return q.fulfill({ status: 200, contentType: /\.html$/.test(u) ? "text/html" : "text/javascript", body: d }); }
    anfragen.push(u); return q.abort();
  });
  const page = await kx.newPage(); const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.goto(ORIGIN + "index.html");
  await page.evaluate((x) => { window.__k = x; }, k);
  await page.addScriptTag({ url: ORIGIN + "eingang.js", type: "module" });
  await page.waitForSelector("#wurzel [data-anker]", { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(300);
  const vor = await lesen(page);
  let nach = null;
  if (geste) { await page.getByRole("button", { name: geste, exact: true }).first().click(); nach = await lesen(page); }
  await kx.close();
  return { vor, nach, anfragen, fehler };
}

describe("couverture · stammdaten:start_suche — les Stammdaten s'ouvrent sur la personne (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const ALLE = ["Alma Erfunden", "Bruno Erfunden", "Cora Erfunden"];
    const aus = await lauf(breite, null);
    const ausWort = await lauf(breite, "aus");
    const an = await lauf(breite, "an", "Suche leeren");
    // ① AUS : l'écran d'hier
    expect(aus.vor.feld).toBe("");
    expect(aus.vor.zeilen).toEqual(ALLE);
    expect(aus.vor.zahl).toBe(false);
    // ③ « aus » = AUS
    expect(ausWort.vor).toEqual(aus.vor);
    // ② AN : ouvert sur la personne ; « Suche leeren » rend la liste entière
    expect(an.vor.feld).toBe("Bruno Erfunden");
    expect(an.vor.zeilen).toEqual(["Bruno Erfunden"]);
    expect(an.vor.zahl).toBe(true);
    expect(an.nach.feld).toBe("");
    expect(an.nach.zeilen).toEqual(ALLE);
    for (const l of [aus, ausWort, an]) {
      for (const s of [l.vor, l.nach].filter(Boolean)) expect(s.breit[0]).toBeLessThanOrEqual(s.breit[1]);
      expect(l.anfragen).toEqual([]); expect(l.fehler).toEqual([]);
    }
  }, 90000);
});

// COUVERTURE 1218 (C24) — banc chromium de la clé concept:lv_waechter_1214 (rapport docs/couverture-1218 : sens
// LV-Wächter / Pflichten-Deckung sans passage dans un vrai navigateur). Le vrai écran PflichtenDeckung, monté.
//  ① file allumée (alle_sinne + ein_zustand), clé concept AUS : l'écran se dessine, AUCUN appel ne part ;
//  ② les trois clés AN : le MÊME écran (pas un octet de différence dans le DOM), et UN appel zwilling_fakten_melden,
//     sous l'émetteur de la personne, un constat agrégé, sans nom ni type de pièce ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, pas de défilement en largeur.
// Le client src/supabase.js est remplacé, pour CETTE scène seulement, par un client qui note les appels rpc
// (greffon d'assemblage ci-dessous) : la page ne parle à aucun serveur. Aucun fichier source touché.
// DONNÉES INVENTÉES (« Person A (erfunden) », « Führerschein Beispiel » ; aucune paie, aucun nom réel).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd().split("\\").join("/");
const ZIEL = `${WURZEL}/src/supabase.js`;
const ERSATZ = `
const leer = () => { const p = new Proxy(function () {}, { get: (_, k) => (k === "then" ? (f) => f({ data: [], error: null }) : p), apply: () => p }); return p; };
export const UMGEBUNG = "staging";
export const IST_STAGING = true;
export const supabaseSpeicher = "";
export function sitzungOertlichSchliessen() {}
export const supabase = new Proxy({
  rpc: async (name, args) => { (window.__rpc = window.__rpc || []).push({ name, args }); return { data: { ok: true }, error: null }; },
}, { get: (t, k) => (k in t ? t[k] : leer()) });
`;
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { ZUSTAND_SCHALTER } from "src/modules/zwillingZustand/zustand.js";
import { SINNE_SCHALTER } from "src/modules/zwillingZustand/assistenten.js";
import { LV_WAECHTER_SCHALTER } from "src/modules/zwillingZustand/conceptLvWaechter1214.js";
import { pflichtenSinnName } from "src/modules/pflichten/pflichtenDeckungSinn1214.js";
import PflichtenDeckung from "src/modules/pflichten/components/PflichtenDeckung.jsx";
const PERSON = { art: "person", id: "ma-erfunden-1", name: "Person A (erfunden)" };
const K = { [ZUSTAND_SCHALTER]: "an", [SINNE_SCHALTER]: "an" };
if (window.__an) K[LV_WAECHTER_SCHALTER] = "an";
_readFromFuerBank(K); schalterLeserSetzen(() => K);
window.__rpc = []; window.__sinn = pflichtenSinnName(PERSON);
flushSync(() => createRoot(document.getElementById("wurzel")).render(h(PflichtenDeckung, { objekt: PERSON, jetzt: new Date("2026-12-14T08:00:00"),
  quellen: { dokumentTypen: [{ id: "typ-fs", name: "Führerschein Beispiel", kategorie: "fahrerlaubnis", pflicht: true }], maDokumente: [], funktionen: [] },
  nachweiseFuer: () => [] })));
`;

async function assembler() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".couverture-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, BUEHNE.replace(/from "src\//g, `from "${WURZEL}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "css-leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) },
      { name: "supabase-notiert", load(id) { return id === ZIEL ? { code: ERSATZ, moduleType: "js" } : null; } },
      ...zusatz],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await assembler(); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function lauf(breite, an) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
  const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await kx.newPage(); const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.evaluate((a) => { window.__an = a; }, an);
  await page.addScriptTag({ content: skript });
  await page.waitForTimeout(400);   // l'effet useSinnMelden et l'import du client
  const r = await page.evaluate(() => ({ dom: document.getElementById("wurzel").innerHTML, rpc: window.__rpc, sinn: window.__sinn,
    breit: [document.documentElement.scrollWidth, window.innerWidth] }));
  await kx.close();
  return { ...r, anfragen, fehler };
}

describe("couverture · concept:lv_waechter_1214 — le sens Pflichten-Deckung (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const aus = await lauf(breite, false);
    const an = await lauf(breite, true);
    // l'écran est là, et identique à l'octet
    expect(aus.dom).toContain("Führerschein Beispiel");
    expect(an.dom).toBe(aus.dom);
    // ① AUS : rien ne part
    expect(aus.rpc).toEqual([]);
    // ② AN : un appel, sous l'émetteur de la personne, un constat agrégé sans nom ni pièce
    expect(an.rpc.map((x) => x.name)).toEqual(["zwilling_fakten_melden"]);
    const a = an.rpc[0].args;
    expect(a.p_herkunft).toEqual([an.sinn]);
    expect(a.p_fakten).toHaveLength(1);
    expect(a.p_fakten[0].daten.anzahl).toBe(1);
    const roh = JSON.stringify(a);
    expect(roh).not.toContain("Person A");
    expect(roh).not.toContain("Führerschein");
    for (const l of [aus, an]) {
      expect(l.breit[0]).toBeLessThanOrEqual(l.breit[1]);
      expect(l.anfragen).toEqual([]); expect(l.fehler).toEqual([]);
    }
  }, 60000);
});

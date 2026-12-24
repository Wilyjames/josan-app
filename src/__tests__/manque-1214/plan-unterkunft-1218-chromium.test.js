// COUVERTURE 1218 (C24) — banc chromium de la clé concept:plan_unterkunft_1214 (rapport docs/couverture-1218 : la puce
// « ohne Unterkunft » de la ligne « Plan senden » sans passage dans un vrai navigateur). La vraie ligne PlanSendenZeile.
//  ① AUS : la ligne d'hier, aucune puce, aucun mot « Unterkunft » ;
//  ② AN : la puce dit combien (« ⚠ 2 Personen weit weg ohne Unterkunft »), qui (survol), « Senden ist trotzdem möglich. »,
//     et le reste de la ligne est le MÊME DOM qu'en AUS (la puce est la seule différence) ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, la puce tient dans la largeur, pas de défilement en largeur.
// Les deux lectures Unterkunft sont DÉJÀ dans le cache (comme quand le module est ouvert) : aucune requête de plus.
// Le client src/supabase.js est remplacé, pour CETTE scène seulement, par un client muet (greffon d'assemblage).
// DONNÉES INVENTÉES (« Person A…E », « Haus Rhein », adresses d'exemple ; aucune paie, aucun nom réel).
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
export const supabase = new Proxy({}, { get: () => leer() });
`;
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { PLAN_UNTERKUNFT_SCHALTER } from "src/modules/einsatzsteuerung/planUnterkunft1214.js";
import { UNTERKUNFT_QK } from "src/modules/unterkunft/repository.js";
import { REGELN_STANDARD } from "src/modules/unterkunft/logic.js";
import PlanSendenZeile from "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";
const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen, tage = [0, 1, 2], addr = "") => ({ addr, titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
const WOCHE = { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(),
  blocks: [block("Hbf Speyer", ["Person A", "Person B", "Person C"], [0, 1, 2, 3, 4]), block("Gleis Nord", ["Person D"], [3]), block("Ohne Adr", ["Person E"], [1])] };
const MA = [{ id: "m1", name: "Person A", start: "Fernstr. 2, 10115 Berlin" }, { id: "m2", name: "Person B", start: "Fernstr. 3, 10115 Berlin" },
  { id: "m3", name: "Person C", start: "Fernstr. 4, 10115 Berlin" }, { id: "m4", name: "Person D", start: "Ringweg 9, 67346 Speyer" },
  { id: "m5", name: "Person E", start: "Fernstr. 6, 10115 Berlin" }];
const ADR = { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer", "Gleis Nord": "Nordweg 3, 67346 Speyer" };
const UK = [{ id: "u1", name: "Haus Rhein", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Speyer", plaetze: 2,
  belegungen: [{ maId: "m1", name: "Person A", von: "2026-10-25", bis: "2026-10-31", bett: "B1" }] }];
const DATA = { stammdaten: { mitarbeiter: MA, baustellenAdr: ADR }, weeks: [WOCHE] };
const K = window.__an ? { [PLAN_UNTERKUNFT_SCHALTER]: "an" } : {};
_readFromFuerBank(K); schalterLeserSetzen(() => K);
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnMount: false, refetchOnWindowFocus: false } } });
qc.setQueryData(UNTERKUNFT_QK, UK); qc.setQueryData(["unterkunft", "regeln"], REGELN_STANDARD);
const props = { data: DATA, week: WOCHE, wi: 0, hinweise: {}, drole: "chefin", toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} };
flushSync(() => createRoot(document.getElementById("wurzel")).render(h(QueryClientProvider, { client: qc }, h(PlanSendenZeile, props))));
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
      { name: "supabase-muet", load(id) { return id === ZIEL ? { code: ERSATZ, moduleType: "js" } : null; } },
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
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const w = document.getElementById("wurzel"); const p = w.querySelector('[data-testid="plan-senden-unterkunft"]');
    const b = p ? p.getBoundingClientRect() : null;
    return { dom: w.innerHTML, puce: p ? p.outerHTML : null, text: p ? p.innerText : null, titel: p ? p.getAttribute("title") : null,
      rechts: b ? b.right : null, breit: [document.documentElement.scrollWidth, window.innerWidth], senden: w.textContent.includes("Plan senden") };
  });
  await kx.close();
  return { ...r, anfragen, fehler };
}

describe("couverture · concept:plan_unterkunft_1214 — la puce « ohne Unterkunft » (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const aus = await lauf(breite, false);
    const an = await lauf(breite, true);
    // ① AUS : la ligne d'hier
    expect(aus.senden).toBe(true);
    expect(aus.puce).toBeNull();
    expect(aus.dom).not.toContain("Unterkunft");
    // ② AN : combien, qui, et avertir sans bloquer
    expect(an.text).toContain("⚠ 2 Personen weit weg ohne Unterkunft");
    expect(an.text).toContain("Senden ist trotzdem möglich.");
    expect(an.titel).toContain("Person B");
    expect(an.titel).toContain("Person C");
    expect(an.titel).not.toContain("Person A");   // logée (Haus Rhein)
    expect(an.dom.split(an.puce).join("")).toBe(aus.dom);   // la puce est la seule différence
    expect(an.rechts).toBeLessThanOrEqual(breite);
    for (const l of [aus, an]) {
      expect(l.breit[0]).toBeLessThanOrEqual(l.breit[1]);
      expect(l.anfragen).toEqual([]); expect(l.fehler).toEqual([]);
    }
  }, 60000);
});

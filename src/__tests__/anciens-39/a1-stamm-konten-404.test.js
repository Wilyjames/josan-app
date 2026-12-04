// ============================================================
//  ANCIENS-39 · A1 (M2.a2-durch, 14.11.2026, ordre M4 tour 01:04Z ⑥, M5 …3giu) — DÉFAUT ANCIEN, déjà en prod 46b5f01613.
//  Vu par M2.nav37 (visuel-38, a2droits03-stamm-master, sous AUS, classé ANCIEN …kdzz) : Stammdaten (master) à
//  l'ouverture, toast « Dieser Bereich konnte nicht geladen werden (HTTP 404) » à toutes les largeurs ; à 390 il
//  couvre « Baustelle → Büro umstellen ».
//
//  CAUSE : src/modules/stammdaten/StammdatenSchirm.jsx lit la liste des comptes dès le montage (useEffect →
//  loadKonten → admin-accounts « list ») ; sur échec (404 au banc, où la fonction n'est pas servie ; en prod tout
//  404/5xx/délai sans corps), le catch fait setKontenFehler ET toast(e.message). Le toast couvre l'écran ; l'état
//  d'échec, lui, n'a AUCUN texte visible (seulement le title des boutons « Einladen » inertes). S32 : échec ≠
//  absence — l'échec doit se lire À SA PLACE, pas par-dessus l'écran.
//
//  BANC DE RENDU (Chromium, chromiumOeffnen de mod-gemeinsam-1111/_chromium.js ; assembleur local, voir buendelnApp) : le VRAI écran Stammdaten (réexporté par
//  App.jsx, comme t36/e2), monté par createRoot ; seule la porte admin-accounts est doublée (supabase.functions,
//  propriété propre posée sur le client : aucune requête ne part, le contexte avorte tout http(s) de toute façon).
//  ROUGE avant le correctif (① ②), VERT après. ③ est un témoin (vert avant et après).
//  À jouer par M2.nav37 / M2.nav37b (navigateur), jamais par la fenêtre qui écrit le correctif.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

// 14.11 (M2.nav37, ordre M4) : les 7 define VITE_* ci-dessous (valeurs FACTICES) sont lus par src/supabase.js l.42-53 ; sans eux import.meta.env est undefined dans le paquet IIFE et window.__start n'existe jamais. NE PAS définir import.meta.env en objet (DEV n'est plus replié : seedPalette.js l.95 échoue).
// L'assembleur de _chromium.js (buendeln) ne sait pas les imports à suffixe de vite (?url, ?inline, ?raw) qu'App.jsx
// tire (pdf.js, CSS en ligne) : ici ils rendent une chaîne vide — l'écran Stammdaten n'en lit aucun au montage.
// 04.12 (M10, demande M3) : vite accepte des suffixes COMBINÉS (« ?worker&inline », src/modules/zwillingRechner/rejeuRechner.js) ;
// l'ancienne règle /\?(url|inline|raw|worker)$/ ne les reconnaissait pas → « Could not load …?worker&inline », les 3 cas sautés.
// Ici : un ou plusieurs suffixes connus reliés par « & ». Le témoin ④ vérifie que CHAQUE suffixe importé par src/ est reconnu.
const VITE_SUFFIX = /\?(?:url|inline|raw|worker)(?:&(?:url|inline|raw|worker))*$/;
async function buendelnApp(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".anciens-39-a1-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', "import.meta.env.VITE_SUPABASE_URL_PRODUKTION": '"http://127.0.0.1:9"', "import.meta.env.VITE_SUPABASE_KEY_PRODUKTION": '"bank-fake"', "import.meta.env.VITE_SUPABASE_URL": '""', "import.meta.env.VITE_SUPABASE_KEY": '""', "import.meta.env.VITE_SUPABASE_URL_STAGING": '""', "import.meta.env.VITE_SUPABASE_KEY_STAGING": '""', "import.meta.env.VITE_UMGEBUNG": "undefined" } },
      plugins: [{ name: "vite-suffixe-leer",
        resolveId(q) { return VITE_SUFFIX.test(q) ? { id: "\0leer:" + q } : null; },
        load(id) { return id.startsWith("\0leer:") || /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const EINGANG = `
import { createRoot } from "react-dom/client";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { supabase } from "src/supabase.js";
import { Stammdaten } from "src/legacy/App.jsx";
window.__toasts = []; window.__aufrufe = [];
const SDK = "Edge Function returned a non-2xx status code";
function porte(modus) {
  return { invoke: async (name, opts) => {
    window.__aufrufe.push(name + ":" + ((opts && opts.body && opts.body.action) || ""));
    if (modus === "ok") return { data: { profiles: [] }, error: null };
    // 404 sans corps {error} : la porte n'est pas servie (banc) — en prod, tout 404/5xx/délai qui ne dit rien.
    return { data: null, error: { name: "FunctionsHttpError", message: SDK,
      context: { status: 404, json: async () => { throw new SyntaxError("Unexpected end of JSON input"); } } } };
  } };
}
const noop = () => {};
const daten = { weeks: [], stammdaten: { mitarbeiter: [{ id: "t-1", name: "Testperson Eins", email: "eins@bank.test" }],
  baustellen: [{ id: "b-1", name: "Baustelle Probe", ort: "Musterstadt" }], fahrzeuge: [], zielStunden: 40 } };
window.__start = (modus) => {
  Object.defineProperty(supabase, "functions", { value: porte(modus), configurable: true });
  createRoot(document.getElementById("wurzel")).render(h(QueryClientProvider, { client: new QueryClient() }, h(Stammdaten, {
    data: daten, drole: "master", demoOn: false, toast: (t, art) => window.__toasts.push([String(t), art || ""]),
    setStammdaten: noop, mutiereStammdaten: noop, onExport: noop, onImport: noop, qualis: [], setQualis: noop,
    clearWeeks: noop, importSharePoint: noop, setDemoMode: noop, updateWeek: noop, mitarbeiterUmbenennen: noop })));
};
`;

let c, skript;
const oeffnen = async (modus) => {
  const page = await c.seite(skript, { breite: 390, hoehe: 900 });
  await page.evaluate((m) => window.__start(m), modus);
  // la lecture est partie, puis sa réponse est traitée (toast, ou texte, ou liste lue)
  await page.waitForFunction(() => window.__aufrufe.length > 0, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  return page;
};

beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendelnApp(EINGANG); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("A1 · Stammdaten (master) : la liste des comptes illisible ne couvre pas l'écran", () => {
  it("① à l'ouverture, aucun toast « Dieser Bereich konnte nicht geladen werden (HTTP 404) »", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const page = await oeffnen("404");
    expect(await page.evaluate(() => window.__aufrufe), "la liste a bien été demandée").toContain("admin-accounts:list");
    const toasts = await page.evaluate(() => window.__toasts);
    expect(toasts.filter(([t]) => /HTTP 404|konnte nicht geladen/.test(t)), "l'échec d'une lecture de fond ne lance pas de toast").toEqual([]);
    expect(page.fehler).toEqual([]);
  }, 60000);

  it("② l'échec se lit À SA PLACE, en clair, sous « Alle einladbaren einladen »", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const page = await oeffnen("404");
    const zeile = await page.evaluate(() => { const el = document.querySelector('[data-testid="stamm-konten-fehler"]');
      return el ? { text: el.innerText, rolle: el.getAttribute("role"), sichtbar: el.getBoundingClientRect().height > 0 } : null; });
    expect(zeile, "une ligne d'état dit que la liste n'a pas pu être lue").not.toBeNull();
    expect(zeile.text).toContain("(HTTP 404)");
    expect(zeile.rolle).toBe("status");
    expect(zeile.sichtbar).toBe(true);
  }, 60000);

  it("③ témoin : liste lue (vide) → pas de ligne d'échec, « Alle eingeladen » ou l'invitation, aucun toast d'échec", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const page = await oeffnen("ok");
    expect(await page.evaluate(() => !!document.querySelector('[data-testid="stamm-konten-fehler"]'))).toBe(false);
    const toasts = await page.evaluate(() => window.__toasts);
    expect(toasts.filter(([t]) => /HTTP|konnte nicht geladen/.test(t))).toEqual([]);
    expect(await page.evaluate(() => document.body.innerText)).toMatch(/Alle einladbaren einladen \(1\)/);
  }, 60000);
  it("④ témoin du banc (04.12) : chaque suffixe vite importé par src/ est reconnu (dont « ?worker&inline ») et l'écran a bien été assemblé", () => {
    const suffixe = new Set();
    const lauf = (d) => { for (const n of readdirSync(d)) { const f = path.join(d, n); if (statSync(f).isDirectory()) { if (n !== "__tests__") lauf(f); continue; }
      if (!/\.(jsx?|mjs)$/.test(n)) continue;
      for (const m of readFileSync(f, "utf8").matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*)["']([^"'\s]+\?[^"'\s]+)["']/g)) suffixe.add(m[1].slice(m[1].indexOf("?"))); } };
    lauf(path.join(process.cwd(), "src"));
    expect([...suffixe], "au moins le Worker embarqué du jumeau").toContain("?worker&inline");
    expect([...suffixe].filter((s) => !VITE_SUFFIX.test("x.js" + s)), "suffixe vite inconnu de ce banc").toEqual([]);
    expect(VITE_SUFFIX.test("x.js?worker&bogus"), "un suffixe inconnu n'est pas avalé").toBe(false);
    expect(c.browser, c.grund).toBeTruthy();
    expect(typeof skript === "string" && skript.includes("admin-accounts"), "le paquet de l'écran a été produit").toBe(true);
  });
});

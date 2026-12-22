// ============================================================
//  I167d (COMPTE 2, 19.12.2026) — R58 À L'ÉCRAN, dans Chromium : FgEcht (ansicht/fahrgemeinschaft/FgEcht.jsx) monté sur la
//  VRAIE lecture : fgEchtLesen({ profil }) lit appStand(), nourri par les portes de l'app (appStandMelden + appStandTeilMelden,
//  forme de zusatz.js). Clés concept:v2_fg_echt_1219 + concept:v2_echte_daten_1217 + fix:v2_sans_kopie_1219 AN.
//  Deux arbres :
//   · branche c2 seule (sans patch) : appStand ignore `fgVorschlaege` → l'écran dit « Fahrgemeinschaft: nicht gelesen » ;
//   · worktree jetable + patch besoins/I167c/r58-fg/01 : l'écran montre « Letzte Analyse: TT.MM.JJJJ HH:MM Uhr »,
//     « Auslöser: nicht gespeichert », « Neu berechnen: fahrer geändert. » (le banc détecte l'arbre dans la page, `mitPatch`).
//  Porte A61 : `import * as` de FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js ; « faul est une fonction ».
//  Paquet assemblé par buendelnOhnePaie (greffon paieHorsScene, I164d) : chaque module de paie remplacé par un bouchon AVANT
//  lecture ; le banc liste les bouchons et vérifie que le paquet ne porte aucune région de paie autre qu'un bouchon vide.
//  Téléphone 390 : aucun débordement horizontal ; toute cible (button, a, input) ≥ 2.75rem. MA : rien rendu. AUS : innerHTML "".
//  Données inventées (aucune personne réelle).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";
import { paieHorsScene } from "../c2-paquet-1219/buendelnOhnePaie.js";
import { modulName } from "../c2-paquet-1219/paquetOhnePaie.js";
// Bouchons NOMMÉS là où l'importeur appelle la paie au chargement : noms d'export relevés chez les importeurs (recette
// BUEHNE-KERN.md, git grep avec PAIE_AUSSCHLUSS), jamais en ouvrant le fichier de paie. Les autres : bouchon vide (I164d).
const BOUCHON = {
  "src/lib/lohnKontoProfile.js": "export const kontoProfile = (d) => [String(d == null ? '' : d)]; export const istLohnRecht = () => false; export default {};",
  "src/lib/lohnEntscheide1111.js": "export const lohnEntscheidAn = () => false; export const LOHN_ENTSCHEIDE_SCHALTER = ''; export const lohnEntscheideQuelle = () => {}; export default {};",
  "src/modules/lohn/lohnGruppeQuelle.js": "export const lohnGruppeQuelleSetzen = () => {}; export default {};",
};
const paieBenannt = (bouchons) => { const p = paieHorsScene(bouchons); return { name: "paie-hors-scene-benannt", load(id) { const r = p.load(id); const n = modulName(id); return r && BOUCHON[n] ? { code: BOUCHON[n], moduleType: "js" } : r; } }; };
import { PAIE_NAME } from "../c2-paquet-1219/paquetOhnePaie.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import * as FAUL from "src/components/FaulerBildschirm.jsx";
import * as RECHTE from "src/lib/rechte.js";
import * as PROFILE from "src/lib/fixProfileSicht1216.js";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { FgEcht } from "src/modules/v2/ansicht/fahrgemeinschaft/FgEcht.jsx";
import { fgEchtLesen } from "src/modules/v2/ansicht/fahrgemeinschaft/fgEcht.js";
appTorSetzen({ faul: FAUL.default, hatRecht: RECHTE.hatRecht, meineProfile: PROFILE.meineProfile });
window.__porte = () => ({ faul: typeof FAUL.default, leer: ["faul", "hatRecht", "meineProfile"].filter((k) => typeof appTorTeil(k) !== "function") });
const FG = { stand: "2026-11-01T08:00:00.000Z", staende: { "2026-12-17|baustelle-nord": "2026-12-16T14:30:00.000Z" },
  vorschlaege: [{ id: "fgv:2026-12-17:baustelle-nord:e02", datum: "2026-12-17", baustelle: "Baustelle Nord", status: "Vorschlag",
    fahrer: { maId: "e02", name: "Person MA-02" }, mitfahrer: [{ maId: "e03", name: "Person MA-03" }], fahrzeugId: "fz1", plaetze: 4, kmErsparnis: 42 }] };
const FP = (wer) => ({ fahrzeuge: [{ id: "fz1" }], zuordnungen: [{ fahrzeugId: "fz1", mitarbeiterId: wer, von: "2026-12-01", bis: "" }] });
window.__zeigen = (karte, profil, fahrer) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  _appStandLeeren(); appStandMelden(echtStand()); appStandTeilMelden({ fuhrpark: FP(fahrer), fgVorschlaege: FG });
  const st = appStand(); const mitPatch = !!st && st.fgVorschlaege !== undefined;
  if (window.__root) window.__root.unmount();
  const el = document.getElementById("wurzel"); el.innerHTML = "";
  window.__root = createRoot(el);
  flushSync(() => window.__root.render(h(FgEcht, { r: fgEchtLesen({ profil, heute: "2026-12-16" }) })));
  const ziele = [...el.querySelectorAll("button, a[href], input, [role=button]")].map((x) => x.getBoundingClientRect()).map((b) => Math.min(b.width, b.height));
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return { mitPatch, text: el.innerText, html: el.innerHTML, ziele, rem, breit: document.documentElement.scrollWidth, sicht: document.documentElement.clientWidth };
};
`;

const ECHT = "concept:v2_echte_daten_1217", SANS = "fix:v2_sans_kopie_1219", FGK = "concept:v2_fg_echt_1219";
const AN = { [ECHT]: "an", [SANS]: "an", [FGK]: "an" };
const NAMEN = /Person MA-0\d|\be0\d\b|\bkm\b|42/;
let c, paket;
// Assemblage iife en UN morceau (einSkript de _chromium.js, mêmes greffons que buendeln) + paieHorsScene (I164d) AVANT
// toute lecture : un module dont le nom répond à PAIE_NAME devient un bouchon vide (contenu jamais lu), shimMissingExports.
async function paquet(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-i167d-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  const bouchons = new Set(), geladen = new Set();
  try {
    const code = await einSkript((zusatz) => rolldown({
      input: eingang, shimMissingExports: true, logLevel: "silent",
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "zeuge", load(id) { geladen.add(modulName(id)); return null; } }, paieBenannt(bouchons), { name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
    }));
    return { code, bouchons: [...bouchons].sort(), geladen: [...geladen] };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) paket = await paquet(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(karte, profil, fahrer = "e02", breite = 390) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 844 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin", hasTouch: true });
  await ctx.clock.setFixedTime(new Date("2026-12-16T10:00:00Z"));
  const anfragen = []; await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(`pageerror : ${String(e && e.message).slice(0, 160)}`));
  page.on("console", (m) => { if (m.type() === "error") fehler.push(`console.error : ${m.text().slice(0, 160)}`); });
  await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: paket.code });
  await page.waitForFunction(() => typeof window.__porte === "function" || window.__buendelFehler, null, { timeout: 5000 }).catch(() => {});
  if (typeof (await page.evaluate(() => typeof window.__porte)) !== "string" || (await page.evaluate(() => typeof window.__porte)) !== "function") throw new Error(`scène non chargée : ${fehler.join(" | ")}`);
  const porte = await page.evaluate(() => window.__porte());
  const r = await page.evaluate(([k, p, f]) => window.__zeigen(k, p, f), [karte, profil, fahrer]);
  await ctx.close();
  return { ...r, porte, fehler, anfragen };
}

describe("I167d · R58 à l'écran (FgEcht, Chromium, 390)", () => {
  it("paquet : la paie n'est jamais lue (bouchons seulement) ; porte A61 remplie, faul est une fonction ; écran monté non vide", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    expect(paket.bouchons.length).toBeGreaterThan(0);   // rechte.js → lib/lohnKontoProfile.js, etc. : remplacés avant lecture
    for (const b of paket.bouchons) expect(PAIE_NAME.test(b), b).toBe(true);
    // tout module du paquet dont le nom parle de paie (même « Lohn… », que PAIE_NAME rate) est un bouchon, jamais lu
    // 22.12 (C2) : la liste FERMÉE des 2 faux positifs de /lohn/i (« digitalOhneDokument », « signalOhneAblauf » : pas de la paie),
    //  par chemin exact — la même que c2-vsk-1219/ohne-paie-1219.test.js (AUSNAHMEN) ; tout autre nom en « lohn » reste rouge.
    const OHNE_PAIE_AUSNAHMEN = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
    expect(paket.geladen.filter((n) => /lohn/i.test(n) && !paket.bouchons.includes(n) && !OHNE_PAIE_AUSNAHMEN.has(String(n).replace(/\\/g, "/").replace(/^.*?(src\/)/, "$1")))).toEqual([]);
    const r = await zeigen(AN, "chefin");
    expect(r.porte).toEqual({ faul: "function", leer: [] });
    expect(r.text.trim().length).toBeGreaterThan(0);
    expect(r.fehler).toEqual([]); expect(r.anfragen).toEqual([]);
    // I167D_PATCH=1 (worktree + patch 01) / =0 (branche seule) : l'arbre attendu est vérifié, pas deviné
    if (process.env.I167D_PATCH) expect(r.mitPatch, "arbre").toBe(process.env.I167D_PATCH === "1");
  }, 120000);

  it("clés AN, chefin/einsatzleiter/fuhrpark/fahrgemeinschaft : avec le patch « Letzte Analyse: 16.12.2026 15:30 Uhr » + « Auslöser: nicht gespeichert » ; sans, « nicht gelesen » ; jamais nom ni km", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const p of ["chefin", "einsatzleiter", "fuhrpark", "fahrgemeinschaft"]) {
      const r = await zeigen(AN, p);
      if (r.mitPatch) {
        expect(r.text, p).toContain("17.12.2026 · Baustelle Nord: Vorschlag berechnet, nichts bestätigt. · Letzte Analyse: 16.12.2026 15:30 Uhr · Auslöser: nicht gespeichert");
        expect(r.text, p).toContain("0 bestätigt (ein Vorschlag ist keine Bestätigung)");
      } else expect(r.text, p).toContain("Fahrgemeinschaft: nicht gelesen");
      expect(`${r.text}\n${r.html}`, p).not.toMatch(NAMEN);
      expect(r.text, p).not.toMatch(/\d\s?h\b|\d{4}-\d{2}-\d{2}/);   // « Uhr », jamais « h » ; dates TT.MM.JJJJ
      expect(r.fehler, p).toEqual([]);
    }
  }, 120000);

  it("conducteur changé dans le Fuhrpark : (avec le patch) « Neu berechnen: fahrer geändert. », 1 neu zu berechnen, 0 bestätigt", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const r = await zeigen(AN, "einsatzleiter", "e05");
    if (!r.mitPatch) return expect(r.text).toContain("Fahrgemeinschaft: nicht gelesen");
    expect(r.text).toContain("Neu berechnen: fahrer geändert. · Letzte Analyse: 16.12.2026 15:30 Uhr · Auslöser: nicht gespeichert");
    expect(r.text).toContain("1 neu zu berechnen · 0 bestätigt");
    expect(`${r.text}\n${r.html}`).not.toMatch(NAMEN);
  }, 60000);

  it("MA (mitarbeiter) et teamleiter : rien rendu (innerHTML vide)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const p of ["mitarbeiter", "teamleiter"]) { const r = await zeigen(AN, p); expect(r.html, p).toBe(""); }
  }, 60000);

  it("clé AUS (absente, « aus », « AN ») ou echte_daten AUS : innerHTML vide = l'écran sans FgEcht, à l'octet", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const k of [{ [ECHT]: "an", [SANS]: "an" }, { ...AN, [FGK]: "aus" }, { ...AN, [FGK]: "AN" }, { [SANS]: "an", [FGK]: "an" }]) {
      const r = await zeigen(k, "chefin"); expect(r.html, JSON.stringify(k)).toBe(""); expect(r.fehler).toEqual([]);
    }
  }, 120000);

  it("téléphone 390 : aucun débordement horizontal ; cibles ≥ 2.75rem (le bloc n'en a aucune : lecture seule)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const f of ["e02", "e05"]) {
      const r = await zeigen(AN, "chefin", f, 390);
      expect(r.breit).toBeLessThanOrEqual(r.sicht);
      for (const z of r.ziele) expect(z).toBeGreaterThanOrEqual(2.75 * r.rem);
    }
  }, 60000);
});

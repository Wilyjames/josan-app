// COUVERTURE 1218 (C24) — banc chromium des clés concept:v2_ausfuehrung_1218 et concept:v2_audit_19_1218 (allumage-pose-m.md
// § 9 et § 10 : elles s'allument parmi les premières et n'avaient pas de rendu dans un vrai navigateur).
//  ① clés AUS : ausfuehrungDazu() ne rend rien (le nœud reste vide) ;
//  ② exécution AN, audit 19 AUS : la carte du dossier, sans « Versprochen / Getan / Belegt durch » ;
//  ③ exécution AN, audit 19 AN : les trois lignes en plus, et le reste du texte de ② inchangé ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, pas de défilement en largeur.
// Aucun fichier source touché. DONNÉES INVENTÉES (un dossier, aucun nom de personne, aucun montant, aucune paie).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { SPEICHER_SCHALTER } from "src/modules/v2/dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER, AUDIT19_SCHALTER } from "src/modules/v2/ansicht/ausfuehrung/schalter.js";
import { V2Ausfuehrung, ausfuehrungDazu } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
_readFromFuerBank({}); schalterLeserSetzen(() => ({}));
const D = { id: "ent-0000000000000001", objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja",
  mandat: { ziel: "Schicht B besetzt" }, optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z",
  diagnose: { quellen: { wochenplan: "gelesen", fuhrpark: "nicht gelesen" }, versionen: { wochenplan: "v12" }, fehlendeLesung: ["fuhrpark"] },
  auftrag: { id: "a1", geste: "x", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z" } };
const dienste = { rpc: async () => [D], gesteVon: () => null, ja: async () => ({}), nein: async () => ({}), rueckgaengig: async () => ({}), auftragLesen: async () => null };
const basis = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
const aus = () => false;
createRoot(document.getElementById("aus")).render(h("div", null, ausfuehrungDazu(aus)));
createRoot(document.getElementById("basis")).render(h(V2Ausfuehrung, { dienste, karte: basis, adresse: "" }));
createRoot(document.getElementById("drei")).render(h(V2Ausfuehrung, { dienste, karte: (k) => basis(k) || k === AUDIT19_SCHALTER, adresse: "" }));
`;
const DREI = ["Versprochen: Ziel: Schicht B besetzt · gewählt: Erinnern", "Getan: Ausgeführt am 18.12. 22:30", "Belegt durch: gelesen: wochenplan (v12) · nicht gelesen: fuhrpark"];
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("couverture · Ausführung der Entscheidungen + Audit §19 (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, timezoneId: "Europe/Berlin" });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="aus"></div><div id="basis"></div><div id="drei"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    await page.locator('#basis [data-dossier="ent-0000000000000001"]').waitFor();
    await page.locator('#drei [data-dossier="ent-0000000000000001"]').waitFor();
    await page.waitForFunction(() => document.querySelector("#drei").innerText.includes("Belegt durch"));
    // ① AUS : rien
    expect((await page.locator("#aus").innerText()).trim()).toBe("");
    // ② exécution AN, audit AUS : la carte, sans les trois questions
    const basis = await page.locator("#basis").innerText();
    expect(basis).toContain("Baustelle B-7");
    for (const z of ["Versprochen", "Getan:", "Belegt durch"]) expect(basis).not.toContain(z);
    // ③ audit AN : les trois lignes en plus ; ôtées, le texte est celui de ②
    const drei = await page.locator("#drei").innerText();
    for (const z of DREI) expect(drei).toContain(z);
    // les trois questions s'ajoutent à la ligne meta du dossier (séparées par « · ») : ôtées, on retrouve le texte de ②
    const ohne = DREI.reduce((t, z) => t.split(` · ${z}`).join("").split(z).join(""), drei).replace(/\s+/g, " ").trim();
    expect(ohne).toBe(basis.replace(/\s+/g, " ").trim());
    expect(basis).toContain("Gewählt: Erinnern · Entschieden am 18.12. 21:05");
    expect(drei).not.toMatch(/€|\bEUR\b|Lohn/);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});

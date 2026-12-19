// ============================================================
//  A32 — l'écran « Zweite Verantwortung » dans un vrai navigateur, à 390 et 1280 (fuseau Europe/Berlin).
//  ① clés AUS : la porte de l'hôte (zweiterSichtbar) ferme, rien n'est rendu (nœud vide) ;
//  ② AN : mes dossiers (premier / second responsable), le second nommé par la liste du Büro (jamais « lohn ») ;
//  ③ au clavier : Tab jusqu'à « Zweite Person benennen … », Entrée, flèche sur les boutons radio, focus visible,
//    « Benennen » envoie { p_id, p_zweiter } une seule fois, la liste relue montre le nom ;
//  ④ 0 requête réseau, 0 erreur de page, pas de défilement en largeur, pas de <select>.
//  DONNÉES INVENTÉES (deux dossiers, trois comptes du Büro ; aucun Mitarbeiter, aucun montant, aucune paie).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { SPEICHER_SCHALTER } from "src/modules/v2/dossier/speicher.js";
import { ZWEITER_SCHALTER } from "src/modules/v2/dossier/zweiter.js";
import { zweiterSichtbar } from "src/modules/v2/ansicht/zweiter/zweiterStand.js";
import { V2Zweiter } from "src/modules/v2/ansicht/zweiter/V2Zweiter.jsx";
_readFromFuerBank({}); schalterLeserSetzen(() => ({}));
const U = (n) => "00000000-0000-4000-8000-00000000000" + n;
let zweiter = null;
window.__rufe = [];
const meine = () => [
  { id: "ent-0000000000000001", objekt: "Baustelle B-7 · Schicht B", phase: "entschieden", rolle: "erster", zweiter, erstellt_von: U(1), entschieden_von: U(1) },
  { id: "ent-0000000000000002", objekt: "Fuhrpark · Fahrzeug 12", phase: "gespeichert", rolle: "zweiter", zweiter: U(1), erstellt_von: U(2) },
];
const rpc = async (name, args) => {
  window.__rufe.push([name, args]);
  if (name === "zwilling_entscheidungen_meine") return meine();
  if (name === "zwilling_buero_offen_lesen") return { profile: [
    { profil: "chefin", konten: [{ id: U(1), name: "Anna Büro" }] },
    { profil: "einsatzleiter", konten: [{ id: U(2), name: "Bert Dispo" }, { id: U(3), name: "Carla Disposition" }] },
    { profil: "lohn", konten: [{ id: U(9), name: "Lohn Konto" }] } ] };
  if (name === "zwilling_entscheidung_zweiter_setzen") { zweiter = args.p_zweiter; return { entscheidung_id: args.p_id, zweiter: args.p_zweiter, neu: true }; }
  return { fehler: true, code: "" };
};
const an = (k) => k === ZWEITER_SCHALTER || k === SPEICHER_SCHALTER;
// ① la porte de l'hôte (ausfuehrungDazu → zweiterSichtbar) : clés AUS → rien. L'hôte lui-même (V2Ausfuehrung.jsx) ne
//   s'assemble pas dans ce harnais (init_storage appelé avant sa définition : déjà rouge sur la base dans
//   ausfuehrung-audit19-1218-chromium) ; son chemin AUS est prouvé par a32-zweiter-1219.test.jsx ①.
createRoot(document.getElementById("aus")).render(h("div", null, zweiterSichtbar({ karte: () => false, ich: { drole: "chefin" } }) ? h(V2Zweiter, { rpc, karte: () => false }) : null));
createRoot(document.getElementById("an")).render(h(V2Zweiter, { rpc, karte: an, akteur: { drole: "chefin" } }));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("A32 · Zweite Verantwortung (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, timezoneId: "Europe/Berlin" });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="aus"></div><div id="an"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    await page.locator('#an [data-zweiter-dossier="ent-0000000000000001"]').waitFor();
    // ① AUS : rien
    expect((await page.locator("#aus").innerText()).trim()).toBe("");
    // ② les deux dossiers, les deux rôles
    const text = await page.locator("#an").innerText();
    expect(text).toContain("Zweite Verantwortung");
    expect(text).toContain("Baustelle B-7 · Schicht B");
    expect(text).toContain("Sie tragen die erste Verantwortung · Keine zweite Verantwortung");
    expect(text).toContain("Sie tragen die zweite Verantwortung · Zweite Verantwortung: Anna Büro");
    expect(await page.locator('#an [data-rolle="zweiter"] button').count()).toBe(0);
    // ③ au clavier
    const knopf = page.locator('#an [data-zweiter-dossier="ent-0000000000000001"] button', { hasText: "Zweite Person benennen" });
    await knopf.focus();
    expect(await knopf.evaluate((b) => b.matches(":focus"))).toBe(true);
    await page.keyboard.press("Enter");
    const wahl = page.locator('[data-wahl="ent-0000000000000001"]');
    await wahl.waitFor();
    const namen = await wahl.locator("label").allInnerTexts();
    expect(namen).toEqual(["Bert Dispo", "Carla Disposition"]);          // ni le premier responsable (Anna), ni « lohn »
    const benennen = wahl.locator("button", { hasText: "Benennen" });
    expect(await benennen.isDisabled()).toBe(true);
    await wahl.locator("input").first().focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowDown");
    const fokus = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { name: e.value, outline: s.outlineStyle, breite: parseFloat(s.outlineWidth) }; });
    expect(fokus.name).toBe("00000000-0000-4000-8000-000000000003");
    expect(fokus.outline).not.toBe("none");
    expect(fokus.breite).toBeGreaterThan(0);
    expect(await benennen.isDisabled()).toBe(false);
    await benennen.focus(); await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector("#an").innerText.includes("Zweite Verantwortung: Carla Disposition"));
    const rufe = await page.evaluate(() => window.__rufe.filter(([n]) => n === "zwilling_entscheidung_zweiter_setzen"));
    expect(rufe).toEqual([["zwilling_entscheidung_zweiter_setzen", { p_id: "ent-0000000000000001", p_zweiter: "00000000-0000-4000-8000-000000000003" }]]);
    expect(await page.locator("#an").innerText()).toContain("Zweite Verantwortung gespeichert.");
    expect(await page.locator("#an").innerText()).toContain("Zweite Person ändern");
    // ④
    expect(await page.locator("select").count()).toBe(0);
    expect(await page.locator("#an").innerText()).not.toMatch(/€|\bEUR\b|Lohn/);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});

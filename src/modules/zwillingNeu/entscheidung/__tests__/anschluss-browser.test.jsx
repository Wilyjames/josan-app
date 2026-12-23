// L'écran branché (Anschluss.jsx) dans Chromium : le vrai bouton, qui peut décider, l'heure d'une vieille lecture. Données inventées, aucun réseau.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { uebergeben, zielOeffnen } from "../anschluss.js";
import { ablageNehmen } from "../../../planspielFassung/geste/vertrag.js";
import { WOCHE } from "./beispiel.js";
const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import EntscheidungenNeu, { EntscheidungDossier } from "src/modules/zwillingNeu/entscheidung/Anschluss.jsx";
import { FAELLE, ENTSCHIEDEN, JETZT } from "src/modules/zwillingNeu/entscheidung/__tests__/beispiel.js";
window.__auf = (profil, extra = {}) => {
  window.__z = { neu: 0, wahl: null, zeige: null }; const w = document.getElementById("wurzel"); if (window.__r) window.__r.unmount(); window.__r = createRoot(w);
  const Blatt = ({ wahl, onZu, onStand }) => { window.__z.wahl = wahl; return h("div", { role: "dialog" }, h("button", { id: "ja", onClick: () => { onStand("ganz", "Erledigt."); onZu(); } }, "Ja"), h("button", { id: "zu", onClick: onZu }, "Zu")); };
  const quelle = ({ zeige }) => { const b = { FAELLE, ENTSCHIEDEN, DRAN: null, gelesen: JETZT, alt: false, ...extra }; zeige(b); window.__z.weg = (id) => zeige({ ...b, FAELLE: { ...FAELLE, faelle: FAELLE.faelle.filter((f) => f.id !== id) } }); return { neu: () => { window.__z.neu++; }, stop() {} }; };
  window.__r.render(h(EntscheidungenNeu, { profil, porten: { quelle, jetzt: () => JETZT, handDa: () => window.__hand !== false, hier: () => window.__hier !== false, uebergeben: (m) => { window.__z.uebergeben = m; return true; }, Blatt, oeffnen: () => false } }));
};
window.__dossier = (profil, fallId) => { window.__z = { erledigt: 0, wahl: null }; if (window.__r) window.__r.unmount(); window.__r = createRoot(document.getElementById("wurzel"));
  const Blatt = ({ wahl, onZu, onStand }) => { window.__z.wahl = wahl; return h("button", { id: "ja", onClick: () => { onStand("ganz", "Erledigt."); onZu(); } }, "Ja"); };
  window.__r.render(h("div", { id: "rahmen" }, h(EntscheidungDossier, { profil, fallId, FAELLE, gelesen: JETZT, onErledigt: () => { window.__z.erledigt++; }, porten: { jetzt: () => JETZT, handDa: () => window.__hand !== false, hier: () => window.__hier !== false, uebergeben: (m) => { window.__z.uebergeben = m; return true; }, Blatt, oeffnen: () => false } }))); };`;
const UMGEBUNG = '({ VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bank", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bank" })';
let C, p;
beforeAll(async () => { C = await chromiumOeffnen(); if (C.grund) return; p = await C.seite((await buendeln(EINGANG)).replace(/(\{\}|import_meta\w*(?:\$\d+)?)\.env\b/g, UMGEBUNG)); await p.waitForFunction(() => !!window.__auf || !!window.__buendelFehler); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const auf = async (profil, extra) => { await p.evaluate(([a, b]) => window.__auf(a, b), [profil, extra]); await p.waitForSelector(".zne"); };
const zeile = async (id) => { const z = p.locator(`[data-fall="${id}"] .zne-zeile`); if ((await z.getAttribute("aria-expanded")) !== "true") await z.click(); };
const NEHMEN = "[data-geste=zne-nehmen]", text = () => p.innerText(".zne");
describe("l'écran branché", () => {
  it("le bouton ouvre la feuille avec le Weg choisi ; après le Ja on relit ; sans Ja, non", async (ctx) => {
    if (C.grund) return ctx.skip();
    await auf("einsatzleiter"); await zeile("tuev-bjo789"); expect(await p.locator("[data-anker='zne.kein-weg']").innerText()).toMatch(/klären mit Fuhrpark/); await zeile("posten-nordhafen"); await p.click(NEHMEN); await p.click("#zu"); expect(await p.evaluate(() => window.__z.neu)).toBe(0);
    await p.click(NEHMEN); expect(await p.evaluate(() => window.__z.wahl.schichten[0])).toMatchObject({ id: `${WOCHE}|3|3`, bau: "Nordhafen" });
    await p.click("#ja"); await p.waitForSelector("text=Erledigt."); expect(await p.evaluate(() => window.__z.neu)).toBe(1); expect(await p.locator("[role=dialog]").count()).toBe(0);
  }, 60000);
  it("hors de « Mein digitaler Zwilling », le choix y est porté au lieu d'ouvrir une feuille sans plan", async (ctx) => {
    if (C.grund) return ctx.skip();
    await auf("einsatzleiter"); await zeile("posten-nordhafen"); await p.evaluate(() => { window.__hier = false; }); await p.click(NEHMEN);
    expect(await p.evaluate(() => [window.__z.uebergeben.schichten[0].bau, document.querySelectorAll("[role=dialog]").length])).toEqual(["Nordhafen", 0]); await p.evaluate(() => { delete window.__hier; });
  }, 60000);
  it("la clé du geste AUS : aucun bouton qui écrit, le Weg se lit et mène à l'écran", async (ctx) => {
    if (C.grund) return ctx.skip();
    await p.evaluate(() => { window.__hand = false; }); await auf("chefin"); await zeile("posten-nordhafen"); expect(await p.locator(NEHMEN).count()).toBe(0); expect(await text()).toMatch(/Die App trägt Wege hier noch nicht selbst ein/); expect(await p.locator("[data-geste=zne-oeffnen]").first().innerText()).toBe("Selbst einteilen");
    // la raison, puis l'endroit, puis les Wege
    const y = (s) => p.locator(s).first().evaluate((e) => e.getBoundingClientRect().top); expect(await y("[data-anker='zne.von-hand']")).toBeLessThan(await y("[data-geste=zne-oeffnen]")); expect(await y("[data-geste=zne-oeffnen]")).toBeLessThan(await y("[data-anker='zne.wege']")); await p.click("[data-anker='zne.wege'] > summary"); expect(await p.locator(".zne-weg:visible").count()).toBe(2); expect(await text()).toMatch(/Tom Beispiel springt ein, B-JO 123 kommt dazu\s+8 Std\. gerettet, morgen/); await p.evaluate(() => { delete window.__hand; });
  }, 60000);
  it("décidée ailleurs, elle disparaît ici", async (ctx) => {
    if (C.grund) return ctx.skip();
    await auf("einsatzleiter"); await zeile("abgesagt-lindenweg"); await p.evaluate(() => window.__z.weg("posten-nordhafen")); await p.waitForFunction(() => !document.querySelector('[data-fall="posten-nordhafen"]')); expect(await p.locator('[data-fall="abgesagt-lindenweg"] ' + NEHMEN).count()).toBe(1);
  }, 60000);
  it("un autre profil lit sans pouvoir décider à la place ; la Geschäftsführung peut", async (ctx) => {
    if (C.grund) return ctx.skip();
    await auf("fuhrpark"); await zeile("posten-nordhafen"); expect(await p.locator(NEHMEN).count()).toBe(0); expect(await text()).toMatch(/Entscheidet: Einsatzleitung/); expect(await text()).toMatch(/Das entscheidet Einsatzleitung/); expect(await p.locator("[data-geste=zne-oeffnen]").count()).toBe(0);
    await auf("chefin"); await zeile("posten-nordhafen"); expect(await p.locator(NEHMEN).count()).toBeGreaterThan(0);
  }, 60000);
  it("un dossier seul, pour « Mein digitaler Zwilling » : le même Weg et le même bouton, chez celui qui décide seulement", async (ctx) => {
    if (C.grund) return ctx.skip();
    const oeffne = (a, b) => p.evaluate(([x, y]) => window.__dossier(x, y), [a, b]);
    await oeffne("einsatzleiter", "posten-nordhafen"); await p.waitForSelector(".zne"); expect(await p.locator(".zne-fall").count()).toBe(1); await p.click("[data-anker='zne.wege'] > summary"); expect(await text()).toMatch(/Mehrkosten\s+für dein Profil nicht sichtbar/);
    await p.click(NEHMEN); expect(await p.evaluate(() => window.__z.wahl.schichten[0].bau)).toBe("Nordhafen"); await p.click("#ja"); await p.waitForFunction(() => window.__z.erledigt === 1);
    for (const [a, b] of [["fuhrpark", "posten-nordhafen"], ["einsatzleiter", "aufgabe-1"]]) { await oeffne(a, b); await p.waitForSelector("#rahmen", { state: "attached" }); expect(await p.locator(".zne").count()).toBe(0); }
  }, 60000);
  it("une vieille lecture dit son heure ; pas lu se dit, jamais 0", async (ctx) => {
    if (C.grund) return ctx.skip();
    await auf("einsatzleiter", { alt: true }); expect(await text()).toMatch(/Stand 23\.12\.2026, 09:30 Uhr/);
    await auf("einsatzleiter", { FAELLE: null, ENTSCHIEDEN: null }); expect((await text()).match(/nicht gelesen/g)).toHaveLength(2); expect(p.fehler).toEqual([]);
  }, 60000);
});
it("un Kasten s'ouvre dans la semaine lue", () => { const ziel = vi.fn(); expect(zielOeffnen({ ziel: "/?ort=" + encodeURIComponent("/plan/kw52-2026/kasten-3") }, WOCHE, { ziel })).toBe(true); expect(ziel).toHaveBeenCalledWith({ view: "plan", weekTag: WOCHE, bi: 3 }); });
it("le choix porté est pris une seule fois ; sans mémoire, rien n'est promis", () => {
  const m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }, w = { sessionStorage: sp, history: { state: null, pushState: vi.fn() }, dispatchEvent: vi.fn(), PopStateEvent: class {} };
  const g = { kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf: "z1", schichten: [{ id: `${WOCHE}|3|3`, bau: "Nordhafen", personen: [{ name: "Tom Beispiel" }] }] };
  expect(uebergeben(g, w, 1000)).toBe(true); expect(w.history.pushState).toHaveBeenCalledWith(null, "", "/mein_zwilling"); expect(ablageNehmen(sp, 2000).wahl.schichten[0].bau).toBe("Nordhafen"); expect(ablageNehmen(sp, 2000)).toBeNull();
  w.history.pushState = () => { throw new Error("zu"); }; expect(uebergeben(g, w, 1000)).toBe(false); expect(m.size).toBe(0);
});

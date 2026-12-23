// ============================================================
//  Ordre du Chef, 23.12.2026 13:06 : « hotfix enlever ca chez le mitarbeiter...la version text est suffisante pour le digitaler
//  zwilling ». La carte « Mein digitaler Zwilling » de Heute est en TEXTE : aucun dessin, aucun morceau de la ville chargé.
//  « Als Nächstes » suit la liste « Noch offen » (AU-4.2c) ; jamais « bereit » tant qu'elle n'est pas toute lue.
//  Le VRAI montage (DeinStandKette) et la vraie feuille ; données inventées, aucun réseau. Images : ZW_BILDER=<dossier>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const welt = vi.hoisted(() => ({ schichten: [], modell: null }));
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()), nextShifts: () => welt.schichten, weekEinsaetze: () => [] }));
vi.mock("../../../lib/planNachricht.js", async (orig) => ({ ...(await orig()), schichtModell: () => welt.modell }));
vi.mock("../../fuhrpark/hooks.js", () => ({ useFuhrpark: () => ({ geladen: false }) }));
vi.setConfig({ testTimeout: 180000, hookTimeout: 180000 });

const { css } = await import("../../../styles.js");
const { ZP_CSS } = await import("../../zwillingRegler/premium/stil.js");
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { DeinStandKette } = await import("../components/DeinStand.jsx");
const { ersteOffene, naechsterSchritt, maKette } = await import("../maKette.js");
const { chromiumOeffnen } = await import("../../../__tests__/mod-gemeinsam-1111/_chromium.js");

const PROD = { "ma:zwilling_einfach_1213": "an", "ma:mein_zwilling_sichtbar_1214": "an", "zwilling:ma_erweitert_1208": "an", "planspiel:ville_terrain_1222": "an" };
const schalter = (k) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); };
const tuer = () => {}, zeile = (id, g, verb, sub, zahl) => ({ id, g, verb, sub, zahl, tuer });
const SCHICHT = { start: new Date("2099-01-06T06:00:00"), weekTag: "w1", uhrzeit: "06:00-14:00", baustelle: "Beispielstadt Hauptbahnhof (erfunden) · Gleis 3" };
const WELTEN = {
  ohne: { schichten: [], modell: null, liste: [zeile("verfuegbarkeit", 2, "Verfügbarkeit pflegen", "Nächste 3 Wochen · im Profil")] },
  mit: { schichten: [SCHICHT], modell: { fahrzeug: { du: false, mit: [{ name: "Oda Skizze-Beispielname" }] }, material: [{ name: "Warnleuchten-Kiste", menge: 2 }, { name: "Absperrbake", menge: 4 }] }, liste: [zeile("bestaetigen", 1, "Schichten bestätigen", "5 offen · eine davon geändert", 5), zeile("verfuegbarkeit", 2, "Verfügbarkeit pflegen", "Nächste 3 Wochen · im Profil")] },
  sakra: { schichten: [{ ...SCHICHT, funktion: "150 SA" }], modell: { fahrzeug: { du: true, mit: [] }, material: [] }, liste: [zeile("ln", 0, "Leistungsnachweise offen", "Muster-Nord · Fr., 02.01. abgelehnt: Unterschrift fehlt · +2 weitere", 3), zeile("praesenz-s5", 0, "Präsenz deines Teams melden", "Zeiterfassung, mein Team · 0 von 2")] },
};
const karte = (w, { gelesen = true, liste = WELTEN[w].liste } = {}) => {
  Object.assign(welt, { schichten: WELTEN[w].schichten, modell: WELTEN[w].modell });
  const c = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } }); c.setQueryData(["unterkunft"], []);
  const q = { data: { weeks: [{ tag: "w1" }], stammdaten: {} }, me: { id: "m1" }, onTab: tuer, onProfil: tuer };
  return renderToStaticMarkup(h(QueryClientProvider, { client: c }, h(DeinStandKette, { q, name: "Erika Erfunden", zeit: new Date("2099-01-05T10:00:00"), lage: { horizonte: [{ id: "monat", nachweise: { gelesen: true, liste: [] } }] },
    zurUnterschrift: { gemessen: true, liste: [] }, aushaenge: [], fgListe: [], jetzt: null, offen: { liste, gelesen } })));
};
const text = (s) => s.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
beforeEach(() => schalter(PROD));
afterAll(() => schalter({}));

describe("« Mein digitaler Zwilling » du Mitarbeiter : en texte", () => {
  for (const w of Object.keys(WELTEN)) it(`${w} : titre, chaque maillon, la prochaine action, « Alles ansehen » ; aucun dessin, aucun pli`, () => {
    const s = karte(w), t = text(s);
    expect(t.startsWith("Mein digitaler Zwilling Dein Stand")).toBe(true); expect(t).toContain("Als Nächstes"); expect(t).toContain("Alles ansehen"); expect(t).toContain(w === "ohne" ? "Keine Schicht geplant" : "Beispielstadt Hauptbahnhof");
    for (const n of w === "ohne" ? ["schicht", "dokumente"] : ["schicht", "fahrt", "material", "dokumente"]) expect(s, n).toContain(`dein-stand.${n}`);
    expect(s).not.toMatch(/vt-bild|vt-weg|data-vt-|mein-weg|<details/); expect(t).not.toContain("Als Text");
  });
  it("la prochaine action : « Dringend » d'abord, avec sa porte, et combien suivent ; aucun montant", () => {
    expect(text(karte("sakra"))).toMatch(/Als Nächstes 3 Leistungsnachweise offen .*danach 1 weitere Öffnen/); expect(text(karte("ohne"))).toMatch(/Als Nächstes Verfügbarkeit pflegen Nächste 3 Wochen · im Profil Öffnen/);
    expect(text(karte("ohne", { liste: [zeile("tankbeleg", 0, "Tankbeleg fehlt", "KA-1 · 68,40 € gesendet")] }))).not.toMatch(/€|68,40/);
  });
  it("rien d'ouvert et tout lu : « Alles erledigt » ; pas tout lu : jamais", () => {
    expect(text(karte("ohne", { liste: [] }))).toContain("Alles erledigt Schicht"); const offen = karte("ohne", { liste: [], gelesen: false });
    expect(offen).toContain("dein-stand.tag"); expect(offen).not.toContain("dein-stand.bereit"); expect(text(offen).startsWith("Mein digitaler Zwilling Dein Stand Schicht")).toBe(true);
  });
  it("clé planspiel:ville_terrain_1222 AUS : la même carte en texte, « Als Nächstes » ne suit que sa chaîne", () => {
    schalter({ ...PROD, "planspiel:ville_terrain_1222": "aus" }); const t = text(karte("ohne")); expect(t).toContain("Keine Schicht geplant"); expect(t).not.toContain("Verfügbarkeit pflegen");
  });
  it("aucun morceau de la ville n'est importé par la carte, sauf sa clé", () => {
    const q = fs.readFileSync(path.join(process.cwd(), "src/modules/maHeute/components/DeinStand.jsx"), "utf8");
    expect([...q.matchAll(/ville-terrain\/([\w.]+)/g)].map((m) => m[1])).toEqual(["schalter.js"]); expect(q).not.toMatch(/import\(/);
  });
});

describe("la première ligne de « Noch offen », pure", () => {
  it("la plus pressante, la première à rang égal ; vide, sans liste : null", () => {
    expect(ersteOffene(null)).toBeNull(); expect(ersteOffene({ liste: [] })).toBeNull(); expect(ersteOffene({ liste: undefined })).toBeNull();
    expect(ersteOffene({ liste: [zeile("a", 2, "A"), zeile("psa-s1", 1, "PSA"), zeile("c", 1, "C")] })).toMatchObject({ verb: "PSA", g: 1, sub: "Heute · danach 2 weitere" });
  });
  it("« Dringend » passe devant un maillon ; le reste attend derrière la chaîne", () => {
    const k = maKette({ schicht: { datum: "2099-01-06", von: "06:00", ort: "X", duFaehrst: true }, fahrt: null, fahrzeug: null, fuehrerschein: { status: "gueltig" }, unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 } });
    expect(naechsterSchritt(k, ersteOffene({ liste: [zeile("a", 1, "A")] })).verb).toBe("Fahrzeug klären"); expect(naechsterSchritt(k, ersteOffene({ liste: [zeile("a", 0, "A")] })).verb).toBe("A");
  });
});

let pw = null; const seiten = {};
beforeAll(async () => { schalter(PROD); for (const w of Object.keys(WELTEN)) seiten[w] = karte(w); pw = await chromiumOeffnen(); }, 180000);
afterAll(async () => { if (pw && pw.browser) await pw.browser.close(); });
// Un mot coupé en deux lignes au milieu de ses lettres = une colonne trop étroite (la capture du Chef). Seulement des nombres et le mot faux, jamais une donnée.
const messen = () => {
  const k = document.querySelector('[data-anker="dein-stand.karte"]'), lauf = document.createTreeWalker(k, NodeFilter.SHOW_TEXT), geteilt = []; let n = 0;
  for (let t = lauf.nextNode(); t; t = lauf.nextNode()) { if (t.parentElement.closest("style")) continue; for (const m of t.data.matchAll(/[^\s\-–·,]+/g)) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); n += 1; if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) geteilt.push(m[0]); } }
  const b = k.getBoundingClientRect(), spalten = [...k.querySelectorAll(".zp-zeile-text")].map((e) => e.getBoundingClientRect().width), kn = [...k.querySelectorAll("button")];
  return { n, geteilt, breite: b.width, schmal: Math.min(...spalten), bilder: k.querySelectorAll("canvas,img,[class^=vt-]").length, quer: document.documentElement.scrollWidth - document.documentElement.clientWidth, knopf: Math.min(...kn.map((x) => x.getBoundingClientRect().height)), draussen: kn.filter((x) => x.getBoundingClientRect().right > innerWidth + 1).length };
};
describe("la mise en page du texte, vraie feuille", () => {
  for (const dunkel of [false, true]) for (const b of [360, 390, 868, 1440]) it(`${b} · ${dunkel ? "dunkel" : "hell"}`, async (ctx) => {
    if (!pw || !pw.browser) { ctx.skip(); return; }
    for (const w of Object.keys(WELTEN)) {
      const s = await pw.browser.newPage({ viewport: { width: b, height: 1100 }, deviceScaleFactor: process.env.ZW_BILDER ? 2 : 1 });
      try {
        await s.setContent(`<!doctype html><html lang="de"${dunkel ? ' data-theme="dark"' : ""}><head><meta name="viewport" content="width=device-width"><style>${css}</style><style>${ZP_CSS}</style><style>*{animation:none!important;transition:none!important}</style></head><body><div class="app-bg"><div class="maapp"><div class="macontent" data-ma-tab="heute"><div class="mx-page"><div class="mx-col">${seiten[w]}</div></div></div></div></div></body></html>`);
        const m = await s.evaluate(messen);
        if (process.env.ZW_BILDER) await s.locator('[data-anker="dein-stand"]').screenshot({ path: `${process.env.ZW_BILDER}/karte-${w}-${b}${dunkel ? "-dunkel" : ""}.png` });
        expect(m.n, w).toBeGreaterThan(12); expect(m.geteilt, `${w} : mots coupés`).toEqual([]); expect(m.schmal, `${w} : colonne du texte`).toBeGreaterThan(200);
        expect(m.bilder, `${w} : dessin`).toBe(0); expect(m.quer, `${w} : débord`).toBeLessThanOrEqual(1); expect(m.draussen, w).toBe(0); expect(m.knopf, `${w} : bouton`).toBeGreaterThanOrEqual(40);
      } finally { await s.close(); }
    }
  });
});

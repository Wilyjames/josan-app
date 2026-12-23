// ============================================================
//  h96g (23.12.2026) — Anträge : une carte posée dans la rangée des boutons ne les étire plus.
//  Capture du Chef, 12:26 : « Genehmigen » haut de toute la carte, son texte hors de vue, la vorschau écrite lettre par lettre.
//  Correction : c4/app-css-buero-1223 (la vorschau) et cette tête (la carte « Deckung: Ersatz nach Wirkung »).
//  Les VRAIS composants (ImpaktPremium, AbwesenheitErsatz), le balisage réel de la rangée (legacy/App.jsx, .antrag-row) et la
//  feuille réelle de l'app ; données inventées, aucun réseau. CAPTURES facultatives : ANTR_BILDER=<dossier>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../styles.js";
import { chromiumOeffnen } from "./mod-gemeinsam-1111/_chromium.js";
import { ZP_CSS } from "../modules/zwillingRegler/premium/stil.js";

vi.mock("../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
vi.setConfig({ testTimeout: 180000, hookTimeout: 180000 });
const BILDER = process.env.ANTR_BILDER || "";
const BREITEN = [360, 390, 768, 1024, 1440, 1906];
const ZELLEN = [{ tag: "2026-12-28", block: 1, tagnr: 0, pi: 0, datum: "2026-12-28", baustelle: "Beispielstadt Hauptbahnhof (erfunden)" }, { tag: "2026-12-29", block: 1, tagnr: 1, pi: 0, datum: "2026-12-29", baustelle: "Muster-Nord (erfunden)" }];
const START = { "2026-12-28|1|0|0": { optionen: [{ rang: 1, name: "Alba Testmann", text: "10 Std. in der Woche geplant" }, { rang: 2, name: "Oda Skizze", text: "20 Std. in der Woche geplant" }], weitere: 4, ausgeschlossen: { eingeplant: 12 } }, "2026-12-29|1|1|0": { optionen: [], grund: "niemand_frei", ausgeschlossen: {} } };
const IMPAKT = { geste: "urlaub", titel: "Urlaub genehmigen", schichten: 2, stunden: 17, rot: 1, baustellen: [], beruehrt: [], folgen: null,
  optionen: [{ key: "genehmigen", label: "Genehmigen", rang: 1, offeneStunden: 17, rot: 1, punkte: [{ art: "rot", zahl: 2, text: "Schichten ohne Besetzung" }], betroffen: [{ profil: "einsatzleiter", label: "Einsatzleitung", was: "Ersatz suchen" }, { profil: "lohn", label: "Lohnbuchhaltung", was: "Urlaubstage" }] }],
  schliesst: [{ id: "s1", text: "Antrag wartet auf Entscheidung" }], oeffnet: [{ id: "o1", text: "Schicht ohne Person", stunden: 8.5, schwere: "rot" }] };

let pw = null;
let inhalt = "";
beforeAll(async () => {
  const karte = { "zwilling:q2_konzept_1213": "an" };
  (await import("../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const Impakt = (await import("../modules/zwillingRegler/premium/ImpaktPremium.jsx")).default;
  const Ersatz = (await import("../modules/zwillingRegler/q2/AbwesenheitErsatz.jsx")).default;
  const vorschau = r(h(Impakt, { i: IMPAKT, lektionen: [] }));
  const deckung = r(h(Ersatz, { zellen: ZELLEN, start: START }));
  if (!deckung.includes("zae")) throw new Error("la carte « Deckung » n'est pas rendue");
  const zeile = (id, karten) => `<div class="antrag-row" data-id="${id}" data-typ="urlaub"><span class="antrag-ic">U</span><div class="antrag-body"><div class="antrag-t"><b>Oda Skizze-Beispielname</b> · Urlaub / Abwesenheit</div><div class="antrag-d">Urlaub (erfunden)</div><div class="antrag-m">15.12.2026 · 28.12.2026 → 31.12.2026</div><div class="ln-panel"><div class="fns"><b>Auswirkungen:</b> 2 Schicht(en)</div></div></div><div class="antrag-btns"><button class="btn-ghost sm">→ in Prüfung</button><button class="ok">Genehmigen</button><button class="no">Ablehnen</button>${karten}</div></div>`;
  inhalt = `<div class="app"><div class="content"><div data-anker="antr" class="rf-komm rf-komm-antr"><section class="sec"><div class="sec-h">OFFEN (4)</div><div class="sec-b">${zeile("ohne", "")}${zeile("vorschau", vorschau)}${zeile("beide", vorschau + deckung)}${zeile("offen", vorschau.replace("<details ", "<details open ") + deckung)}</div></section></div></div></div>`;
  pw = await chromiumOeffnen();
}, 180000);
afterAll(async () => { if (pw && pw.browser) await pw.browser.close(); });

const messen = () => [...document.querySelectorAll(".antrag-row")].map((z) => {
  const btns = z.querySelector(".antrag-btns"), kn = [...btns.querySelectorAll(":scope>button")], kr = kn.map((b) => b.getBoundingClientRect());
  const unten = Math.max(...kr.map((k) => k.bottom)), karten = [...btns.children].filter((e) => e.matches(".zp-impakt,.zae")).map((e) => e.getBoundingClientRect()), br = btns.getBoundingClientRect();
  const schrift = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return {
    id: z.dataset.id, hoch: Math.max(...kr.map((k) => k.height)) / schrift, abgeschnitten: kn.filter((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).length,
    knopfDraussen: kr.filter((k) => k.right > innerWidth + 1 || k.left < -1).length, karteNeben: karten.filter((k) => k.top < unten - 1).length,
    karteSchmal: karten.filter((k) => k.width < Math.min(br.width, 240) - 2).length, name: z.querySelector(".antrag-t").getBoundingClientRect().width,
    quer: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});

describe("Anträge : les cartes sous les boutons, les boutons à leur hauteur", () => {
  for (const dunkel of [false, true]) for (const b of BREITEN) it(`${b} · ${dunkel ? "dunkel" : "hell"}`, async (ctx) => {
    if (!pw || !pw.browser) { ctx.skip(); return; }
    const seite = await pw.browser.newPage({ viewport: { width: b, height: 1200 }, deviceScaleFactor: 1 });
    try {
      await seite.setContent(`<!doctype html><html lang="de"${dunkel ? ' data-theme="dark"' : ""}><head><meta name="viewport" content="width=device-width"><style>${css}</style><style>${ZP_CSS}</style><style>*{animation:none!important;transition:none!important}</style></head><body>${inhalt}</body></html>`);
      const m = await seite.evaluate(messen);
      if (BILDER) await seite.screenshot({ path: `${BILDER}/antrag-${b}${dunkel ? "-dunkel" : ""}.png`, fullPage: true });
      expect(m.length).toBe(4);
      for (const z of m) {
        expect(z.hoch, `${z.id} : hauteur du plus haut bouton, en rem`).toBeLessThan(3.6);
        expect(z.abgeschnitten, `${z.id} : texte d'un bouton coupé`).toBe(0);
        expect(z.knopfDraussen, `${z.id} : bouton hors de l'écran`).toBe(0);
        expect(z.karteNeben, `${z.id} : carte à côté des boutons`).toBe(0);
        expect(z.karteSchmal, `${z.id} : carte écrasée`).toBe(0);
        expect(z.name, `${z.id} : colonne du nom`).toBeGreaterThan(200);
        expect(z.quer, `${z.id} : débord en travers`).toBeLessThanOrEqual(1);
      }
    } finally { await seite.close(); }
  });
});

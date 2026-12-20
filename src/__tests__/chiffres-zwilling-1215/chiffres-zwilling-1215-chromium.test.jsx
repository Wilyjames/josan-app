// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_zwilling_1215 : le banc visuel, dans Chromium. Les VRAIS composants, mondes inventés.
//  Écrans : Digitaler Zwilling (Übersicht, Kalender, Berichte), Mein Zwilling (Fokus calme avec une étape Lohn en titre seul,
//  tuile « Offen » pendant la lecture), Mein Stand du Mitarbeiter (pastilles pendant la lecture), Vorhersage gegen Ist.
//  390 et 1440, clair et sombre, clé AN et AUS :
//   ① AN : les mots de la clé sont visibles ; AUS : les mots d'aujourd'hui ;
//   ② la page ne défile pas en largeur ; ③ aucune erreur de page.
//  CAPTURES (facultatif) : CZ_BILDER=<dossier> écrit les captures de la livraison ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { ZP_CSS } from "../../modules/zwillingRegler/premium/stil.js";
import { ZWMA_CSS } from "../../modules/zwillingMa/ZwillingMaAnsicht.jsx";

vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
vi.mock("../../modules/zwillingRegler/verhalten/periodeZwilling.js", async (orig) => ({ ...(await orig()), datierteSchichten: (w) => (Array.isArray(w) ? w : []) }));
vi.setConfig({ testTimeout: 180000 });
const KEY = "hotfix:chiffres_zwilling_1215";
const BILDER = process.env.CZ_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const PROD = JSON.parse(fs.readFileSync(new URL("./fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));

const HEUTE = "2026-12-15";
const P4 = [["p-a", true], ["p-b", true], ["p-c", true], ["p-d", false]].map(([id, ab], i) => ({ profil_id: id, name: `Testperson ${"ABCD"[i]} (erfunden)`, abgegeben: ab }));
const G_MIX = { soll: 176, erfasst: 53, offen: 123, heuteOffen: 13, faellig: 110, quote: 53 / 176, stunden: 279.25, tageMitZeit: 37, ohneZeit: 16 };
const FUNKTIONEN = [{ funktion_id: "fx", name: "Funktion X (erfunden)", als: "haupt" }];
const SCHRITT = { kette_id: "funktion_folge:x:a1", aufgabe_id: "kette:funktion_folge:x:a1:folge_1", ablauf_id: "x", name: "Ablauf X (erfunden)", nr: 1, anzahl: 2,
  titel: "Schritt X prüfen", funktion_id: "fx", funktion: "Funktion X (erfunden)", frist: "2026-12-17" };
const DATEN = { heute: HEUTE, funktionen: FUNKTIONEN, schritte: [SCHRITT], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const TITEL1 = [{ schluessel: "0123456789abcdef", name: "Lohnlauf (erfunden)", nr: 1, anzahl: 1, titel: "Lohn prüfen", klasse: "paie" }];
const SCHICHTEN = [
  ...[1, 2, 3].map((i) => ({ id: `s${i}`, datum: "2026-12-14", status: "", net: 480 })),
  { id: "s4", datum: "2026-12-14", status: "Erfolgreich", net: 480 },
  ...[16, 17, 18, 19].map((d) => ({ id: `s${d}`, datum: `2026-12-${d}`, status: "", net: 480 })),
];

const SCHICHTEN_TAUSEND = [{ id: "t1", datum: "2026-12-16", status: "", net: 1239 * 60 }];
const PI_ZEILEN = [
  { art: "abdeckung", iso_jahr: 2026, kw: 50, genommen_am: "2026-11-30", montag: "2026-12-07", werte: { bedarf: 12, kapazitaet: 9, defizit: 3 } },
  { art: "abdeckung", iso_jahr: 2026, kw: 49, genommen_am: "2026-11-23", montag: "2026-11-30", werte: { bedarf: 1, kapazitaet: 1, defizit: 0 } },
];
const PI_IST = (art, mo) => (art !== "abdeckung" ? null : mo === "2026-12-07" ? { bedarf: 13, kapazitaet: 11, defizit: 2 } : { bedarf: 1, kapazitaet: 1, defizit: 0 });

async function rendern(an) {
  const k = { ...PROD };
  if (an) k[KEY] = "an"; else delete k[KEY];
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const { LageAus } = await import("../../modules/tagesbericht/components/DigZwLage.jsx");
  const L = await import("../../modules/tagesbericht/digzwLage.js");
  const Fokus = (await import("../../modules/tagesbericht/components/MeinZwillingFokus.jsx")).default;
  const NurTitel = (await import("../../modules/tagesbericht/components/AutopilotNurTitel.jsx")).default;
  const { ZwillingMaDarstellung } = await import("../../modules/zwillingMa/ZwillingMaAnsicht.jsx");
  const { ketteBauen } = await import("../../modules/zwillingMa/kette.js");
  const { VorhersageIstPanel } = await import("../../modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx");
  const PrognoseIstKarte = (await import("../../modules/zwillingRegler/q2rest/PrognoseIstKarte.jsx")).default;
  const { prognoseGegenIst } = await import("../../modules/zwillingRegler/q2rest/prognoseIst.js");
  const fokus = (p) => h(Fokus, { heute: HEUTE, titel: "Mein digitaler Zwilling", satz: "", leerText: "", ...p });
  return {
    uebersicht: r(h(LageAus, { lage: L.uebersichtLage({ heute: P4, gesehen: new Set(), gesamt: G_MIX, periode: "Dezember 2026", ungedeckt: null, fristen: 3 }) })),
    kalender: r(h(LageAus, { lage: L.kalenderLage({ gesamt: G_MIX, personen: 16, periode: "Dezember 2026" }) })),
    berichte: r(h(LageAus, { lage: L.berichteLage({ heute: P4, gesehen: new Set(["p-a"]), personen: 4 }) })),
    ruhe: r(h(Fragment, null, fokus({ daten: { ...DATEN, schritte: [], schritte_nur_titel: TITEL1 }, netzStart: [], nurTitelAnzahl: 1, zusatz: h(NurTitel, { schritte: TITEL1 }) }))),
    offen: r(fokus({ daten: DATEN, netzLesen: async () => ({ schritte: [] }) })),
    ma: r(h(ZwillingMaDarstellung, { kette: ketteBauen({ ma: { id: "ma-x", name: "Person X (erfunden)" }, heute: HEUTE, sicht: "ma", quellen: {} }), sicht: "ma", titel: "Mein Stand" })),
    vorhersage: r(h(VorhersageIstPanel, { heute: HEUTE, quellen: { vorhersagen: [], weeks: SCHICHTEN } })),
    tausend: r(h(VorhersageIstPanel, { heute: HEUTE, quellen: { vorhersagen: [], weeks: SCHICHTEN_TAUSEND } })),
    prognose: r(h(PrognoseIstKarte, { v: prognoseGegenIst({ zeilen: PI_ZEILEN, ist: PI_IST, heute: HEUTE }) })),
  };
}

let c;
const R = {};
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));
  R.an = await rendern(true);
  R.aus = await rendern(false);
  vi.useRealTimers();
  c = await chromiumOeffnen();
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k, html) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 1000 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\n${ZWMA_CSS}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content" id="z-buehne">${html}</div></main></div></body></html>`);
  page.fehler = fehler;
  return page;
}
const MESSEN = () => ({ doc: [document.documentElement.scrollWidth, window.innerWidth], text: document.body.innerText.replace(/ /g, " ") });
async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.locator("#z-buehne").first().screenshot({ path: path.join(BILDER, `${name}.png`), animations: "disabled" });
}

const ERWARTET = {
  an: { uebersicht: [/Erfassungsquote · 53 von 176 Soll-Tagen/i, /in dieser Sitzung noch nicht geöffnet/], kalender: [/mindestens 279,25 Std\./], berichte: [/in dieser Sitzung nicht geöffnet/i],
    ruhe: [/1 Schritt bleibt bei dir/, /1 Schritt wartet unten auf deine Entscheidung/, /\n1\s*Schritt\n/], offen: [/mind\. 1/], ma: [/bei dir: wird gelesen/], vorhersage: [/8 Schichten, davon 3 vergangen ohne Status — nicht in den Stunden/],
    tausend: [/1\.239 Std\. vorhergesagt · 1 Schicht\b/], prognose: [/Lücke · Bedarf 12 Schichten/, /Bedarf 1 Schicht\b/] },
  aus: { uebersicht: [/noch ungelesen/], kalender: [/mindestens 279,3 Std\./], berichte: [/ungelesen/i],
    ruhe: [/Heute keine eigenen Schritte oder Aufträge offen|Alles erledigt/, /Schritte/], offen: [/\n1\s*\nOffen/i], ma: [/0 bei dir/], vorhersage: [/8 Schichten/], tausend: [/1239 Std\. vorhergesagt/], prognose: [/Lücke · Bedarf 12(?! Schicht)/] },
};

describe("hotfix:chiffres_zwilling_1215 · Chromium (390 / 1440, clair / sombre, AN / AUS)", () => {
  for (const schluessel of ["an", "aus"]) for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${schluessel.toUpperCase()} ${breite} ${dunkel ? "sombre" : "clair"}`;
    it(`${wo} : les mots de la clé visibles ; pas de défilement en largeur ; aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const name of Object.keys(ERWARTET[schluessel])) {
        const page = await seite({ breite, dunkel }, R[schluessel][name]);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-${schluessel}-${breite}-${dunkel ? "dunkel" : "hell"}`);
        for (const re of ERWARTET[schluessel][name]) expect(m.text, `${wo} ${name} : ①`).toMatch(re);
        if (schluessel === "an" && name === "vorhersage") expect(m.text).not.toMatch(/8 Schichten\s*\n/);
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name} : ③`).toEqual([]);
        await page.context().close();
      }
    });
  }
});

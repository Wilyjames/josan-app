// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — LES ÉCRANS sous zwilling:regler_1213 (rendu serveur, données INVENTÉES).
//   ① Mein Zwilling : clé AUS, aucune carte « Regler » (l'écran d'hier) ; AN, la carte pour tout le bureau
//   ② le panneau : objectifs, Ist / Soll / atteignable avec l'origine, Fristen et variantes rejouées ; sans droit, aucun
//      geste de réglage ; aucun <select>, aucun champ date
//   ③ l'autonomie : niveau 5 et au-dessus de la limite jamais cliquables ; au-dessus de 2 sans historique : non plus
//   ④ les refus en allemand simple, jamais le message brut ; le rejeu en mots
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const CLE = "zwilling:regler_1213";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const FOKUS = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_fokus_1208": "an", "tagesbericht:design": "an" };
const rj = (n, s) => ({ anzahl: n, spaet: s, quote: Math.round(1000 * (n - s) / n) / 10 });
const LESEN = (darf) => ({ ziele: [{ modell: "m1", name: "Ablauf Eins", ist: rj(20, 2), soll: null }], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: darf, darf_autonomie: darf });
const ZIEL = { objektiv: "ablauf_fristgerecht:m1", modell: "m1", name: "Ablauf Eins", ist: rj(20, 2), wochen: [], erreichbar: null, soll: { wert: 90, herkunft: "ausgangswert" },
  parameter: [{ art: "schritt", element: "m1#1", nr: 1, titel: "Prüfen", frist: { wert: 2, herkunft: "abgeleitet" }, varianten: [{ wert: 1, rejeu: rj(10, 4) }, { wert: 3, rejeu: rj(10, 0) }] }] };

async function meinZwilling(karte, drole = "lohn") {
  await lade(karte);
  const MZ = (await import("../../../tagesbericht/components/MeinZwilling.jsx")).default;
  const start = { heute: "2026-12-13", funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: {} };
  return r(h(MZ, { start, ich: { kontoId: "k", name: "", drole }, heute: "2026-12-13", netzLesen: async () => ({ schritte: [] }), katalogLesen: async () => null, reglerPorten: {} }));
}

describe("① la carte dans Mein Zwilling", () => {
  it("AUS : aucune carte", async () => {
    expect(await meinZwilling(FOKUS)).not.toContain("Regler &amp; Simulation");
  });
  it("AN : la carte pour tout le bureau (lohn compris)", async () => {
    const html = await meinZwilling({ ...FOKUS, [CLE]: "an" });
    expect(html).toContain("Regler &amp; Simulation");
    expect(html).toContain("Regler öffnen");
  });
});

describe("② le panneau", () => {
  it("objectifs ; aucun <select>, aucun champ date", async () => {
    await lade({ [CLE]: "an" });
    const { ReglerPanel } = await import("../ReglerSeite.jsx");
    const html = r(h(ReglerPanel, { porten: {}, start: LESEN(true) }));
    expect(html).toContain("Ablauf Eins");
    expect(html).toContain("Ist 90 %");
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("un objectif : Ist, Soll et son origine, atteignable « zu wenig Verlauf », variantes rejouées", async () => {
    await lade({ [CLE]: "an" });
    const { ReglerPanel } = await import("../ReglerSeite.jsx");
    const html = r(h(ReglerPanel, { porten: {}, start: LESEN(true), zielStart: ZIEL }));
    expect(html).toContain("2 von 20 zu spät");
    expect(html).toContain("Ausgangswert");
    expect(html).toContain("Zu wenig Verlauf");
    expect(html).toContain("1 Werktag");
    expect(html).toContain("4 zu spät · 60 %");
    expect(html).toContain("Soll setzen");
  });
  it("sans droit : ni « Soll setzen », ni bouton de réglage", async () => {
    await lade({ [CLE]: "an" });
    const { ReglerPanel } = await import("../ReglerSeite.jsx");
    const html = r(h(ReglerPanel, { porten: {}, start: LESEN(false), zielStart: ZIEL }));
    expect(html).not.toContain("Soll setzen");
    expect(html).not.toContain("Übernehmen");
  });
});

describe("③ autonomie", () => {
  it("5 et au-delà de la limite jamais cliquables ; > 2 sans historique non plus", async () => {
    await lade({ [CLE]: "an" });
    const { ReglerPanel } = await import("../ReglerSeite.jsx");
    const zeile = (id, stufe, grenze, erlaubt) => ({ id, d: "planung", m: "x", b: "", e: `Zeile ${id}`, art: "aktion", v: [], stufe, grenze, gesetzt: false, verlauf: { ausgefuehrt: 0, korrigiert: 0, fehler: 0, erlaubt } });
    const html = r(h(ReglerPanel, { porten: {}, start: LESEN(true), tabStart: "autonomie", autonomieStart: { zeilen: [zeile("a", 2, 4, 2), zeile("l", 1, 1, 2)], darf_autonomie: true } }));
    const block = (id) => html.slice(html.indexOf(`data-autonomie="${id}"`), html.indexOf("</li></ul></li>", html.indexOf(`data-autonomie="${id}"`)));
    const knopf = (b, n) => (b.match(new RegExp(`<button[^>]*>${n}(<small>|</button>)`)) || [""])[0];
    expect(knopf(block("a"), 3)).toContain("disabled");
    expect(knopf(block("a"), 5)).toContain("disabled");
    expect(knopf(block("a"), 1)).not.toContain("disabled");
    expect(knopf(block("l"), 2)).toContain("disabled");
    expect(html).toContain("Lohn bleibt bei 1");
  });
});

describe("④ mots", () => {
  it("refus en allemand ; rejeu en mots ; aucun message brut", async () => {
    const { refusText, rejeuText } = await import("../stand.js");
    expect(refusText({ code: "23P01" })).toBe("Noch zu wenig gemessener Verlauf für diese Stufe.");
    expect(refusText({ code: "XX000" })).toBe("Nicht gespeichert — bitte erneut versuchen.");
    expect(rejeuText(rj(20, 2))).toBe("2 von 20 zu spät · 90 % fristgerecht");
    expect(rejeuText({ anzahl: 0 })).toBe("Keine Schritte in den letzten 4 Wochen");
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/etape7/ReglerSeite.jsx"), "utf8");
    expect(src).not.toMatch(/\.message\b/);
  });
});

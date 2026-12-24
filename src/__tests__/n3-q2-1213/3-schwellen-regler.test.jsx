// ============================================================
//  N3 · Q2 RESTE (13.12.2026), point 3 — l'écran du Regler sous n3:q2_reste_1213 (rendu serveur, données INVENTÉES).
//   ① AUS : le Regler d'hier À L'OCTET (sans onglet « Schwellen ») ; même « tabStart: schwellen » ne rend aucune
//      proposition ; « aus » = absente
//   ② AN : la SEULE différence avec AUS est le bouton d'onglet « Schwellen » ; la carte « Vorgeschlagene Schwellen » montre
//      les propositions du réel avec « Übernehmen » / « Verwerfen » ; rendre n'écrit rien (aucune porte d'écriture)
//   ③ sans droit (pas la Leitung) : aucune action, « Nur ansehen » ; trop peu de données : expliqué, rien proposé ;
//      une proposition écartée par ce lecteur n'est plus montrée
//   ④ premium : ni <select>, « 89 % » insécable,, ni champ date, ni mot technique brut
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { ziel, LESEN } from "./_3-schwellen-welt.js";
vi.setConfig({ testTimeout: 60000 });   // 23.12 : le premier import des écrans dure 15 à 25 s seul (mesuré) ; à côté de la suite, 20 s ne suffisaient plus. Le délai, pas la mesure

const REGLER = { "zwilling:regler_1213": "an" };
const KEY = "n3:q2_reste_1213";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return ls;
}
afterEach(async () => { const F = await import("../../data/backendFlag.js"); F._readFromFuerBank({}); vi.unstubAllGlobals(); vi.resetModules(); });

const porten = () => ({ lesen: vi.fn(), ziel: vi.fn(async () => ziel()), fristSetzen: vi.fn(), sollSetzen: vi.fn(), autonomieLesen: vi.fn(async () => ({ zeilen: [] })) });
const panel = async (karte, props = {}) => {
  await lade(karte);
  const { ReglerPanel } = await import("../../modules/zwillingRegler/etape7/ReglerSeite.jsx");
  const P = porten();
  return { html: r(h(ReglerPanel, { porten: P, start: LESEN(true), ...props })), P };
};
const karte = async (karteW, props) => {
  await lade(karteW);
  const K = (await import("../../modules/zwillingRegler/q2rest/SchwellenVorschlaege.jsx")).default;
  const P = porten();
  return { html: r(h(K, { daten: LESEN(true), P, details: [ziel()], ...props })), P };
};

describe("① AUS", () => {
  it("aucun onglet « Schwellen », aucune proposition ; « aus » = absente, à l'octet", async () => {
    const a = await panel(REGLER);
    const b = await panel({ ...REGLER, [KEY]: "aus" });
    expect(a.html).not.toContain('data-tab="schwellen"');
    expect(a.html).not.toContain("Vorgeschlagene Schwellen");
    expect(b.html).toBe(a.html);
  });
  it("même sur l'onglet demandé : rien (ni carte, ni lecture)", async () => {
    const { html, P } = await panel(REGLER, { tabStart: "schwellen" });
    expect(html).not.toContain("Vorgeschlagene Schwellen");
    expect(html).not.toContain("zwilling.regler.premium.schwellen");
    expect(P.ziel).not.toHaveBeenCalled();
  });
});

describe("② AN", () => {
  it("la seule différence avec AUS : le bouton d'onglet « Schwellen »", async () => {
    const aus = (await panel(REGLER)).html;
    const an = (await panel({ ...REGLER, [KEY]: "an" })).html;
    const knopf = '<button type="button" role="tab" class="zrg-tab" aria-selected="false" data-tab="schwellen">Schwellen</button>';
    expect(an).toContain(knopf);
    expect(an.replace(knopf, "")).toBe(aus);
  });
  it("l'onglet : la carte (squelette pendant la lecture), rien d'écrit au rendu", async () => {
    const { html, P } = await panel({ ...REGLER, [KEY]: "an" }, { tabStart: "schwellen" });
    expect(html).toContain("Vorgeschlagene Schwellen");
    expect(html).toContain('aria-selected="true" data-tab="schwellen"');
    expect(P.fristSetzen).not.toHaveBeenCalled();
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
  it("les propositions du réel, avec la raison, Übernehmen et Verwerfen", async () => {
    const { html, P } = await karte({ ...REGLER, [KEY]: "an" });
    expect(html).toContain("Vorgeschlagene Schwellen");
    expect((html.match(/data-vorschlag=/g) || []).length).toBe(3);
    expect(html).toContain("92\u00a0% der letzten 12 Schritte waren in 4 Werktagen erledigt (11 von 12).");
    expect(html).toContain("5 Werktage</s>");
    expect(html).toContain("<strong>4 Werktage</strong>");
    expect(html).toContain("<strong>82\u00a0%</strong>");
    expect((html.match(/data-geste="schwelle-uebernehmen"/g) || []).length).toBe(3);
    expect((html.match(/data-geste="schwelle-verwerfen"/g) || []).length).toBe(3);
    expect(html).toContain("1 Schwelle ohne Vorschlag");
    expect(P.fristSetzen).not.toHaveBeenCalled();
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
});

describe("③ droits, trop peu, écartées", () => {
  it("sans droit : aucune action, « Nur ansehen »", async () => {
    const { html } = await karte({ ...REGLER, [KEY]: "an" }, { daten: LESEN(false) });
    expect(html).toContain("data-vorschlag=");
    expect(html).not.toContain("schwelle-uebernehmen");
    expect(html).not.toContain("schwelle-verwerfen");
    expect(html).toContain("Nur ansehen");
  });
  it("deux semaines suffisent (24.12.2026, plus de minimum de 4) : la proposition est là et dit ses deux semaines", async () => {
    const z = ziel({ wochen: [80, 70] });
    const peu = { ...z, ist: { ...z.ist, schritte: z.ist.schritte.map((x) => ({ ...x, anzahl: 3, spaet: 0 })) } };
    const { html } = await karte({ ...REGLER, [KEY]: "an" }, { details: [peu] });
    expect((html.match(/data-vorschlag=/g) || []).length).toBe(1);
    expect(html).toContain("Die 2 besten von 2 gemessenen Wochen");
  });
  it("trop peu de données partout : aucune proposition, la raison dite", async () => {
    const z = ziel({ wochen: [] });
    const peu = { ...z, ist: { ...z.ist, schritte: z.ist.schritte.map((x) => ({ ...x, anzahl: 3, spaet: 0 })) } };
    const { html } = await karte({ ...REGLER, [KEY]: "an" }, { details: [peu] });
    expect(html).not.toContain("data-vorschlag=");
    expect(html).toContain("Die Schwellen passen zum gemessenen Verlauf");
    expect(html).toContain("er rät nie");
  });
  it("une proposition écartée par ce lecteur n'est plus montrée", async () => {
    const m = new Map([["zwilling.schwellen.verworfen.1213", JSON.stringify(["frist:aufnahme#1:5>4"])]]);
    const { html } = await karte({ ...REGLER, [KEY]: "an" }, { speicher: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } });
    expect((html.match(/data-vorschlag=/g) || []).length).toBe(2);
    expect(html).not.toContain('data-vorschlag="frist:aufnahme#1:5&gt;4"');
    expect(html).toContain("1 verworfen");
  });
});

describe("④ premium", () => {
  it("ni <select>, ni champ date, ni mot technique brut", async () => {
    const { html } = await karte({ ...REGLER, [KEY]: "an" });
    expect(html).not.toMatch(/<select|type="date"/);
    expect(html.replace(/<[^>]+>/g, " ")).not.toMatch(/\b(undefined|null|NaN|Error|42501|22023)\b/);
  });
});

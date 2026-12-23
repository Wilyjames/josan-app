// C2-BLOCKADEN (23.12.2026) — côté app : dire ce qui existe encore, prendre un Vorschlag, reprendre une erreur. Aucune base, aucun réseau. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { vernetzungLauf, ausloeserRegistrieren, wirkungKarteSetzen, wirkungSchalter, _bancLaufLeeren } from "../lauf.js";
import { gesehenMelden, zusatzGeste, AUFRAEUMEN_SCHALTER, VORSCHLAG_JA_SCHALTER, GESEHEN_MS, _bancPflegeLeeren } from "../pflege1223.js";
import ZwillingAuftraege, { auftraegeDazu } from "../../../modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx";

let karte = {};
const setzen = (...k) => { karte = Object.fromEntries(k.map((x) => [x, "an"])); };
beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); vernetzungLeserKarteSetzen((k) => karte[k] === "an"); wirkungKarteSetzen((k) => karte[k] === "an"); _bancPflegeLeeren(); _bancGestenLeeren(); _bancLaufLeeren(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancGestenLeeren(); _bancLaufLeeren(); });
const geschrieben = [];
const geste = (id, mehr = {}) => gesteRegistrieren({ id, ablauf: "D9.zeuge", text: "Dokument anfordern", entwurf: () => ({}), ausfuehren: async () => { geschrieben.push(id); return {}; }, ...mehr });

describe("gesehenMelden", () => {
  it("clé AUS : aucun appel ; AN : une fois par heure, par paquets de 1000, sans doublon ; un refus se réessaie", async () => {
    const porten = { gesehen: vi.fn(async () => ({ gesehen: 1 })) }, viele = Array.from({ length: 1500 }, (_, i) => `k${i}`);
    expect(await gesehenMelden(["a"], porten)).toBe(false); expect(porten.gesehen).not.toHaveBeenCalled();
    setzen(AUFRAEUMEN_SCHALTER);
    expect(await gesehenMelden([], porten)).toBe(false); expect(await gesehenMelden([...viele, "k1"], porten, { jetzt: 1000 })).toBe(true);
    expect(porten.gesehen.mock.calls.map(([x]) => x.p_schluessel.length)).toEqual([1000, 500]);
    expect(await gesehenMelden(["a"], porten, { jetzt: 1000 + GESEHEN_MS - 1 })).toBe(false); expect(await gesehenMelden(["a"], porten, { jetzt: 1000 + GESEHEN_MS })).toBe(true);
    _bancPflegeLeeren(); const kaputt = { gesehen: vi.fn(async () => ({ fehler: true, code: "PGRST202" })) };
    expect(await gesehenMelden(["a"], kaputt)).toBe(false); expect(await gesehenMelden(["a"], kaputt)).toBe(false); expect(kaputt.gesehen).toHaveBeenCalledTimes(2);
  });
  it("le passage des déclencheurs l'appelle avec les faits de ce passage", async () => {
    setzen(AUFRAEUMEN_SCHALTER, VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")); geste("z.g");
    ausloeserRegistrieren({ id: "z", domaene: "verw", ablauf: "D9.zeuge", geste: "z.g", finden: async () => [{ schluessel: "z:1" }, { schluessel: "z:2" }] });
    const porten = { bekannt: async () => [], anlegen: async () => ({ id: "1", status: "vorschlag" }), gesehen: vi.fn(async () => ({})) };
    await vernetzungLauf(porten); expect(porten.gesehen).toHaveBeenCalledWith({ p_schluessel: ["z:1", "z:2"] });
  });
});

describe("zusatzGeste", () => {
  it("AUS : null ; AN : prendre, saisir, reprendre ; jamais la paie, « unklar » ni un geste sans exécuteur", () => {
    geste("kann"); geste("nur.zwei", { deckel: 2 }); gesteRegistrieren({ id: "ohne", text: "x", entwurf: () => ({}) });
    const v = (g, m = {}) => ({ geste: g, status: "vorschlag", ablauf: "D9.zeuge", ...m });
    expect(zusatzGeste(v("kann"))).toBe(null); setzen(VORSCHLAG_JA_SCHALTER);
    expect([v("kann"), v("nur.zwei"), v("ohne"), v("unbekannt"), v("st.wochenkontingent"), v("kann", { ablauf: "D1.lohn.x" }), v("kann", { status: "fehler" }), v("kann", { status: "fehler", ergebnis: { fehler: "unklar" } }), v("kann", { status: "wartet_ja" })].map((a) => zusatzGeste(a)))
      .toEqual(["vorschlag_ja", null, null, null, "stammdaten", null, "fehler", null, null]);
  });
});

describe("la carte des ordres", () => {
  const liste = [{ id: "1", geste: "kann", status: "vorschlag", stufe: 2, entwurf: {}, ablauf: "D9.zeuge" }, { id: "2", geste: "kann", status: "fehler", stufe: 2, entwurf: {}, ablauf: "D9.zeuge" }];
  const portenBauen = () => ({ lesen: vi.fn(async ({ p_status }) => (p_status.length === 1 ? [] : liste)), bekannt: async () => [], vorschlagJa: vi.fn(async ({ p_id }) => ({ ...liste[0], id: p_id, status: "faellig" })),
    fehlerKlaeren: vi.fn(async ({ p_wie }) => ({ ...liste[1], status: p_wie === "noch_einmal" ? "faellig" : "verworfen" })), erledigt: vi.fn(async () => ({ status: "ausgefuehrt" })) });
  const bild = async (porten) => { const el = createElement(ZwillingAuftraege, { porten }); zeichnen(el); await ruhe(); await ruhe(); return { r: zeichnen(el), neu: () => zeichnen(el) }; };
  const knopf = (r, x) => r.finde((k) => k.tag === "button" && r.text(k) === x);
  it("AUS : les boutons d'hier ; AN : le clic prend le Vorschlag et l'exécute une fois ; l'erreur se reprend ou se retire", async () => {
    geschrieben.length = 0; geste("kann"); setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER);
    let { r } = await bild(portenBauen()); expect(r.allesText()).toContain("Aufträge des Zwillings"); expect(r.allesText()).not.toMatch(/Noch einmal|Ja, ausführen/); abbauen();
    setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, VORSCHLAG_JA_SCHALTER); const p = portenBauen(); let b = await bild(p); r = b.r;
    expect(geschrieben).toEqual([]); expect(knopf(r, "Ja, ausführen")).toHaveLength(1);
    await knopf(r, "Ja, ausführen")[0].props.onClick(); await ruhe();
    expect(p.vorschlagJa).toHaveBeenCalledWith({ p_id: "1" }); expect(geschrieben).toEqual(["kann"]); expect(p.erledigt).toHaveBeenCalledTimes(1);
    r = b.neu(); await knopf(r, "Noch einmal")[0].props.onClick(); await ruhe(); expect(geschrieben).toEqual(["kann", "kann"]);
    r = b.neu(); await knopf(r, "Verwerfen").at(-1).props.onClick(); await ruhe();
    expect(p.fehlerKlaeren).toHaveBeenLastCalledWith({ p_id: "2", p_wie: "verwerfen" }); expect(geschrieben).toHaveLength(2);
  });
  it("plus de 20 ordres : vingt d'abord, puis « Weitere anzeigen » ; clé AUS : tous, comme hier", async () => {
    geste("kann"); const viele = Array.from({ length: 33 }, (_, i) => ({ ...liste[0], id: `v${i}` })), p = { ...portenBauen(), lesen: async ({ p_status }) => (p_status.length === 1 ? [] : viele) };
    const zahl = (r) => r.finde((k) => k.props["data-auftrag"]).length;
    setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER); expect(zahl((await bild(p)).r)).toBe(33); abbauen();
    setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, VORSCHLAG_JA_SCHALTER); const b = await bild(p); expect(zahl(b.r)).toBe(20);
    b.r.finde((k) => k.tag === "button" && b.r.text(k).startsWith("Weitere anzeigen"))[0].props.onClick(); expect(zahl(b.neu())).toBe(33);
  });
  it("dans « Mein Zwilling » : montrée seulement avec les deux clés", () => {
    setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER); expect(auftraegeDazu()).toBe(null); setzen(VORSCHLAG_JA_SCHALTER); expect(auftraegeDazu()).toBe(null);
    setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, VORSCHLAG_JA_SCHALTER); expect(auftraegeDazu().type).toBe(ZwillingAuftraege);
  });
  it("le serveur refuse : rien n'est exécuté, la personne le lit", async () => {
    geschrieben.length = 0; geste("kann"); setzen(VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, VORSCHLAG_JA_SCHALTER);
    const p = { ...portenBauen(), vorschlagJa: async () => ({ fehler: true, code: "42501" }) }, b = await bild(p);
    await knopf(b.r, "Ja, ausführen")[0].props.onClick(); await ruhe();
    expect(geschrieben).toEqual([]); expect(b.neu().allesText()).toContain("Nicht ausgeführt");
  });
});

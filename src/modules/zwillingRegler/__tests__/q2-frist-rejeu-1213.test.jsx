// ============================================================
//  Z1 · Q2 ligne 68 (13.12.2026) — client du rejeu des Fristen sans rejeu (clé zwilling:q2_konzept_1213).
//   ① le calcul pur : Fristen rejouables, valeur en vigueur (réglage firma, sinon Standard), entrée validée, phrases
//   ② l'onglet Fristen du Regler : AUS à l'octet ; AN : le bloc « die letzten vier Wochen » pour une Frist rejouable,
//      rien pour « schritt » (rejeu d'HF2) ; ni <select> ni champ date
//   ③ le geste (miniHooks) : « Durchspielen » appelle zwilling_frist_rejeu avec la valeur en vigueur et la nouvelle ;
//      « Heute » / « Mit diesem Wert » ; refus et absence de données dits en allemand
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { REJEU_FRISTEN, geltenderWert, rejeuEingabe, rejeuZeile, fristRejeuLesen } from "../q2/FristRejeu.jsx";
import { FristenTab } from "../leitstand/ReglerVoll.jsx";
import FristenPremium from "../reglerPremium/FristenPremium.jsx";

const karte = (k) => { _readFromFuerBank(k || {}); schalterLeserSetzen(k ? () => k : null); };
afterEach(() => karte(null));
const BASIS = { "zwilling:leitstand_voll_1213": "an", "zwilling:regler_1213": "an" };
const AN = { ...BASIS, [Q2_SCHALTER]: "an" };
const FRISTEN = [{ art: "objektiv", element: "nk_5t", portee: "firma", portee_ref: "", wert: 4, einheit: "werktage", herkunft: "leitung" }];
const tab = (start) => r(h(FristenTab, { daten: { darf_regeln: true, fristen: FRISTEN }, P: {}, melden: () => {}, neu: async () => {}, start }));

describe("① le calcul pur", () => {
  it("les Fristen rejouables : les sortes sans rejeu, jamais « schritt » ni les deux Ziele de la chaîne", () => {
    const arten = new Set(Object.keys(REJEU_FRISTEN).map((k) => k.split(":")[0]));
    expect([...arten].sort()).toEqual(["objektiv", "relance", "veraltet", "vorwarnung"]);
    expect(REJEU_FRISTEN["objektiv:plan_bestaetigt"]).toBeUndefined();
    expect(REJEU_FRISTEN["objektiv:ln_3t"]).toBeUndefined();
  });
  it("valeur en vigueur : le réglage firma, sinon le Standard ; entrée validée", () => {
    expect(geltenderWert(FRISTEN, "objektiv", "nk_5t")).toBe(4);
    expect(geltenderWert([], "objektiv", "nk_5t")).toBe(5);
    expect(geltenderWert([], "relance", "nachtrag")).toBe(14);
    expect(rejeuEingabe("objektiv", " nk_5t ", "werktage", 4, 3)).toEqual({ p_art: "objektiv", p_element: "nk_5t", p_einheit: "werktage", p_alt: 4, p_neu: 3 });
    expect(rejeuEingabe("objektiv", "nk_5t", "tage", 4, 3)).toBeNull();      // autre unité : le serveur refuserait
    expect(rejeuEingabe("objektiv", "nk_5t", "werktage", 4, 2.5)).toBeNull();
    expect(rejeuEingabe("objektiv", "nk_5t", "werktage", 4, 400)).toBeNull();
    expect(rejeuEingabe("schritt", "aufnahme#2", "werktage", 1, 2)).toBeNull();
  });
  it("les phrases, par sorte", () => {
    expect(rejeuZeile("objektiv", { anzahl: 3, spaet: 2, quote: 33.3 })).toBe("2 von 3 zu spät · 33,3 % fristgerecht");
    expect(rejeuZeile("vorwarnung", { anzahl: 3, spaet: 1, quote: 66.7 })).toBe("3 Meldungen · 1 davon bei Ablauf noch offen");
    expect(rejeuZeile("relance", { anzahl: 3, spaet: 2 })).toBe("2 von 3 Nachträgen nachgefasst");
    expect(rejeuZeile("veraltet", { anzahl: 5, spaet: 1 })).toBe("1 von 5 offenen Fällen veraltet");
    expect(rejeuZeile("objektiv", { anzahl: 0, spaet: 0, quote: null })).toBe("Keine Fälle in den letzten 4 Wochen");
  });
  it("l'appel : le nom et les arguments du serveur ; un refus rendu, jamais levé", async () => {
    const rpc = vi.fn(async () => ({ quelle: true }));
    await fristRejeuLesen(rejeuEingabe("veraltet", "messung", "stunden", 24, 12), rpc);
    expect(rpc).toHaveBeenCalledWith("zwilling_frist_rejeu", { p_art: "veraltet", p_element: "messung", p_einheit: "stunden", p_alt: 24, p_neu: 12 });
    expect(await fristRejeuLesen(rejeuEingabe("veraltet", "messung", "stunden", 24, 12), async () => { throw Object.assign(new Error("x"), { code: "55000" }); }))
      .toEqual({ fehler: true, code: "55000" });
    expect(await fristRejeuLesen(null, rpc)).toBeNull();
  });
});

describe("② l'onglet Fristen", () => {
  it("AUS à l'octet ; AN : le bloc pour une Frist rejouable, rien pour « schritt »", () => {
    karte(BASIS);
    const aus = tab({ art: "objektiv", element: "nk_5t", einheit: "werktage" });
    expect(aus).not.toMatch(/rejeu-q2/);
    karte(AN);
    const an = tab({ art: "objektiv", element: "nk_5t", einheit: "werktage" });
    expect(an).toMatch(/data-anker="zwilling\.regler\.frist\.rejeu-q2"/);
    expect(an).toMatch(/Vor dem Speichern: die letzten vier Wochen/);
    expect(an).toMatch(/Bitte einen ganzen Wert eingeben, dann durchspielen\./);
    expect(an).toMatch(/data-geste="frist-durchspielen-q2"[^>]*disabled/);
    expect(an.replace(/<section class="zrg-block" data-anker="zwilling\.regler\.frist\.rejeu-q2"[\s\S]*?<\/section>/, "")).toBe(aus);
    expect(tab({ art: "schritt", element: "aufnahme#2", einheit: "werktage" })).not.toMatch(/rejeu-q2/);
    expect(tab({ art: "veraltet", element: "messung", einheit: "stunden" })).toMatch(/keinen Verlauf der Messzeitpunkte/);
    for (const x of [an]) { expect(x).not.toMatch(/<select/i); expect(x).not.toMatch(/type="date"/); }
    karte(BASIS);
    expect(tab({ art: "objektiv", element: "nk_5t", einheit: "werktage" })).toBe(aus);
  });
});

describe("②b l'onglet Fristen premium", () => {
  it("AUS à l'octet ; AN : le même bloc, aux classes premium", () => {
    const p = () => r(h(FristenPremium, { daten: { darf_regeln: true, fristen: FRISTEN }, P: {}, melden: () => {}, neu: async () => {}, start: { art: "relance", element: "nachtrag", einheit: "tage" } }));
    karte(BASIS);
    const aus = p();
    expect(aus).not.toMatch(/rejeu-q2/);
    karte(AN);
    const an = p();
    expect(an).toMatch(/<section class="zrv-rejeu"[^>]*data-anker="zwilling\.regler\.frist\.rejeu-q2"/);
    expect(an).toMatch(/class="zpl-knopf" data-geste="frist-durchspielen-q2"/);
    expect(an.replace(/<section class="zrv-rejeu"[^>]*data-anker="zwilling\.regler\.frist\.rejeu-q2"[\s\S]*?<\/section>/, "")).toBe(aus);
    expect(an).not.toMatch(/<select/i); expect(an).not.toMatch(/type="date"/);
  });
});

describe("③ le geste", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { _readFromFuerBank: lesen } = await import("../../../data/backendFlag.js");
  const { schalterLeserSetzen: leser } = await import("../../../lib/schalterKarte.js");
  const { default: FristRejeu } = await import("../q2/FristRejeu.jsx");
  beforeEach(() => { zuruecksetzen(); lesen(AN); leser(() => AN); });
  afterEach(() => { lesen({}); leser(null); });
  const knopf = (b) => finden(b, "data-geste", "frist-durchspielen-q2")[0];

  it("« Durchspielen » : valeur en vigueur (4, réglée) et nouvelle (3) ; Heute / Mit diesem Wert", async () => {
    const rpc = vi.fn(async () => ({ art: "objektiv", element: "nk_5t", quelle: true, tage: 28, heute: { anzahl: 6, spaet: 2, quote: 66.7 }, simuliert: { anzahl: 7, spaet: 4, quote: 42.9 } }));
    const e = <FristRejeu art="objektiv" element="nk_5t" einheit="werktage" neu={3} fristen={FRISTEN} rpc={rpc} />;
    let b = await rendern(e, R);
    expect(knopf(b).props.disabled).toBe(false);
    await knopf(b).props.onClick(); b = await rendern(e, R, 1);
    expect(rpc).toHaveBeenCalledWith("zwilling_frist_rejeu", { p_art: "objektiv", p_element: "nk_5t", p_einheit: "werktage", p_alt: 4, p_neu: 3 });
    const t = text(finden(b, "data-anker", "zwilling.regler.frist.rejeu-q2.ergebnis")[0]);
    expect(t).toMatch(/Heute \(4 Werktage\)2 von 6 zu spät · 66,7 % fristgerecht/);
    expect(t).toMatch(/Mit diesem Wert \(3 Werktage\)4 von 7 zu spät · 42,9 % fristgerecht/);
  });
  it("refus : la phrase du Regler ; sans données : « keine datierten Fälle »", async () => {
    let e = <FristRejeu art="objektiv" element="nk_5t" einheit="werktage" neu={3} rpc={async () => { throw Object.assign(new Error("x"), { code: "42501" }); }} />;
    let b = await rendern(e, R);
    await knopf(b).props.onClick(); b = await rendern(e, R, 1);
    expect(text(b)).toMatch(/Nur die Geschäftsführung oder der Administrator/);
    zuruecksetzen();
    e = <FristRejeu art="objektiv" element="vorschuss_2t" einheit="werktage" neu={3} rpc={async () => ({ quelle: false, grund: "keine_daten" })} />;
    b = await rendern(e, R);
    await knopf(b).props.onClick(); b = await rendern(e, R, 1);
    expect(text(b)).toMatch(/keine datierten Fälle — nichts nachzuspielen/);
    expect(text(b)).not.toMatch(/undefined|NaN|keine_daten/);
  });
});

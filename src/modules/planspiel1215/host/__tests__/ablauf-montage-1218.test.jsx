// ============================================================
//  ABLÄUFE 1218 — LE MONTAGE DE L'INTÉRIEUR D'UN ABLAUF (clé planspiel:ablauf_innen_1218, AUS ; lecteur et vue : PLANSPIEL-2,
//  lesen/innen/ablauf.js, lesen/innen/ansicht/AblaufAnsicht.jsx) dans l'hôte (host/innen.js, host/innenMotor.jsx,
//  host/innenAnsichten.js) :
//   ① ce qu'un clic ouvre : « ablauf.<id 1217> » (la Liste, PL_SEITE.innen) → { domaene: "ablauf", ziel } ; clé AUS ou moteur
//      AUS → null (la fiche d'hier) ; un lien « ablauf:<id> » (« Danach ») → un niveau de plus ; la clé est celle du lecteur ;
//   ② la lecture : les lectures brutes du Steuerpult (pultRohLesen) à l'ouverture, nommées comme le lecteur les attend ; une lecture
//      tombée → « nicht gelesen » ; hors « Jetzt » (ZEIT) rien n'est lu pour maintenant ; clé AUS → « aus », rien lu ;
//   ③ la vue : onAblauf → « ablauf:<id> » dans la pile ; onKw → LE curseur de la ville (PL.bauWoche ; ZEIT AN : seulement dans le
//      Zeitregler, jamais « Jetzt » par surprise ; ZEIT AUS : la couche se relit au même niveau) ; aucun « Einstellen ».
//  DONNÉES INVENTÉES (« (erfunden) ») ; les Abläufe sont ceux du catalogue 1217 (lesen/ablaeufeKatalog1217.gen.json).
// ============================================================
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import * as SK from "../../../../lib/schalterKarte.js";

const { INNEN_SCHALTER, INNEN_MODULE, INNEN_MOTOR_SCHALTER, innenWas } = await import("../innen.js");
const { innenMotorBauen, refAus } = await import("../innenMotor.jsx");
const { ANSICHTEN } = await import("../innenAnsichten.js");

const ABL = "planspiel:ablauf_innen_1218";
const ID = "D1.abwesenheit.entscheiden";   // un des 700 du catalogue 1217
const karte = (extra = {}) => ({ [INNEN_MOTOR_SCHALTER]: "an", [ABL]: "an", ...extra });
afterEach(() => { SK.schalterLeserSetzen(null); delete globalThis.window; });

describe("① ce qu'un clic ouvre", () => {
  it("« ablauf.<id> » → l'intérieur de CET Ablauf ; clé AUS, moteur AUS → null (la fiche d'hier)", () => {
    const an = (k) => k === INNEN_MOTOR_SCHALTER || k === ABL;
    expect(innenWas(`ablauf.${ID}`, { an })).toEqual({ art: "innen", ref: { domaene: "ablauf", ziel: ID } });
    expect(innenWas("ablauf.gibt.es.nicht", { an })).toEqual({ art: "innen", ref: { domaene: "ablauf", ziel: "gibt.es.nicht" } });   // le lecteur dira « nicht im Katalog »
    expect(innenWas(`ablauf.${ID}`, { an: (k) => k === INNEN_MOTOR_SCHALTER })).toBeNull();
    expect(innenWas(`ablauf.${ID}`, { an: (k) => k === ABL })).toBeNull();
    expect(innenWas(`ablauf.${ID}`, { an: () => { throw new Error("illisible"); } })).toBeNull();
  });
  it("la clé est celle que le lecteur exporte ; la vue est celle de PLANSPIEL-2 ; « ablauf:<id> » → un niveau de plus", async () => {
    expect(INNEN_SCHALTER.ablauf).toBe(ABL);
    const m = await INNEN_MODULE.ablauf();
    expect(m.INNEN_SCHLUESSEL).toBe(ABL);
    expect(typeof m.lesenInnenAblauf).toBe("function");
    const v = await ANSICHTEN.ablauf();
    expect(v.ABLAUF_INNEN_SCHALTER).toBe(ABL);
    expect(typeof v.default).toBe("function");
    expect(refAus(`ablauf:${ID}`)).toEqual({ domaene: "ablauf", ziel: ID });
  });
});

function Ansicht() { return null; }
function AblaufVue() { return null; }
const ROH = { karte: {}, ablaufStufen: [{ ablauf_id: ID, stufe: 1 }], autopilot: null, auftraege: [{ id: "auf-1 (erfunden)", ablauf: ID, status: "offen", erstellt: "2026-12-16T09:00:00Z" }], netzVerlauf: [] };
function bauen({ zeit = undefined, roh = async () => ROH, extra = {} } = {}) {
  SK.schalterLeserSetzen(() => karte(extra));
  const wurzeln = [];
  const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
  const app = { baustellen: null, _innenQ: { karte: {}, profilNamen: { chefin: "Chefin" } }, ...(zeit ? { zeit } : {}) };
  const pult = vi.fn(async () => ({ roh: vi.fn(roh) }));
  const ansicht = vi.fn(async (d) => (d === "ablauf" ? AblaufVue : Ansicht));
  const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-17", ansichtLaden: ansicht, wurzelBauen, montageLeser: { pult } });
  return { app, I, wurzeln, pult, ansicht };
}

describe("② la lecture d'un Ablauf", () => {
  it("les lectures brutes du Steuerpult à l'ouverture, sous les noms du lecteur ; « gelesen »", async () => {
    const { I, pult } = bauen();
    const r = await I.lesen({ domaene: "ablauf", ziel: ID });
    expect(pult).toHaveBeenCalledTimes(1);
    expect(r.art).toBe("innen");
    expect(r.domaene).toBe("ablauf");
    expect(r.modell.stand.quellen.auftraege).toBe("gelesen");
    expect(r.modell.stand.quellen.karte).toBe("gelesen");
  });
  it("une lecture tombée → « nicht gelesen », jamais 0 ; le lecteur tombé entier : rien de plus", async () => {
    const a = bauen({ roh: async () => ({ ...ROH, auftraege: null }) });
    const r = await a.I.lesen({ domaene: "ablauf", ziel: ID });
    expect(r.modell.stand.quellen.auftraege).toBe("nicht gelesen");
    const b = bauen({ roh: async () => { throw new Error("réseau"); } });
    const s = await b.I.lesen({ domaene: "ablauf", ziel: ID });
    expect(s.art).toBe("innen");
    expect(s.modell.stand.quellen.auftraege).toBe("nicht gelesen");
  });
  it("hors « Jetzt » (ZEIT) : rien de ce qui n'est lu QUE pour maintenant n'est lu ni passé (CV:937)", async () => {
    const { I, pult } = bauen({ zeit: { jetzt: false, art: "vergangenheit", kw: "KW 49", montag: "2026-11-30" } });
    const r = await I.lesen({ domaene: "ablauf", ziel: ID });
    expect(pult).not.toHaveBeenCalled();
    expect(r.modell.stand.quellen.auftraege).toBe("nicht gelesen");
  });
  it("clé AUS : « aus », le Steuerpult n'est pas lu ; un id hors du catalogue : le lecteur le dit", async () => {
    SK.schalterLeserSetzen(() => ({ [INNEN_MOTOR_SCHALTER]: "an" }));
    const pult = vi.fn();
    const I = innenMotorBauen({ app: { _innenQ: {} }, profil: "chefin", heute: "2026-12-17", ansichtLaden: async () => null, wurzelBauen: () => ({ render() {}, unmount() {} }), montageLeser: { pult } });
    expect(await I.lesen({ domaene: "ablauf", ziel: ID })).toEqual({ art: "aus", domaene: "ablauf" });
    expect(await I.lesen(`ablauf:${ID}`)).toBeNull();   // un lien « ablauf:<id> » (Signale) : le chemin d'hier, rien ne s'ouvre
    expect(pult).not.toHaveBeenCalled();
    const { I: J } = bauen();
    const u = await J.lesen({ domaene: "ablauf", ziel: "gibt.es.nicht" });
    expect(u.modell).toMatchObject({ domaene: "ablauf", unbekannt: true });
  });
});

describe("③ la vue : l'Ablauf suivant, la semaine de la ville, lecture seule", () => {
  const vue = async (b) => {
    const el = {};
    expect(b.I.oeffnen(el, `ablauf.${ID}`, { einstellen: () => {}, kw: "2026-12-14" })).toBe(true);
    const gerendert = b.wurzeln[0].render.mock.calls.at(-1)[0];
    expect(gerendert.props.einstellen).toBeNull();   // la ville n'a pas de fiche « ablauf.* » à régler
    const W = await gerendert.props.ansichtLaden("ablauf");
    const z = vi.fn();
    return { W, z, el: W({ onZiel: z, innen: { domaene: "ablauf" } }), gerendert };
  };
  it("onAblauf(id) → « ablauf:<id> » dans la pile ; la vue de l'Ablauf n'a pas ablaufZiel (« Danach » y suffit)", async () => {
    const b = bauen();
    const { el, z, gerendert } = await vue(b);
    el.props.onAblauf("D1.abwesenheit.auMahnung");
    expect(z).toHaveBeenCalledWith("ablauf:D1.abwesenheit.auMahnung");
    expect(el.props.ablaufZiel).toBeUndefined();
    const W = await gerendert.props.ansichtLaden("ablauf");
    expect(W).not.toBe(AblaufVue);
    expect(await gerendert.props.ansichtLaden("ablauf")).toBe(W);   // la même enveloppe d'un rendu à l'autre (React ne remonte pas la vue)
  });
  it("clé AN : les autres vues reçoivent ablaufZiel (PLANSPIEL-2 : « Ablauf öffnen » → « ablauf:<id 1217> ») ; clé AUS : la vue telle quelle", async () => {
    const b = bauen();
    const { gerendert } = await vue(b);
    const W = await gerendert.props.ansichtLaden("fuhrpark");
    expect(W).not.toBe(Ansicht);
    expect(await gerendert.props.ansichtLaden("fuhrpark")).toBe(W);
    const e = W({ onZiel: () => {}, innen: { domaene: "fuhrpark" } });
    expect(e.type).toBe(Ansicht);
    expect(e.props.ablaufZiel("kraftstoff.ablauf.leitstandPruefung")).toBe("ablauf:kraftstoff.ablauf.leitstandPruefung");
    expect(e.props.ablaufZiel("gibt.es.nicht")).toBeNull();
    // clé AUS (moteur et Fuhrpark AN) : un élément du Fuhrpark s'ouvre, sa vue arrive telle quelle, sans ablaufZiel
    const ZU = (await import("../../lesen/innen/zuordnung.gen.json")).default;
    const id = Object.keys(ZU.elemente).find((k) => ZU.elemente[k].domaene === "fuhrpark");
    SK.schalterLeserSetzen(() => ({ [INNEN_MOTOR_SCHALTER]: "an", "planspiel:innen_fuhrpark_1218": "an" }));
    const w = [];
    const I = innenMotorBauen({ app: { _innenQ: {} }, profil: "chefin", heute: "2026-12-17", ansichtLaden: async () => Ansicht, wurzelBauen: () => { const x = { render: vi.fn(), unmount: vi.fn() }; w.push(x); return x; } });
    expect(I.oeffnen({}, id)).toBe(true);
    expect(await w[0].render.mock.calls.at(-1)[0].props.ansichtLaden("fuhrpark")).toBe(Ansicht);
  });
  it("ZEIT AUS : onKw → le curseur de la ville (PL.bauWoche, le lundi), puis la couche se relit au même niveau", async () => {
    const b = bauen();
    const { el } = await vue(b);
    const bauWoche = vi.fn();
    globalThis.window = { PL: { bauWoche } };
    const vorher = b.wurzeln[0].render.mock.calls.length;
    el.props.onKw("2026-W50");
    expect(bauWoche).toHaveBeenCalledWith("2026-12-07");
    expect(b.app._innenKw).toBe("2026-12-07");
    expect(b.wurzeln[0].render.mock.calls.length).toBe(vorher + 1);
    expect(b.wurzeln[0].render.mock.calls.at(-1)[0].props.stand).toBe(1);
    el.props.onKw("kein-kw");   // illisible : rien ne bouge
    expect(bauWoche).toHaveBeenCalledTimes(1);
  });
  it("ZEIT AN : onKw → seulement dans le Zeitregler (12 en arrière, 4 en avant), jamais « Jetzt » par surprise", async () => {
    const b = bauen({ zeit: { jetzt: true, art: "jetzt", kw: "KW 51", montag: "2026-12-14" } });
    const { el } = await vue(b);
    const bauWoche = vi.fn();
    globalThis.window = { PL: { bauWoche } };
    const vorher = b.wurzeln[0].render.mock.calls.length;
    el.props.onKw("2026-W49");
    expect(bauWoche).toHaveBeenCalledWith("2026-11-30");
    expect(b.wurzeln[0].render.mock.calls.length).toBe(vorher);   // le Zeitregler relit la couche (zeitHost.jsx), pas l'intérieur
    el.props.onKw("2026-W30");   // 21 semaines en arrière : hors du Zeitregler
    el.props.onKw("2027-W10");   // 12 en avant : hors du Zeitregler
    expect(bauWoche).toHaveBeenCalledTimes(1);
  });
});

// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · R10 (réécriture n°6, OUI M3 ji33) — « Zeiten bestreiten » : le Mitarbeiter conteste
//  une Ist saisie par un AUTRE (Sakra, Dispo). Ancienne tête m1/ba-13-t05-1112@edf999fc08, banc AJOUTÉ
//  t05-nachmeldung-reklamation.test.js : ses 5 rouges sur 726322de76 sont le bloc « T05 + ajout M1 », repris ici MOT POUR MOT.
//  La prod a T05 (Tag nachmelden / Reklamieren, clé zeit:nachmeldung_reklamation) ; il lui manque la contestation.
//  En plus de l'ancienne tête (règle REECRITURE) : la contestation passe sous la clé NEUVE zeit:ist_bestreiten_1121
//  (AUS = la prod octet pour octet) — Stunden ne lit l'auteur de l'Ist que sous elle, et la cloche en plus (glockeAuch)
//  n'est entendue par App.jsx (submit) que sous elle. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const sSetSpy = vi.fn(async () => true);
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sSet: (...a) => sSetSpy(...a) }));

const { TagBlatt } = await import("../../maDesign2/stunden/Stunden.jsx");
const { ReklamierenForm, MeineMeldungen } = await import("../ZeitMeldung.jsx");
const L = await import("../logic.js");
const antraegeLogic = await import("../../antraege/logic.js");
const einreichenZiel = await import("../../chat/einreichenZiel.js");
const { KRANK_AU_OHNE_NETZ_GLOCKE } = await import("../../../lib/files.js");
const { luAn, LU_SCHALTER } = await import("../../abwesenheit/luSchalter.js");

const CLE = "zeit:ist_bestreiten_1121";
beforeEach(() => { sSetSpy.mockClear(); _readFromFuerBank(null); });

// ---- répartiteur de hooks minimal de l'ancien banc (useState/useRef gardés d'un rendu à l'autre, effets ignorés) ----
const R = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function flach(Comp, props, st) {
  const slots = st.slots || (st.slots = []); let i = 0; const vorher = R.H;
  R.H = { useState: (init) => { const k = i++; if (!(k in slots)) slots[k] = typeof init === "function" ? init() : init; return [slots[k], (v) => { slots[k] = typeof v === "function" ? v(slots[k]) : v; }]; },
    useRef: (init) => { const k = i++; if (!(k in slots)) slots[k] = { current: init }; return slots[k]; },
    useEffect() {}, useMemo: (f) => f(), useCallback: (f) => f, useContext: (c) => c._currentValue };
  try { return Comp(props); } finally { R.H = vorher; }
}
function finde(el, pred) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const f = finde(x, pred); if (f) return f; } return null; }
  if (el.props && pred(el)) return el;
  return el.props ? finde(el.props.children, pred) : null;
}
const tid = (id) => (e) => e.props["data-testid"] === id;

// ---- MOT POUR MOT : le bloc « T05 + ajout M1 » de t05-nachmeldung-reklamation.test.js (edf999fc08) ----
describe("T05 + ajout M1 — le MA conteste une Ist saisie par un autre (Sakra, Dispo)", () => {
  const ist = (x) => ({ von: "07:00", bis: "15:30", ...x });
  it("fremdErfasst : la dernière main (quelle) tranche, puis la déclaration (meldung)", () => {
    expect(L.fremdErfasst(ist({ quelle: { wer: "Sakra Eins", kanal: "sakra" } }), "Test Eins")).toEqual({ wer: "Sakra Eins", kanal: "sakra" });
    expect(L.fremdErfasst(ist({ quelle: { wer: "test eins", kanal: "sakra" } }), "Test Eins")).toBeNull();
    expect(L.fremdErfasst(ist({ meldung: { wer: "Test Eins" } }), "Test Eins")).toBeNull();
    expect(L.fremdErfasst(ist({ meldung: { wer: "Sakra Eins" } }), "Test Eins")).toEqual({ wer: "Sakra Eins", kanal: null });
    // le Sakra a réécrit ce que le MA avait déclaré : la meldung du MA reste, la dernière main est le Sakra
    expect(L.fremdErfasst(ist({ meldung: { wer: "Test Eins" }, quelle: { wer: "Sakra Eins", kanal: "sakra" } }), "Test Eins")).toMatchObject({ wer: "Sakra Eins" });
    expect(L.fremdErfasst(ist({}), "Test Eins")).toBeNull();                         // auteur inconnu : rien à contester
    expect(L.fremdErfasst({ von: null, bis: null, quelle: { wer: "X", kanal: "sakra" } }, "Test Eins")).toBeNull();
  });
  const r = { id: "e8", e: { date: new Date(2026, 10, 3) }, d: "Di", n: "03", m: "11", j: 2026, site: "BS-2 · Ost", fn: "", plan: "07:00 – 15:30", planNet: 480, src: "ist", ist: "07:00 – 15:30", net: 480, korr: null, geplant: false };
  const fremd = { wer: "Sakra Eins", kanal: "sakra" };
  it("TagBlatt d'un mois OUVERT : « Zeiten bestreiten » et « Erfasst von » seulement si saisie par un autre, et sous EIN", () => {
    const html = (p) => renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, onClose: () => {}, onPlan: () => {}, ...p }));
    const ein = html({ onReklamieren: () => {}, fremd });
    expect(ein).toContain("Zeiten bestreiten"); expect(ein).toContain("Erfasst von"); expect(ein).toContain("Sakra Eins");
    expect(html({ onReklamieren: () => {}, fremd: null })).not.toContain("bestreiten");
    expect(html({ onReklamieren: null, fremd: null })).not.toContain("Erfasst von");   // AUS : Stunden ne passe ni l'un ni l'autre
    expect(html({ onReklamieren: () => {}, fremd, nurLesen: true })).not.toContain("bestreiten");
  });
  it("la contestation part au Lohn ET au Sakra (son compte MA), aucune écriture d'heure", async () => {
    const onMeldung = vi.fn(async () => {}); const st = {};
    const props = { r, datumIso: "2026-11-03", fremd, sakraMaId: "s7", onMeldung };
    let el = flach(ReklamierenForm, props, st);
    expect(renderToStaticMarkup(el)).toContain('data-testid="reklamieren-fremd"');
    finde(el, tid("reklamieren-motiv")).props.onChange({ target: { value: "Ich war bis 17:00 da, nicht 15:30" } });
    el = flach(ReklamierenForm, props, st);
    await finde(el, tid("reklamieren-senden")).props.onClick();
    const [typ, p] = onMeldung.mock.calls[0];
    expect(typ).toBe("reklamation");
    expect(p).toMatchObject({ art: "ist_bestreiten", erfasstVon: fremd, glockeAuch: ["ma:s7"], zaehltNicht: true });
    for (const k of ["ist", "von_neu", "net", "abrechnung"]) expect(p).not.toHaveProperty(k);
    expect(sSetSpy).not.toHaveBeenCalled();
  });
  it("saisie par la Dispo (ou Sakra sans compte connu) : la cloche va à l'Einsatzleitung ; forme bornée", () => {
    expect(L.bestreitenGlocken({ wer: "Dispo X", kanal: "einsatzleiter" }, null)).toEqual(["dispo:einsatzleiter"]);
    expect(L.bestreitenGlocken(fremd, null)).toEqual(["dispo:einsatzleiter"]);
    expect(L.bestreitenGlocken(fremd, "x; drop")).toEqual(["dispo:einsatzleiter"]);
    expect(L.bestreitenGlocken(null, "s7")).toEqual([]);
    const ohne = L.reklamationPayload({ datum: "2026-10-05", motiv: "Abgerechnet 6 h, waren 8 h" }, {});
    expect(ohne).not.toHaveProperty("art"); expect(ohne).not.toHaveProperty("glockeAuch");
  });
  it("« Meine Meldungen » nomme la contestation", () => {
    const html = renderToStaticMarkup(createElement(MeineMeldungen, { antraege: [{ id: "9", typ: "reklamation", art: "ist_bestreiten", name: "Test Eins", von: "2026-11-03", status: "eingereicht" }], name: "Test Eins" }));
    expect(html).toContain("Zeiten bestritten");
  });
});

// ---- LA CLÉ NEUVE (règle REECRITURE) ----
describe("R10 · clé zeit:ist_bestreiten_1121 — AUS = la prod", () => {
  const r = { id: "e8", e: { date: new Date(2026, 10, 3) }, src: "ist", geplant: false };
  const befund = { istFuer: () => ({ von: "07:00", bis: "15:30", quelle: { wer: "Sakra Eins", kanal: "sakra" } }) };
  it("son nom ; lue « an » seulement (témoin des cartes)", () => {
    expect(L.IST_BESTREITEN_SCHALTER).toBe(CLE); expect(antraegeLogic.ANTRAG_GLOCKE_AUCH_SCHALTER, "App.jsx lit la même clé (antraege/logic.js)").toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(L.istBestreitenAn(), JSON.stringify(k)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an" }); expect(L.istBestreitenAn()).toBe(true);
  });
  it("Stunden ne lit l'auteur de l'Ist que sous la clé (fremdFuerZeile) ; jamais pour une Schicht à venir", () => {
    expect(L.fremdFuerZeile(r, befund, "Test Eins")).toBeNull();
    _readFromFuerBank({ [CLE]: "ein" }); expect(L.fremdFuerZeile(r, befund, "Test Eins")).toBeNull();
    _readFromFuerBank({ [CLE]: "an" });
    expect(L.fremdFuerZeile(r, befund, "Test Eins")).toEqual({ wer: "Sakra Eins", kanal: "sakra" });
    expect(L.fremdFuerZeile({ ...r, geplant: true }, befund, "Test Eins")).toBeNull();
    expect(L.fremdFuerZeile(r, null, "Test Eins")).toBeNull();
    expect(L.fremdFuerZeile(r, befund, "Sakra Eins")).toBeNull();
  });
  it("Stunden passe fremdFuerZeile à TagBlatt et à la feuille (et rien d'autre ne lit l'auteur)", () => {
    const src = readFileSync(new URL("../../maDesign2/stunden/Stunden.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/fremd=\{meldungAn \? fremdFuerZeile\(offen, befund, name\) : null\}/);
    expect(src).not.toMatch(/\bfremdErfasst\(/);
  });
});

// ---- App.jsx (submit) : la cloche en plus, sous la clé seulement (rejeu du bloc, comme p005-02) ----
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
function glockenBlock() {
  const a = APP.indexOf('logEreignis({domaene:"antraege",aktion:"antrag_eingereicht"');
  const b = APP.indexOf('.catch(e=>console.warn("[antrag] Verlauf",e));', a);
  const c = APP.indexOf("if(auOhneNetz)return toast(KRANK_AU_OHNE_NETZ_TEXT", b);
  return APP.slice(b + '.catch(e=>console.warn("[antrag] Verlauf",e));'.length, c);
}
async function glocken(typ, payload = {}) {
  const gesendet = [];
  const notificationsRepository = { sende: async (n) => { gesendet.push(n); return n; }, sendeAlle: async (l) => { for (const n of l || []) gesendet.push(n); return l; } };
  const S = { ...antraegeLogic, ...einreichenZiel, typ, name: "Test Person", antragId: "r10-a1", payload: { von: "2026-11-03", ...payload },
    auOhneNetz: false, KRANK_AU_OHNE_NETZ_GLOCKE, notificationsRepository, luAn, LU_SCHALTER, dokOhneNetz: false, ANHANG_OHNE_NETZ_GLOCKE: "", glockenTag: (x) => x,   /* ma-audit-fix-1208 : le bloc lit aussi le jour lisible (CONFORT 2, clé AUS = le texte tel quel) et le mot « sans document » (G2) */ tt: (s) => s, console: { ...console, warn: () => {} } };
  await new Function("S", "with(S){" + glockenBlock() + "}")(S);
  await new Promise((res) => setTimeout(res, 0));
  return gesendet.map((n) => n.an).sort();
}
describe("R10 · App.jsx submit — la contestation sonne aussi chez qui a saisi, sous la clé seulement", () => {
  it("AUS : une reklamation qui porte glockeAuch sonne comme aujourd'hui (Lohn seul)", async () => {
    expect(await glocken("reklamation", { glockeAuch: ["ma:s7"] })).toEqual(await glocken("reklamation"));
    expect(await glocken("reklamation", { glockeAuch: ["ma:s7"] })).not.toContain("ma:s7");
  });
  it("AN : aussi le Sakra (ma:<id>) ou l'Einsatzleitung ; toute autre adresse refusée ; au plus deux ; les autres types inchangés", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(await glocken("reklamation", { glockeAuch: ["ma:s7"] })).toEqual(expect.arrayContaining(["dispo:lohn", "ma:s7"]));
    expect(await glocken("reklamation", { glockeAuch: ["dispo:einsatzleiter"] })).toContain("dispo:einsatzleiter");
    const fremd = await glocken("reklamation", { glockeAuch: ["dispo:chefin", "x; drop", "ma:a b"] });
    expect(fremd).toEqual(await glocken("reklamation"));
    expect((await glocken("reklamation", { glockeAuch: ["ma:a1", "ma:a2", "ma:a3"] })).filter((x) => x.startsWith("ma:"))).toEqual(["ma:a1", "ma:a2"]);
    expect(await glocken("nachmeldung", { glockeAuch: ["ma:s7"] })).toEqual(await glocken("nachmeldung"));
  });
});

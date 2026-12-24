// C2-BLOCKADEN (23.12.2026) — la carte « Warum geht es nicht weiter? ». Aucune base, aucun réseau. Données inventées.
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { STAU_SCHALTER, URSACHEN, stauZeilen, tagBerlin } from "../stau.js";
import WarumStau from "../WarumStau.jsx";

let karte;
beforeEach(() => { karte = { [STAU_SCHALTER]: "an" }; schalterLeserSetzen(() => karte); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });
const u = (id, anzahl, mehr = {}) => ({ id, anzahl, aelteste: "2026-12-10T23:30:00Z", ...mehr });
const antwort = (mehr = {}) => ({ stand: "2026-12-23T12:00:00Z", raeumt_selbst: true, ursachen: [], ereignisse: [], ohne_konto: [], ...mehr });
const bild = async (porten) => { const el = createElement(WarumStau, { porten }); zeichnen(el); await ruhe(); await ruhe(); return { r: zeichnen(el), neu: () => zeichnen(el) }; };

describe("stauZeilen", () => {
  it("illisible → null, jamais 0 ; un et plusieurs ; date de Berlin ; une cause inconnue se montre quand même", () => {
    for (const x of [null, {}, { ursachen: "x" }, { fehler: true }]) expect(stauZeilen(x)).toBe(null);
    const z = stauZeilen(antwort({ ursachen: [u("auftrag_doppelt", 1), u("auftrag_vorschlag", 94), u("neu", 3), u("fakt_alt", 0)] }));
    expect(z.map((x) => x.was)).toEqual(["Auftrag ist doppelt", "Vorschläge des Zwillings liegen seit über einer Woche", "Punkte gehen nicht weiter"]);
    expect(z[0].seit).toBe("11.12.2026"); expect(tagBerlin("kaputt")).toBe(null);
    expect(stauZeilen(antwort({ raeumt_selbst: false, ursachen: [u("auftrag_doppelt", 2)] }))[0].tun).toBe("Das Aufräumen ist ausgeschaltet");
  });
  it("chaque cause du serveur a ses mots, et chaque mot a sa cause", () => {
    const sql = fs.readFileSync("supabase/migrations/20261223142000_zwilling_stau_waechter_1223.sql", "utf8");
    for (const id of Object.keys(URSACHEN)) { expect(sql, id).toContain(`'${id}'`); expect(URSACHEN[id].folge && URSACHEN[id].tun, id).toBeTruthy(); }
    const imServer = [...sql.matchAll(/'((?:schritt|auftrag|fakt|ereignis|glocke)_[a-z_]+)'/g)].map((m) => m[1]).filter((x) => /_(ohne_person|ueberfaellig|wartet_ja|vorschlag|doppelt|fehler|liegt|alt|offen|konto_zu|kritisch)$/.test(x));
    expect([...new Set(imServer)].sort()).toEqual(Object.keys(URSACHEN).sort());
  });
});

describe("la carte", () => {
  it("clé AUS : rien n'est montré ni lu", async () => {
    karte = {}; const lesen = vi.fn(); const { r } = await bild({ lesen });
    expect(r.allesText().trim()).toBe(""); expect(lesen).not.toHaveBeenCalled();
  });
  it("refusé (pas la direction) ou migration éteinte : silence ; une panne se dit « Nicht gelesen »", async () => {
    for (const code of ["42501", "55000"]) { const { r } = await bild({ lesen: async () => ({ fehler: true, code }) }); expect(r.allesText()).not.toContain("Warum geht"); abbauen(); }
    for (const x of [{ fehler: true, code: "" }, null, {}]) { const { r } = await bild({ lesen: async () => x }); expect(r.allesText()).toContain("Nicht gelesen"); expect(r.allesText()).not.toContain("Alles geht weiter"); abbauen(); }
  });
  it("les causes dans l'ordre du serveur, cinq d'abord, avec la personne et le bouton", async () => {
    const { r } = await bild({ lesen: async () => antwort({ ursachen: [u("auftrag_vorschlag", 94, { profil: "chefin", wer: ["Person A"] }), u("schritt_ohne_person", 30), u("fakt_alt", 9), u("auftrag_fehler", 4), u("auftrag_doppelt", 3), u("ereignis_offen", 1)] }) });
    const t = r.allesText(); expect(r.finde((k) => k.props["data-ursache"]).map((k) => k.props["data-ursache"])).toEqual(["auftrag_vorschlag", "schritt_ohne_person", "fakt_alt", "auftrag_fehler", "auftrag_doppelt", "ereignis_offen"]);
    expect(t).toContain("(Person A)"); expect(t).toContain("1 weiterer Grund"); expect(t).toContain("23.12.2026");
    expect(r.finde((k) => k.tag === "a" && /mein_zwilling/.test(k.props.href || "")).length).toBeGreaterThan(0);
  });
  it("rien d'arrêté : « Alles geht weiter »", async () => { const { r } = await bild({ lesen: async () => antwort() }); expect(r.allesText()).toContain("Alles geht weiter"); });
  it("fermer un Ereignis : le serveur, puis relecture ; un refus se dit", async () => {
    let da = true; const lesen = vi.fn(async () => antwort({ ursachen: da ? [u("ereignis_offen", 1)] : [], ereignisse: da ? [{ id: "e1", titel: "Übung", seit: "2026-12-01T08:00:00Z" }] : [] }));
    const schliessen = vi.fn(async () => ({ fehler: true, code: "42501" })); const b = await bild({ lesen, schliessen });
    const druecken = async () => { const r = b.neu(); await r.finde((k) => k.tag === "button" && r.text(k) === "Schließen")[0].props.onClick(); await ruhe(); return b.neu().allesText(); };
    expect(await druecken()).toContain("Nicht geschlossen"); expect(lesen).toHaveBeenCalledTimes(1);
    schliessen.mockImplementation(async () => { da = false; return true; }); expect(await druecken()).toContain("Alles geht weiter"); expect(schliessen).toHaveBeenLastCalledWith("e1");
  });
});
it("règles de l'app : pas de select, pas de px", () => {
  for (const f of ["stau.js", "WarumStau.jsx"]) { const s = fs.readFileSync(`src/modules/zwillingRegler/stau/${f}`, "utf8").replace(/\/\/.*$/gm, ""); expect(/<select\b/.test(s)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(s)).toBe(false); }
});

// JUMEAU-3 · 24.12 (zwilling:ruhe_1224) : la question « Warum geht es nicht weiter? » et sa réponse « Alles geht weiter » se contredisaient.
describe("Ruhe : rien ne bloque → la réponse est le titre", () => {
  const leer = { lesen: async () => antwort() }, voll = { lesen: async () => antwort({ ursachen: [u("auftrag_doppelt", 2)] }) };
  it("clé éteinte : la carte d'hier (la question, puis « Alles geht weiter »)", async () => {
    const { r } = await bild(leer); expect(r.allesText()).toContain("Warum geht es nicht weiter?"); expect(r.allesText()).toContain("Alles geht weiter");
  });
  it("clé allumée, rien ne bloque : plus de question ; « Alles geht weiter », « Kein Punkt hängt fest. », le Stand reste", async () => {
    karte = { [STAU_SCHALTER]: "an", "zwilling:ruhe_1224": "an" }; const { r } = await bild(leer);
    const t = r.allesText(); expect(t).not.toContain("Warum geht es nicht weiter?"); expect(t).toContain("Alles geht weiter"); expect(t).toContain("Kein Punkt hängt fest."); expect(t).toContain("Stand 23.12.2026");
  });
  it("clé allumée, quelque chose bloque : la question reste, avec ses causes", async () => {
    karte = { [STAU_SCHALTER]: "an", "zwilling:ruhe_1224": "an" }; const { r } = await bild(voll);
    expect(r.allesText()).toContain("Warum geht es nicht weiter?"); expect(r.allesText()).toContain("Jeder Punkt zählt einmal."); expect(r.allesText()).not.toContain("Alles geht weiter");
  });
});

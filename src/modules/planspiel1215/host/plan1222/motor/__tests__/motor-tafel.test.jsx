//  PLANSPIEL 1222 · MOTOR — la planche rendue (sans navigateur) et les lectures. Les vrais clics : motor-chromium.test.js.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MotorTeile } from "../MotorTafel.jsx";
import { MOTOR_ORTE, motorOrt, motorOrtAn, PLAN_KONZEPT_SCHALTER } from "../ort.js";
import { PIEDS, piedFuer, piedsStadtOffen } from "../../../innenPied1221.js";
import * as PIED from "../../../pied1221/motorOrt.js";
import FICHE from "../../../../lesen/fiche.gen.json";
import { motorModell } from "../modell.js";
import { motorLesen, unfaelleAus } from "../lesen.js";
import { motorSpeicher } from "../speicher.js";
import { MOTOR_CSS } from "../stil.js";
import { probe, JETZT, KARTE } from "./_probe.js";
const ALLE = ["alarm", "durchgang", "stoerungen", "stufen", "organe", "anschluesse"];
const html = (q, { ort = "zw.tuerme", teile = ALLE, ...o } = {}) => renderToStaticMarkup(h(MotorTeile, { ort, teile, modell: motorModell(q, { jetzt: JETZT, profil: "chefin", ...o }) })).replace(/<style>[^]*?<\/style>/, "");

describe("la planche", () => {
  it("l'alarme est le premier bloc ; un autre profil n'en a aucun", () => {
    expect(html(probe())).toMatch(/^<div class="ps-motor"[^>]*><section class="pm-alarm" data-zustand="alarm" role="alert"/); expect(html(probe(), { profil: "lnb" })).not.toMatch(/pm-alarm|Muster Nord/);
  });
  it("rien lu : « nicht gelesen », aucun zéro", () => { const t = html({}); expect(t).toMatch(/Letzter Durchgang: nicht gelesen/); expect(t).not.toMatch(/\b0 (Störungen|Aktionen|Glocken|von)/); });
  it("ni <select>, ni px hors 1px, ni mot technique ; ", () => {
    const t = html(probe()); expect(t).not.toMatch(/<select|zwilling:|vernetzung:|undefined|NaN|\[object/); expect((MOTOR_CSS.match(/(\d*\.?\d+)px/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});

describe("dans la ville d'aujourd'hui", () => {
  const an = (...k) => ({ an: (x) => k.includes(x) });
  it("chaque lieu existe dans la ville ; un autre lieu : rien", () => {
    for (const o of [...Object.keys(MOTOR_ORTE), "g1", "g7", "bed.fahrt"]) { expect(FICHE.elemente[o], o).toBeTruthy(); expect(motorOrt(o).teile.length, o).toBeGreaterThan(0); }
    for (const o of ["prof.chefin", "bau.x", "bed.zustand", "g8", "", null, "constructor"]) expect(motorOrt(o), String(o)).toBe(null);
  });
  it("clé AUS, absente ou illisible : aucun pied ; AN : le bon lieu", () => {
    expect(motorOrtAn(() => undefined)).toBe(false); expect(motorOrtAn(() => { throw new Error("x"); })).toBe(false); expect(PIEDS).toContain(PIED);
    expect(piedFuer("org.sinne", an())).toBe(null); expect(piedFuer("org.sinne", an(PLAN_KONZEPT_SCHALTER))).toEqual({ pied: PIED, props: { ort: "org.sinne", teile: ["organ"] } });
    expect(PIED.dazu({ _profil: "chefin" }).profil).toBe("chefin");
  });
  it("chaque organe montre le sien ; une gare, ce qui la touche", () => {
    for (const o of Object.keys(MOTOR_ORTE).filter((x) => x.startsWith("org."))) { const t = html(probe(), { ort: o, teile: MOTOR_ORTE[o] }); expect(t, o).toMatch(/data-motor-teil="organ"/); expect(t, o).not.toMatch(/undefined|NaN|pm-alarm/); }
    expect(html(probe(), { ort: "g5", teile: ["platz"] })).toMatch(/LN prüfen/); expect(html(probe(), { ort: "bed.gleis", teile: ["sicht"] })).toMatch(/Was in Sicht ist/);
  });
  it("Störungen a déjà « Krise durchspielen » : les deux restent, le moteur d'abord ; un pied qui tombe laisse l'autre", async () => {
    const f = piedFuer("rk.stoerung", an(PLAN_KONZEPT_SCHALTER, "planspiel:konzept_krise_1221")); expect(f.pied).not.toBe(PIED); expect(f.pied.dazu({ _profil: "chefin", innen: {} }).dazuJe[0].profil).toBe("chefin");
    const A = { passt: () => ({ x: 1 }), an: () => true, laden: async () => (p) => `A${p.x}${p.y}`, dazu: () => ({ y: 2 }) }, B = { rang: -1, passt: () => ({}), an: () => true, laden: async () => () => "B" }, C = { ...B, rang: 0, laden: async () => { throw new Error("x"); } };
    const g = piedFuer("z", { pieds: [A, B, C] }), T = await g.pied.laden(); expect(renderToStaticMarkup(h(T, g.pied.dazu({})))).toBe("BA12"); expect(renderToStaticMarkup(h(T))).toBe("BA1undefined");
    expect(piedFuer("z", { pieds: [A] })).toEqual({ pied: A, props: { x: 1 } });
  });
  it("une seule lecture pour toutes les places ; un fait arrive sans relire ; tout s'arrête", async () => {
    let ruf = null; const stopp = vi.fn(), lesen = vi.fn(async () => probe()), sp = motorSpeicher({ uhr: () => JETZT, laden: async () => ({ motorLesen: lesen, motorHoeren: (f) => { ruf = f; return stopp; } }) }), f = vi.fn(); sp.abonnieren(f);
    const a = sp.halten({ profil: "chefin" }), b = sp.halten({ profil: "chefin" }); await vi.waitFor(() => expect(sp.stand()).not.toBe(null)); expect(lesen).toHaveBeenCalledTimes(1);
    ruf({ fakten: [] }); expect(sp.stand().stoerungen.da).toEqual([]); expect(f).toHaveBeenCalledTimes(2); expect(lesen).toHaveBeenCalledTimes(1); a(); expect(stopp).not.toHaveBeenCalled(); b(); expect(stopp).toHaveBeenCalledTimes(1);
  });
  it("un autre profil : l'état d'avant disparaît tout de suite, puis tout est relu", async () => {
    const lesen = vi.fn(async () => probe()), sp = motorSpeicher({ uhr: () => JETZT, laden: async () => ({ motorLesen: lesen, motorHoeren: () => () => {} }) }); const a = sp.halten({ profil: "chefin" }); await vi.waitFor(() => expect(sp.stand()).not.toBe(null)); a();
    const b = sp.halten({ profil: "lnb" }); expect(sp.stand()).toBe(null); await vi.waitFor(() => expect(sp.stand()).not.toBe(null)); expect(sp.stand().alarm.darf).toBe(false); b();
  });
});

describe("au-dessus de la ville, dès l'ouverture", () => {
  const kopf = async (q, profil = "chefin") => { const { MotorKopf } = await import("../MotorKopf.jsx"); const m = motorModell(q, { jetzt: JETZT, profil }); return renderToStaticMarkup(h(MotorKopf, { app: null, profil, speicher: { halten: () => () => {}, abonnieren: () => () => {}, stand: () => m } })); };
  it("la ville ouverte : seuls les pieds AN sont prévenus ; une erreur n'arrête pas les autres", () => {
    const f = vi.fn(), P = { an: (a) => a("k") === true, stadtOffen: f }, B = { an: () => true, stadtOffen: () => { throw new Error("x"); } }, stumm = vi.spyOn(console, "error").mockImplementation(() => {});
    piedsStadtOffen({ a: 1 }, "chefin", { an: () => false, pieds: [P] }); expect(f).not.toHaveBeenCalled(); piedsStadtOffen({ a: 1 }, "chefin", { an: () => true, pieds: [B, P] }); expect(f).toHaveBeenCalledWith({ a: 1 }, "chefin"); expect(stumm).toHaveBeenCalledTimes(1); stumm.mockRestore();
  });
  it("alarme : visible ; rien à signaler : rien ; pas lu : dit ; un autre profil : rien", async () => {
    expect(await kopf(probe())).toMatch(/data-motor-kopf="alarm"[^]*Arbeitsunfall/); expect(await kopf({ ...probe(), stand: { fakten: [] }, unfaelle: [] })).toBe("");
    expect(await kopf({})).toMatch(/data-motor-kopf="ungelesen"[^]*nicht vollständig gelesen/); expect(await kopf(probe(), "lnb")).toBe("");
  });
});

describe("les lectures", () => {
  const leser = () => Object.fromEntries(["leitung", "netzVerlauf", "autonomie", "auftraege", "stand", "unfaelle", "karte"].map((k) => [k, vi.fn(async () => ({ karte: KARTE, auftraege: [] })[k] || { ok: 1 })]));
  it("hors Leitung : ni moteur, ni niveaux, ni accidents demandés", async () => {
    const l = leser(); const r = await motorLesen({ profil: "einsatzleiter", leser: l, leitung: false }); for (const k of ["leitung", "netzVerlauf", "autonomie", "unfaelle"]) { expect(l[k]).not.toHaveBeenCalled(); expect(r[k]).toBe(null); } expect(r.auftraege).toEqual([]);
  });
  it("une lecture qui tombe ou refuse vaut null ; ce que la ville a lu est repris", async () => {
    const l = leser(); l.leitung = vi.fn(async () => { throw new Error("x"); }); l.stand = vi.fn(async () => ({ fehler: true })); const v = { aktionen: [] };
    const r = await motorLesen({ profil: "chefin", leser: l, leitung: true, schon: { netzVerlauf: v } }); expect(r.leitung).toBe(null); expect(r.stand).toBe(null); expect(r.netzVerlauf).toBe(v); expect(l.netzVerlauf).not.toHaveBeenCalled();
  });
  it("vide sans la table du journal : pas lu, jamais « Kein Alarm »", () => {
    expect(unfaelleAus([], { sicher: false })).toBe(null); expect(unfaelleAus([])).toEqual([]);
    expect(motorModell({ ...probe(), stand: { fakten: [] }, unfaelle: null }, { jetzt: JETZT, profil: "chefin" }).alarm).toMatchObject({ zustand: "ungelesen", satz: "Alarmkanal nicht vollständig gelesen: Arbeitsunfälle." });
  });
  it("accidents : id, heure, Baustelle seulement ; lecture incomplète et vide = null", () => {
    const e = { id: "e", aktion: "arbeitsunfall_gemeldet", ts: "2026-12-22T08:00:00Z", akteur: "GEHEIM", ref: { arbeitsunfallId: "u1" } }; const r = unfaelleAus([e, e]); expect(r).toHaveLength(1); expect(JSON.stringify(r)).not.toMatch(/GEHEIM/); expect(unfaelleAus(Object.assign([], { unvollstaendig: true }))).toBe(null);
  });
});

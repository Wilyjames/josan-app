// ============================================================
//  Planspiel 1215 · H2 — banc du geste « Ziel der Stunden » (soll.js). Données inventées.
//  La porte existante (leitstandPorten) est remplacée par un espion : on prouve que la Probe n'écrit rien et que « Ja »
//  appelle sollSetzen avec les arguments exacts des écrans d'aujourd'hui (Leitstand, Einstellen, GliederPremium).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const { P, LOG } = vi.hoisted(() => ({ P: { sollSetzen: vi.fn(async () => ({ ok: true })) }, LOG: vi.fn() }));
vi.mock("../../../zwillingRegler/leitstand/laden.js", () => ({
  leitstandPorten: vi.fn(() => P),
  refusText: (r) => `refus ${r && r.code}`,
}));
vi.mock("../../../../lib/verlauf.js", () => ({ logEreignis: LOG, verlaufAkteur: () => ({ name: "erfunden", drole: "chefin" }) }));

import { leitstandPorten } from "../../../zwillingRegler/leitstand/laden.js";
import * as soll from "../soll.js";

const RECHTE = { sollRegeln: true };
beforeEach(() => { P.sollSetzen.mockClear(); leitstandPorten.mockClear(); LOG.mockClear(); });

describe("soll · darf", () => {
  it("Administrator und Geschäftsführung mit Recht : ja", () => {
    expect(soll.darf("chefin", RECHTE)).toBe(true);
    expect(soll.darf("master", RECHTE)).toBe(true);
  });
  it("jedes andere Profil : nur lesen, auch mit Recht", () => {
    for (const p of ["teamleiter", "einsatzleiter", "lohn", "verwaltung", "qm", "projektmanager", "", null, undefined]) expect(soll.darf(p, RECHTE)).toBe(false);
  });
  it("Leitung ohne das Recht des Servers : nur lesen", () => {
    expect(soll.darf("chefin", { sollRegeln: false })).toBe(false);
    expect(soll.darf("master", {})).toBe(false);
    expect(soll.darf("chefin", null)).toBe(false);
    expect(soll.darf("chefin", { sollRegeln: "true" })).toBe(false);
  });
});

describe("soll · probe schreibt nichts", () => {
  it("ein Glied ersetzen : Wirkung berechnet, keine Porte, kein Verlauf", () => {
    const r = soll.probe({ ziel: "glied:3", geste: "ersetzen", wert: 0.8 }, { soll: [] });
    expect(r.ok).toBe(true);
    expect(r.geschrieben).toBe(false);
    expect(r.glieder).toEqual([{ nr: 3, vorher: 0.97, nachher: 0.8, gedeckelt: null }]);
    expect(r.satz).toMatch(/^Probe · nichts wird gespeichert/);
    expect(leitstandPorten).not.toHaveBeenCalled();
    expect(P.sollSetzen).not.toHaveBeenCalled();
    expect(LOG).not.toHaveBeenCalled();
  });
  it("zurücksetzen : der abgeleitete Wert kommt wieder", () => {
    const r = soll.probe({ ziel: "glied:4", geste: "zuruecksetzen" }, { soll: [{ ziel: "glied:4", wert: 0.5, einheit: "anteil", art: "ersetzt" }] });
    expect(r.glieder).toEqual([{ nr: 4, vorher: 0.5, nachher: 0.97, gedeckelt: null }]);
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
  it("Glied 6 geht (Chef, 25.12.), Glied 1 und ungültige Werte : abgelehnt, nichts berechnet", () => {
    expect(soll.probe({ ziel: "glied:6", geste: "ersetzen", wert: 0.9 }).ok).toBe(true);
    expect(soll.probe({ ziel: "glied:1", geste: "ersetzen", wert: 0.9 }).nein).toMatch(/Vertrag/);
    expect(soll.probe({ ziel: "glied:3", geste: "ersetzen", wert: 0 }).ok).toBe(false);
    expect(soll.probe({ ziel: "glied:3", geste: "ersetzen", wert: 1.2 }).ok).toBe(false);
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
});

describe("soll · ja ruft den bestehenden Geste", () => {
  it("ersetzen : dieselben Argumente wie Einstellen.jsx / Leitstand.jsx", async () => {
    const r = await soll.ja({ ziel: "glied:3", geste: "ersetzen", wert: 0.8, abgeleitet: { wert: 0.97, quelle: "start", label: "x" } }, { profil: "chefin", rechte: RECHTE });
    expect(r).toEqual({ ok: true });
    expect(leitstandPorten).toHaveBeenCalledTimes(1);
    expect(P.sollSetzen).toHaveBeenCalledTimes(1);
    expect(P.sollSetzen).toHaveBeenCalledWith({ ziel: "glied:3", geste: "ersetzen", wert: 0.8, einheit: "anteil", abgeleitet: { wert: 0.97, quelle: "start" } });
  });
  it("Gesamt-Ziel : dieselben Argumente wie GliederPremium (GesamtKarte)", async () => {
    await soll.ja({ ziel: "gesamt", geste: "ersetzen", wert: 0.9, abgeleitet: null }, { profil: "master", rechte: RECHTE });
    expect(P.sollSetzen).toHaveBeenCalledWith({ ziel: "gesamt", geste: "ersetzen", wert: 0.9, einheit: "anteil", abgeleitet: null });
  });
  it("zurücksetzen : wert null, einheit null (Leitstand.jsx)", async () => {
    await soll.ja({ ziel: "glied:5", geste: "zuruecksetzen", wert: 0.4, abgeleitet: { wert: 0.95, quelle: "leitung" } }, { profil: "chefin", rechte: RECHTE });
    expect(P.sollSetzen).toHaveBeenCalledWith({ ziel: "glied:5", geste: "zuruecksetzen", wert: null, einheit: null, abgeleitet: { wert: 0.95, quelle: "leitung" } });
  });
  it("eigene Porten (wie porten || leitstandPorten())", async () => {
    const eigen = { sollSetzen: vi.fn(async () => ({ ok: 1 })) };
    await soll.ja({ ziel: "glied:2", geste: "bestaetigen", wert: 1 }, { profil: "chefin", rechte: RECHTE, porten: eigen });
    expect(eigen.sollSetzen).toHaveBeenCalledWith({ ziel: "glied:2", geste: "bestaetigen", wert: 1, einheit: "anteil", abgeleitet: null });
    expect(leitstandPorten).not.toHaveBeenCalled();
  });
  it("ohne Recht : kein Aufruf, Antwort 42501", async () => {
    const r = await soll.ja({ ziel: "glied:3", geste: "ersetzen", wert: 0.8 }, { profil: "teamleiter", rechte: RECHTE });
    expect(r).toMatchObject({ fehler: true, code: "42501", lokal: true });
    expect(await soll.ja({ ziel: "glied:3", geste: "ersetzen", wert: 0.8 }, { profil: "chefin", rechte: { sollRegeln: false } })).toMatchObject({ code: "42501" });
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
  it("Refus des Servers : der Text des heutigen Bildschirms", () => {
    expect(soll.neinText({ fehler: true, code: "23514" })).toBe("refus 23514");
  });
});

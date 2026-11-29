// M3 c3ox (29.11) · relevé #13 — MATERIAL-POSTFACH : le jour d'une « Rückgabe prüfen » est le JOUR DE BERLIN de
// `r.createdAt` (hier : les 10 premiers caractères, le jour UTC — la veille entre 00:00 et 01:00, 02:00 l'été).
// Les autres sources (Engpass `dateIso`, Miete `rueckgabeGeplant` / `rueckgabeIst`) sont des JOURS : inchangés.
// ROUGE sur 3cfd9a20df, VERT avec le correctif.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { materialPostfach } from "../materialPostfach.js";

const rg = (id, createdAt) => ({ id, status: "pruefung", name: "Bohrhammer", menge: 1, maName: "Lager-Test", createdAt });
const datumVon = (createdAt) => materialPostfach({ mat: { rueckgaben: [rg("r1", createdAt)] } }).eintraege[0].datum;

describe("Material-Postfach · Rückgabe prüfen · le jour de Berlin du dépôt", () => {
  it("hiver : 00:30 à Berlin (23:30Z la veille) → le jour de Berlin", () => {
    expect(datumVon("2026-12-01T23:30:00Z")).toBe("2026-12-02");
    expect(datumVon("2026-12-01T23:30:00.000+00:00")).toBe("2026-12-02");
  });
  it("été : 01:30 à Berlin (23:30Z la veille) → le jour de Berlin", () => {
    expect(datumVon("2026-07-14T23:30:00Z")).toBe("2026-07-15");
  });
  it("bascule du 25.10.2026 : 00:30 CEST le 25 et 00:30 CET le 26", () => {
    expect(datumVon("2026-10-24T22:30:00Z")).toBe("2026-10-25");
    expect(datumVon("2026-10-25T23:30:00Z")).toBe("2026-10-26");
    expect(datumVon("2026-10-25T12:00:00Z")).toBe("2026-10-25");
  });
  it("un instant sans fuseau se lit en UTC", () => {
    expect(datumVon("2026-12-01T23:30:00")).toBe("2026-12-02");
    expect(datumVon("2026-12-01T10:00:00")).toBe("2026-12-01");
  });
  it("un jour seul reste ce jour (Rückgabe, Engpass, Miete)", () => {
    expect(datumVon("2026-11-20")).toBe("2026-11-20");
    const pf = materialPostfach({ mat: {}, engpass: [{ artikelId: "a1", name: "Kabel", baustelle: "B1", dateIso: "2026-11-20", fehlt: 2 }] });
    expect(pf.eintraege[0].datum).toBe("2026-11-20");
  });
  it("un illisible donne null et se range en dernier", () => {
    expect(datumVon("kaputt")).toBe(null);
    expect(datumVon("")).toBe(null);
    expect(datumVon(undefined)).toBe(null);
    const pf = materialPostfach({ mat: { rueckgaben: [rg("a", "kaputt"), rg("b", "2026-12-01T23:30:00Z")] } });
    expect(pf.eintraege.map((x) => x.id)).toEqual(["rg:b", "rg:a"]);
  });
  it("tri : la Rückgabe du 02.12 à 00:30 passe APRÈS celle du 01.12 au soir", () => {
    const pf = materialPostfach({ mat: { rueckgaben: [rg("a", "2026-12-01T23:30:00Z"), rg("b", "2026-12-01T20:00:00Z")] } });
    expect(pf.eintraege.map((x) => [x.id, x.datum])).toEqual([["rg:b", "2026-12-01"], ["rg:a", "2026-12-02"]]);
  });
});

describe("Material-Postfach · le libellé affiché « 📅 JJ.MM.AA »", () => {
  afterEach(() => { vi.doUnmock("react"); vi.useRealTimers(); vi.resetModules(); });
  it("une Rückgabe déposée le 02.12 à 00:30 (Berlin) s'affiche « 📅 02.12.26 »", async () => {
    vi.resetModules();
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-02T08:00:00Z"));
    // La liste est repliée au montage (useState(false)) : on la monte DÉPLIÉE, rien d'autre ne change.
    vi.doMock("react", async (orig) => { const R = await orig(); return { ...R, default: R, useState: (v) => R.useState(v === false ? true : v) }; });
    const MaterialPostfach = (await import("../components/MaterialPostfach.jsx")).default;
    const html = renderToStaticMarkup(h(MaterialPostfach, { mat: { rueckgaben: [rg("r1", "2026-12-01T23:30:00Z")] }, drole: "admin" }));
    expect(html).toContain("material.postfach-eintrag");
    expect(html).toContain("📅 02.12.26");
    expect(html).not.toContain("📅 01.12.26");
  });
});

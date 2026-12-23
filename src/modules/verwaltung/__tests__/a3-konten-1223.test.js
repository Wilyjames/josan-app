// A3-PERSONAL · 23.12.2026, lot 3 — comptes d'accès, Tausch, Resturlaub (inventaire/A3-PERSONAL.md). Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { kontenMitStand, kontoFristText, passwortUnsicher, EINLADUNG_FRIST_TEXT } from "../einladung.js";
import { tauschPruefen, genehmigenFehler } from "../../antraege/tauschPruefung1213.js";
import { resturlaubJeName } from "../../abwesenheit/resturlaub.js";

describe("Zugänge : Stand nicht gelesen", () => {
  it("statusUnbekannt des Servers bleibt an jedem Konto ; sonst unverändert", () => {
    expect(kontenMitStand({ profiles: [{ id: "a", confirmed: false }], statusUnbekannt: true })).toEqual([{ id: "a", confirmed: false, statusUnbekannt: true }]);
    const z = { id: "a", confirmed: false }; expect(kontenMitStand({ profiles: [z] })[0]).toBe(z); expect(kontenMitStand(null)).toEqual([]);
  });
  it("beide Schirme fragen den Stand vor « aktiv » und « eingeladen »", () => {
    const S = fs.readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8"), A = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(S.indexOf('if(a.statusUnbekannt)return{st:"unbekannt"')).toBeGreaterThan(0);
    expect(S.indexOf('if(a.statusUnbekannt)return{st:"unbekannt"')).toBeLessThan(S.indexOf('if(a.confirmed)return{st:"aktiv"'));
    expect(A).toContain('p.statusUnbekannt?tt("Stand nicht gelesen"):p.confirmed?');
    for (const q of [S, A]) expect(q).toContain("kontenMerken(kontenSchl,kontenMitStand(d))");
  });
  it("die Frist nennt die Geste ; ein neues Passwort ohne Antwort wird gezeigt", async () => {
    expect(kontoFristText("invite")).toBe(EINLADUNG_FRIST_TEXT);
    for (const a of ["resetPassword", "setActive", "delete"]) expect(kontoFristText(a)).not.toMatch(/Einladung/);
    let f; await passwortUnsicher({ frage: async (o) => { f = o; return true; }, tt: (x) => x, email: "x@probe.test", temp: "Abc-1" });
    expect(f.geheimnis.wert).toBe("Abc-1");
  });
});

describe("Tausch : der Kollege ist an dem Tag abwesend", () => {
  const SD = { mitarbeiter: [{ id: "k", name: "Ina Beispiel", funktionen: ["300 SAS"] }, { id: "k2", name: "Ina Beispiel", funktionen: [] }] };
  const p = (abwesenheiten) => tauschPruefen({ antrag: { zielMitarbeiterId: "k" }, schicht: { gefunden: true, funktion: "300 SAS", datum: "2026-12-16", baustelle: "Probe" }, stammdaten: SD, qualis: [], abwesenheiten });
  const U = { typ: "krank", name: "Ina Beispiel", maId: "k", von: "2026-12-15", bis: "2026-12-17", status: "genehmigt", grund: "GEHEIM" };
  it("nicht mehr grün, ohne den Grund zu nennen ; entschieden wird weiter vom Büro", () => {
    expect(p([U]).stufe).toBe("abwesend"); expect(p([U]).ok).toBe(false); expect(genehmigenFehler(p([U]))).toBeNull();
    expect(JSON.stringify(p([U]))).not.toMatch(/GEHEIM|krank/i);
  });
  it("anderer Tag, abgelehnt oder Gleichnamige : grün ; nicht gelesen : nicht prüfbar ; nicht gefragt : wie gestern", () => {
    for (const x of [{ ...U, bis: "2026-12-15" }, { ...U, status: "abgelehnt" }, { ...U, maId: "k2" }]) expect(p([x]).stufe).toBe("ok");
    expect(p(null).stufe).toBe("nicht_pruefbar"); expect(p(undefined).stufe).toBe("ok");
  });
});

describe("Resturlaub in der Abwesenheitsliste", () => {
  it("zwei Personen mit demselben Namen : kein Saldo statt des Saldos der anderen", () => {
    const now = new Date("2026-12-23T10:00:00"); const konto = (g) => ({ jahr: 2026, anspruch: 24, genommen: g, uebertrag: 0 });
    const r = (ma) => resturlaubJeName({ mitarbeiter: ma, urlaubKonto: { a: konto(4), b: konto(10) }, now }).get("Alba Beispiel");
    expect(r([{ id: "a", name: "Alba Beispiel" }]).wert).toBe(20);
    expect(r([{ id: "a", name: "Alba Beispiel" }, { id: "b", name: "Alba Beispiel" }]).unbekannt).toBe(true);
  });
});

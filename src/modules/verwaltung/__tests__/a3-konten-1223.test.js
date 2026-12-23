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
  const p = (abwesenheiten) => tauschPruefen({ antrag: { zielMitarbeiterId: "k" }, schicht: { gefunden: true, funktion: "300 SAS", datum: "2026-12-16", baustelle: "Probe" }, stammdaten: SD, qualis: [], dokumente: { dokumentTypen: [], maDokumente: [] }, abwesenheiten });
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

describe("Excel ein zweites Mal einlesen", () => {
  it("in der App angelegte Person : keine zweite Karteikarte ; Gleichnamige und Neue wie bisher", async () => {
    const { stammdatenZusammenfuehren } = await import("../../../lib/excel.js");
    const alt = { mitarbeiter: [{ id: "u-7f", name: "Alba Beispiel", tel: "1", email: "alba@probe.test" }] };
    const r = stammdatenZusammenfuehren(alt, { mitarbeiter: [{ id: "alba-beispiel", name: "Alba  Beispiel", tel: "2", start: "" }, { id: "neu", name: "Neu Hier" }] }, {});
    expect(r.mitarbeiter.map((m) => m.id)).toEqual(["u-7f", "neu"]);
    expect(r.mitarbeiter[0]).toMatchObject({ tel: "2", email: "alba@probe.test" });
    const zwei = stammdatenZusammenfuehren({ mitarbeiter: [{ id: "a", name: "Alba" }, { id: "b", name: "Alba" }] }, { mitarbeiter: [{ id: "alba", name: "Alba" }] }, {});
    expect(zwei.mitarbeiter).toHaveLength(3);
  });
});

describe("Ausgeschiedene zählen in den Listen nicht mehr mit", () => {
  it("nicht planbar und läuft ab : nach dem Austritt weg, am Austrittstag noch da", async () => {
    const { nichtPlanbar, laeuftAbListe } = await import("../logic.js");
    const now = new Date("2026-12-23T10:00:00"); const typen = [{ id: "t", name: "Schein", kategorie: "schein", warnungTage: [30], voraussetzungFuerFunktionen: ["100 SI"] }];
    const n = (ma) => { const M = [{ id: "a", name: "Alba", funktionen: ["100 SI"], ...ma }]; const D = [{ id: "d", mitarbeiterId: "a", typId: "t", ablaufAm: "2026-12-01", createdAt: "2026-01-01", pruefung: { status: "geprueft" } }];
      return [nichtPlanbar(M, D, typen, {}, now).length, laeuftAbListe(D, typen, M, now).length]; };
    expect(n({})).toEqual([1, 1]); expect(n({ austritt: "2026-12-23" })).toEqual([1, 1]);
    expect(n({ austritt: "2026-12-22" })).toEqual([0, 0]); expect(n({ aktiv: false })).toEqual([0, 0]);
  });
});

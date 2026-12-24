// S6-PLANEN lot 2 — à qui est le vide, et la demande qui le comble. Données inventées.
import { befundKarte } from "../../../zeitbefund/leser.js";
import { describe, it, expect } from "vitest";
import { unklarGruppen, istLuecken } from "../luecken.js";
import { bittenBauen, bittenSenden, fristVorschlag, schichtVorbei } from "../../gemeinsam/bitte.js";

const JETZT = Date.parse("2026-12-23T12:00:00+01:00");
const tag = (d) => new Date(2026, 11, d);
const e = (id, name, d, von = "08:00", bis = "16:00", mehr = {}) => ({ id, name, date: tag(d), von, bis, baustelle: "Musterstadt Nord", ...mehr });

describe("nicht beurteilbar, groupé", () => {
  it("par donnée manquante, chaque personne et chaque chantier une fois", () => {
    const g = unklarGruppen([{ name: "Adel Muster", start: "", addr: "Weg 1", baustelle: "Nord" }, { name: "Adel Muster", start: "", addr: "", baustelle: "Süd" }, { name: "Ion Muster", start: "Heim 2", addr: "", baustelle: "Süd" }]);
    expect(g.map((x) => [x.key, x.wer, x.faelle, x.namen, x.orte])).toEqual([
      ["wohnort", "Verwaltung", 2, ["Adel Muster"], ["Nord", "Süd"]], ["baustelle", "Einsatzleitung", 2, ["Adel Muster", "Ion Muster"], ["Süd"]]]);
    expect(unklarGruppen([])).toEqual([]);
  });
});
describe("Plan / Ist : à qui est le vide", () => {
  it("terminée sans Ist : à demander ; pas encore finie : jamais ; mesurée : comptée", () => {
    const l = istLuecken({ einsaetze: [e("a", "Adel Muster", 21), e("b", "Adel Muster", 22), e("c", "Ion Muster", 21), e("d", "Ion Muster", 23), e("n", "Ion Muster", 22, "22:00", "06:00"), e("x", "Malik Beispiel", 21, "", "")],
      ist: { c: { von: "08:00", bis: "15:00" } }, maIdVon: (n) => (n === "Adel Muster" ? "ma1" : null), jetztMs: JETZT });
    expect(l).toMatchObject({ gelesen: true, gemessen: 1, kommt: 1, ohneUhr: 1, fehlt: 3 });
    expect(l.personen.map((p) => [p.name, p.maId, p.schichten.length])).toEqual([["Adel Muster", "ma1", 2], ["Ion Muster", null, 1]]);
  });
  // `montag` = minuit du lundi à l'heure de l'appareil, comme la semaine le porte (le banc tourne en UTC et à Berlin)
  it("A6 · weekEinsaetze ne porte pas de date : le lundi la donne ; storniert, malade ou absent ne doit pas d'heures", () => {
    const w = (id, name, tag, o = {}) => ({ id, name, tag, von: "08:00", bis: "15:00", baustelle: "Nord", ...o }), montag = new Date(2026, 11, 21).toISOString();
    const alle = [w("a", "Adel Muster", 0), w("s", "Adel Muster", 1, { status: "Storniert" }), w("k", "Dario Muster", 1), w("n", "Ion Muster", 1)];
    expect(istLuecken({ einsaetze: alle, ist: {}, jetztMs: JETZT }).ohneUhr).toBe(3);                       // hier : « ohne lesbare Uhrzeit », et « alles da » à l'écran
    const l = istLuecken({ einsaetze: alle, ist: {}, jetztMs: JETZT, montag, befund: befundKarte({ ist: {}, antraege: [{ id: "x", typ: "krank", name: "Dario Muster", von: "2026-12-22", bis: "2026-12-26", status: "genehmigt" }], durchfuehrung: {}, anwesen: { n: { st: "abwesend", grund: "krank" } } }) });
    expect(l.ohneUhr).toBe(0); expect(l.personen.map((p) => [p.name, p.schichten[0].datum])).toEqual([["Adel Muster", "2026-12-21"]]);
  });
  it("Ist non lus : jamais « tout manque »", () => expect(istLuecken({ einsaetze: [e("a", "Adel Muster", 21)], ist: null, jetztMs: JETZT })).toMatchObject({ gelesen: false, fehlt: 0 }));
  it("une nuit finit le lendemain, à l'heure de Berlin", () => {
    expect(schichtVorbei("2026-12-22", "22:00", "06:00", Date.parse("2026-12-23T05:59:00+01:00"))).toBe(false);
    expect(schichtVorbei("2026-12-22", "22:00", "06:00", Date.parse("2026-12-23T06:00:00+01:00"))).toBe(true);
    expect(schichtVorbei("2026-12-22", "", "", JETZT)).toBeNull();
  });
});
describe("la demande", () => {
  const personen = [{ maId: "ma1", name: "Adel Muster", schichten: [{ datum: "2026-12-22", baustelle: "Süd" }, { datum: "2026-12-21", baustelle: "Nord" }] }, { maId: null, name: "Ohne Akte", schichten: [] }];
  it("une par personne, ses Schichten seulement, délai demain 18 h, id stable le même jour", () => {
    const r = bittenBauen({ art: "ist", personen, jetztMs: JETZT });
    expect(r.frist).toEqual({ iso: "2026-12-24T17:00:00.000Z", text: "24.12.2026, 18:00 Uhr" });
    expect(r.ohneAkte).toEqual(["Ohne Akte"]);
    expect(r.bitten).toEqual([{ name: "Adel Muster", id: "josan-ist-20261223-20261221-ma1", typ: "erinnerung", frist: "2026-12-24T17:00:00.000Z", an: ["ma:ma1"], details: { text: "Bitte trage deine Arbeitszeiten ein:\n21.12.2026 · Nord\n22.12.2026 · Süd" } }]);
    expect(r.bitten[0].id).toMatch(/^[A-Za-z0-9._:-]{1,80}$/);
    expect(bittenBauen({ art: "ist", personen, jetztMs: JETZT + 3600000 }).bitten[0].id).toBe(r.bitten[0].id);
  });
  it("l'heure d'été : 18 h reste 18 h", () => expect(fristVorschlag(Date.parse("2026-07-01T23:30:00+02:00")).iso).toBe("2026-07-02T16:00:00.000Z"));
  it("compte rendu exact : envoyé, déjà demandé, sans accès, refusé ; un échec n'arrête pas les autres", async () => {
    const b = ["A", "B", "C", "D", "E"].map((name) => ({ name, id: name })), antwort = { A: { neu: true, ohne_konto: [] }, B: { neu: false, ohne_konto: [] }, C: { neu: true, ohne_konto: ["ma:3"] } };
    const r = await bittenSenden(b, async (a) => { expect(a.name).toBeUndefined(); if (a.id === "D") throw new Error("Kein Empfänger mit Konto"); if (a.id === "E") throw new Error("Keine Berechtigung"); return antwort[a.id]; });
    expect(r).toEqual({ gesendet: ["A"], schon: ["B"], ohneKonto: ["C", "D"], fehler: [{ name: "E", text: "Keine Berechtigung" }], unklar: [] });
  });
});

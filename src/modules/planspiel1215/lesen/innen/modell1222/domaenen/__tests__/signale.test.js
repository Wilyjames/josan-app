import { describe, it, expect } from "vitest";
import { modell, faelligAm } from "../signale.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";

const M = (id, typ, created_at, mehr = {}) => ({ id, typ, an: "dispo:einsatzleiter", created_at, gelesen_am: null, bestaetigt_am: null, ...mehr });
describe("Signale : was braucht heute eine Hand?", () => {
  it("source absente", () => leer(modell, ["Signale"]));
  it("l'échéance : jours ouvrés, jours fériés, heures ; minuit de Berlin", () => {
    expect(faelligAm("2026-12-18T10:00:00Z", { wt: 1 })).toBe("2026-12-21");
    expect(faelligAm("2026-12-24T10:00:00Z", { wt: 1 }, ["2026-12-25"])).toBe("2026-12-28");
    expect(faelligAm("2026-12-21T21:30:00Z", { std: 4 })).toBe("2026-12-22");
    expect(faelligAm("2026-12-21T21:30:00Z", null)).toBe(null);
  });
  it("la vraie file, par urgence ; le doublon compte, le texte ne sort pas, la paie n'existe pas, l'absence est comptée", () => {
    const m = vertrag(modell(ein({ meldungen: [
      M("1", "abwesenheit_konflikt", "2026-12-20T08:00:00Z"), M("2", "tausch_offen", "2026-12-15T08:00:00Z", { ziel: { view: "antr", maId: "m1" }, titel: "GEHEIM" }), M("3", "tausch_offen", "2026-12-16T08:00:00Z", { ziel: { view: "antr", maId: "m1" } }),
      M("4", "ist_abweichung", "2026-12-21T08:00:00Z", { ziel: { view: "plan", baustelleKey: "b1" }, gelesen_am: "x" }), M("5", "ln_fehlt", "2026-12-22T08:00:00Z", { an: "dispo:lnb" }), M("6", "fz_panne", "2026-12-01T08:00:00Z", { bestaetigt_am: "x" }),
      M("7", "lohn_fertig", "2026-12-01T08:00:00Z"), M("8", "gibt_es_nicht", "2026-12-01T08:00:00Z")] })));
    expect(m.objekte.map((o) => o.id)).toEqual(["signal:8", "signal:abwesenheit", "signal:5", "signal:4", "signal:2"]);
    expect(von(m, "signal:2")).toMatchObject({ name: "Schichttausch offen – Anna Muster", stufe: "ueberfaellig", zustand: "blockiert", verantwortlich: "Einsatzleitung", frist: "16.12.2026", links: ["mitarbeiter:m1"] });
    expect(von(m, "signal:2").grund).toBe("Seit 6 Tagen überfällig · 2 Meldungen dazu");
    expect(gesten(von(m, "signal:2"))).toEqual(["Antrag öffnen"]);
    expect(von(m, "signal:4")).toMatchObject({ stufe: "heute", name: "Ist weicht vom Plan ab – Probebaustelle Nord", links: ["baustelle:b1"] });
    expect(von(m, "signal:abwesenheit")).toMatchObject({ grund: "1 Meldung wartet", links: [] });
    expect(JSON.stringify(m)).not.toMatch(/GEHEIM|lohn/i);
  });
});

describe("la cloche et la maison comptent pareil", () => {
  it("un message que le plan des signaux ne connaît pas est là, sans délai ; la paie n'y est pas", () => {
    const m = modell({ profil: "chefin", heute: "2026-12-23", rechte: ["plan"], gelesen: { meldungen: [
      { id: "hinweis:0_0", typ: "baustellen_hinweis", titel: "Baustellen-Hinweis", created_at: null, ziel: { view: "plan" } }, { id: "x", typ: "sonstiges_neu", titel: "Lohn geändert", created_at: null }] } });
    expect(m.objekte.map((o) => [o.id, o.name, o.stufe])).toEqual([["signal:hinweis:0_0", "Baustellen-Hinweis", "ohne_frist"]]);
  });
  it("lu = réglé pour « wichtig » et « info », l'accusé pour « kritisch » ; une info ne bloque jamais ; priorité inconnue : rien n'est caché", () => {
    const alt = "2026-12-01T08:00:00Z", x = "2026-12-02T08:00:00Z";
    const m = modell({ profil: "chefin", heute: "2026-12-23", rechte: ["plan"], gelesen: { meldungen: [
      M("w1", "ln_fehlt", alt, { prioritaet: "wichtig", gelesen_am: x }), M("i1", "tausch_offen", alt, { prioritaet: "info", gelesen_am: x }),
      M("k1", "fz_panne", alt, { prioritaet: "kritisch", gelesen_am: x }), M("i2", "ln_fehlt", alt, { prioritaet: "info" }),
      M("w2", "tausch_offen", alt, { prioritaet: "wichtig" }), M("o1", "ist_abweichung", alt, { gelesen_am: x })] } });
    const nach = Object.fromEntries(m.objekte.map((o) => [o.id, o.zustand]));
    expect(nach).toEqual({ "signal:k1": "blockiert", "signal:i2": "offen", "signal:w2": "blockiert", "signal:o1": "blockiert" });
  });
});

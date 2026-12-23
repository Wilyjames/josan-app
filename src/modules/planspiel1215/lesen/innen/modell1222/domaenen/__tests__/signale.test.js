import { describe, it, expect } from "vitest";
import { modell, faelligAm, faelligNach } from "../signale.js";
import { modell as administrator } from "../administrator.js";
import { modell as chefin } from "../chefin.js";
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
    expect(m.objekte.map((o) => o.id)).toEqual(["signal:5", "signal:4", "signal:8", "signal:2", "signal:abwesenheit"]);
    expect(von(m, "signal:2")).toMatchObject({ name: "Schichttausch offen – Anna Muster", stufe: "ueberfaellig", zustand: "blockiert", verantwortlich: "Einsatzleitung", frist: "16.12.2026", links: ["mitarbeiter:m1"] });
    expect(von(m, "signal:2").grund).toBe("Seit 6 Tagen überfällig · 2 Meldungen dazu");
    expect(gesten(von(m, "signal:2"))).toEqual(["Antrag öffnen"]);
    expect(von(m, "signal:4")).toMatchObject({ stufe: "heute", name: "Ist weicht vom Plan ab – Probebaustelle Nord", links: ["baustelle:b1"] });
    expect(von(m, "signal:abwesenheit")).toMatchObject({ grund: "Seit 1 Tag überfällig · 1 Meldung wartet", links: [], frist: "21.12.2026" });
    expect(JSON.stringify(m)).not.toMatch(/GEHEIM|lohn/i);
  });
});

describe("la cloche et la maison comptent pareil", () => {
  it("un message que le plan des signaux ne connaît pas est là, sans délai ; la paie n'y est pas", () => {
    const m = modell({ profil: "chefin", heute: "2026-12-23", rechte: ["plan"], gelesen: { meldungen: [
      { id: "hinweis:0_0", typ: "baustellen_hinweis", titel: "Baustellen-Hinweis", created_at: null, ziel: { view: "plan" } }, { id: "x", typ: "sonstiges_neu", titel: "Lohn geändert", created_at: null }] } });
    expect(m.objekte.map((o) => [o.id, o.name, o.stufe])).toEqual([["signal:hinweis:0_0", "Baustellen-Hinweis", "ohne_frist"]]);
  });
  it("la Schicht est passée, ou le serveur a fermé : jamais « überfällig » ; la trace dit l'heure et la raison", () => {
    const alt = "2026-12-01T08:00:00Z", z = "2026-12-23T13:27:00Z", ziel = (tag) => ({ weekTag: "21.12-27.12.26", block: 0, tag });
    const m = modell({ profil: "chefin", heute: "2026-12-23", rechte: ["plan"], gelesen: { meldungen: [M("s1", "schicht_zuweisung", alt, { prioritaet: "wichtig", ziel: ziel(1) }), M("s2", "schicht_zuweisung", alt, { prioritaet: "wichtig", ziel: ziel(3) })],
      selbstErledigt: [M("e1", "nachweis_eingereicht", alt, { zurueckgezogen_am: z, daten: { zurueck_grund: "erledigt" } }), M("e2", "antrag_neu", alt, { zurueckgezogen_am: z, daten: { zurueck_grund: "info_abgelegt" } })] } });
    expect(m.objekte.map((o) => [o.id, o.stufe, o.zustand]).sort()).toEqual([["signal:e1", "auskunft", "ok"], ["signal:s2", "heute", "offen"]]);
    expect(m.objekte.find((o) => o.id === "signal:e1").grund).toBe("Erledigt, von selbst, um 14:27 Uhr, weil der Nachweis in der Akte liegt");
  });
  it("lire n'est pas régler : une Störung lue reste, une « info » lue est finie, l'accusé pour « kritisch » ; une info ne bloque jamais ; priorité inconnue : rien n'est caché", () => {
    const alt = "2026-12-01T08:00:00Z", x = "2026-12-02T08:00:00Z";
    const m = modell({ profil: "chefin", heute: "2026-12-23", rechte: ["plan"], gelesen: { meldungen: [
      M("w1", "ln_fehlt", alt, { prioritaet: "wichtig", gelesen_am: x }), M("i1", "tausch_offen", alt, { prioritaet: "info", gelesen_am: x }),
      M("k1", "fz_panne", alt, { prioritaet: "kritisch", gelesen_am: x }), M("i2", "ln_fehlt", alt, { prioritaet: "info" }),
      M("w2", "tausch_offen", alt, { prioritaet: "wichtig" }), M("o1", "ist_abweichung", alt, { gelesen_am: x })] } });
    const nach = Object.fromEntries(m.objekte.map((o) => [o.id, o.zustand]));
    expect(nach).toEqual({ "signal:w1": "blockiert", "signal:k1": "blockiert", "signal:i2": "offen", "signal:w2": "blockiert", "signal:o1": "blockiert" });
  });
});

describe("chaque Meldung a un nom, jamais un code (C2-STUFE4, 23.12)", () => {
  const eine = (typ, mehr = {}) => modell(ein({ meldungen: [M("1", typ, "2026-12-21T08:00:00Z", mehr)] })).objekte[0];
  it("les huit signaux relevés en production : nom, geste, qui s'en occupe", () => {
    expect(["antrag_neu", "dokument_unterschrieben", "dokument_unterschrieben_zurueck", "recht_geaendert", "ln_unterwegs_reexamen", "ziel_rueckmeldung", "statistik_stunden_ohne_ln", "dashboards_zurueckgesetzt"].map((t) => eine(t, { titel: t }).name))
      .toEqual(["Neuer Antrag", "Dokument unterschrieben", "Unterschriebenes Dokument ist zurück", "Rechte geändert", "Nachweis aus der E-Mail neu prüfen", "Rückmeldung zu einem Ziel", "Stunden ohne Leistungsnachweis", "Startseiten zurückgesetzt"]);
    expect(eine("antrag_neu", { an: "" })).toMatchObject({ verantwortlich: "Teamleitung" }); expect(gesten(eine("antrag_neu"))).toEqual(["Antrag öffnen"]);
  });
  it("un type inconnu dont le titre est un code : le mot de sa famille ; un accident : jamais son titre ; un Vorschuss : absent", () => {
    expect(eine("material_ganz_neu", { titel: "material_ganz_neu" }).name).toBe("Meldung zum Material"); expect(eine("arbeitsunfall", { titel: "Unfall GEHEIM" }).name).toBe("Meldung zur Sicherheit");
    expect(eine("antrag_neu", { titel: "Vorschuss beantragt" })).toBeUndefined();
  });
});

describe("une Auskunft n'est pas une Störung (C2-STUFE4, 23.12)", () => {
  const Q = { meldungen: [M("1", "kraftstoff_freigabe", "2026-12-01T08:00:00Z", { ziel: { view: "fuel", maId: "m1" } }), M("2", "recht_geaendert", "2026-12-20T08:00:00Z"), M("3", "tausch_offen", "2026-12-15T08:00:00Z"), M("4", "krank_aus_durchfuehrung_zurueck", "2026-12-20T08:00:00Z"), M("5", "abwesenheit_offen", "2026-12-20T08:00:00Z")] };
  it("dans sa pièce, sans délai, rien à faire ; la porte de l'Überfällig mène dehors", () => {
    const m = vertrag(modell(ein(Q)));
    expect(m.objekte.filter((o) => o.stufe === "auskunft").map((o) => [o.id, o.zustand, o.frist, o.fuenf.fehlt])).toEqual([["signal:1", "ohne", null, "Nichts"], ["signal:2", "ohne", null, "Nichts"], ["signal:abwesenheit:auskunft", "ohne", null, "Nichts"]]);
    expect(von(m, "signal:1").grund).toBe("Nur zur Kenntnis, niemand muss etwas tun"); expect(von(m, "signal:3").tuer.name).toBe("Ausgang zu Einsatzleitung"); expect(von(m, "signal:abwesenheit").stufe).not.toBe("auskunft");
  });
  it("l'Administrator et la Geschäftsführung ne la voient pas parmi leurs signaux", () => { for (const f of [administrator, chefin]) expect(f(ein(Q)).objekte.map((o) => o.id)).not.toContain("signal:1"); expect(administrator(ein(Q)).objekte.map((o) => o.id)).toContain("signal:3"); });
});

describe("les délais standard (C2-STUFE4, 23.12)", () => {
  const m = (ziel = {}, created_at = "2026-12-14T08:00:00Z") => ({ created_at, ziel });   // lundi
  it("le jour de la Schicht vient de l'adresse de la Meldung ; sans lui, on compte depuis l'arrivée", () => {
    const wo = { weekTag: "14.12-20.12.26" };
    expect(faelligNach(m({ ...wo, tag: 3 }), { vortag: 1, uhr: 16 })).toBe("2026-12-16"); expect(faelligNach(m({ ...wo, tag: 0 }), { vortag: 1, uhr: 16 })).toBe("2026-12-14"); expect(faelligNach(m(), { vortag: 1, uhr: 16 })).toBe("2026-12-14");
    expect(faelligNach(m({ ...wo, tag: 3 }), { wt: 3, abEnde: true })).toBe("2026-12-22"); expect(faelligNach(m(wo), { wt: 3, abEnde: true })).toBe("2026-12-23"); expect(faelligNach(m(), { wt: 3, abEnde: true })).toBe("2026-12-17");
    expect(faelligNach(m({ weekTag: "28.12-03.01.27", tag: 5 }), { vortag: 1 })).toBe("2027-01-01");
    expect(faelligNach(m(), { tage: 7 })).toBe("2026-12-21"); expect(faelligNach(m(), { std: 0 })).toBe("2026-12-14"); expect(faelligNach(m(), { ablauf: [60, 30, 14, 7] })).toBe("2026-12-21"); expect(faelligNach(m({ ablauf: "2027-01-31" }), { ablauf: [60, 7] })).toBe("2027-01-31"); expect(faelligNach(m(), null)).toBe(null);
  });
  const eine = (typ, tag, mehr = {}) => modell(ein({ meldungen: [M("1", typ, `${tag}T08:00:00Z`)], ...mehr })).objekte[0];
  it("ce que la maison dit : le délai, « Standard », la raison, l'heure", () => {
    expect(eine("antrag_neu", "2026-12-21")).toMatchObject({ stufe: "heute", frist: "22.12.2026", fuenf: { geplant: "Zu erledigen innerhalb von 1 Arbeitstag (Standard) · Jemand hat gefragt und wartet auf eine Antwort" } });
    expect(eine("tagesbericht_erinnerung", "2026-12-21").grund).toBe("Heute fällig bis 10:00 Uhr"); expect(eine("ma_notfall", "2026-12-22").grund).toBe("Heute fällig, sofort"); expect(eine("ma_absage", "2026-12-22").fuenf.geplant).toMatch(/innerhalb von 2 Stunden \(Standard\)/);
    expect(eine("tausch_offen", "2026-12-21").fuenf.geplant).toBe("Zu erledigen innerhalb von 1 Arbeitstag");   // le délai du plan : pas un « Standard »
  });
  it("ce que l'Administrator règle vaut, et ne s'appelle plus Standard", () => {
    const signalFristen = [{ art: "relance", element: "signal:person", wert: 3, einheit: "werktage", portee: "firma", aktiv: true }];
    expect(eine("antrag_neu", "2026-12-21", { signalFristen })).toMatchObject({ stufe: "spaeter", frist: "24.12.2026", fuenf: { geplant: "Zu erledigen innerhalb von 3 Arbeitstagen · Jemand hat gefragt und wartet auf eine Antwort" } });
  });
});

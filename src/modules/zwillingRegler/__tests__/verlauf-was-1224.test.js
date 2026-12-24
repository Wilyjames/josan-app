// JUMEAU-3 (24.12.2026) — le Dossier des réglages dit CE QUI a été réglé, dans la bonne unité (reglerPremium/verlaufWas1224.js).
import { describe, it, expect } from "vitest";
import { verlaufWas, verlaufWasWert, BEREICH_WORT, DOMAENE_VON, ZIEL_GETRENNT } from "../reglerPremium/verlaufWas1224.js";
import { verlaufGruppen, verlaufZiel } from "../reglerPremium/modell.js";
import { BEREICH_NAME } from "../../zwillingNeu/steuerung/namen.js";
import { BEREICH_VON } from "../../planspiel1215/host/pupitre/regeln.js";
import { GETRENNT } from "../leitstand/ziele.js";

const Z = (art, ziel, vorher, nachher, mehr = {}) => ({ art, ziel, vorher, nachher, am: "2026-12-23T10:00:00Z", von_profil: null, grund: "", ...mehr });

describe("Dossier des réglages : ce qui a été réglé", () => {
  it("les copies de mots sont égales à leurs sources", () => {
    expect(BEREICH_WORT).toEqual(BEREICH_NAME);
    expect(DOMAENE_VON).toEqual(Object.fromEntries(Object.entries(BEREICH_VON).map(([d, b]) => [b, d])));
    const g = Object.fromEntries(Object.entries(GETRENNT).flatMap(([k, l]) => l.map((x) => [`${k.split(":")[0]}:${x.id}`, x.text])));
    expect(ZIEL_GETRENNT).toEqual(g);
  });
  it("un objectif de profil posé comme Standardwert : le profil, l'objectif, et des cas, jamais « 0 % »", () => {
    const h = Z("soll", "profilziel:einsatzleiter:unbesetzt", null, { wert: 0 }, { grund: "Standardwert" });
    expect(verlaufWas(h)).toBe("Einsatzleitung · 0 unbesetzte Schichten");
    expect(verlaufWasWert(h, h.nachher)).toBe("kein offener Fall");
    expect(verlaufWasWert(Z("soll", "profilziel:lnb:ln_3t", { wert: 0 }, { wert: 3 }), { wert: 3 })).toBe("3 offene Fälle");
    expect(verlaufWasWert(h, { wert: 1 })).toBe("1 offener Fall");
    const z = verlaufGruppen([h], { heute: "2026-12-23" }).gruppen[0].zeilen[0];
    expect([z.titel, z.was, z.nachherText, z.neu]).toEqual(["Soll gesetzt", "Einsatzleitung · 0 unbesetzte Schichten", "kein offener Fall", true]);
    expect(verlaufWas(Z("soll", "profilziel:material:miete", null, { wert: 0 }))).toBe("Materialwirtschaft · Kein Mietmaterial verspätet zurückgegeben");
    expect(verlaufWas(Z("soll", "profilziel:unbekannt:xy", null, { wert: 0 }))).toBe("Ziel des Profils");
  });
  it("le but global et une condition gardent leur unité d'avant et gagnent leur nom", () => {
    const g = verlaufGruppen([Z("soll", "gesamt", null, { wert: 0.95, einheit: "anteil" }), Z("soll", "bedingung:fahrzeug", { wert: 4, einheit: "stunden" }, { wert: 2, einheit: "stunden" })], { heute: "2026-12-23" }).gruppen[0].zeilen;
    expect(g.map((z) => [z.was, z.nachherText])).toEqual([["Gesamtziel", "95 %"], ["Bedingung · Fahrzeug und Fahrer", expect.stringMatching(/^2 /)]]);
  });
  it("un Bereich ou un Stopp réglé sur la Zwilling-Steuerung porte son nom ; une ligne du catalogue reste dite comme avant", () => {
    const l = [Z("autonomie", "bereich:planung", { stufe: 4 }, { stufe: 3, version: 2 }), Z("autonomie", "stopp:geld", { gestoppt: false }, { gestoppt: true }), Z("autonomie", "bereich:global", { stufe: null }, { stufe: 2 }), Z("autonomie", "9963932999", { stufe: 1, zeile: null }, { stufe: 3 })];
    const g = verlaufGruppen(l, { heute: "2026-12-23" }).gruppen[0].zeilen;
    expect(g.map((z) => [z.was, z.vorherText, z.nachherText])).toEqual([["Bereich Planung", "Stufe 4", "Stufe 3"], ["Stopp · Geld", "In Betrieb", "Angehalten"], ["Alle Bereiche", "wie überall", "Stufe 2"], ["Eine Zeile des Katalogs", "Stufe 1", "Stufe 3"]]);
  });
  it("le reste ne change pas : Glied, Frist d'un modèle, cible inconnue", () => {
    expect(verlaufZiel(Z("soll", "glied:3", null, { wert: 0.98, einheit: "anteil" }))).toBe("Kette der Stunde · Bestätigt");
    expect(verlaufZiel(Z("frist", "ablauf:m1#2", null, { wert: 2, einheit: "werktage" }), { m1: "Krankmeldung" })).toBe("Krankmeldung · Schritt 2");
    expect(verlaufWas(Z("frist", "ablauf:m1#2"))).toBe(null); expect(verlaufWas(null)).toBe(null); expect(verlaufWasWert(Z("soll", "glied:3"), { wert: 1 })).toBe(null);
  });
});

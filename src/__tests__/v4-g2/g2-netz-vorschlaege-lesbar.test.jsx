// VAGUE 4 · G2 ③ (30.11.2026) — « VORSCHLÄGE DES NETZES » (vue Leitung, AblaufVerwaltung) SE LIT EN ALLEMAND.
// Capture de la propriétaire : des Anlass bruts (« tankbeleg-eingereicht:<uuid> », « bestaetigung-ep:<semaine>:<plan>:<n> »)
// et des noms techniques (type de Glocke, id d'Ablauf) sur les cartes. Désormais : la nature de l'objet et le fait en mots,
// l'Ablauf par le nom de son modèle ; l'Anlass brut en attribut seulement (title, data-anlass). Formes calquées sur les
// agrégats de prod (types et préfixes, aucune valeur) ; ids INVENTÉS. Rouge sur la base (m3/train56 @359a3b112b).
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../../modules/tagesbericht/components/AblaufVerwaltung.jsx";
import NetzVorschlaege from "../../modules/tagesbericht/components/NetzVorschlaege.jsx";
import * as NV from "../../modules/tagesbericht/netzVorschlaege.js";
import { DRAHT_VORSCHLAEGE } from "../../lib/zwilling/drahtVorschlaege.js";

const UUID = "d4411c22-90ba-4c3e-8f00-00000000a1b2";
const M = [
  { id: "tankbeleg", name: "Tankbeleg prüfen", version: 1, schritte: [{ nr: 1, funktion_id: "kraftstoff", titel: "Beleg sichten", frist_werktage: 1 }, { nr: 2, funktion_id: "kraftstoff", titel: "Beleg buchen", frist_werktage: 2 }] },
  { id: "wochenplan_bestaetigung", name: "Wochenplan-Bestätigung", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzplanung", titel: "Bestätigungen einholen", frist_werktage: 1 }] },
  { id: "fahrzeug", name: "Fahrzeug-Termine", version: 1, schritte: [{ nr: 1, funktion_id: "fuhrpark", titel: "Termin legen", frist_werktage: 3 }] },
];
const F = [{ id: "kraftstoff", name: "Kraftstoff" }, { id: "einsatzplanung", name: "Einsatzplanung" }, { id: "fuhrpark", name: "Fuhrpark" }];
const E = "2026-11-30T08:00:00Z";
const V = [
  { id: "11111111-1111-4111-8111-1111111111a1", tun: "melden", ablauf_id: "tankbeleg", nr: 2, anlass: `tankbeleg_eingereicht:tankbeleg-eingereicht:${UUID}`, quelle: "glocke:tankbeleg_eingereicht", draht_id: "R12", stufe: 1, erstellt_am: E },
  { id: "11111111-1111-4111-8111-1111111111a2", tun: "melden", ablauf_id: "wochenplan_bestaetigung", nr: 1, anlass: "bestaetigung_offen:bestaetigung-ep:30.11-06.12.26:r3iwvxr:2", quelle: "glocke:bestaetigung_offen", draht_id: "R33", stufe: 1, erstellt_am: E },
  { id: "11111111-1111-4111-8111-1111111111a3", tun: "starten", ablauf_id: "wochenplan_bestaetigung", nr: null, anlass: "woechentlich:2026-W49", quelle: "kalender:woechentlich", draht_id: "S01", stufe: 1, erstellt_am: E },
  { id: "11111111-1111-4111-8111-1111111111a4", tun: "starten", ablauf_id: "fahrzeug", nr: null, anlass: `fuhrpark:tuev_faellig:${UUID}.20261220`, quelle: "ereignis:fuhrpark:tuev_faellig", draht_id: "S96", stufe: 1, erstellt_am: E },
];
const JETZT = Date.parse("2026-12-01T10:00:00Z");
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const repo = () => ({ lesen: vi.fn(async () => V), entscheiden: vi.fn(async () => ({})), stand: vi.fn(async () => null) });
const ROH = [UUID, "tankbeleg-eingereicht", "bestaetigung-ep", "r3iwvxr", "2026-W49", "tankbeleg_eingereicht", "bestaetigung_offen", "wochenplan_bestaetigung", "20261220"];

describe("G2 ③ — la carte d'une proposition, en allemand", () => {
  const seite = renderToStaticMarkup(createElement(NetzVorschlaege, { jetzt: JETZT, darfEntscheiden: true, modelle: M, funktionen: F, start: V, repo: repo(), gesten: {} }));
  const t = text(seite);
  it("aucun Anlass brut, aucun nom technique en clair", () => {
    for (const r of ROH) expect(t, r).not.toContain(r);   // ROUGE sur la base : « tankbeleg-eingereicht:<uuid> », « bestaetigung-ep:… », « 2026-W49 »…
    expect(t).not.toMatch(/[a-z]_[a-z]/);
  });
  it("chaque carte dit la nature de l'objet, le fait et l'Ablauf en mots", () => {
    expect(t).toContain("Schritt 2 erledigt melden: Tankbeleg prüfen — Beleg buchen (Kraftstoff)");
    expect(t).toContain("Anlass: Tankbeleg · Quelle: Meldung · Tankbeleg eingereicht");
    expect(t).toContain("Anlass: Wochenplan, Woche 30.11.–06.12.2026 · Quelle: Meldung · Bestätigung offen");
    expect(t).toContain("Ablauf starten: Wochenplan-Bestätigung");
    expect(t).toContain("Anlass: KW 49/2026 · Quelle: Kalender · Woche");
    expect(t).toContain("Anlass: Fahrzeug · Quelle: Ereignis · HU/TÜV fällig am 20.12.2026");
  });
  it("l'Anlass brut reste là, en attribut (title, data-anlass), et l'Ablauf en data-ablauf", () => {
    for (const v of V) { expect(seite).toContain(`data-anlass="${v.anlass}"`); expect(seite).toContain(`title="${v.anlass}"`); }
    expect(seite).toContain('data-ablauf="wochenplan_bestaetigung"');
  });
  it("le moteur garde sa clé : l'Anlass du départ ne change pas", () => {
    expect(NV.startAnlass(V[2])).toBe("woechentlich:2026-W49");
    expect(NV.objektVon(V[0])).toBe(`tankbeleg-eingereicht:${UUID}`);
  });
});

describe("G2 ③ — les tables", () => {
  it("chaque type de Glocke que le réseau lit (catalogue) a son texte, sans « _ »", () => {
    const typen = [...new Set(DRAHT_VORSCHLAEGE.map((d) => d.von).filter((v) => v.startsWith("glocke:")).map((v) => v.slice(7)))];
    expect(typen.length).toBeGreaterThan(50);
    for (const typ of typen) {
      expect(NV.GLOCKE_TEXT[typ], typ).toBeTruthy();
      expect(NV.GLOCKE_TEXT[typ].ereignis, typ).not.toMatch(/_/);
      expect(NV.GLOCKE_TEXT[typ].objekt, typ).not.toMatch(/_/);
    }
  });
  it("les périodes du calendrier en mots", () => {
    expect(["2026-W49", "2026-12", "2026-Q4", "2026-H2", "2026", "x"].map(NV.kalenderZeitraum))
      .toEqual(["KW 49/2026", "Dezember 2026", "4. Quartal 2026", "2. Halbjahr 2026", "Jahr 2026", ""]);
  });
  it("modèle absent (pas encore lu) : l'id rendu lisible, jamais brut", () => {
    const x = NV.vorschlagText(V[1], { modelle: [], funktionen: [] });
    expect(x.titel).toBe("Schritt 1 erledigt melden: Wochenplan bestaetigung");
    expect(x.titel).not.toContain("_");
  });
  it("Pas et fin d'un Ablauf : par le nom du modèle", () => {
    const s = NV.vorschlagText({ tun: "starten", ablauf_id: "fahrzeug", anlass: "wochenplan_bestaetigung#2:woechentlich_2026_w49", quelle: "schritt:wochenplan_bestaetigung#2" }, { modelle: M });
    expect(s.quelle).toBe("Schritt eines Ablaufs · Schritt 2 von Wochenplan-Bestätigung");
    expect(s.anlass).toBe("laufender Vorgang");
    const e = NV.vorschlagText({ tun: "starten", ablauf_id: "fahrzeug", anlass: "tankbeleg:x", quelle: "ende:tankbeleg" }, { modelle: M });
    expect(e.quelle).toBe("Ende eines Ablaufs · Tankbeleg prüfen");
  });
});

describe("G2 ③ — dans « Abläufe » (Leitung), clé tagesbericht:netz allumée", () => {
  it("la section des propositions ne montre aucun id brut", () => {
    const p = { heute: "2026-12-01", ich: { name: "GF", drole: "chefin" }, repo: {}, gesten: {}, stamm: {}, netz: true, start: { modelle: M, funktionen: F, laufend: [], vorschlaege: V } };
    const h = renderToStaticMarkup(createElement(AblaufVerwaltung, p));
    const sec = /<section class="tb-ablauf" aria-label="Vorschläge des Netzes"[\s\S]*?<\/section>/.exec(h);
    expect(sec).not.toBeNull();
    for (const r of [UUID, "tankbeleg-eingereicht", "bestaetigung-ep"]) expect(text(sec[0]), r).not.toContain(r);
  });
});

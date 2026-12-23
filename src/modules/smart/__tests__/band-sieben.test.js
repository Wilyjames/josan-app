// ============================================================
//  PLAN SMART 12.11 · CH1 — LA BANDE PARLE LES SEPT DIMENSIONS.
//
//  Fin du chantier : sur un monde de banc, CHAQUE dimension produit au moins
//  une phrase sur au moins un écran, et la marque de la phrase = sa dimension ;
//  AUS = sortie identique à aujourd'hui (le même objet).
//
//  Le plan nommait src/lib/smart/__tests__/band-sieben.test.js : le calcul vit
//  dans le module SMART (src/modules/smart/bandSieben.js, aucun jeton src/lib),
//  le banc avec lui. Le branchement dans la coque est un PATCH App.jsx
//  (docs/smart-ch1/PATCH-CH1-App.jsx.diff, A.chef-uniques).
//  Monde inventé, aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { beifahrerFuer, BEIFAHRER_MAX } from "../../../lib/smart/beifahrer.js";
import { DIMENSION_IDS } from "../../../lib/smart/dimensionen.js";
import { ENTSCHEIDUNG_REGELN } from "../../../lib/entscheidungen.js";
import { ALLE_PROFILE, ansichtenVon } from "../../../lib/roles.js";
import {
  SMART_BAND_SIEBEN, bandSiebenAn, bandSiebenSaetze, bandSiebenMischen, BAND_SIEBEN_TEXT,
} from "../bandSieben.js";

const LEER = {
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0,
  materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const JETZT = "2026-11-12T08:00:00.000Z";
const WELT = { ...LEER, jetzt: JETZT,
  materialNichtBereit: [{ sid: "s1", baustelle: "Baustelle A (erfunden)", titel: "AC23", tag: "2026-11-13" }],
  fahrzeugTuevLaeuftAb: [{ id: "fz1", kennzeichen: "XX 1", tuevBis: "2026-11-20" }],
  berichtKritisch: [{ id: "b1", titel: "Böschung (erfunden)" }],
  nkFristUeberschritten: [{ id: "NK-1", massnahme: "NK-1-M01", titel: "Absperrung", frist: "2026-10-01" }] };
const QUELLEN = {
  // une fin de chantier dont l'étape du TL attend (stand « offen »)
  ketten: [{ id: "k1", kette: "baustellenende", stand: "vorbereitet", kontext: { baustelle: "Baustelle A (erfunden)" },
    schritte: [{ code: "ln_abschliessen", stand: "erledigt" }, { code: "abschluss_vorbereiten", stand: "offen" }] }],
  varianten: [{ id: "v1", status: "erfasst", projektId: "p1" }],
  auftraege: [{ id: "a1", stand: "offen" }, { id: "a2", stand: "offen" }],
  lektionen: [{ id: "l1", stand: "treffen", text: "Leçon (erfundene)", baustelle: "Baustelle A (erfunden)", bereich: "ln" }],
};
const VIEWS = ["cockpit", "material", "plan", "fzwartung", "abweichungen", "berichte", "koord", "projekte", "assistent", "lohn"];

const band = (profil, view, { an, quellen = QUELLEN, welt = WELT } = {}) => {
  const erlaubt = ansichtenVon(profil);
  const opt = { jetzt: JETZT, aufschuebe: [], erlaubt };
  const b = beifahrerFuer(profil, view, welt, { ...opt, lektionen: quellen.lektionen, baustellen: ["Baustelle A (erfunden)"] });
  return { b, m: bandSiebenMischen(b, bandSiebenSaetze(profil, view, welt, { ...opt, quellen }), { an }) };
};
const dimensionenUeber = (profile, an) => {
  const d = new Set();
  for (const p of profile) for (const v of VIEWS) for (const s of band(p, v, { an }).m.saetze || []) d.add(s.dimension);
  return d;
};

describe("l'interrupteur smart.band_sieben", () => {
  it("AUS par défaut", () => {
    expect(SMART_BAND_SIEBEN).toBe("smart.band_sieben");
    expect(bandSiebenAn({})).toBe(false);
    expect(bandSiebenAn(null)).toBe(false);
    expect(bandSiebenAn({ [SMART_BAND_SIEBEN]: "an" })).toBe(false);
    expect(bandSiebenAn({ [SMART_BAND_SIEBEN]: "ein" })).toBe(true);
  });
  it("AUS : la bande d'hier, LE MÊME objet, sur chaque profil et chaque écran", () => {
    for (const p of ALLE_PROFILE) for (const v of VIEWS) {
      const { b, m } = band(p, v, { an: false });
      expect(m).toBe(b);
    }
  });
});

describe("fin du chantier : les sept dimensions parlent", () => {
  it("aujourd'hui (AUS) la bande ne dit pas les sept — mesuré", () => {
    const heute = dimensionenUeber(["master", "teamleiter"], false);
    expect(heute.has("kette")).toBe(false);
    expect(heute.has("zwilling")).toBe(false);
    expect(heute.has("assistent")).toBe(false);
  });
  it("EIN : chaque dimension produit au moins une phrase sur au moins un écran", () => {
    const d = dimensionenUeber(["master", "teamleiter"], true);
    expect([...d].sort()).toEqual([...DIMENSION_IDS].sort());
  });
  it("la marque d'une phrase est sa dimension, et chacune a « Warum ? » et un id pour « Später »", () => {
    for (const s of bandSiebenSaetze("teamleiter", "cockpit", WELT, { jetzt: JETZT, aufschuebe: [], erlaubt: ansichtenVon("teamleiter"), quellen: QUELLEN }).saetze) {
      expect(s.id).toBe(`band7:${s.dimension}`);
      // 23.12 : Vorschau et Radar disent le fait lui-même (la phrase de sa règle), plus une phrase sans nom
      if (["vorschau", "radar"].includes(s.dimension)) expect(ENTSCHEIDUNG_REGELN.flatMap((r) => [r.text, ...Object.values(r.textJeStand || {}).map((v) => v.text)])).toContain(s.text);
      else expect(s.text).toBe(BAND_SIEBEN_TEXT[s.dimension].text);
      expect(s.ursache).toBeTruthy();
      expect(s.dimensionBekannt).toBe(true);
      expect(s.text).not.toMatch(/\d/);
    }
  });
});

describe("règles de la bande, tenues EIN", () => {
  it("trois phrases au plus, le reste dans la pastille ; la tête de la file reste première", () => {
    const { b, m } = band("master", "material", { an: true });
    expect(m.saetze.length).toBeLessThanOrEqual(BEIFAHRER_MAX);
    expect(m.saetze[0]).toBe(b.saetze[0]);
    expect(m.saetze.length + m.weitere).toBeGreaterThan(b.saetze.length + b.weitere);
  });
  it("la Lage et la file unique se taisent toujours", () => {
    for (const v of ["lage", "entscheidungen"]) {
      const { b, m } = band("master", v, { an: true });
      expect(m).toBe(b);
      expect(m.saetze).toEqual([]);
    }
  });
  it("une source non lue (undefined) ou muette (null) se tait : jamais un zéro inventé", () => {
    const s = bandSiebenSaetze("teamleiter", "cockpit", WELT, { jetzt: JETZT, aufschuebe: [], erlaubt: [],
      quellen: { ketten: undefined, varianten: null, auftraege: null, lektionen: undefined } }).saetze.map((x) => x.dimension);
    expect(s).not.toContain("kette");
    expect(s).not.toContain("zwilling");
    expect(s).not.toContain("assistent");
    expect(s).not.toContain("erfahrung");
  });
  it("la file non lue : rien", () => {
    expect(bandSiebenSaetze("master", "cockpit", null, { quellen: QUELLEN })).toEqual({ gelesen: false, saetze: [] });
  });
  it("« Später » tient : une phrase reportée se tait, et revient si son compte change", () => {
    const opt = { jetzt: JETZT, erlaubt: ansichtenVon("teamleiter"), quellen: QUELLEN };
    const vorher = bandSiebenSaetze("teamleiter", "cockpit", WELT, { ...opt, aufschuebe: [] }).saetze;
    const a = vorher.find((x) => x.dimension === "assistent");
    const aufschub = { id: a.id, art: "vertagt", grund: "Später", bis: "2026-11-13T06:00:00.000Z", zeit: JETZT,
      abdruck: null };
    const nachher = bandSiebenSaetze("teamleiter", "cockpit", WELT, { ...opt, aufschuebe: [aufschub] }).saetze;
    expect(nachher.find((x) => x.dimension === "assistent")).toBeFalsy();
  });
  it("Erledigen mène à l'écran de la dimension quand le profil l'a", () => {
    const s = bandSiebenSaetze("teamleiter", "cockpit", WELT, { jetzt: JETZT, aufschuebe: [], erlaubt: ["abwesenheiten", "projekte"], quellen: QUELLEN }).saetze;
    expect(s.find((x) => x.dimension === "kette").aktion.view).toBe("abwesenheiten");
  });
});

describe("chaque profil de bureau (les quinze)", () => {
  it("EIN : la bande se calcule, ne dépasse jamais trois phrases, chaque phrase porte une dimension connue", () => {
    expect(ALLE_PROFILE.length).toBeGreaterThanOrEqual(15);
    for (const p of ALLE_PROFILE) for (const v of VIEWS) {
      const { m } = band(p, v, { an: true });
      expect(m.gelesen).toBe(true);
      expect(m.saetze.length).toBeLessThanOrEqual(BEIFAHRER_MAX);
      for (const s of m.saetze) expect(DIMENSION_IDS).toContain(s.dimension);
    }
  });
});

describe("23.12.2026 — la ligne de la Vorschau répond : quoi, qui, depuis quand, et sinon", () => {
  const welt = { ...WELT, fahrzeugTuevLaeuftAb: [{ id: "fz1", name: "XX-UE 101", stand: "abgelaufen", frist: "2026-11-06" }, { id: "fz2", name: "XX-UE 102", stand: "dringend", frist: "2026-11-20" }] };
  const vorschau = (w) => bandSiebenSaetze("fuhrpark", "cockpit", w, { jetzt: JETZT, aufschuebe: [], erlaubt: ansichtenVon("fuhrpark"), quellen: {} }).saetze.find((x) => x.dimension === "vorschau");
  it("nomme le véhicule, le temps passé et la suite, et compte le reste", () => {
    const s = vorschau(welt);
    expect(s.text).toBe("TÜV eines Fahrzeugs ist abgelaufen");
    expect(s.namen).toEqual(["XX-UE 101", "seit 6 Tagen", "und 1 weitere"]);
    expect(s.ursache).toContain("darf das Fahrzeug nicht fahren");
    expect(s.verantwortlichLabel).toBeTruthy();
    expect(s.anzahl).toBe(null);
    expect(s.kurz).toEqual(["XX-UE 101", "seit 6 Tagen"]);
    expect(s.anzahlRoh).toBe(2);
  });
  it("un autre fait en tête change l'empreinte : la phrase reportée revient", () => {
    const eins = vorschau(welt), zwei = vorschau({ ...welt, fahrzeugTuevLaeuftAb: [...welt.fahrzeugTuevLaeuftAb].map((f, i) => ({ ...f, id: `neu${i}` })) });
    expect(eins.stand).not.toBe(zwei.stand);
  });
});

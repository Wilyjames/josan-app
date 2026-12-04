// ============================================================
//  NETZ · lot T14 « la paie par étape / Alles auf Stufe 3 außer Lohn und Geld » (M10, 04.12) — AUS À L'OCTET côté client.
//  VRAI React, rendu serveur. Les empreintes md5 (fixtures/netz-paie-schritt-1204-aus.json) ont été prises sur la BASE
//  87cb4ad10 (T0 + train14, avant le lot) avec _paie-schritt-aus-szenen.js : le Cockpit (« Das Netz lernt » et « Entlastung »
//  allumées ; mesure lue, illisible), l'onglet Abläufe, et les calculs purs que le lot touche (stufeVon sur tout le catalogue,
//  lernSicht, schrittSchutz, entlastungSzenario). Paires base ↔ branche sous chaque forme d'AUS de la clé client
//  netz:stufe3_vorschlag_1204 (absente, « aus », « AN », « true », « ») — et sous « an » aussi tant que le serveur n'a rien
//  rendu (klassen null, verlauf sans paie_schritt) : le client d'hier. Contre-épreuve : la classe du serveur et la décision
//  « stufe3 » du verlauf CHANGENT le calcul. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SZENEN, RECHNUNGEN, KARTE_BASIS } from "./_paie-schritt-aus-szenen.js";
import { STUFE3_SCHALTER, netzStufe3An, vorschlagZeilen, bleibenGruppen, GRUND_TEXT } from "../netzStufe3.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import NetzStufe3Teil from "../components/NetzStufe3Teil.jsx";
import { stufeVon, einstellungVon, stufe3Von, STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { schrittKlassenVon, schutzAusKlasse } from "../../../lib/zwilling/paieSchritt.js";
import { schrittSchutz } from "../zwillingLernen.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/netz-paie-schritt-1204-aus.json"), "utf8"));
const md5 = (h) => crypto.createHash("md5").update(h).digest("hex");
const AUS = [undefined, "aus", "AN", "true", ""];
const mitK = (w) => (w === undefined ? { ...KARTE_BASIS } : { ...KARTE_BASIS, [STUFE3_SCHALTER]: w });
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };

describe("netz:stufe3_vorschlag_1204 — AUS = la base 87cb4ad10 à l'octet", () => {
  it("empreinte prise sur la base", () => {
    expect(BASIS.basis).toBe("87cb4ad10");
    expect(Object.keys(BASIS.szenen)).toEqual(Object.keys(SZENEN));
    expect(Object.keys(BASIS.rechnungen)).toEqual(Object.keys(RECHNUNGEN));
  });
  for (const [name, f] of Object.entries(SZENEN)) {
    it(`${name} : clé absente / « aus » / « AN » / « true » / « » — et « an » (rendu serveur : aucune lecture) → md5 de la base`, () => {
      for (const w of [...AUS, "an"]) {
        const h = f(mitK(w));
        expect({ md5: md5(h), laenge: h.length }, `${name} ${String(w)}`).toEqual(BASIS.szenen[name]);
      }
      const h = f(mitK(undefined));
      expect(h).toContain('data-cockpit="lernen"');
      expect(h).not.toContain("data-stufe3");
    });
  }
  for (const [name, f] of Object.entries(RECHNUNGEN)) {
    it(`${name} : sans klassen, klassen null, verlauf sans paie_schritt / paie_schritt AUS → md5 de la base`, () => {
      for (const extra of [{}, { klassen: null }, { klassen: undefined }, { paie_schritt: undefined }, { paie_schritt: { an: false, stufe3: ["austritt#2"] } }, { paie_schritt: "x" }]) {
        const h = f(extra);
        expect({ md5: md5(h), laenge: h.length }, `${name} ${JSON.stringify(extra)}`).toEqual(BASIS.rechnungen[name]);
      }
    });
  }
  it("la clé : seul « an » (avec tagesbericht:netz) allume", () => {
    for (const w of AUS) expect(mit(mitK(w), netzStufe3An), String(w)).toBe(false);
    expect(mit(mitK("an"), netzStufe3An)).toBe(true);
    expect(mit({ ...mitK("an"), "tagesbericht:netz": "aus" }, netzStufe3An)).toBe(false);
  });
});

describe("contre-épreuve : sous la clé serveur AN, le calcul change là où il doit", () => {
  const V = { stufen: [], einstellungen: { werte: { ...STANDARD, stufe_max: 3 } }, schutz: {} };
  const e = einstellungVon(V, { werte: V.einstellungen.werte, stufen: [{ art: "schritt", element: "austritt#3", aktion: "alle", stufe: 0 }] });
  it("stufeVon : une étape de la décision monte à 3 ; Unterschrift / nicht umkehrbar / extra ≤ 1 ; un 0 de la Leitung garde la main", () => {
    const v = { ...V, paie_schritt: { an: true, stufe3: ["austritt#2", "austritt#3"], stufe1: ["austritt#6"] } };
    expect(stufe3Von(v).drei.has("austritt#2")).toBe(true);
    expect(stufeVon(v, e, { aktion: "erinnern", ablauf: "austritt", nr: 2 }).stufe).toBe(3);
    expect(stufeVon(V, e, { aktion: "erinnern", ablauf: "austritt", nr: 2 }).stufe).toBe(stufeVon({ ...V, paie_schritt: { an: false } }, e, { aktion: "erinnern", ablauf: "austritt", nr: 2 }).stufe);
    expect(stufeVon(v, e, { aktion: "erinnern", ablauf: "austritt", nr: 3 }).stufe).toBe(0);
    expect(stufeVon(v, e, { aktion: "erinnern", ablauf: "austritt", nr: 6 }).stufe).toBeLessThanOrEqual(1);
  });
  it("la classe du serveur : Lohn d'une étape → paie ; une étape non-Lohn d'un Ablauf mixte → sa classe ; frei → aucun garde-fou ; inconnue → la règle d'hier", () => {
    const k = schrittKlassenVon({ an: true, schritte: [{ ablauf_id: "austritt", nr: 1, klasse: "paie", deckel: 1, ganz: false },
      { ablauf_id: "austritt", nr: 2, klasse: "plan", deckel: 3, ganz: false }, { ablauf_id: "austritt", nr: 4, klasse: "frei", deckel: 3, ganz: false },
      { ablauf_id: "austritt", nr: 5, klasse: "irreversibel", deckel: 3, ganz: false }, { ablauf_id: "x", nr: 1, klasse: "unbekannt" }] });
    expect(k.size).toBe(4);
    expect(schutzAusKlasse(k, "austritt", 1)).toEqual(["paie"]);
    expect(schutzAusKlasse(k, "austritt", 2)).toEqual(["plan"]);
    expect(schutzAusKlasse(k, "austritt", 4)).toEqual([]);
    expect(schutzAusKlasse(k, "austritt", 5)).toEqual(["unumkehrbar"]);
    expect(schutzAusKlasse(k, "austritt", 9)).toBe(null);
    expect(schrittKlassenVon({ aus: true })).toBe(null);
    expect(schrittSchutz({ ablaufId: "austritt", nr: 2, klassen: k })).toEqual(["plan"]);
    expect(schrittSchutz({ ablaufId: "austritt", nr: 9, klassen: k })).toEqual(schrittSchutz({ ablaufId: "austritt", nr: 9 }));
  });
});

describe("la carte « Alles auf Stufe 3 » (clé AN) : repliée, puis la proposition avec chaque raison", () => {
  const P = { an: true, version: 7, stufe_max: 3, stufen_an: true, zeilen: [{ art: "schritt", element: "austritt#2", aktion: "alle", stufe: 3 }],
    anzahl: { schritte: 6, auf_3: 2, steigen: 1, schon_3: 1, sinken: 1, auf_1: 1, bleiben: 4, lohn: 1, geld: 1, unterschrift: 1, irreversibel: 0, extra: 1,
      neu: 0, schutz: 0, aus: 0, ablaeufe: 1, ablaeufe_ganz_3: 0, ablaeufe_teil_3: 1, ablaeufe_ohne_3: 0 },
    bleiben: [{ ablauf_id: "austritt", nr: 1, grund: "lohn" }, { ablauf_id: "austritt", nr: 6, grund: "geld" }, { ablauf_id: "austritt", nr: 7, grund: "unterschrift" },
      { ablauf_id: "austritt", nr: 8, grund: "extra" }], steigen: [], aktiv: null, versionen: [] };
  const render = (props) => renderToStaticMarkup(createElement(NetzStufe3Teil, { verlauf: null, steuerungRepo: {}, repo: {}, ...props }));
  it("repliée : un bouton (titre), rien de lu", () => {
    const h = render({});
    expect(h).toContain('data-stufe3="teil"');
    expect(h).toContain('aria-expanded="false"');
    expect(h).not.toContain("data-stufe3-vorschlag");
  });
  it("ouverte : les chiffres, les raisons (Lohn, Geld, Unterschrift, extra), Simulieren, Übernehmen désactivé sans simulation", () => {
    const h = render({ start: P, startOffen: true, modelle: [{ id: "austritt", name: "Austritt" }] });
    expect(h).toContain("2 von 6 Schritten laufen auf Stufe 3");
    expect(h).toContain("4 Schritte bleiben auf Stufe 1 — Lohn 1, Geld 1, Unterschrift 1, extra 1");
    for (const g of ["lohn", "geld", "unterschrift", "extra"]) expect(h).toContain(`data-stufe3-grund="${g}"`);
    expect(h).toContain("Austritt · 1");
    expect(h).toMatch(/data-stufe3-geste="uebernehmen" disabled=""/);
    expect(h).toContain('data-stufe3-geste="simulieren"');
    expect(h).not.toContain('data-stufe3-geste="zuruecksetzen"');
    expect(vorschlagZeilen(P).map((z) => z.key)).toEqual(["auf3", "bleiben", "ablaeufe"]);
    expect(bleibenGruppen(P).map((g) => g.text)).toEqual(["Lohn", "Geld", "Unterschrift", "extra"]);
    expect(GRUND_TEXT.irreversibel).toBe("nicht umkehrbar");
  });
  it("décision en vigueur : « Gilt seit Version », Zurücksetzen ; rien de neu → pas de formulaire", () => {
    const h = render({ start: { ...P, aktiv: { version: 5, schritte: 2, deckel1: 1 }, anzahl: { ...P.anzahl, steigen: 0, sinken: 0 } }, startOffen: true });
    expect(h).toContain('data-stufe3-aktiv="5"');
    expect(h).toContain('data-stufe3-geste="zuruecksetzen"');
    expect(h).not.toContain('data-stufe3-geste="uebernehmen"');
  });
});

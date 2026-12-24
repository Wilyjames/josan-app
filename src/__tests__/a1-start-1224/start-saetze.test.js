import { titelMitFunktion } from "../../modules/v2/anschluss/signaleWorte1224.js"; import { satzKlar } from "../../modules/v2/ansicht/lage/fehltWort1224.js";
// A1 (24.12.2026) — la page de démarrage, phrase par phrase : ce qui était faux ou flou. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { fehltText, fehltTat, fehltTitel, fehltZiel } from "../../modules/v2/ansicht/lage/fehltWort1224.js";
import { ortKurz, eskalationenBuendeln } from "../../modules/v2/anschluss/signaleWorte1224.js";
import { sollKaskade } from "../../modules/zwillingRegler/q5t7/tempo.js";
import { wochenMessenVoll } from "../../modules/zwillingRegler/leitstand/kette.js";
import { profilGewicht } from "../../modules/zwillingRegler/raccord7/stimme.js";
import { traegerName, vertretungText } from "../../modules/zwillingRegler/q2rest/engpassTraeger.js";

it("un matériel qui manque se commande, une personne se remplace", () => {
  expect([fehltTitel(["3 × Material: Handlampe"]), fehltText(["3 × Material: Handlampe"]), fehltTat(["3 × Material: Handlampe"])]).toEqual(["Material fehlt", "3 × Handlampe", "3 × Handlampe beschaffen"]);
  expect([fehltTitel(["1 × SI"]), fehltTat(["1 × SI"])]).toEqual(["Offene Rolle", "Ersatz für 1 × SI suchen"]);
  expect([fehltTitel(["1 × SI", "2 × Material: Funkgerät"]), fehltTat(["1 × SI", "2 × Material: Funkgerät"])]).toEqual(["Es fehlt", "Ersatz für 1 × SI suchen und 2 × Funkgerät beschaffen"]);
  expect(fehltTitel([])).toBe("Offene Rolle");
  expect([fehltTitel(["1 × Fahrzeug: Fahrer"]), fehltText(["1 × Fahrzeug: Fahrer"]), fehltTat(["1 × Fahrzeug: Fahrer"])]).toEqual(["Es fehlt", "1 Fahrer", "Ersatz für 1 Fahrer suchen"]);

  expect([fehltZiel(["3 × Material: Handlampe"]), fehltZiel(["1 × Fahrzeug: zulässiges Fahrzeug"]), fehltZiel(["1 × SI", "1 × Unterkunft: Bett"]), fehltZiel([])]).toEqual([{ view: "material", wort: "Material öffnen" }, { view: "fzzuord", wort: "Fuhrpark öffnen" }, null, null]);
  expect([fehltTitel(["1 × Unterkunft: Bett"]), fehltText(["1 × Fahrzeug: zulässiges Fahrzeug", "1 × Unterkunft: Bett"]), fehltTitel(["1 × Fahrzeug: zulässiges Fahrzeug", "1 × Unterkunft: Bett"])]).toEqual(["Unterkunft fehlt", "1 × zulässiges Fahrzeug, 1 × Bett", "Es fehlt"]);
});

it("les Schichten qui tournent encore comptent dans la journée ; un jour vide reste vide", () => {
  const e = (iso) => ({ iso, stunden: 7.5, baustelle: "A", geplant: true, e: {} }), s = { gesamt: { wert: 1 }, soll: { 3: { wert: 1 } }, heute: "2026-12-24" };
  const vorher = sollKaskade({ ...s, einsaetze: [e("2026-12-23")] }), jetzt = sollKaskade({ ...s, einsaetze: [e("2026-12-23")], tagGanz: [e("2026-12-24"), e("2026-12-24")] });
  expect([vorher.schicht.schichten, jetzt.schicht.schichten, jetzt.tag.basis_h, jetzt.projekte[0].beauftragt_h]).toEqual([0, 2, 15, 15]);   // 24.12., Punkt 10 : das Projekt zählt die GANZE Woche (tagGanz), nicht nur die fertigen Schichten
  expect(sollKaskade({ ...s, einsaetze: [], tagGanz: [] }).schicht.schichten).toBe(0);
  expect(wochenMessenVoll([], { ganzeWoche: true }).einsaetze).toEqual([]);
});

it("« Bei dir » et le poids lisent la même liste", () => {
  const f = [{ id: "a", regel: "x" }, { id: "b", regel: "x", anzahl: 3 }];
  expect(profilGewicht({ profil: "lnb", welt: {}, meine: f })).toMatchObject({ gelesen: true, mein: { faelle: 4 }, gesamt: { faelle: 4 }, anteilFaelle: 100 });
});

it("une même escalade une seule fois : la plus ancienne échéance, le nombre ; le lieu en court", () => {
  const z = (n, ab) => ({ typ: `t${ab}`, signalName: n, funktion: `seit ${ab}`, eskalationAb: ab });
  expect(eskalationenBuendeln([z("A", 9), { typ: "x", signalName: "A" }, z("A", 5), z("B", 7)])).toEqual([{ typ: "x", signalName: "A" }, { typ: "t5", signalName: "A", funktion: "seit 5 · 2 Fristen vorbei" }, { typ: "t7", signalName: "B", funktion: "seit 7" }]);
  expect(ortKurz([{ baustelle: "Nord", zeit: "Mo 21.12., 7–15 Uhr" }, { baustelle: "Nord", zeit: "Di 22.12., 7–15 Uhr" }, { baustelle: "Süd", zeit: "Mi 23.12., 6–14 Uhr" }])).toBe("Nord · 2 Schichten ab Mo 21.12., 7–15 Uhr; Süd · Mi 23.12., 6–14 Uhr");
});

it("un compte sans nom se dit par son profil", () => {
  expect(traegerName({ art: "person", name: "Ohne Namen", profil: "fuhrpark" })).toBe("Konto Fuhrpark (ohne Namen)");
  expect(traegerName({ art: "person", name: "Anna Beispiel", profil: "fuhrpark" })).toBe("Anna Beispiel");
  expect(vertretungText({ vertretung: { art: "person", name: "Anna Beispiel", profil: "fuhrpark" } })).toBe("Anna Beispiel (Fuhrpark) ist heute da und als Vertretung eingetragen.");
});
describe("lot 3 : les dernières phrases floues", () => {
  it("une Funktion sans personne dit laquelle ; inconnue : sans inventer de nom", () => {
    const u = (x) => ({ typ: "verantwortlich_fehlt", ereignis: `ereignis:verantwortlich_fehlt:funktion:funktion|${x}` });
    expect(titelMitFunktion(u("einsatzleitung"), "Funktion ungedeckt")).toBe("Niemand macht „Einsatzleitung“");
    expect(titelMitFunktion(u("xyz"), "Funktion ungedeckt")).toBe("Eine Funktion hat niemanden");
    expect(titelMitFunktion({ typ: "panne" }, "Panne am Fahrzeug")).toBe("Panne am Fahrzeug");
  });
  it("le verdict se lit : la Funktion nommée comme telle, la personne qui n'a pas dit oui", () => {
    expect(satzKlar("Team besetzbar, aber noch zu bestätigen: Anna Beispiel (100: Verfügbarkeit nicht erklärt).")).toBe("Team besetzbar, aber noch zu bestätigen: Anna Beispiel (Funktion 100: hat noch nicht zugesagt).");
  });
});

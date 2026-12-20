// C3 · fix:v2_personentag_uhrzeit_1220 (concept 19.2g, l. 1514) — la disponibilité horaire de la journée-personne.
// AN : l'heure est vérifiée sur le plan réel (forme de planLesen) ; données absentes = « nicht gelesen ». Jamais de motif : « Abwesend ».
// AUS : la porte rend personentagStunde elle-même ; la référence est calculée ICI, à l'exécution, par l'appel direct (aucune empreinte figée).
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { gemeinsameTage, personentagStunde } from "../regeln.js";
import { personentagUhrzeit, NICHT_GELESEN } from "../personentagUhrzeit.js";
import { personentagStundePruefer, personentagUhrzeitAn, V2_PERSONENTAG_UHRZEIT } from "../../anschluss/personentagUhrzeitTor.js";
import { planLesen } from "../../personal/lesen/planLesen.js";
import { berlinMinuten } from "../../kern/zeit.js";

afterEach(() => schalterLeserSetzen(null));
const AN = { an: () => true }, AUS = { an: () => false };
const TAG = "2026-12-14", TAG2 = "2026-12-15";
const frei = { "ma-1": [TAG], "ma-2": [TAG] };
const team = gemeinsameTage({ tage: [TAG, TAG2], personen: 2, frei });
const fenster = { von: berlinMinuten(TAG, "06:00"), bis: berlinMinuten(TAG, "14:00") };
// le plan, lu comme l'app le lit (planLesen) : une autre Schicht de ma-1 le même jour
const schicht = (engagementId, von, bis, maIds) => ({ engagementId, baustelle: "Baustelle", datum: TAG, von, bis,
  personen: maIds.map((maId) => ({ maId, name: "x", funktion: "SA" })), offenePosten: [] });
const plan = (...s) => planLesen(s).zuteilungen;

describe("C3 · AN : l'heure est vérifiée sur le plan lu", () => {
  it("tous libres sur l'heure → geprüft, 2 von 2", () => {
    const r = personentagUhrzeit(team, { fenster, frei, zuteilungen: plan(schicht("e-autre", "15:00", "20:00", ["ma-1", "ma-2"])) });
    expect(r).toMatchObject({ stundeGeprueft: true, alleFrei: true, personen: 2, frei: 2, belegt: 0, abwesend: 0, nichtGelesen: 0 });
    expect(r.stundeText).toBe("Tag frei, Uhrzeit geprüft: 2 von 2 Personen frei 06:00–14:00 Uhr");
  });
  it("une personne déjà inscrite ailleurs sur cette heure → belegt", () => {
    const r = personentagUhrzeit(team, { fenster, frei, zuteilungen: plan(schicht("e-autre", "12:00", "18:00", ["ma-1"])) });
    expect(r).toMatchObject({ stundeGeprueft: true, alleFrei: false, frei: 1, belegt: 1 });
    expect(r.stundeText).toBe("Uhrzeit geprüft: 1 von 2 Personen frei 06:00–14:00 Uhr · 1 belegt");
  });
  it("contigu = libre ([14:00, 18:00) ne chevauche pas [06:00, 14:00))", () => {
    expect(personentagUhrzeit(team, { fenster, frei, zuteilungen: plan(schicht("e-autre", "14:00", "18:00", ["ma-1", "ma-2"])) }).alleFrei).toBe(true);
  });
  it("la Schicht de l'engagement lui-même (ausser) ne bloque pas", () => {
    const z = plan(schicht("e-selbst", "06:00", "14:00", ["ma-1", "ma-2"]));
    expect(personentagUhrzeit(team, { fenster, frei, zuteilungen: z }).belegt).toBe(2);
    expect(personentagUhrzeit(team, { fenster, frei, zuteilungen: z, ausser: "e-selbst" }).alleFrei).toBe(true);
  });
  it("Abwesend : oui / non seulement, jamais de motif", () => {
    const r = personentagUhrzeit(team, { fenster, frei, zuteilungen: plan(), abwesend: { "ma-1": true, "ma-2": false } });
    expect(r).toMatchObject({ stundeGeprueft: true, alleFrei: false, abwesend: 1, frei: 1 });
    expect(r.stundeText).toBe("Uhrzeit geprüft: 1 von 2 Personen frei 06:00–14:00 Uhr · 1 Abwesend");
    expect(JSON.stringify(r)).not.toMatch(/urlaub|krank|grund|motiv/i);
  });
  it("aucun id technique dans le texte", () => {
    const r = personentagUhrzeit(team, { fenster, frei, zuteilungen: plan(schicht("e-autre", "12:00", "18:00", ["ma-1"])), abwesend: { "ma-2": true } });
    expect(r.stundeText).not.toMatch(/ma-1|ma-2|e-autre/);
  });
  it("le calcul est le même sous 25.10 et 29.03 (jour de Berlin, heures en minutes epoch)", () => {
    for (const t of ["2026-10-25", "2027-03-29", "2026-12-14"]) {
      const tm = gemeinsameTage({ tage: [t], personen: 1, frei: { a: [t] } });
      const f = { von: berlinMinuten(t, "06:00"), bis: berlinMinuten(t, "14:00") };
      expect(personentagUhrzeit(tm, { fenster: f, frei: { a: [t] }, zuteilungen: [] }).stundeText).toBe("Tag frei, Uhrzeit geprüft: 1 von 1 Personen frei 06:00–14:00 Uhr");
    }
  });
});

describe("C3 · AN : une donnée absente se dit « nicht gelesen », jamais « frei »", () => {
  it("plan non lu → nicht gelesen pour toutes les personnes", () => {
    for (const z of [null, undefined, "x", {}]) {
      const r = personentagUhrzeit(team, { fenster, frei, zuteilungen: z });
      expect(r).toMatchObject({ stundeGeprueft: false, alleFrei: false, nichtGelesen: 2, frei: 0 });
      expect(r.stundeText).toBe("Uhrzeit 06:00–14:00 Uhr nicht gelesen für 2 von 2 Personen (Wochenplan nicht gelesen)");
    }
  });
  it("absence d'une personne non lue → nicht gelesen pour elle", () => {
    const r = personentagUhrzeit(team, { fenster, frei, zuteilungen: plan(), abwesend: { "ma-1": NICHT_GELESEN, "ma-2": false } });
    expect(r).toMatchObject({ stundeGeprueft: false, nichtGelesen: 1, frei: 1 });
  });
  it("fenêtre absente ou illisible → « Uhrzeit nicht gelesen »", () => {
    for (const f of [undefined, null, {}, { von: 5, bis: 5 }, { von: "a", bis: "b" }]) {
      expect(personentagUhrzeit(team, { fenster: f, frei, zuteilungen: plan() })).toMatchObject({ stundeGeprueft: false, stundeText: "Uhrzeit nicht gelesen", fenster: null });
    }
    expect(personentagUhrzeit(team, undefined).stundeText).toBe("Uhrzeit nicht gelesen");
    expect(personentagUhrzeit(team, null).stundeText).toBe("Uhrzeit nicht gelesen");
  });
  it("aucune personne lue → « Personen nicht gelesen »", () => {
    expect(personentagUhrzeit(team, { fenster, frei: {}, zuteilungen: plan() }).stundeText).toBe("Personen nicht gelesen");
    expect(personentagUhrzeit(team, { fenster, zuteilungen: plan() }).stundeText).toBe("Personen nicht gelesen");
  });
  it("jour non commun, ou équipe non faisable → l'heure n'est pas vérifiée", () => {
    const f2 = { von: berlinMinuten(TAG2, "06:00"), bis: berlinMinuten(TAG2, "14:00") };
    expect(personentagUhrzeit(team, { fenster: f2, frei, zuteilungen: plan() })).toMatchObject({ stundeGeprueft: false, stundeText: "Tag nicht gemeinsam frei" });
    const nein = gemeinsameTage({ tage: [TAG2], personen: 2, frei });
    expect(personentagUhrzeit(nein, { fenster, frei, zuteilungen: plan() }).stundeText).toBe(personentagStunde(nein).stundeText);
    expect(personentagUhrzeit(null, { fenster, frei, zuteilungen: plan() }).stundeText).toBe("Uhrzeit nicht geprüft");
  });
  it("rien n'est écrit ni appelé : pas de réseau, entrées inchangées", () => {
    const d = { fenster, frei, zuteilungen: plan(schicht("e-autre", "12:00", "18:00", ["ma-1"])), abwesend: { "ma-2": false } };
    const avant = JSON.stringify([d, team]); const f = globalThis.fetch; let appels = 0; globalThis.fetch = () => { appels += 1; return Promise.reject(new Error("réseau")); };
    try { personentagUhrzeit(team, d); } finally { globalThis.fetch = f; }
    expect(appels).toBe(0); expect(JSON.stringify([d, team])).toBe(avant);
  });
});

describe("C3 · AUS : identique à la prod (référence calculée à l'exécution, même processus)", () => {
  it("la porte AUS rend personentagStunde ELLE-MÊME (toBe)", () => {
    expect(personentagStundePruefer(AUS)).toBe(personentagStunde);
    expect(personentagStundePruefer({})).toBe(personentagStunde);   // sans carte lue : la clé absente = AUS
  });
  it("sortie identique à l'appel direct sur 8 entrées, y compris absentes", () => {
    const entrees = [team, nein(), null, undefined, {}, { machbar: true }, { machbar: false }, gemeinsameTage()];
    for (const r of entrees) expect(JSON.stringify(personentagStundePruefer(AUS)(r, { fenster, frei, zuteilungen: plan() }))).toBe(JSON.stringify(personentagStunde(r)));
    expect(personentagStundePruefer(AUS)(team)).toEqual({ stundeGeprueft: false, stundeText: "Tag frei, Uhrzeit nicht geprüft" });
    function nein() { return gemeinsameTage({ tage: [TAG2], personen: 2, frei }); }
  });
  it("gemeinsameTage lui-même n'est pas modifié (même objet qu'avant, aucun champ ajouté)", () => {
    expect(Object.keys(team).sort()).toEqual(["gemeinsam", "jeTag", "machbar", "personentage", "stundenBereit", "stundenGefragt"]);
    expect(JSON.stringify(gemeinsameTage({ tage: [TAG, TAG2], personen: 2, frei }))).toBe(JSON.stringify(team));
  });
});

describe("C3 · la porte : la clé", () => {
  it("clé absente, « aus », autre valeur ou carte illisible → AUS", () => {
    for (const k of [undefined, "aus", "ja", "AN", true]) { schalterLeserSetzen(() => (k === undefined ? {} : { [V2_PERSONENTAG_UHRZEIT]: k })); expect(personentagUhrzeitAn()).toBe(false); expect(personentagStundePruefer()).toBe(personentagStunde); }
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(personentagUhrzeitAn()).toBe(false);
  });
  it("AN : la porte vérifie l'heure ; sans données elle dit « nicht gelesen », jamais le texte d'hier", () => {
    schalterLeserSetzen(() => ({ [V2_PERSONENTAG_UHRZEIT]: "an" }));
    expect(personentagUhrzeitAn()).toBe(true);
    const f = personentagStundePruefer();
    expect(f).not.toBe(personentagStunde);
    expect(f(team, { fenster, frei, zuteilungen: plan() }).alleFrei).toBe(true);
    expect(f(team).stundeText).toBe("Uhrzeit nicht gelesen");
    expect(personentagStundePruefer(AN)(team).stundeText).toBe("Uhrzeit nicht gelesen");
  });
});

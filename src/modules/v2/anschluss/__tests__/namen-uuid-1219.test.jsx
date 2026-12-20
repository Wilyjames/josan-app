// ============================================================
//  HOTFIX UUID (19.12.2026, ordre COORD 08:03Z ; relecture SELBST de I165 (b)) — clé EXISTANTE fix:v2_namen_verdikt_1219 (AN en
//  prod), aucune clé neuve, base PROD 5ad3b1a410. Règle : aucun identifiant technique visible, nulle part.
//   ① état LU mais vide ({}, { sd: {} }, sd sans personne) → aucun UUID : « eine Person » ;
//   ② état lu, UUID absent de la table des noms → remplacé ; les personnes connues gardent leur nom (bureau) / « Du » (MA) ;
//   ③ contexte : id d'un objet de l'état (véhicule, Zuordnung, logement) ou mot d'objet devant l'id → « ein Eintrag » ;
//   ④ la porte de sicht.js (aktuellerLeser().namenText) avec un état lu vide → aucun UUID ;
//   ⑤ clé AUS → les textes d'hier, à l'octet (aucun remplacement) ; état non lu (I165) → inchangé : « eine Person ».
//  Contre-épreuve : sans le correctif (namenSicht.js de 5ad3b1a410), ① ② ③ ④ ROUGES. Données inventées. UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { V2_NAMEN_SCHALTER, namenTafel, namenErsetzen, leserMitNamen, EINE_PERSON } from "../namenSicht.js";
import { aktuellerLeser, leserAus } from "../sicht.js";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const P1 = "0b0c0d0e-0000-4000-8000-000000000001";   // personne inconnue de la table
const P2 = "0b0c0d0e-0000-4000-8000-0000000000aa";   // personne connue (Stammdaten)
const FZ = "f0f0f0f0-1111-4111-8111-000000000002";   // véhicule de l'état
const HAUS = "a1a1a1a1-2222-4222-8222-000000000003";   // logement de l'état
const FREMD = "c3c3c3c3-3333-4333-8333-000000000004";   // objet inconnu, nommé par le texte
const AN = { "concept:v2_echte_daten_1217": "an", [V2_NAMEN_SCHALTER]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); });
const TEXT = `${P1} ist doppelt eingeplant (Nord) · Fahrzeug ${FREMD} fehlt`;

describe("HOTFIX UUID · ① état lu mais vide → aucun UUID visible", () => {
  for (const [name, s] of [["{}", {}], ["{ sd: {} }", { sd: {} }], ["sd sans personne", { sd: { mitarbeiter: [] }, weeks: [] }]]) {
    it(name, () => {
      const t = namenTafel(s);
      expect(t.nichtGelesen).toBeUndefined();   // lu (pas « nicht gelesen »)
      for (const p of ["einsatzleiter", "chefin", "mitarbeiter", ""]) {
        const out = namenErsetzen(`${P1} ist doppelt eingeplant`, t, p);
        expect(out).not.toMatch(UUID);
        expect(out).toBe(`${EINE_PERSON} ist doppelt eingeplant`);
      }
    });
  }
});

describe("HOTFIX UUID · ② état lu, UUID non résolu → remplacé ; les noms connus restent", () => {
  const STAND = { sd: { mitarbeiter: [{ id: P2, name: "Erika Beispiel" }] }, weeks: [] };
  it("bureau : la personne connue nommée, l'inconnue « eine Person »", () => {
    const out = namenErsetzen(`${P2} vertritt ${P1}`, namenTafel(STAND), "einsatzleiter");
    expect(out).toBe(`Erika Beispiel vertritt ${EINE_PERSON}`);
  });
  it("Mitarbeiter : « Du » pour lui-même, aucun autre nom, aucun id", () => {
    const out = namenErsetzen(`${P2} vertritt ${P1}`, namenTafel(STAND), "mitarbeiter", P2);
    expect(out).toBe(`Du vertritt ${EINE_PERSON}`);
    expect(namenErsetzen(`${P2} vertritt ${P1}`, namenTafel(STAND), "mitarbeiter", "x")).toBe(`${EINE_PERSON} vertritt ${EINE_PERSON}`);
  });
  it("majuscules : un UUID en majuscules est remplacé aussi", () => {
    expect(namenErsetzen(`${P1.toUpperCase()} fehlt`, namenTafel(STAND), "chefin")).toBe(`${EINE_PERSON} fehlt`);
  });
});

describe("HOTFIX UUID · ③ le contexte : un objet devient « ein Eintrag »", () => {
  const STAND = { sd: { mitarbeiter: [] }, weeks: [], fuhrpark: { fahrzeuge: [{ id: FZ, kennzeichen: "XX-1" }], zuordnungen: [{ id: "z1", fahrzeugId: FZ, mitarbeiterId: P1 }] },
    unterkuenfte: [{ id: HAUS, name: "Haus" }] };
  it("id d'un véhicule / logement de l'état → « ein Eintrag », même sans mot d'objet", () => {
    const t = namenTafel(STAND);
    expect(namenErsetzen(`${FZ} ist belegt; ${HAUS} voll; ${P1} fehlt`, t, "fuhrpark")).toBe(`ein Eintrag ist belegt; ein Eintrag voll; ${EINE_PERSON} fehlt`);
  });
  it("mot d'objet devant un id inconnu → « ein Eintrag » ; une personne reste « eine Person »", () => {
    const out = namenErsetzen(TEXT, namenTafel({}), "einsatzleiter");
    expect(out).toBe(`${EINE_PERSON} ist doppelt eingeplant (Nord) · Fahrzeug ein Eintrag fehlt`);
    expect(out).not.toMatch(UUID);
  });
  it("la Zuordnung (mitarbeiterId) ne fait pas d'une personne un objet", () => {
    expect(namenTafel(STAND).dinge.has(P1)).toBe(false);
  });
});

describe("HOTFIX UUID · ④ la porte de sicht.js, état lu vide", () => {
  it("aktuellerLeser().namenText : aucun UUID, profils du bureau et Mitarbeiter", () => {
    karte(AN);
    appStandMelden({ weeks: [], sd: {} });
    for (const p of ["einsatzleiter", "teamleiter", "mitarbeiter"]) {
      alsProfil(p);
      const L = aktuellerLeser();
      expect(typeof L.namenText).toBe("function");
      expect(L.namenText(TEXT)).not.toMatch(UUID);
    }
  });
});

describe("HOTFIX UUID · ⑤ clé AUS = octet ; état non lu = I165", () => {
  for (const v of [undefined, "aus", "AN", "true"]) {
    it(`clé ${String(v)} : leserMitNamen rend le lecteur lui-même, les textes d'hier`, () => {
      karte(v === undefined ? {} : { [V2_NAMEN_SCHALTER]: v });
      const L = leserAus({ profil: "einsatzleiter" });
      expect(leserMitNamen(L, {}, null)).toBe(L);
    });
  }
  it("état non lu (null) : « eine Person » comme I165", () => {
    expect(namenErsetzen(`${P1} fehlt`, namenTafel(null), "chefin")).toBe(`${EINE_PERSON} fehlt`);
  });
});

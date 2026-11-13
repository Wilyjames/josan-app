// ============================================================
//  T41 (12.11.2026) — LN signé : le signataire reconnu par son compte.
//  Preuve : unterschrift.js:305 comparait l'hôte du mode client par le NOM.
//  ① AN : un homonyme (même nom, autre compte) est refusé ;
//  ② AN : le vrai compte passe ;
//  ③ AUS : la réponse d'hier, à l'identique (l'homonyme passe encore, l'entrée
//     de signature n'a aucune clé de plus) ;
//  ④ AN : la signature porte `konto`, le nom reste affiché.
//  DONNÉES ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const karte = {};
vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (d) => karte[d] === "an" }));

const U = await import("../unterschrift.js");
const SK = await import("../signaturKonto.js");

const ZONE = { id: "auftraggeber", label: "Auftraggeber", recht: { art: U.RECHT_ART.KUNDE } };
const ECHT = { name: "Anna Beispiel", maId: "ma-anna-1", konto: "konto-1", drole: "mitarbeiter" };
const HOMONYM = { name: "Anna Beispiel", maId: "ma-anna-2", konto: "konto-2", drole: "mitarbeiter" };
const SITZUNG = Object.freeze({ dokumentId: "lnw-t41", version: 1, zone: "auftraggeber",
  gastgeber: "Anna Beispiel", gastgeberMaId: "ma-anna-1", geoeffnetAm: null });
const urteil = (person) => U.kundenModusGesteFehler(SITZUNG, { dokumentId: "lnw-t41", zone: ZONE, person, ereignisId: "kmo-1" });

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; });

describe("T41 · l'hôte du mode client par son compte", () => {
  it("① AN : un homonyme (même nom, autre compte) est refusé", () => {
    karte[SK.SIGNATUR_KONTO_SCHALTER] = "an";
    const r = urteil(HOMONYM);
    expect(r && r.code).toBe("kundenmodus_anderer_gastgeber");
    // le nom reste affiché dans le refus
    expect(r.gastgeber).toBe("Anna Beispiel");
  });
  it("② AN : le vrai compte passe", () => {
    karte[SK.SIGNATUR_KONTO_SCHALTER] = "an";
    expect(urteil(ECHT)).toBeNull();
  });
  it("② AN : la même personne sans id face à une session qui en a un est refusée", () => {
    karte[SK.SIGNATUR_KONTO_SCHALTER] = "an";
    expect(urteil({ name: "Anna Beispiel" }) && urteil({ name: "Anna Beispiel" }).code).toBe("kundenmodus_anderer_gastgeber");
  });
  it("③ AUS : à l'identique d'hier (le nom juge ; l'homonyme passe, un autre nom non)", () => {
    expect(urteil(HOMONYM)).toBeNull();
    expect(urteil(ECHT)).toBeNull();
    expect(urteil({ name: "Bruno Beispiel", maId: "ma-anna-1" }).code).toBe("kundenmodus_anderer_gastgeber");
    karte[SK.SIGNATUR_KONTO_SCHALTER] = "aus";
    expect(urteil(HOMONYM)).toBeNull();
  });
});

describe("T41 · la signature porte le compte (AN), rien de plus (AUS)", () => {
  const dok = { id: "lnw-t41", vorlage: "checkliste", zustand: "gesendet", version: 1, unterschriften: [] };
  const zonen = [{ id: "ma", label: "MA", recht: { art: U.RECHT_ART.PROFIL, drolen: ["mitarbeiter"] }, papier: false }];
  const geste = () => U.unterschreiben(dok, zonen, { zone: "ma", person: ECHT, bild: "data:image/png;base64,AA", zeit: "2026-11-12T08:00:00.000Z", ereignisId: "e-1" });
  it("④ AN : `konto` = le compte, le nom reste celui affiché", () => {
    karte[SK.SIGNATUR_KONTO_SCHALTER] = "an";
    const r = geste();
    expect(r.refus).toBeUndefined();
    const u = r.dokument.unterschriften[0];
    expect(u.konto).toBe("konto-1");
    expect(u.name).toBe("Anna Beispiel");
  });
  it("③ AUS : l'entrée garde exactement ses clés d'hier", () => {
    const r = geste();
    expect(r.refus).toBeUndefined();
    expect("konto" in r.dokument.unterschriften[0]).toBe(false);
  });
  it("mitKonto : AUS rend la même référence ; AN remplit depuis la session", async () => {
    const p = { name: "Anna Beispiel", maId: "ma-anna-1" };
    expect(await SK.mitKonto(p, { an: false, lesen: async () => "konto-1" })).toBe(p);
    expect((await SK.mitKonto(p, { an: true, lesen: async () => "konto-1" })).konto).toBe("konto-1");
    expect(await SK.mitKonto(p, { an: true, lesen: async () => "" })).toBe(p);
  });
});

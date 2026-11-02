// Tests du Schwarzes Brett (P6) : fabrique, filtrage par Zielgruppe & validité,
// accusés de lecture, et migration depuis l'ancien brett/brettack.
import { describe, it, expect } from "vitest";
import {
  baueAnschlag, sichtbarFuer, istGueltig, leserTokens,
  anschlaegeFuer, alleAnschlaege, hatGelesen, lesungenBilanz, ungeleseneAnzahl,
  migriereBrett, ZIELGRUPPE_ALLE,
} from "../logic.js";

describe("baueAnschlag", () => {
  it("normalise et remplit les valeurs par défaut", () => {
    const a = baueAnschlag({ text: "  Achtung  " });
    expect(a.text).toBe("Achtung");
    expect(a.titel).toBe("Achtung"); // titre dérivé du texte
    expect(a.zielgruppe).toBe(ZIELGRUPPE_ALLE);
    expect(a.id).toBeTruthy();
    expect(a.ts).toBeTruthy();
  });
  it("normalise une Zielgruppe unique en tableau", () => {
    expect(baueAnschlag({ titel: "x", zielgruppe: "sakra" }).zielgruppe).toEqual(["sakra"]);
    expect(baueAnschlag({ titel: "x", zielgruppe: ["sakra", "dispo"] }).zielgruppe).toEqual(["sakra", "dispo"]);
  });
});

describe("leserTokens", () => {
  it("Mitarbeiter simple", () => {
    expect(leserTokens({})).toEqual(["mitarbeiter"]);
  });
  it("Sakra", () => {
    expect(leserTokens({ istSakra: true })).toEqual(["mitarbeiter", "sakra"]);
  });
  it("Dispo avec rôle", () => {
    expect(leserTokens({ istDispo: true, drole: "lnb" })).toEqual(["dispo", "lnb"]);
  });
});

describe("sichtbarFuer", () => {
  it("Zielgruppe alle → visible pour tous", () => {
    expect(sichtbarFuer({ zielgruppe: "alle" }, ["mitarbeiter"])).toBe(true);
    expect(sichtbarFuer({ zielgruppe: ["alle"] }, [])).toBe(true);
  });
  it("ciblée : visible uniquement si un token correspond", () => {
    const a = { zielgruppe: ["sakra"] };
    expect(sichtbarFuer(a, ["mitarbeiter", "sakra"])).toBe(true);
    expect(sichtbarFuer(a, ["mitarbeiter"])).toBe(false);
  });
});

describe("istGueltig", () => {
  const now = new Date("2026-07-18T12:00:00Z");
  it("sans date de fin → toujours valide", () => {
    expect(istGueltig({}, now)).toBe(true);
  });
  it("date future → valide, date passée → invalide", () => {
    expect(istGueltig({ gueltigBis: "2026-07-20" }, now)).toBe(true);
    expect(istGueltig({ gueltigBis: "2026-07-18" }, now)).toBe(true); // le jour même reste valide
    expect(istGueltig({ gueltigBis: "2026-07-17" }, now)).toBe(false);
  });
});

describe("anschlaegeFuer", () => {
  const now = new Date("2026-07-18T12:00:00Z");
  const store = { items: [
    baueAnschlag({ id: "a", titel: "Alle", zielgruppe: "alle", ts: "2026-07-10T00:00:00Z" }),
    baueAnschlag({ id: "s", titel: "Sakra", zielgruppe: ["sakra"], ts: "2026-07-12T00:00:00Z" }),
    baueAnschlag({ id: "abgelaufen", titel: "Alt", zielgruppe: "alle", gueltigBis: "2026-07-01", ts: "2026-07-01T00:00:00Z" }),
  ] };
  it("Mitarbeiter non-Sakra : voit 'alle' mais pas la ciblée Sakra ni l'expirée", () => {
    const r = anschlaegeFuer(store, leserTokens({}), now);
    expect(r.map((a) => a.id)).toEqual(["a"]);
  });
  it("Sakra : voit 'alle' + la ciblée Sakra, plus récente d'abord", () => {
    const r = anschlaegeFuer(store, leserTokens({ istSakra: true }), now);
    expect(r.map((a) => a.id)).toEqual(["s", "a"]);
  });
  it("alleAnschlaege inclut aussi l'expirée (vue gestion)", () => {
    expect(alleAnschlaege(store).length).toBe(3);
  });
});

describe("accusés de lecture", () => {
  const lesungen = { a: { ben: "t1", anna: "t2" }, s: { ben: "t3" } };
  it("hatGelesen", () => {
    expect(hatGelesen(lesungen, "a", "ben")).toBe(true);
    expect(hatGelesen(lesungen, "s", "anna")).toBe(false);
    expect(hatGelesen(lesungen, "a", null)).toBe(false);
  });
  it("lesungenBilanz", () => {
    // n°54 : le bilan porte deux champs de plus — les lectures de la
    // Disposition, comptees a part au lieu de gonfler le ratio des Mitarbeiter.
    expect(lesungenBilanz(lesungen, "a", 5)).toMatchObject({ gelesen: 2, gesamt: 5 });
    expect(lesungenBilanz(lesungen, "unbekannt", 5)).toMatchObject({ gelesen: 0, gesamt: 5 });
  });
  it("ungeleseneAnzahl", () => {
    const liste = [{ id: "a" }, { id: "s" }, { id: "neu" }];
    expect(ungeleseneAnzahl(liste, lesungen, "ben")).toBe(1); // a & s lus, neu non lu
    expect(ungeleseneAnzahl(liste, lesungen, "anna")).toBe(2); // seul a lu
    expect(ungeleseneAnzahl(liste, lesungen, null)).toBe(0);
  });
});

describe("migriereBrett — migration legacy", () => {
  const brett = [
    { id: "b1", text: "Sicherheitsunterweisung", von: "GF", wichtig: true, ts: "2026-07-01T00:00:00Z" },
    { id: "b2", text: "Sommerfest", von: "GF", wichtig: false, ts: "2026-07-02T00:00:00Z" },
  ];
  const brettAck = { b1: { dorian: "2026-07-01T08:00:00Z" } };
  it("convertit en Anschläge (Zielgruppe alle) et reporte les accusés", () => {
    const r = migriereBrett(brett, brettAck, { items: [] }, {});
    expect(r.migriert).toBe(2);
    expect(r.items.map((a) => a.id)).toEqual(["b1", "b2"]);
    expect(r.items[0].zielgruppe).toBe(ZIELGRUPPE_ALLE);
    expect(r.items[0].migriert).toBe(true);
    expect(r.lesungen.b1).toEqual({ dorian: "2026-07-01T08:00:00Z" });
  });
  it("idempotente : ne réimporte pas un id déjà présent", () => {
    const store = { items: [baueAnschlag({ id: "b1", titel: "x" })] };
    const r = migriereBrett(brett, brettAck, store, {});
    expect(r.migriert).toBe(1); // seul b2 est nouveau
    expect(r.items.map((a) => a.id)).toEqual(["b1", "b2"]);
  });
});

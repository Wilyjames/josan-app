// V2 · T-C vague 2 · lecteur scripts/v2-resilienz/bruchstellen-lesen.mjs, testé sur des données INVENTÉES de même forme
// que les tables (Prod nicht gelesen : voir le rapport). Lecture seule prouvée ; sortie sans identifiant en clair.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { abfragen, aufbauen, messen, dateiPorte, traegerVereinfacht } from "../../../../../scripts/v2-resilienz/bruchstellen-lesen.mjs";
import { nurLesend } from "../../../../../scripts/kollision/messung.mjs";

const FIX = resolve(__dirname, "fixtures/prod-form-erfunden.json");

describe("requêtes nommées", () => {
  const q = abfragen("2026-12-14", 7);
  it("toutes passent nurLesend (SELECT/WITH, une instruction, aucun mot d'écriture)", () => {
    for (const [, sql] of Object.entries(q)) expect(() => nurLesend(sql)).not.toThrow();
  });
  it("aucune colonne de nom, d'adresse, de téléphone ni de courriel n'est lue", () => {
    for (const sql of Object.values(q)) expect(sql).not.toMatch(/\b(name|gemeldet_name|abgerechnet_name|adresse|telefon|email|kontakt|eigentuemer|kennzeichen)\b/);
  });
  it("--heute obligatoire", () => expect(() => abfragen("heute")).toThrow());
});

describe("rejeu sur données inventées de forme réelle", () => {
  it("agrégats : V-1 rupture unique (Schicht avec auto), V-2 en panne sans effet, la maison et les titulaires rejoués", async () => {
    const a = await messen({ abfrage: dateiPorte(FIX), heute: "2026-12-14", tage: 7 });
    expect(a.fahrzeuge).toMatchObject({ geprueft: 2, mitBetroffenen: 1, einzelpunkte: 1, ohneErsatz: 1 });
    expect(a.unterkuenfte).toMatchObject({ geprueft: 1, einzelpunkte: 1 });
    expect(a.titulare).toMatchObject({ geprueft: 2 });
    expect(a.fehlt).toEqual({ schichtenOhneZeit: 1, schichtenOhneTeam: 0, belegungenOffen: 0 });
    expect(a.regelBuero).toBe("vereinfacht");
    expect(a.quellen.fuehrerscheine).toBe("nicht gelesen");
    expect(a.vollstaendig).toBe(false);
  });
  it("la sortie ne contient AUCUN identifiant de la source (refs hachées)", async () => {
    const a = await messen({ abfrage: dateiPorte(FIX), heute: "2026-12-14", tage: 7 });
    expect(JSON.stringify(a)).not.toMatch(/00000000-0000-4000-8000/);
    expect(a.rangliste.every((x) => /^[a-z]{2}-[0-9a-f]{8}$/.test(x.ref))).toBe(true);
  });
  it("une requête absente du fichier est un REFUS, jamais un vide", async () => {
    const porte = async (name) => { if (name === "schichten") throw new Error("REFUS : absente"); return []; };
    await expect(messen({ abfrage: porte, heute: "2026-12-14" })).rejects.toThrow(/REFUS/);
  });
  it("Belegung de l'app (bis = dernière nuit incluse) → abreise exclue = bis + 1", () => {
    const e = aufbauen({ fahrzeuge: [], fahrzeug_zuordnungen: [], schichten: [], schicht_zeilen: [], unterkuenfte: [{ id: "u", status: "Aktiv", plaetze: 1 }],
      unterkunft_belegungen: [{ id: "b", unterkunft_id: "u", mitarbeiter_id: "m", von: "2026-12-14", bis: "2026-12-15" }], tagesbericht_funktionen: [], tagesbericht_zuordnungen: [], tagesbericht_fenster: [] }, { heute: "2026-12-14", tage: 7 });
    expect(e.betten.bedarfe[0]).toMatchObject({ anreise: "2026-12-14", abreise: "2026-12-16" });
  });
  it("règle de suppléance simplifiée : week-end personne, sinon titulaire puis relais", () => {
    const w = { funktionen: [{ id: "f" }], zuordnungen: [{ profil_id: "h", funktion_id: "f", art: "haupt", gueltig_ab: "2026-01-01" }, { profil_id: "v", funktion_id: "f", art: "vertretung", rang: 1, gueltig_ab: "2026-01-01" }], fenster: [{ profil_id: "h", von: "2026-12-15", bis: "2026-12-15" }] };
    expect(traegerVereinfacht("f", "2026-12-14", w)).toMatchObject({ art: "haupt", traeger: "h" });
    expect(traegerVereinfacht("f", "2026-12-15", w)).toMatchObject({ art: "vertretung", traeger: "v" });
    expect(traegerVereinfacht("f", "2026-12-19", w)).toMatchObject({ art: "ungedeckt", werktag: false });
    expect(traegerVereinfacht("x", "2026-12-14", w)).toBeNull();
  });
});

// 09.11.2026 · SUCHE-MODULE L1 — banc des sources de recherche de Personal (lire / champs / ouvrir + garde santé).
import { describe, it, expect } from "vitest";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";
import { personalSucheEintraege as personalSucheQuellen, personalSuchQuellen, PERSONAL_SUCHE_KATEGORIEN } from "../sucheQuellen.js";

const mitarbeiter = [{ id: "enno-sandmark", name: "Enno Sandmark" }, { id: "arvid-brachfeld", name: "Arvid Brachfeld" }];
const vw = {
  dokumentTypen: [
    { id: "dt-sipo", name: "SiPO-Schein (Sicherungsposten)", kategorie: "schein" },
    { id: "dt-g25", name: "G25-Untersuchung", kategorie: "medizinisch" },
    { id: "dt-x", name: "Unbekannte Art", kategorie: "geheim" },
  ],
  maDokumente: [
    { id: "md-1", mitarbeiterId: "enno-sandmark", typId: "dt-sipo", ablaufAm: "2026-11-24", notiz: null },
    { id: "md-2", mitarbeiterId: "arvid-brachfeld", typId: "dt-g25", ablaufAm: "2027-11-14", notiz: "Betriebsärztliche Untersuchung", fname: "G25_Arvid.pdf" },
    { id: "md-3", mitarbeiterId: "arvid-brachfeld", typId: "dt-x", notiz: "geheim" },
    { id: "md-4", mitarbeiterId: "arvid-brachfeld", typId: "dt-sipo", deletedAt: "2026-10-01" },
  ],
  schulungen: [{ id: "sch-1", mitarbeiterId: "enno-sandmark", thema: "SiPO-Auffrischung", datum: "2026-09-30" }, { id: "sch-3", mitarbeiterId: null, thema: "Sicherheitsunterweisung" }],
  urlaubKonto: { "enno-sandmark": { jahr: 2026 }, "geist": { jahr: 2026 } },
  kostenPositionen: [{ id: "kp-5", kategorie: "verpflegung", bezeichnung: "Verpflegung Nachtschicht", baustelle: "Bahnhof Bruchsal", datum: "2026-11-06" },
    { id: "kp-7", kategorie: "frei", kategorieFrei: "Büromaterial", bezeichnung: "Drucker & Papier" }],
  psaArtikel: [{ id: "psa-helm", name: "Schutzhelm", einheit: "Stück" }],
  psaBestellungen: [{ id: "psb-3", artikelName: "Arbeitshandschuhe", status: "offen", lieferant: "Würth" }],
  maFunktionen: { "enno-sandmark": ["100 SiPO", "325 BÜP"] },
};
const q = personalSucheQuellen({ vw, mitarbeiter });
const alle = q.flatMap((x) => x.eintraege);
const finde = (text) => alle.filter((e) => e.felder.some((f) => f.toLowerCase().includes(text.toLowerCase())));

describe("SUCHE-MODULE L1 · sources Personal", () => {
  it("lire : une source par catégorie, dans l'ordre du menu", () => {
    expect(q.map((x) => x.key)).toEqual(PERSONAL_SUCHE_KATEGORIEN.map((k) => k.key));
    expect(q.find((x) => x.key === "mitarbeiter").eintraege).toHaveLength(2);
    expect(q.find((x) => x.key === "psa").eintraege).toHaveLength(2);
  });
  it("champs : nom, fonction, chantier, catégorie libre, fournisseur", () => {
    expect(finde("sandmark").map((e) => e.kategorie)).toEqual(expect.arrayContaining(["mitarbeiter", "dokument", "schulung", "urlaub"]));
    expect(finde("325 BÜP").map((e) => e.id)).toEqual(["mitarbeiter:enno-sandmark"]);
    expect(finde("bruchsal").map((e) => e.id)).toEqual(["kosten:kp-5"]);
    expect(finde("büromaterial").map((e) => e.id)).toEqual(["kosten:kp-7"]);
    expect(finde("würth").map((e) => e.id)).toEqual(["psa:psb-3"]);
    expect(finde("unterweisung")[0].untertitel).toMatch(/^alle/);
  });
  it("ouvrir : l'écran de l'objet, et l'objet", () => {
    expect(finde("SiPO-Schein")[0].ziel).toEqual({ view: "dokumente", objektId: "md-1", personId: "enno-sandmark" });
    expect(finde("Drucker")[0].ziel).toEqual({ view: "kosten", objektId: "kp-7" });
    expect(finde("Schutzhelm")[0].ziel).toEqual({ view: "psakleidung", objektId: "psa-helm", art: "artikel" });
    expect(finde("Brac").find((e) => e.kategorie === "mitarbeiter").ziel.view).toBe("dokumente");
  });
  it("garde santé : aucune pièce médicale ni de catégorie inconnue dans l'index", () => {
    expect(finde("G25")).toEqual([]);
    expect(finde("Betriebsärztliche")).toEqual([]);
    expect(finde("geheim")).toEqual([]);
    expect(alle.some((e) => e.id === "dokument:md-2" || e.id === "dokument:md-3")).toBe(false);
  });
  it("corbeille et fantômes : rien d'effacé, aucun compte sans personne", () => {
    expect(alle.some((e) => e.id === "dokument:md-4")).toBe(false);
    expect(alle.some((e) => e.id === "urlaub:geist")).toBe(false);
  });
  it("vide : sans données, des sources vides et aucune exception", () => {
    expect(personalSucheQuellen({}).every((x) => Array.isArray(x.eintraege) && x.eintraege.length === 0)).toBe(true);
  });
  it("forme <ModulSuche> : la recherche partagée trouve, groupe et ouvre", () => {
    const geoeffnet = [];
    const quellen = personalSuchQuellen({ vw, mitarbeiter, oeffnen: (z, k) => geoeffnet.push([z.view, k, z.personId || null]) });
    const g = modulSuchen(quellen, "sandm");
    expect(g.map((x) => x.id)).toEqual(["mitarbeiter", "dokument", "schulung", "urlaub"]);
    expect(g[1].treffer[0]).toMatchObject({ titel: "SiPO-Schein (Sicherungsposten)", art: "Schein", schluessel: "dokument:md-1" });
    g[1].treffer[0].quelle.oeffnen(g[1].treffer[0].objekt);
    expect(geoeffnet).toEqual([["dokumente", "dokument:md-1", "enno-sandmark"]]);
    expect(modulSuchen(quellen, "g25")).toEqual([]);
  });
  it("droits : seules les catégories dont l'écran est au menu du profil", () => {
    expect(personalSuchQuellen({ vw, mitarbeiter, menu: ["urlaubverw", "konto"] }).map((q) => q.id)).toEqual(["urlaub"]);
    expect(personalSuchQuellen({ vw, mitarbeiter, menu: ["dokumente", "schulungen", "psakleidung"] }).map((q) => q.id)).toEqual(["mitarbeiter", "dokument", "schulung", "psa"]);
    expect(personalSuchQuellen({ vw, mitarbeiter, menu: [] })).toEqual([]);
  });
});

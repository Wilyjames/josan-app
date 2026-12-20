// Tests des notifications événementielles du planning (trous A1 + A3) :
//  A1 — « Baustelle storniert » ciblée sur les Mitarbeiter planifiés ;
//  A3 — « Material geplant » ciblée sur le SEUL profil Materialwirtschaft.
import { describe, it, expect } from "vitest";
import {
  STORNO_STATUS, istStornoStatus, stornoLabel, baustelleStorniertNotif,
  stornoNotifikationen, materialGeplantNotif,
  materialAusgegebenNotif, materialBestandNiedrigNotif, materialRueckgabeFaelligNotif,
  materialMitgenommenNotif, materialUebergabeAnnahmeNotif, baustelleGeloeschtNotif,
  zuweisungStatusNotif, schichtZuweisungNotif, schichtAenderungNotif,
  aufgabeZugewiesenNotif, organisationVorgeschlagenNotif, organisationAkzeptiertNotif,
} from "../ereignisse.js";
import { passtZuWho } from "../logic.js";

const maId = (name) => ({
  "Enno Sandmark": "enno-sandmark",
  "Arvid Brachfeld": "arvid-brachfeld",
  "Linus Tannreich": "linus-tannreich",
}[name] || null);

const eins = (over = {}) => ({ id: "b0:t0:p0", name: "Enno Sandmark", baustelle: "Bf Bruchsal", ...over });

describe("A1 — istStornoStatus / stornoLabel", () => {
  it("reconnaît storniert + les trois variantes Ausfallschicht (Wortlaut §3)", () => {
    expect(STORNO_STATUS).toEqual([
      "Storniert", "Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt",
    ]);
    for (const s of STORNO_STATUS) expect(istStornoStatus(s)).toBe(true);
  });
  it("un statut normal (ou vide) ne déclenche jamais", () => {
    expect(istStornoStatus("Erfolgreich")).toBe(false);
    expect(istStornoStatus("Problem")).toBe(false);
    expect(istStornoStatus("")).toBe(false);
    expect(istStornoStatus(null)).toBe(false);
  });
  it("stornoLabel reste lisible pour chaque statut", () => {
    expect(stornoLabel("Storniert")).toBe("Storniert");
    expect(stornoLabel("Ausfallschicht unbezahlt")).toBe("Ausfall · unbezahlt");
  });
});

describe("A1 — baustelleStorniertNotif : payload ciblé Mitarbeiter", () => {
  it("porte an:'ma:<id>', le titre fixe et ouvre le plan du MA", () => {
    const n = baustelleStorniertNotif("enno-sandmark", "Bf Bruchsal", "Storniert");
    expect(n).toMatchObject({
      an: "ma:enno-sandmark", typ: "baustelle_storniert",
      prioritaet: "wichtig", titel: "Baustelle storniert", ziel: { tab: "plan" },
    });
    expect(n.text).toContain("Bf Bruchsal");
    expect(n.text).toContain("findet nicht statt");
  });
});

describe("A1 — stornoNotifikationen : ciblage & exclusions", () => {
  it("un statut non-storno ne génère rien", () => {
    expect(stornoNotifikationen([eins()], "Erfolgreich", maId)).toEqual([]);
  });
  it("une notification par Mitarbeiter planifié unique, jamais de diffusion", () => {
    const list = [eins({ id: "p0", name: "Enno Sandmark" }), eins({ id: "p1", name: "Arvid Brachfeld" })];
    const out = stornoNotifikationen(list, "Storniert", maId);
    expect(out.map((n) => n.an).sort()).toEqual(["ma:arvid-brachfeld", "ma:enno-sandmark"]);
    // ciblé : aucune notif « dispo » ni « ma:* »
    expect(out.every((n) => n.an.startsWith("ma:") && n.an !== "ma:*")).toBe(true);
  });
  it("déduplique un même Mitarbeiter présent sur plusieurs lignes", () => {
    const list = [eins({ id: "p0", name: "Enno Sandmark" }), eins({ id: "p1", name: "Enno Sandmark" })];
    expect(stornoNotifikationen(list, "Ausfallschicht", maId)).toHaveLength(1);
  });
  it("exclut celui qui a déjà refusé (abgelehnt) — rien à annuler pour lui", () => {
    const list = [eins({ id: "p0", name: "Enno Sandmark" }), eins({ id: "p1", name: "Arvid Brachfeld" })];
    const statusMap = new Map([["p1", { st: "abgelehnt" }]]);
    const out = stornoNotifikationen(list, "Storniert", maId, statusMap);
    expect(out.map((n) => n.an)).toEqual(["ma:enno-sandmark"]);
  });
  it("ignore un nom sans id résoluble", () => {
    const out = stornoNotifikationen([eins({ name: "Unbekannt X" })], "Storniert", maId);
    expect(out).toEqual([]);
  });
  it("la notification n'atteint QUE le MA visé (passtZuWho)", () => {
    const [n] = stornoNotifikationen([eins()], "Storniert", maId);
    expect(passtZuWho(n, { art: "ma", id: "enno-sandmark" })).toBe(true);
    expect(passtZuWho(n, { art: "ma", id: "arvid-brachfeld" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "master" })).toBe(false);
  });
});

describe("A3 — materialGeplantNotif : ciblée Materialwirtschaft", () => {
  it("porte an:'dispo:material', typ:'material_geplant' et ouvre la vue material", () => {
    const n = materialGeplantNotif("Bf Bruchsal", { wi: 0, tag: "13.07-19.07.26", bi: 2 });
    expect(n).toMatchObject({
      an: "dispo:material", typ: "material_geplant", prioritaet: "wichtig",
      titel: "Material geplant", ziel: { view: "material", wi: 0, tag: "13.07-19.07.26", bi: 2 },
    });
    expect(n.text).toContain("Bf Bruchsal");
  });
  it("n'atteint QUE le profil Materialwirtschaft — jamais les autres Dispo ni les MA", () => {
    const n = materialGeplantNotif("Bf Bruchsal");
    expect(passtZuWho(n, { art: "dispo", drole: "material" })).toBe(true);
    for (const drole of ["chefin", "einsatzleiter", "lohn", "kraftstoff", "lnb", "statistiker"])
      expect(passtZuWho(n, { art: "dispo", drole })).toBe(false);
    // n°59 — l'Administrator voit tout le Dispo ; les MA, jamais.
    expect(passtZuWho(n, { art: "dispo", drole: "master" })).toBe(true);
    expect(passtZuWho(n, { art: "ma", id: "enno-sandmark" })).toBe(false);
  });
});

describe("Material — toutes les alertes importantes passent aussi par la cloche", () => {
  it("cible le Mitarbeiter lors d'une Ausgabe et ouvre Mein Material", () => {
    expect(materialAusgegebenNotif("enno-sandmark", { artikel: "ATWS", menge: "1 Stück", baustelle: "Karlsruhe" }))
      .toMatchObject({ an: "ma:enno-sandmark", typ: "material_ausgegeben", prioritaet: "wichtig", ziel: { tab: "material" } });
  });
  it("cible Materialwirtschaft quand le stock passe sous le minimum", () => {
    expect(materialBestandNiedrigNotif({ id: "a1", name: "Leitkegel", bestand: 2, mindest: 5 }))
      .toMatchObject({ id: "material-bestand:a1", an: "dispo:material", typ: "material_bestand_niedrig", prioritaet: "wichtig", ziel: { view: "material" } });
    expect(materialBestandNiedrigNotif({ id: "a1", bestand: 0, mindest: 5 }).prioritaet).toBe("kritisch");
  });
  it("rappelle la Rückgabe au seul Mitarbeiter concerné", () => {
    expect(materialRueckgabeFaelligNotif("enno-sandmark", { artikel: "ATWS" }))
      .toMatchObject({ an: "ma:enno-sandmark", typ: "material_rueckgabe_faellig", prioritaet: "wichtig", ziel: { tab: "material" } });
  });
  it("notifie Materialwirtschaft des actions physiques du Mitarbeiter", () => {
    expect(materialMitgenommenNotif({artikel:"GMSR",maName:"Enno",zustand:"einsatzbereit"}))
      .toMatchObject({an:"dispo:material",typ:"material_mitgenommen",ziel:{view:"material"}});
    expect(materialUebergabeAnnahmeNotif({artikel:"GMSR",maName:"Enno"}))
      .toMatchObject({an:"dispo:material",typ:"material_uebergabe_bestaetigt",ziel:{view:"material"}});
  });
});

describe("suppression d'une Baustelle", () => {
  it("avertit uniquement le Mitarbeiter auparavant planifie", () => {
    const n=baustelleGeloeschtNotif("enno-sandmark","Hamburg");
    expect(n).toMatchObject({an:"ma:enno-sandmark",typ:"baustelle_geloescht",prioritaet:"kritisch",ziel:{tab:"plan"}});
    expect(n.text).toContain("Hamburg");
  });
});

// Wortlaut 18.07 — routage prioritaire + ciblage (deep-link)
describe("routage prioritaire des réponses & planifications", () => {
  it("réponse MA → Einsatzplanung en priorité ; absage = wichtig, bestätigt = info", () => {
    const ab = zuweisungStatusNotif({ name: "Arvid Brachfeld", status: "abgelehnt", baustelle: "Bf Bruchsal", tag: "13.07-19.07.26", grund: "krank", ziel: { weekTag: "13.07-19.07.26", bi: 2 } });
    expect(ab).toMatchObject({ an: "dispo:einsatzleiter", typ: "zuweisung_status", prioritaet: "wichtig", ziel: { view: "plan", weekTag: "13.07-19.07.26", bi: 2 } });
    expect(ab.text).toContain("krank");
    expect(passtZuWho(ab, { art: "dispo", drole: "einsatzleiter" })).toBe(true);
    expect(passtZuWho(ab, { art: "ma", id: "arvid-brachfeld" })).toBe(false);
    expect(zuweisungStatusNotif({ name: "X", status: "bestaetigt" }).prioritaet).toBe("info");
  });
  it("MA planifié → le Mitarbeiter concerné (wichtig) ; ziel deep-link block/tag", () => {
    const n = schichtZuweisungNotif("enno-sandmark", "Bf Bruchsal", { weekTag: "13.07-19.07.26", block: 2, tag: 1 });
    expect(n).toMatchObject({ an: "ma:enno-sandmark", typ: "schicht_zuweisung", prioritaet: "wichtig", ziel: { tab: "plan", weekTag: "13.07-19.07.26", block: 2, tag: 1 } });
    expect(passtZuWho(n, { art: "ma", id: "enno-sandmark" })).toBe(true);
    expect(passtZuWho(n, { art: "ma", id: "arvid-brachfeld" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "einsatzleiter" })).toBe(false);
  });
  it("Schicht geändert → le MA concerné (kritisch), à re-bestätigen", () => {
    const n = schichtAenderungNotif("linus-tannreich", "Mannheim Rbf", { weekTag: "13.07-19.07.26", block: 3, tag: 1 });
    expect(n).toMatchObject({ an: "ma:linus-tannreich", typ: "schicht_aenderung", prioritaet: "kritisch", ziel: { tab: "plan", block: 3, tag: 1 } });
  });
});

describe("Todos — délégation à une Abteilung (notif + Organisation + Frist)", () => {
  it("assignation → le profil-cible reçoit la notif (organiser + Frist), livrée à lui seul", () => {
    const n = aufgabeZugewiesenNotif("fuhrpark", { titel: "Sprinter holen", deadline: "2026-07-22T00:00:00.000Z", prioritaet: "wichtig", von: "teamleiter" });
    expect(n).toMatchObject({ an: "dispo:fuhrpark", typ: "aufgabe_zugewiesen", prioritaet: "wichtig", ziel: { view: "todos" } });
    expect(n.text).toMatch(/Organisation vorschlagen/);
    expect(n.text).toMatch(/Frist einhalten/);
    expect(n.text).toContain("22.07.2026");   // AUDIT A3 (30.11) : la Frist à l'allemande
    // ciblage domaine : livré au Fuhrpark, pas à un autre profil
    expect(passtZuWho(n, { art: "dispo", drole: "fuhrpark" })).toBe(true);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn" })).toBe(false);
    expect(passtZuWho(n, { art: "ma", id: "x" })).toBe(false);
  });

  it("priorité kritisch conservée", () => {
    expect(aufgabeZugewiesenNotif("verwaltung", { titel: "X", prioritaet: "kritisch" }).prioritaet).toBe("kritisch");
  });

  it("Organisation proposée → retour à l'Auftraggeber:in (Überwachung)", () => {
    const n = organisationVorgeschlagenNotif("teamleiter", { titel: "Sprinter holen", besitzerRolle: "fuhrpark", organisationDeadline: "2026-07-21T00:00:00.000Z" });
    expect(n).toMatchObject({ an: "dispo:teamleiter", typ: "aufgabe_organisation", ziel: { view: "ueberwachung" } });
    expect(n.text).toContain("2026-07-21");
  });

  it("Organisation acceptée → le porteur est notifié", () => {
    const n = organisationAkzeptiertNotif("fuhrpark", { titel: "Sprinter holen" });
    expect(n).toMatchObject({ an: "dispo:fuhrpark", typ: "aufgabe_organisation_ok", ziel: { view: "todos" } });
    expect(n.text).toMatch(/akzeptiert/);
  });
});

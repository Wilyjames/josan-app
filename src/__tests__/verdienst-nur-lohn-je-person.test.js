// ============================================================
//  27.10.2026 — INHABER-QCM : « Verdienst € » (le salaire en euros d'UNE
//  personne) ne se lit que par master / chefin / lohn (`LOHN_JE_PERSON`,
//  roles.js). L'option « Einsatzleiter » n'a PAS été choisie : la décision
//  remplace Q16 (03.09). Audit des chemins qui en montraient ailleurs, et un
//  verrou par chemin, rejoué POUR CHAQUE PROFIL :
//   V1 Lohn › Büro      — colonnes « Baustelle (€) » / « Büro (€) »
//   V2 Zeiterfassung    — l'écart du jour en €
//   V3 Datencenter      — Lohnbuch et Mitarbeiter-Chronik archivés (« Brutto »)
//   V4 Verlauf          — le Fixgehalt avant → après
//   V5 Datencenter      — la catégorie « Lohnabrechnungen » du Teamleiter
//   U1/U2 Finanzen      — « PRO MITARBEITER » et la ligne CSV « Mitarbeiter »
//   U3 Statistik        — l'export « DATEV Lohn » (Bruttolohn je Mitarbeiter)
//  Les agrégats (par Baustelle, Kunde, Tag, mois) restent à tous ; les taux
//  horaires (€/h) sont une autre décision, inchangée ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, LOHN_JE_PERSON, siehtLohnJePerson } from "../lib/roles.js";
import { kategorienFuer, sichtbareKategorien, nurSichtbareKategorien, sammleDokumente, dokumentationMitBetraegen } from "../modules/datencenter/logic.js";
import { gehaltMaskieren, GEHALT_AKTIONEN } from "../modules/verlauf/lohnMaske.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ROLLEN = [...Object.keys(DISPO_ALLOW), "mitarbeiter"];
const DARF = new Set(["master", "chefin", "lohn"]);

describe("la liste : master, chefin, lohn — et personne d'autre", () => {
  it("LOHN_JE_PERSON", () => expect([...LOHN_JE_PERSON].sort()).toEqual([...DARF].sort()));
  for (const r of ROLLEN) it(`${r} → ${DARF.has(r) ? "voit" : "ne voit pas"}`, () => expect(siehtLohnJePerson(r)).toBe(DARF.has(r)));
});

describe("V3 + V5 · Datencenter, profil par profil", () => {
  const ARCHIV = [
    { id: "a1", dateiId: "f1", nummer: "DOK-2026-LO-0001", version: 1, abteilungId: "lohn", variante: "" },
    { id: "a2", dateiId: "f2", nummer: "DOK-2026-LO-0002", version: 1, abteilungId: "lohn", variante: "ohneBetraege" },
    { id: "a3", dateiId: "f3", nummer: "DOK-2026-MA-0001", version: 1, abteilungId: "mitarbeiter", variante: "" },
    { id: "a4", dateiId: "f4", nummer: "DOK-2026-MW-0001", version: 1, abteilungId: "material", variante: "" },
  ];
  it("le Lohnbuch complet et la Chronik vont sous « Lohnabrechnungen » ; leur fassung sans montants reste « Dokumentationen »", () => {
    expect(ARCHIV.map(dokumentationMitBetraegen)).toEqual([true, false, true, false]);
    const kat = Object.fromEntries(sammleDokumente({ dokumentationen: ARCHIV })
      .filter((d) => String(d.id).startsWith("dokumentation:")).map((d) => [d.id, d.kategorie]));
    expect(kat).toEqual({ "dokumentation:a1": "lohn", "dokumentation:a2": "dokumentation",
      "dokumentation:a3": "lohn", "dokumentation:a4": "dokumentation" });
  });
  for (const r of ROLLEN) {
    it(`${r} : « Lohnabrechnungen » ${DARF.has(r) ? "visible" : "fermée"}, par défaut et « Ganzes Haus »`, () => {
      expect(kategorienFuer(r).includes("lohn"), "nur meine").toBe(DARF.has(r));
      expect(sichtbareKategorien(r).includes("lohn"), "ganzes Haus").toBe(DARF.has(r));
      const sicht = nurSichtbareKategorien(sammleDokumente({ dokumentationen: ARCHIV }), r).map((d) => d.id);
      expect(sicht.includes("dokumentation:a1"), "Lohnbuch mit Beträgen").toBe(DARF.has(r));
      expect(sicht.includes("dokumentation:a3"), "Chronik mit Brutto").toBe(DARF.has(r));
      expect(sicht.includes("dokumentation:a2"), "Lohnbuch ohne Beträge : pour tous").toBe(true);
    });
  }
  it("la clôture du mois archive AUSSI la fassung sans montants", () => {
    const REPO = lies("../modules/dokumentation/repository.js");
    expect(REPO).toContain('if (r.varianten && r.varianten.ohneBetraege) await this.archivieren({ abteilungId: a.id, spanne: r.spanne, dok: r.varianten.ohneBetraege, variante: "ohneBetraege"');
  });
});

describe("V4 · Verlauf : le Fixgehalt se tait, profil par profil", () => {
  const E = { aktion: "buero_kondition", ref: "ma-1", vorher: JSON.stringify({ modus: "fix", fixgehalt: 2400 }), nachher: JSON.stringify({ modus: "fix", fixgehalt: 2600 }) };
  it("les actions visées", () => expect(GEHALT_AKTIONEN).toEqual(["buero_kondition", "buero_kondition_entfernt"]));
  for (const r of ROLLEN) {
    it(r, () => {
      const m = gehaltMaskieren(E, r);
      const txt = String(m.vorher) + String(m.nachher);
      expect(txt.includes("2400") || txt.includes("2600")).toBe(DARF.has(r));
      expect(JSON.parse(m.nachher).modus, "le modus reste lisible").toBe("fix");
    });
  }
  it("une autre action n'est pas touchée", () => {
    const x = { aktion: "plan_geaendert", vorher: "2400", nachher: "2600" };
    expect(gehaltMaskieren(x, "teamleiter")).toBe(x);
  });
  it("la vue applique le masque à la source (écran ET export CSV)", () => {
    expect(lies("../modules/verlauf/components/VerlaufView.jsx")).toContain(".map((e) => gehaltMaskieren(e, drole))");
  });
});

describe("V1 · V2 · U1/U2 · U3 — la garde est posée sur la même liste", () => {
  it("V1 Lohn › Büro : les deux colonnes €", () => {
    const S = lies("../modules/lohn/components/BueroTab.jsx");
    expect(S).toContain("const euroJePerson = !drole || siehtLohnJePerson(drole);");
    expect((S.match(/\{!euroJePerson \? STRICH : /g) || []).length).toBe(2);
  });
  it("V2 Zeiterfassung : l'écart en €", () => {
    const S = lies("../modules/zeitbefund/components/Zeiterfassung.jsx");
    expect(S).toContain("const euroJePerson = !eigeneRolle || siehtLohnJePerson(eigeneRolle);");
    expect(S).toContain('{euroJePerson ? <span data-anker="ze-abr-euro"');
  });
  it("U1/U2 Finanzen : « PRO MITARBEITER » et la ligne CSV « Mitarbeiter »", () => {
    const S = lies("../legacy/App.jsx");
    expect(S).toContain("abschluss,drole}){const geldJePerson=siehtLohnJePerson(drole);");
    expect(S).toContain('if(geldJePerson)dump("Mitarbeiter",byMA);');
    expect(S).toContain("{geldJePerson&&<Sec n=\"MA\" t={`PRO MITARBEITER");
  });
  it("U3 Statistik : « DATEV Lohn » (bouton et porte)", () => {
    const S = lies("../modules/statistik/components/StatistikBereich.jsx");
    expect(S).toContain("const lohnJePerson = siehtLohnJePerson(ctx.drole);");
    expect(S).toContain("if (!lohnJePerson) return;");
    expect(S).toContain("{lohnJePerson && <button className=\"btn\" onClick={datevLohn}");
  });
  it("déjà en place : Monat & Statistik (W3c)", () => {
    expect(lies("../legacy/App.jsx")).toContain("const geld=siehtLohnJePerson(drole);");
  });
});

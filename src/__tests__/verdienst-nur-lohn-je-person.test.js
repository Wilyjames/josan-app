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
    expect(lies("../modules/verlauf/components/VerlaufView.jsx")).toContain(".map((e) => gehaltMaskieren(e, drole, lsm))");   // n° 26 (rev-verlauf) : + l'interrupteur des taux horaires, lu par l'écran
  });
});

describe("V1 · V2 · U1/U2 · U3 — la garde est posée sur la même liste", () => {
  it("V1 Lohn › Büro : les deux colonnes €", () => {
    const S = lies("../modules/lohn/components/BueroTab.jsx");
    expect(S).toContain("const euroJePerson = siehtLohnJePerson(drole);"); expect(S).not.toContain("!drole || siehtLohnJePerson");   // K4-QCM-LUECKEN 30.10 (Lücke 3) : ohne Profil kein Betrag
    expect((S.match(/\{!euroJePerson \? STRICH : /g) || []).length).toBe(2);
  });
  it("V2 Zeiterfassung : l'écart en €", () => {
    const S = lies("../modules/zeitbefund/components/Zeiterfassung.jsx");
    expect(S).toContain("const euroJePerson = siehtLohnJePerson(eigeneRolle);");   // K4-QCM-LUECKEN 30.10 (Lücke 3) : leeres Profil = kein €
    expect(S).toContain('{euroJePerson ? <span data-anker="ze-abr-euro"');
  });
  it("U1/U2 Finanzen : « PRO MITARBEITER » et la ligne CSV « Mitarbeiter »", () => {
    const S = lies("../legacy/App.jsx");   // 27.10.2026 (liste des modules n°6, « Statistik seule ») — mis à jour 1:1 : les deux sont PARTIS de Kosten & Erlöse ; l'argent par personne vit au Lohn, le Gewinn dans la Statistik
    expect(S).toContain("abschluss,drole,goto}){const kannStatistik=");
    expect(S).not.toContain('dump("Mitarbeiter",byMA)');
    expect(S).not.toContain("t={`PRO MITARBEITER");
  });
  it("U3 Statistik : « DATEV Lohn » (bouton et porte)", () => {
    const S = lies("../modules/statistik/components/StatistikBereich.jsx");
    expect(S).toContain("const lohnJePerson = siehtLohnJePerson(ctx.drole);");
    expect(S).toContain("if (!lohnJePerson) return;");
    expect(S).toContain("{lohnJePerson && <button className=\"btn\" onClick={datevLohn}");
  });
  it("déjà en place : Monat & Statistik (W3c)", () => {
    expect(lies("../legacy/App.jsx")).not.toContain("const geld=siehtLohnJePerson(drole);");   // 27.10.2026 (liste des modules n°5, le propriétaire : « pk devrais il recalculer la paie alors que le lohn le fait deja? ») : Monat & Statistik ne porte plus aucun montant — la garde n'a plus rien à garder
  });
});

// ------------------------------------------------------------
//  27.10.2026 — Inhaber, direkt : le MITARBEITER ne lit pas SON « Verdienst € »
//  dans l'app (ni Brutto, ni Stundensatz-€, ni Monatssumme) ; ses HEURES
//  restent. Ses Lohnabrechnungs-PDF (MaProfil « MEINE LOHNABRECHNUNGEN »)
//  restent pour l'instant. Restent aussi, parce que ce ne sont pas des gains :
//  le montant de SA demande de Vorschuss, et ses remboursements Kraftstoff.
// ------------------------------------------------------------
describe("MA-Welt · rôle mitarbeiter : aucun € de gain, les heures restent", () => {
  const APP = lies("../legacy/App.jsx");
  const MA_WELT = APP.slice(APP.indexOf("function MaGrosseWarnung("), APP.indexOf("function MaBestZaehler("));
  const zwischen = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b, APP.indexOf(a) + 1));
  it("mitarbeiter n'est pas dans LOHN_JE_PERSON (W4 : sonder.verdienst_eigen = nein)", () => {
    expect(siehtLohnJePerson("mitarbeiter")).toBe(false);
    expect(LOHN_JE_PERSON).not.toContain("mitarbeiter");
  });
  it("le monde MA n'appelle `euro(` que pour le montant de SA demande de Vorschuss", () => {
    expect(MA_WELT.length).toBeGreaterThan(50000);
    expect(MA_WELT.match(/euro\([^)]*\)/g)).toEqual(["euro(a.betrag)"]);
    expect(MA_WELT).not.toMatch(/tt\("[^"]*(Verdienst|Brutto|Stundensatz|Stundenlohn|Monatssumme)[^"]*"\)/);
    expect(MA_WELT).not.toMatch(/saetzeCentAm|lohnSatz\(|stundenlohn/i);
  });
  it("« Meine Stunden » montre des heures, pas d'euros", () => {
    const st = zwischen("function MaStunden(", "\nfunction ");
    expect(st.length).toBeGreaterThan(2000);
    expect(st).not.toMatch(/euro\(|€/);
    expect(lies("../modules/zeitbefund/spiegel.js")).not.toMatch(/euro\(|€/);
  });
  it("Zeiterfassung : l'écart en € se tait pour mitarbeiter", () => {
    expect(lies("../modules/zeitbefund/components/Zeiterfassung.jsx")).toContain("const euroJePerson = siehtLohnJePerson(eigeneRolle);");
  });
  it("les PDF du profil restent (MaProfil « MEINE LOHNABRECHNUNGEN »)", () => {
    const pr = zwischen("function MaProfil(", "\nfunction ");
    expect(pr).toContain("abrechnungenAnzeigen(");
    expect(pr).toContain("MEINE LOHNABRECHNUNGEN");
  });
});

describe("W4 · une seule garde nommée, marquée pour hatRecht", () => {
  const M = "W4 → hatRecht('sonder.verdienst_je_person')";
  const STELLEN = [
    "../lib/roles.js", "../modules/lohn/components/BueroTab.jsx",   // 27.10.2026 (n°6) : App.jsx sort de la liste — Kosten & Erlöse ne montre plus d’argent par personne, plus rien à garder
    "../modules/zeitbefund/components/Zeiterfassung.jsx", "../modules/datencenter/logic.js",
    "../modules/verlauf/lohnMaske.js", "../modules/statistik/components/StatistikBereich.jsx",
  ];
  for (const p of STELLEN) it(`${p} : chaque appel de siehtLohnJePerson porte le marqueur`, () => {
    const lignes = lies(p).split("\n").filter((l) => /siehtLohnJePerson\s*[(=]/.test(l) && !/^\s*(import|\/\/|\*)/.test(l));
    expect(lignes.length).toBeGreaterThan(0);
    for (const l of lignes) expect(l).toContain(M);
    // la liste ne vit QUE dans roles.js : aucune copie de rôles dans le code (les commentaires d'histoire comptent pas)
    const code = lies(p).split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    if (p !== "../lib/roles.js") expect(code).not.toMatch(/\[\s*"master"\s*,\s*"chefin"\s*,\s*"lohn"\s*\]/);
  });
});

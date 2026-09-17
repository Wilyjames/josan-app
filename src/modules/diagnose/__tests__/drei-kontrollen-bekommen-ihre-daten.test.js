// ============================================================
//  TROIS CONTRÔLES DE SYSTEM-HEALTH REÇOIVENT ENFIN LEURS DONNÉES — ET LA
//  BORNE DE CHACUN EST FIGÉE ICI.
//
//  13.09.2026, en production : « 6 Prüfung(en) konnten nicht laufen ». Cinq
//  contrôles écrits, relus, jamais appelés (« le déclencheur manquant »). Le
//  17.09, trois d'entre eux reçoivent une source honnête. Ce banc ne prouve
//  pas que les contrôles trouvent des défauts — diagnose.js le prouve déjà —
//  il prouve que ce qu'on leur donne ne FABRIQUE pas de faux rouge :
//    ④ un coût pauschal sans chantier n'est pas « sans Zuordnung » ;
//    ⑪ un compte Mitarbeiter n'est pas « sans rôle » ;
//    ① une affectation terminée ne fait pas de référence orpheline.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kostenFuerDiagnose, rollenFuerDiagnose, referenzenFuerDiagnose, diagnoseDaten } from "../sammler.js";
import { diagnose } from "../../../lib/diagnose.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const befund = (daten, pruefung) => (diagnose(daten).befunde || []).find((b) => b.pruefung === pruefung) || null;

describe("④ Kosten — la règle EFFECTIVE décide, pas le champ brut", () => {
  const positionen = [
    { id: "mat-ohne", kategorie: "material", betrag: 12.5 },                 // direkt par le modèle, sans chantier → défaut
    { id: "mat-mit", kategorie: "material", betrag: 7, baustelle: "B03" },  // nommé → attribué
    { id: "steuer", kategorie: "steuern", betrag: 100 },                    // pauschal → pas un défaut
    { id: "frei-direkt", kategorie: "frei", betrag: 3, wirkung: "direkt" }, // direkt explicite sans chantier → défaut
    { id: "anr", kategorie: "material", betrag: 9, zielAnr: "A-1234" },     // A-Nr → attribué
  ];
  it("ne laisse vide que ce dont la règle effective est « direkt » sans cible", () => {
    const k = kostenFuerDiagnose(positionen, { kostenmodell: {} });
    expect(k.map((x) => [x.id, x.baustelle === ""])).toEqual([
      ["mat-ohne", true], ["mat-mit", false], ["steuer", false], ["frei-direkt", true], ["anr", false],
    ]);
    expect(k.find((x) => x.id === "steuer").baustelle, "la règle se lit dans la liste").toBe("⟨pauschal_tage⟩");
    expect(k.find((x) => x.id === "mat-ohne").betragCt).toBe(1250);
  });
  it("le modèle réglé change le verdict : material passé en pauschal n'est plus un défaut", () => {
    const k = kostenFuerDiagnose(positionen, { kostenmodell: { material: "pauschal_tage" } });
    expect(k.find((x) => x.id === "mat-ohne").baustelle).toBe("⟨pauschal_tage⟩");
  });
  it("et la diagnose nomme exactement ces deux positions, avec leur somme", () => {
    const b = befund({ kosten: kostenFuerDiagnose(positionen, null) }, "kosten_ohne_zuordnung");
    expect(b.schwere).toBe("fehler");
    expect(b.betroffen).toEqual(["mat-ohne", "frei-direkt"]);
    expect(b.reparatur, "un euro ne se range pas tout seul").toBe("fachlich");
  });
  it("source illisible = contrôle non exécuté, jamais vert", () => {
    expect(kostenFuerDiagnose(null, {})).toBe(null);
    expect(diagnose(diagnoseDaten({ kosten: null })).nichtGeprueft).toContain("Kosten");
  });
});

describe("⑪ Rollen — seuls les accès de la Disposition sont jugés", () => {
  const profiles = [
    { id: "a", email: "A@x.de", role: "disposition", drole: "lohn", droles: ["lohn", "chefin"] },
    { id: "b", email: "b@x.de", role: "mitarbeiter", mitarbeiter_id: "m1" },
    { id: "c", email: "c@x.de", role: "disposition", drole: null },
    { id: "d", email: "d@x.de", role: "disposition", drole: "erfunden" },
  ];
  it("un Mitarbeiter n'a pas de rôle de Disposition et n'est pas compté", () => {
    const r = rollenFuerDiagnose(profiles);
    expect(r.map((x) => x.konto)).toEqual(["A@x.de", "c@x.de", "d@x.de"]);
  });
  it("les rôles sont dédoublonnés et les rôles admis sont ceux de la matrice", () => {
    const r = rollenFuerDiagnose(profiles);
    expect(r[0].rollen).toEqual(["lohn", "chefin"]);
    expect(r[0].erlaubteRollen).toEqual(Object.keys(DISPO_ALLOW));
  });
  it("la diagnose relève le compte sans rôle et le rôle inventé — et rien d'autre", () => {
    const b = befund({ rollen: rollenFuerDiagnose(profiles) }, "rollen");
    expect(b.schwere).toBe("fehler");
    expect(b.betroffen).toEqual(["c@x.de: keine Rolle", "d@x.de: erfunden"]);
    expect(b.reparatur, "un droit ne se donne pas tout seul").toBe("fachlich");
  });
  it("liste illisible = contrôle non exécuté", () => {
    expect(rollenFuerDiagnose(null)).toBe(null);
    expect(rollenFuerDiagnose(undefined)).toBe(null);
  });
});

describe("① Referenzen — le parc, et seulement ce qui est ouvert", () => {
  const fahrzeuge = [{ id: "f1", mitarbeiterId: "m1" }, { id: "f2", mitarbeiterId: "m-weg" }, { id: "f3", mitarbeiterId: null }];
  const zuordnungen = [
    { id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1" },                       // ouverte, saine
    { id: "z2", fahrzeugId: "f-alt", mitarbeiterId: "m1", bis: "2026-09-01" },  // terminée : histoire, pas jugée
    { id: "z3", fahrzeugId: "f3", mitarbeiterId: "m-weg" },                    // ouverte, vers un salarié disparu
  ];
  const mitarbeiter = [{ id: "m1", name: "Eins" }];
  it("les références ouvertes sont posées, les terminées non", () => {
    const v = referenzenFuerDiagnose({ fahrzeuge, zuordnungen, mitarbeiter });
    expect(v.referenzen.map((r) => r.von + "." + r.feld).sort()).toEqual([
      "fahrzeug:f1.mitarbeiterId", "fahrzeug:f2.mitarbeiterId",
      "zuordnung:z1.fahrzeugId", "zuordnung:z1.mitarbeiterId",
      "zuordnung:z3.fahrzeugId", "zuordnung:z3.mitarbeiterId",
    ]);
    expect(v.vorhandeneIds).toEqual({ fahrzeug: ["f1", "f2", "f3"], mitarbeiter: ["m1"] });
  });
  it("la diagnose ne montre du doigt que les deux liens vers « m-weg »", () => {
    const v = referenzenFuerDiagnose({ fahrzeuge, zuordnungen, mitarbeiter });
    const b = befund(v, "referenzen");
    expect(b.schwere).toBe("fehler");
    expect(b.betroffen).toEqual(["fahrzeug:f2.mitarbeiterId → mitarbeiter:m-weg", "zuordnung:z3.mitarbeiterId → mitarbeiter:m-weg"]);
  });
  it("parc ou salariés illisibles = contrôle non exécuté", () => {
    expect(referenzenFuerDiagnose({ fahrzeuge: null, zuordnungen: [], mitarbeiter: [] })).toBe(null);
    expect(referenzenFuerDiagnose({ fahrzeuge: [], zuordnungen: [], mitarbeiter: null })).toBe(null);
  });
});

describe("Le câblage est dans l'écran livré", () => {
  const SRC = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../components/DiagnoseView.jsx"), "utf8");
  it("les trois helpers sont appelés, et Meldungen reste honnêtement non exécuté", () => {
    expect(SRC).toMatch(/kosten:\s*vw && !vw\.laedt \? kostenFuerDiagnose\(/);
    expect(SRC).toMatch(/rollen:\s*rollenFuerDiagnose\(konten\)/);
    expect(SRC).toMatch(/referenzenFuerDiagnose\(\{/);
    expect(SRC, "la cloche est par profil : pas de vue globale").toMatch(/meldungen:\s*null/);
  });
  it("la liste des accès vient de la MÊME fonction de bord que l'écran des accès", () => {
    expect(SRC).toMatch(/supabase\.functions\.invoke\("admin-accounts",\s*\{\s*body:\s*\{\s*action:\s*"list"\s*\}\s*\}\)/);
  });
});

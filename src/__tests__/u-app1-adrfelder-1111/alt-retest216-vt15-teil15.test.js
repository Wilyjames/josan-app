// Version VERTE du banc d'audit m2/audit-plan-1111 @989609fa9b, src/__tests__/audit-plan-1111/alt-retest216-vt15.rouge.test.js
// (ordre A.chef-uniques). Sa partie ② VT2609 #15 est la bonne : la lib (A.chef-lib 90ee3a7c6c) reporte l'adresse du Kasten
// sur le nouveau nom. Elle est reprise ici MOT POUR MOT, avec le témoin ① de la même source (le module Bereitschaft sait
// proposer un conducteur).
// N'est PAS repris : le cas ① « l'appel du Wochenplan passe fahrerKandidaten ». Il vise App.jsx:10169, dans la zone
// réservée d'A.u-app3 (10169-10174), et RETEST l.216 attend la décision de son propriétaire. Il reste dans le fichier
// d'audit d'origine, chez M2, aucune assertion retirée de la prod (le fichier n'y est jamais entré). Cas inventés.
import { describe, it, expect } from "vitest";
import { schichtBereitschaft } from "../../lib/bereitschaft.js";
import { adresseNachUmbenennen } from "../../lib/adresseUmbenennen.js";

describe("RETEST l.216 — Bereitschaft sans fahrerKandidaten (témoin seul)", () => {
  it("le module propose un conducteur quand on le lui donne (témoin)", () => {
    const base = { personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [] };
    const r = schichtBereitschaft({ ...base, fahrerKandidaten: ["Fahrer Fiktiv"] });
    expect(JSON.stringify(r.offen)).toContain("Fahrer Fiktiv");
  });
});

describe("VT2609 #15 — adresse du Kasten et renommage", () => {
  it("adresse seulement dans le Kasten : le renommage la reporte sur le nouveau nom", () => {
    const weeks = [{ tag: "09.11-15.11.26", blocks: [{ titles: ["Alt-Bau"], addr: "Teststr. 1, 99999 Testort" }] }];
    const r = adresseNachUmbenennen({ adrBuch: {}, alt: "Alt-Bau", neu: "Neu-Bau", weeks, wocheTag: "09.11-15.11.26", bi: 0 });
    expect(r && r.adrBuch["Neu-Bau"]).toBe("Teststr. 1, 99999 Testort");   // prod : null
  });
});

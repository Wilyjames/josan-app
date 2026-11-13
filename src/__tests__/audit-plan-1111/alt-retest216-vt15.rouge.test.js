// AUDIT PLAN 11.11 — anciens constats ENCORE PRÉSENTS sur la prod 32i @c15b37dde7.
// ① TEST-ULTIME/RETEST-QUEUE l.216 (statut RESERVE) — l'indicateur « Schicht
//   prête » (lib/bereitschaft.js) sait proposer un conducteur
//   (`fahrerKandidaten`), mais l'appel du Wochenplan (App.jsx:10169,
//   `schichtBereitschaft({...})`) ne le passe jamais : le manque de Fahrer reste
//   sans solution proposée.
// ② VT2609 BE-BEFUNDE app-befunde.json[15] — l'adresse posée dans le Kasten
//   (`setAddr`, App.jsx:8773 : seul `block.addr`) ne suit pas un renommage :
//   `adresseNachUmbenennen` (lib/adresseUmbenennen.js:33) ne lit que le carnet
//   `stammdaten.baustellenAdr`, alors qu'elle reçoit `weeks`, `wocheTag`, `bi`.
// Cas inventés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schichtBereitschaft } from "../../lib/bereitschaft.js";
import { adresseNachUmbenennen } from "../../lib/adresseUmbenennen.js";

describe("RETEST l.216 — Bereitschaft sans fahrerKandidaten", () => {
  it("le module propose un conducteur quand on le lui donne (témoin)", () => {
    const base = { personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [] };
    const r = schichtBereitschaft({ ...base, fahrerKandidaten: ["Fahrer Fiktiv"] });
    expect(JSON.stringify(r.offen)).toContain("Fahrer Fiktiv");
  });
  it("l'appel du Wochenplan passe fahrerKandidaten", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const i = app.indexOf("schichtBereitschaft({");
    expect(i).toBeGreaterThan(0);
    expect(app.slice(i, i + 900)).toContain("fahrerKandidaten");   // prod : absent
  });
});

describe("VT2609 #15 — adresse du Kasten et renommage", () => {
  it("adresse seulement dans le Kasten : le renommage la reporte sur le nouveau nom", () => {
    const weeks = [{ tag: "09.11-15.11.26", blocks: [{ titles: ["Alt-Bau"], addr: "Teststr. 1, 99999 Testort" }] }];
    const r = adresseNachUmbenennen({ adrBuch: {}, alt: "Alt-Bau", neu: "Neu-Bau", weeks, wocheTag: "09.11-15.11.26", bi: 0 });
    expect(r && r.adrBuch["Neu-Bau"]).toBe("Teststr. 1, 99999 Testort");   // prod : null
  });
});

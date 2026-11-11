// VT2609 BE-BEFUNDE app-befunde[15] — LA PART LIB, ET ELLE SEULE.
//
// Le banc d'audit alt-retest216-vt15.rouge.test.js porte DEUX cas : celui-ci,
// qui vit dans lib/adresseUmbenennen.js, et le cas « fahrerKandidaten » qui
// exige App.jsx. Sur ordre de A.chef-lib (11.11) ce fichier d'audit n'entre pas
// dans cette branche tant que la part App.jsx n'est pas posée : il partira
// entier avec le wagon App.jsx, aucune assertion retirée. Ce banc-ci prouve ce
// que MA lib fait, plus le cas témoin de l'autre moitié — pour que la branche
// ne porte aucun rouge, et qu'elle ne mente pas non plus sur ce qu'elle a
// réparé.
// Cas inventés.
import { describe, it, expect } from "vitest";
import { schichtBereitschaft } from "../../lib/bereitschaft.js";
import { adresseNachUmbenennen } from "../../lib/adresseUmbenennen.js";

describe("VT2609 #15 — l'adresse posée dans le Kasten suit le renommage", () => {
  const kasten = (addr) => [{ tag: "09.11-15.11.26", blocks: [{ titles: ["Alt-Bau"], addr }] }];

  it("adresse SEULEMENT dans le Kasten : le renommage la reporte sur le nouveau nom", () => {
    const r = adresseNachUmbenennen({ adrBuch: {}, alt: "Alt-Bau", neu: "Neu-Bau",
      weeks: kasten("Teststr. 1, 99999 Testort"), wocheTag: "09.11-15.11.26", bi: 0 });
    expect(r && r.adrBuch["Neu-Bau"]).toBe("Teststr. 1, 99999 Testort");   // prod : null
  });

  it("le carnet garde la main : son adresse l'emporte sur celle du Kasten", () => {
    const r = adresseNachUmbenennen({ adrBuch: { "Alt-Bau": "Buchstr. 2, 99999 Testort" },
      alt: "Alt-Bau", neu: "Neu-Bau", weeks: kasten("Kastenstr. 9, 99999 Testort"),
      wocheTag: "09.11-15.11.26", bi: 0 });
    expect(r.adrBuch["Neu-Bau"]).toBe("Buchstr. 2, 99999 Testort");
  });

  it("le nouveau nom a DÉJÀ une adresse : on n'écrase rien", () => {
    expect(adresseNachUmbenennen({ adrBuch: { "Neu-Bau": "Schon da 1" }, alt: "Alt-Bau", neu: "Neu-Bau",
      weeks: kasten("Kastenstr. 9, 99999 Testort"), wocheTag: "09.11-15.11.26", bi: 0 })).toBeNull();
  });

  it("aucune adresse nulle part : rien à déplacer", () => {
    expect(adresseNachUmbenennen({ adrBuch: {}, alt: "Alt-Bau", neu: "Neu-Bau",
      weeks: kasten(""), wocheTag: "09.11-15.11.26", bi: 0 })).toBeNull();
  });

  it("un AUTRE Kasten porte encore l'ancien nom : l'adresse du Kasten est COPIÉE, pas déplacée", () => {
    const weeks = [{ tag: "09.11-15.11.26", blocks: [{ titles: ["Alt-Bau"], addr: "Kastenstr. 9, 99999 Testort" }] },
      { tag: "16.11-22.11.26", blocks: [{ titles: ["Alt-Bau"] }] }];
    const r = adresseNachUmbenennen({ adrBuch: {}, alt: "Alt-Bau", neu: "Neu-Bau",
      weeks, wocheTag: "09.11-15.11.26", bi: 0 });
    expect(r.kopiert).toBe(true);
    expect(r.adrBuch["Neu-Bau"]).toBe("Kastenstr. 9, 99999 Testort");
  });
});

describe("RETEST l.216 — témoin : le module Bereitschaft SAIT proposer un conducteur", () => {
  // L'autre moitié du constat (App.jsx ne passe jamais `fahrerKandidaten`) part
  // avec le wagon App.jsx. Ce témoin dit que la lib, elle, est prête.
  it("on lui donne des candidats, il les propose", () => {
    const r = schichtBereitschaft({ personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [],
      fahrerKandidaten: ["Fahrer Fiktiv"] });
    expect(JSON.stringify(r.offen)).toContain("Fahrer Fiktiv");
  });
});

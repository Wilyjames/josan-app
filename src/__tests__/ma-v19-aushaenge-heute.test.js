// ma-v19-angleich 2b : « Aushänge dans Heute, avec confirmation et retrait de
// confirmation ». Le retrait existait (MaAnschlaege.jsx, porte déjà fichée) ; il
// manquait le montage dans l'onglet Heute.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("MA-App v19 · 2b : Aushänge dans Heute", () => {
  const heute = SRC.split("\n").find((l) => l.includes('data-anker="heute.abweichung.tor"'));
  it("MaAnschlaege est monté dans l'onglet Heute, avec la garde de la vue empruntée", () => {
    expect(heute).toContain('{tab==="heute"&&!maDokId&&<MaAnschlaege me={me}');
    expect(heute).toContain("quittiert={maAnsichtLesequittung(viewAs).quittiert}");
  });
  it("le montage de l'onglet Chat reste (Team/chat n'est pas de ce lot)", () => {
    expect(SRC.split("<MaAnschlaege ").length - 1).toBe(2);
  });
  it("le retrait de la confirmation de lecture existe (porte déjà fichée), motif obligatoire", () => {
    const mod = readFileSync(new URL("../modules/anschlaege/components/MaAnschlaege.jsx", import.meta.url), "utf8");
    expect(mod).toContain("lesungZuruecknehmen(a.id, null, r.text)");
    expect(mod).toContain("pflicht: true");
  });
});

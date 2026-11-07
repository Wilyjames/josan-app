// ma-v19-angleich 2a-bis : les deux phrases (tolérance, pauses) sont câblées
// sous « Zeiten erfassen » de MaPlan, dans la saisie même (ist-form), et le
// module qui les écrit est importé une seule fois.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("MA-App v19 · Hinweise sous la saisie de l'Ist-Zeit", () => {
  it("App.jsx importe maIstHinweise une fois", () => {
    expect(SRC.split('from "../modules/zeitbefund/maIstHinweis.js"').length - 1).toBe(1);
  });
  it("les phrases sont rendues DANS le formulaire ist-form, après « speichern »", () => {
    const form = SRC.indexOf('data-anker="mitarbeiter-ist-zeit"');
    const hinweis = SRC.indexOf('data-anker="ma-ist-hinweis"');
    const ende = SRC.indexOf("</span>);})()}", hinweis);
    expect(form).toBeGreaterThan(0);
    expect(hinweis).toBeGreaterThan(form);
    expect(SRC.slice(form, hinweis)).toContain('{tt("speichern")}</button>');
    expect(ende - hinweis).toBeLessThan(400);
  });
  it("aucun champ Pause dans la saisie de l'Ist-Zeit côté MA", () => {
    const form = SRC.indexOf('data-anker="mitarbeiter-ist-zeit"');
    const bloc = SRC.slice(form, SRC.indexOf('data-anker="ma-ist-hinweis"'));
    expect(bloc).not.toMatch(/aria-label=\{tt\("Pause"\)\}/);
  });
});

describe("MA-App v19 · 2a corrigé : la phrase des pauses suit le jour de la Schicht", () => {
  it("App.jsx passe le jour de la Schicht (dd) à maIstHinweise", () => {
    expect(SRC).toContain("maIstHinweise(data.stammdaten,dd)");
    expect(SRC).not.toContain("maIstHinweise(data.stammdaten)");
  });
});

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

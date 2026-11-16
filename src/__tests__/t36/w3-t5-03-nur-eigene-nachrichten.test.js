// A3-app-T5-03 (MAJEUR, audit 13.11) — « Eigene Nachrichten » : seul l'auteur édite ou efface. Lot T36 W3 (M3.gf38).
// Interrupteur AUS `komm:nur_eigene_nachrichten` : AUS = comme avant (tout message de bureau « à moi ») ; "an" = l'auteur seul.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { eigeneNachricht, ichAlsAbsender, NUR_EIGENE_NACHRICHTEN, nurEigeneNachrichtenAn } from "../../modules/mitteilungen/eigeneNachricht.js";

const AN = () => true, AUS = () => false;
const gf = { id: "m-1", from: "dispo", von: "Geschäftsführung", text: "x", ts: "2026-11-13T08:50:00Z" };
const el = { id: "m-2", from: "dispo", von: "Einsatzleitung", text: "y", ts: "2026-11-13T08:55:00Z" };
const ma = { id: "m-3", from: "ma", name: "Testperson Eins", text: "z", ts: "2026-11-13T08:56:00Z" };

describe("A3-app-T5-03 · seul l'auteur édite ou efface son message", () => {
  it("le défaut d'avant reste AUS : tout message de bureau est « à moi »", () => {
    expect(eigeneNachricht(gf, "einsatzleiter", { an: AUS, ich: "Einsatzleitung" })).toBe(true);
    expect(eigeneNachricht(el, "einsatzleiter", { an: AUS, ich: "Einsatzleitung" })).toBe(true);
  });
  it("\"an\" : l'Einsatzleitung ne touche plus le message de la GF, elle garde le sien", () => {
    expect(eigeneNachricht(gf, "einsatzleiter", { an: AN, ich: "Einsatzleitung" })).toBe(false);
    expect(eigeneNachricht(el, "einsatzleiter", { an: AN, ich: "Einsatzleitung" })).toBe(true);
  });
  it("\"an\" : un message de Mitarbeiter n'est jamais « à moi » ; un auteur vide ne passe pas", () => {
    expect(eigeneNachricht(ma, "einsatzleiter", { an: AN, ich: "Einsatzleitung" })).toBe(false);
    expect(eigeneNachricht({ ...el, von: "" }, "einsatzleiter", { an: AN, ich: "" })).toBe(false);
  });
  it("l'auteur de la session est calculé comme à l'envoi (repli : nom du profil)", () => {
    expect(ichAlsAbsender("einsatzleiter", null)).toBe("Einsatzleitung");
    expect(ichAlsAbsender("chefin", null)).toBe("Geschäftsführung");
  });
  it("l'interrupteur vit sous son nom, AUS par défaut (aucune carte dans le banc)", () => {
    expect(NUR_EIGENE_NACHRICHTEN).toBe("komm:nur_eigene_nachrichten");
    expect(nurEigeneNachrichtenAn()).toBe(false);
  });
  it("l'écran passe par la garde (une seule ligne : `frisch`), et l'envoi écrit le même auteur", () => {
    const src = readFileSync(new URL("../../modules/mitteilungen/MsgsView.jsx", import.meta.url), "utf8");
    expect(src).toContain("const frisch=mine&&eigeneNachricht({from:m.from,von:m.von},drole)&&(new Date()-new Date(m.ts))<30*60000;");
    expect(src).toContain('von:akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||"Disposition"');
    expect(readFileSync(new URL("../../../docs/schalter/komm-nur-eigene-nachrichten.md", import.meta.url), "utf8")).toContain("komm:nur_eigene_nachrichten");
  });
});

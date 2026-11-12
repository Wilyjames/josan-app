// ============================================================
//  AUDIT MÉTIER ba-14 · 12.11.2026 — FAUTE-SICHT-01 (banc ROUGE, preuve ; rien n'est corrigé ici).
//  La loupe (Ctrl K, src/lib/globalSuche.js l.188-196) range chaque Mitarbeiter dans sa botte de foin avec
//  son adresse de départ (`start`, l'adresse privée du Stammblatt) et son e-mail, SANS regarder le droit du profil.
//  Un profil qui n'a ni « stamm » ni « bestaetigungen » (ici : material, le vrai DISPO_ALLOW) tape un bout
//  d'adresse ou d'e-mail : la loupe lui rend le NOM de la personne qui y habite, sa fonction et son téléphone,
//  et la ligne s'ouvre sur le Wochenplan (« plan » est dans tous les profils).
//  Attendu : sans droit sur les Stammdaten, l'adresse privée et l'e-mail ne sont pas cherchables.
//  Données FICTIVES. Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const liste = (v) => (Array.isArray(v) ? v : Object.keys(v || {}));
const sd = { mitarbeiter: [
  { id: 901, name: "Testperson Fiktiv", funktion: "Sakra", tel: "0170 0000000", email: "fiktiv.privat@example.invalid", start: "Lindenweg 7, 99999 Musterstadt" },
] };
const suche = (q, rolle) => sucheAlles(q, { sd, allow: liste(DISPO_ALLOW[rolle]), antraegeNurAntr: true, rechnungenNurRecht: true, antraegeRecht: true, drole: rolle });

describe("FAUTE-SICHT-01 · la loupe ne cherche pas dans l'adresse privée ni l'e-mail d'autrui sans droit Stammdaten", () => {
  it("le profil « material » n'a ni stamm ni bestaetigungen (prémisse)", () => {
    const a = liste(DISPO_ALLOW.material);
    expect(a.includes("stamm") || a.includes("bestaetigungen")).toBe(false);
  });
  it("material tape un bout de l'adresse privée : AUCUN Mitarbeiter ne sort", () => {
    expect(suche("lindenweg", "material").filter((r) => r.titel === "Testperson Fiktiv")).toEqual([]);
  });
  it("material tape un bout de l'e-mail : AUCUN Mitarbeiter ne sort", () => {
    expect(suche("fiktiv.privat", "material").filter((r) => r.titel === "Testperson Fiktiv")).toEqual([]);
  });
  it("témoin : un profil qui porte les Stammdaten (verwaltung) la trouve toujours par l'adresse", () => {
    expect(suche("lindenweg", "verwaltung").map((r) => r.titel)).toContain("Testperson Fiktiv");
  });
});

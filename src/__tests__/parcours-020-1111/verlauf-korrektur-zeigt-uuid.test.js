// VERT depuis la correction (était ROUGE VOULU) : la ligne « Eintrag richtiggestellt » du Verlauf affiche l'identifiant machine ENTIER de
// l'entrée corrigée (« korrigiert: ddcedea1-4bdf-40a7-b2fb-b7de8c069e27 ») — à verdir par la correction dans
// src/lib/konsequenzen.js (`bezugText`/`refText` : une valeur UUID se montre courte, « #ddcedea1 », comme
// `bezugText` le fait déjà pour un `ref` chaîne, l. 199 — n°136 : « la colonne Bezug sortait l'UUID nu »).
//
// PARCOURS 020 (Teamleiter, bureau 1366×768, 11.11.2026), monde de banc local : Verlauf → « ✎ Diese Eintragung
// richtigstellen » → « Korrektur eintragen » → la ligne neuve porte « korrigiert: <uuid de 36 signes> ». Le
// `ref` est posé par src/modules/verlauf/repository.js:211 (`{ korrigiert: o.id }`).
import { describe, it, expect } from "vitest";
import { bezugText } from "../../lib/konsequenzen.js";

const UUID = "ddcedea1-4bdf-40a7-b2fb-b7de8c069e27";
const korrektur = {
  aktion: "eintrag_richtiggestellt", domaene: "dateien",
  ref: { korrigiert: UUID },
  details: { art: "korrektur", korrigiert: UUID, vorher: "P-Rolle-Teamleiter", nachher: "Wochenplan-Automatik" },
};

describe("PARCOURS 020 · une Richtigstellung ne montre pas l'UUID nu de l'entrée corrigée", () => {
  it("le Bezug d'une correction ne contient pas l'identifiant entier", () => {
    expect(bezugText(korrektur)).not.toContain(UUID);
  });
  it("…mais garde une prise courte sur l'entrée corrigée (#8 signes)", () => {
    expect(bezugText(korrektur)).toContain("ddcedea1");
  });
  it("témoin : un ref chaîne UUID se montrait déjà court (n°136)", () => {
    const t = bezugText({ ref: UUID, details: { baustelle: "Probe-BS" } });
    expect(t).toContain("#ddcedea1");
    expect(t).not.toContain(UUID);
  });
});

// ROUGE VOULU : la ligne « Eintrag richtiggestellt » du Verlauf affiche l'UUID nu (« korrigiert: 56e7181b-db63-4124-b9e8-d1b9d05a34a5 »), à l'écran ET dans le CSV — à verdir par la correction dans src/lib/konsequenzen.js:144-151 (paarLesbar) ou :185 (bezugText)
//
// PARCOURS 100 (11.11.2026, Administrator, Verlauf › « Diese Eintragung
// richtigstellen »). La correction écrit `ref: { korrigiert: <uuid> }`
// (lib/verlauf.js:884) ; `bezugText` ne traite l'UUID nu que pour un `ref`
// CHAÎNE (n°136) ; un `ref` OBJET passe par `refText` → `paarLesbar`, qui rend
// « korrigiert: <uuid entier> ». Attendu, dans la règle du n°136 : un mot de
// la maison et l'identifiant raccourci, p. ex. « Richtigstellung zu #56e7181b ».
// Correction (paarLesbar, une ligne en tête) :
//   if (k === "korrigiert" && NUR_ID.test(s)) return `${tt("Richtigstellung zu")} #${s.slice(0, 8)}`;
// (NUR_ID est défini plus bas dans le fichier : le remonter, ou tester le motif UUID sur place.)
import { describe, it, expect } from "vitest";
import { bezugText } from "../../lib/konsequenzen.js";

const UUID = "56e7181b-db63-4124-b9e8-d1b9d05a34a5";

describe("P100-09 · une Richtigstellung ne montre pas l'UUID entier", () => {
  it("ref { korrigiert: uuid } → pas d'UUID entier, l'identifiant court reste", () => {
    const t = bezugText({ domaene: "system", aktion: "verlauf_richtiggestellt", ref: { korrigiert: UUID } });
    expect(t).not.toContain(UUID);
    expect(t).toContain("56e7181b");
  });
  it("la règle n°136 tient pour un ref chaîne (inchangée)", () => {
    expect(bezugText({ ref: UUID, details: { person: "Erika Muster" } })).toBe("person: Erika Muster · #56e7181b");
  });
});

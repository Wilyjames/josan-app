// ============================================================
//  16.10.2026 · ORDRE DE LE PROPRIÉTAIRE — LA LOI DES TROIS BANDES.
//
//  « non Früh c'est 06h-14h, Spät c'est 14h-22h et Nachtschicht c'est
//  22h-06h » puis « ça doit être la règle même pour les prochains ».
//
//  Ce banc garde la loi, pas une forme : la Spur d'une plage est la bande
//  où elle passe le plus de temps, la Tagschicht de 12 h commence dans la
//  bande Früh, et un Kasten dont les jours se contredisent ne devine rien.
//  L'ancienne lecture (début 4-11 h = Früh, 11-18 h = Spät, sinon Nacht)
//  classait 21:00-05:00 hors de la nuit et a étiqueté « N », à la KW 43,
//  un Kasten dont le week-end était une Tag.
// ============================================================
import { describe, it, expect } from "vitest";
import { spurAusUhrzeit } from "../dispoImport.js";

describe("la loi des trois bandes (ordre de le propriétaire, 16.10.2026)", () => {
  it("① les trois bandes nommées rendent leur Spur, mot pour mot", () => {
    expect(spurAusUhrzeit("06:00-14:00")).toBe("F");
    expect(spurAusUhrzeit("14:00-22:00")).toBe("S");
    expect(spurAusUhrzeit("22:00-06:00")).toBe("N");
  });

  it("② une plage se classe par la bande MAJORITAIRE, pas par son début : 21:00-05:00 est une Nacht", () => {
    expect(spurAusUhrzeit("21:00-05:00")).toBe("N");
    expect(spurAusUhrzeit("23:30-04:20")).toBe("N");
    expect(spurAusUhrzeit("22:00-06:30")).toBe("N");
    expect(spurAusUhrzeit("09:00-17:00")).toBe("F");
    expect(spurAusUhrzeit("13:00-21:00")).toBe("S");
  });

  it("③ la Tagschicht de 12 h reste la Tag quand elle commence dans la bande Früh — la nuit ronde reste la Nacht", () => {
    expect(spurAusUhrzeit("06:00-18:00")).toBe("T");
    expect(spurAusUhrzeit("07:00-18:00")).toBe("T");
    expect(spurAusUhrzeit("18:00-06:00")).toBe("N");
  });

  it("④ une heure illisible ne devine rien", () => {
    expect(spurAusUhrzeit("Ab 09h00")).toBe("");
    expect(spurAusUhrzeit("")).toBe("");
    expect(spurAusUhrzeit(null)).toBe("");
  });
});

// R29A-6 — Stammdaten › Konto : `accOf` (App.jsx) comparait les e-mails par toLowerCase() ; une fiche
// « Anna@probe.example␠␠ » (espace final) ne retrouvait pas son compte invité « anna@probe.example » (sans
// mitarbeiter_id) : l'écran reproposait « Einladen » (409 au clic). Ce banc exécute la vraie ligne `accOf`.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { mailGleich, kontoDerAdresse } from "../../modules/verwaltung/einladung.js";
import { kontoFixPerMail, lebendeIds } from "../../modules/stammdaten/kontoFix1208.js";   // M3 konto-fix 1208 : la ligne lit aussi les fiches vivantes (B2)

const accOf = (konten) => ausfuehren(`${zeile("const accOf=(m)=>kontoDerAdresse(")}\nreturn accOf;`, { konten, mailGleich, kontoDerAdresse, kontoFixPerMail, lebendeIds, sd: { mitarbeiter: [] } });
const KONTO = { id: "k-1", role: "mitarbeiter", mitarbeiter_id: null, email: "anna@probe.example" };

describe("R29A-6 — accOf retrouve le compte invité malgré espace et casse", () => {
  it("fiche « Anna@probe.example␠␠ » → le compte invité", () => {
    expect(accOf([KONTO])({ id: "ma-1", email: "Anna@probe.example  " })).toMatchObject({ id: "k-1" });
  });
  it("témoin : une autre adresse ne trouve rien", () => {
    expect(accOf([KONTO])({ id: "ma-2", email: "bert@probe.example" }) || null).toBeNull();
  });
});

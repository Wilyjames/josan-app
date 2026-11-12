// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la carte d'une Unterkunft écrit son bail en ISO (« 📄 Vertrag 2099-11-20 → 2099-12-31 ») au lieu de la date allemande — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftHaeuser.jsx:485
// ============================================================
//  PARCOURS 049 (Verwaltung · Unterkunft › Unterkünfte), 11.11.2026.
//  Vu à l'écran : « 📄 Vertrag 2026-11-20 → 2026-12-31 » sur la carte, alors
//  que le formulaire juste en dessous dit « Fr., 20.11.2026 » et que la
//  Belegung dit « Mi., 11.11.2026 ». Attendu : « 20.11.2099 → 31.12.2099 ».
//  (La pastille « ab 2099-11-01 » du loyer futur est gardée en ISO par
//  src/modules/unterkunft/__tests__/r34-u3-u4-miete-und-vertrag.test.js :
//  ce banc ne la touche pas.)
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftHaeuser from "../../modules/unterkunft/components/UnterkunftHaeuser.jsx";

describe("P049-F3 · le bail de la carte se lit en date allemande", () => {
  it("📄 Vertrag 20.11.2099 → 31.12.2099", () => {
    const u = { id: "u1", name: "Haus Banc", adresse: "Bahnhofstr. 1, 69168 Wiesloch", plaetze: 3, kostenMonat: 5.5,
      vertragsBeginn: "2099-11-20", vertragsEnde: "2099-12-31", status: "Aktiv", belegungen: [], zahlungen: [] };
    const html = renderToStaticMarkup(createElement(UnterkunftHaeuser, {
      unterkuenfte: [u], zuordnungen: [], zahlungen: [], vertraege: [], mitarbeiter: [], baustellen: [],
      toast: () => {}, akteur: "banc", drole: "verwaltung" })).replace(/<!-- -->/g, "");
    const chip = (/📄 Vertrag ([^<]*)</.exec(html) || [])[1] || "";
    expect(chip, "pas de puce « 📄 Vertrag » sur la carte").not.toBe("");
    expect(chip).toContain("20.11.2099");
    expect(chip).toContain("31.12.2099");
  });
});

// ============================================================
//  AUDIT 10.11.2026 · URLAUB M5 — app MA › Team › Gesendet : « Urlaubsantrag ·
//  An Verwaltung · Gesendet » sans dates ni jours ; deux congés en attente
//  indiscernables ; « gespraech » en mot brut. ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesendetKarte } from "../../chat/gesendetAnsicht.js";
import TeamGesendet from "../TeamGesendet.jsx";

const u1 = { id: "a1", typ: "urlaub", status: "beantragt", von: "2026-11-23", bis: "2026-11-27", erstellt: "2026-11-10T08:00:00Z" };
const u2 = { id: "a2", typ: "urlaub", status: "beantragt", von: "2026-12-21", bis: "2026-12-22", erstellt: "2026-11-10T09:00:00Z" };

describe("Urlaub M5 · « Gesendet » dit QUELLE demande", () => {
  it("① la carte porte la période, les jours ouvrés et le jour d'envoi", () => {
    const k = gesendetKarte(u1);
    expect(k.zeile).toBe("23.11. – 27.11.");
    expect(k.tage).toBe(5);
    expect(k.am).toBe("10.11.");
  });
  it("② l'écran les montre : deux congés en attente se distinguent", () => {
    const html = renderToStaticMarkup(createElement(TeamGesendet, { gruppen: [{ label: "Verwaltung", kurz: "VE", eintraege: [
      { ...gesendetKarte(u1), an: "An Verwaltung" }, { ...gesendetKarte(u2), an: "An Verwaltung" }] }] }));
    expect(html).toContain("23.11. – 27.11. · 5 Arbeitstage · gesendet am 10.11.");
    expect(html).toContain("21.12. – 22.12. · 2 Arbeitstage");
  });
  it("③ le Mitarbeitergespräch a son titre", () => {
    expect(gesendetKarte({ id: "g", typ: "gespraech", status: "beantragt" }).titel).toBe("Mitarbeitergespräch");
  });
});

// MOD-MAB3 3 + 4 · zwei Feuilles sagten etwas anderes als ihre Karte.
// 3 : « Material nach Baustelle » schrieb immer « Stück » (meinMaterial trägt keine Einheit), die Karte « Noch bei mir » die
//     Einheit des Artikels (« 50 m »). 4 : das Detail einer Anfrage mit unlesbarem Datum schrieb « Invalid Date ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialBlattBs from "../../modules/maB3/MaterialBlattBs.jsx";
import MaterialBlattPr from "../../modules/maB3/MaterialBlattPr.jsx";
import TankBlattDetail from "../../modules/maB3/TankBlattDetail.jsx";

describe("Feuilles : Einheit und Datum", () => {
  it("Baustellen-Feuille : die Einheit des Artikels, sonst « Stück »", () => {
    const artikel = { a1: { id: "a1", name: "Absperrband", einheit: "m" } };
    const h = renderToStaticMarkup(<MaterialBlattBs artikelVon={(id) => artikel[id] || null}
      mein={[{ artikelId: "a1", baustelle: "BS-1", name: "Absperrband", menge: 50 }, { artikelId: "a2", baustelle: "BS-1", name: "Horn", menge: 1 }]} />);
    expect(h).toContain("Absperrband · 50 m");
    expect(h).not.toContain("Absperrband · 50 Stück");
    expect(h).toContain("Horn · 1 Stück");
  });
  it("Tank-Detail : unlesbares Datum → leer, nie « Invalid Date »", () => {
    const h = renderToStaticMarkup(<TankBlattDetail anfrage={{ id: "a1", status: "ausgezahlt", besonderheit: true, createdAt: "kaputt" }} />);
    expect(h).not.toContain("Invalid Date");
    const gut = renderToStaticMarkup(<TankBlattDetail anfrage={{ id: "a1", status: "ausgezahlt", besonderheit: true, createdAt: "2026-11-02T08:00:00Z" }} />);
    expect(gut).toContain("02.11.");
  });
  it("Prüfungs-Feuille : « Zuletzt entschieden » ohne Entscheidung sagt es, statt leer zu stehen", () => {
    const leer = renderToStaticMarkup(<MaterialBlattPr />);
    expect(leer).toContain("In den letzten 7 Tagen wurde nichts entschieden.");
    const mit = renderToStaticMarkup(<MaterialBlattPr entschieden={[{ id: "p1", artikelId: "a1", menge: 1, baustelle: "BS-1", status: "akzeptiert", ts: "2026-11-05T08:00:00Z" }]} />);
    expect(mit).not.toContain("In den letzten 7 Tagen wurde nichts entschieden.");
    expect(mit).toContain("akzeptiert");
  });
});

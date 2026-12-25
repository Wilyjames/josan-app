// Chef, 25.12.2026 : « Tout doit être remis comme c'était avant ». Was in den Geld-Schirmen, im Cockpit und in den Berichten weg, zu oder abgeschnitten war, bleibt sichtbar.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import IstWiePlan from "../../modules/smart/IstWiePlan.jsx";
import { neuUntenCss } from "../../lib/neuUnten1221.jsx";

const lies = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

describe("Schirme wie vorher", () => {
  it("Tagesübersicht : die Ist-Zeiten stehen offen da, mit ihrer Zahl", () => {
    const html = renderToStaticMarkup(<IstWiePlan an zahl={2}><p>Zeile</p></IstWiePlan>);
    expect(html).toMatch(/<details[^>]* open=""/); expect(html).toContain("Zeile");
    expect(lies("legacy/App.jsx")).toContain("t={`Ist-Zeiten bestätigen${` (${istOffen.length})`}`}");
  });
  it("Kosten & Erlöse und Wirtschaft : der eigene Schirm zuerst, die Zwilling-Karte unten ; Zahlen-Cockpit : das Leitstand vor den neuen Blöcken", () => {
    const css = neuUntenCss();
    for (const a of ["finanzen", "statistik.wirtschaft"]) expect(css).toContain(`.content [data-anker="${a}"]>:is([data-anker^="zwilling."]){order:1}`);
    expect(css).toContain('.content [data-anker="zwilling.gfcockpit-kette"]>:is(.v2e,.v2hz,[data-anker^="v2."]){order:1}');
  });
  it("« Woche » beginnt mit dieser Woche, nicht mit der ältesten", () => {
    expect(lies("legacy/App.jsx")).toContain("const[selW,setSelW]=useState(()=>{const i=weekIndexForDate(data,new Date());");
  });
  it("Rentabilität : die Spalte Baustelle schiebt Kosten, Gewinn und Marge nicht aus dem Rahmen", () => {
    const m = /\.st-rent :is\(th, td\):first-child[^{]*\{[^}]*max-width: ([\d.]+)rem/.exec(lies("modules/smart/schirm1225.css"));
    expect(+m[1]).toBeLessThanOrEqual(10);
    expect(lies("modules/statistik/geldRuhig1224.css")).toMatch(/table\.st-rent tbody td:first-child \{ min-width: 0; \}/);
  });
  it("Berichte : die Filter stehen am Telefon offen da", () => {
    expect(lies("modules/koordination/components/BerichtEingang.jsx")).toContain("[filterAuf, setFilterAuf] = useState(true)");
  });
});

// ============================================================
//  30.10.2026 · K3-B6-NACHTRAG — DIE GEGENPROBE ZU `VIDE_PAR_DESSEIN`.
//
//  `lohn/AbwesenheitHinweise` (LOS-B1 B5) malt im Audit-Rendu NICHTS, weil
//  `if (!krank.length && !kuerzung.length) return null` greift: der Sack
//  jenes Banks trägt weder `antraege` noch `sd`. Dieses Schweigen darf nur
//  dann in der Ausnahmeliste stehen, wenn der Kasten GENÄHRT wirklich malt
//  — sonst wäre die Leere ein Defekt und kein Dessein.
//
//  Also wird er hier mit den beiden echten Fakten gefüttert (die Regeln aus
//  `../abwesenheitHinweise.js`, nicht nachgebaute Zahlen) und das HTML
//  gemessen. Rein: kein Speicher, kein Netz, keine Uhr (`heute` gegeben).
// ============================================================
import { describe, it, expect } from "vitest";
import { krankAbSiebterWoche, urlaubKuerzungUnbezahlt } from "../abwesenheitHinweise.js";

const MONAT = "2026-10";
const HEUTE = "2026-10-30";
const MA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168", urlaubTage: 24 };
const SD = { mitarbeiter: [MA] };
//  Eine durchgehende Krankheit ab 01.09: die 7. Woche beginnt am 13.10,
//  also im angesehenen Monat. Und 20 Werktage „Unbezahlt frei“ im März.
const ANTRAEGE = [
  { id: "k1", typ: "krank", status: "genehmigt", name: "Anna Muster", von: "2026-09-01", bis: "2026-10-20" },
  { id: "u1", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "Anna Muster", von: "2026-03-02", bis: "2026-03-27" },
];

const male = async (props) => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const AbwesenheitHinweise = (await import("../components/AbwesenheitHinweise.jsx")).default;
  return renderToStaticMarkup(createElement(AbwesenheitHinweise, props));
};

describe("K3-B6-NACHTRAG · der Hinweiskasten der Lohn schweigt leer und spricht genährt", () => {
  it("① die beiden Fakten sind da, bevor gemalt wird (die Regeln, nicht der Schirm)", () => {
    const krank = krankAbSiebterWoche({ antraege: ANTRAEGE, monat: MONAT, heute: HEUTE });
    expect(krank).toHaveLength(1);
    expect(krank[0].siebteWocheAb).toBe("2026-10-13");
    const k = urlaubKuerzungUnbezahlt({ antraege: ANTRAEGE, name: MA.name, jahr: 2026, anspruch: 24 });
    expect(k.tage).toBe(20);
    expect(k.kuerzung).toBe(1.84);
  });

  it("② GENÄHRT malt er beide Zeilen — Name, Datum, gekürzte Tage", async () => {
    const html = await male({ antraege: ANTRAEGE, sd: SD, monat: MONAT, heute: HEUTE });
    expect(html).not.toBe("");
    expect(html).toContain('data-testid="lohn-abwesenheit-hinweise"');
    expect(html).toContain('data-anker="lohn-krank-7-woche"');
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
    expect(html).toContain("Anna Muster");
    expect(html).toContain("13.10.2026");          // ab der 7. Krankheitswoche
    expect(html).toMatch(/−1,84/);                 // der Abzug am Anspruch
    expect(html).toMatch(/22,16/);                 // 24 → 22,16
    //  Und keiner der vier Gifte des Audit-Banks im genährten HTML.
    for (const gift of ["undefined", "[object Object]", "NaN", "Invalid Date"]) {
      expect(html).not.toContain(gift);
    }
  });

  it("③ nur die Krankheit, nur die Kürzung: jede Hälfte malt für sich allein", async () => {
    const nurKrank = await male({ antraege: [ANTRAEGE[0]], sd: SD, monat: MONAT, heute: HEUTE });
    expect(nurKrank).toContain('data-anker="lohn-krank-7-woche"');
    expect(nurKrank).not.toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
    const nurKuerzung = await male({ antraege: [ANTRAEGE[1]], sd: SD, monat: MONAT, heute: HEUTE });
    expect(nurKuerzung).toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
    expect(nurKuerzung).not.toContain('data-anker="lohn-krank-7-woche"');
  });

  it("④ OHNE Props bleibt er absichtlich stumm — genau die Leere des Audit-Rendu", async () => {
    expect(await male({ monat: MONAT, heute: HEUTE })).toBe("");
    expect(await male({ antraege: [], sd: { mitarbeiter: [] }, monat: MONAT, heute: HEUTE })).toBe("");
  });
});

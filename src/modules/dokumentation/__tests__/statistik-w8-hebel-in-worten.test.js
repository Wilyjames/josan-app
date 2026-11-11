// ============================================================
//  statistik W8 (10.11.2026) — « DEFIZIT-ANALYSE: HEBEL » EN MOTS.
//
//  La colonne « Hebel » du Wirtschaftsbuch sortait la clé du moteur
//  (`posten_lohn`, `erloes_fehlt`, `pauschal_hoch`, `marge_niedrig`) — le
//  livre part chez la Geschäftsführung, pas chez un développeur.
//  Lignes du VRAI moteur (rentabilitaetJeBaustelle → defizitAnalyse).
// ============================================================
import { describe, it, expect } from "vitest";
import { wirtschaftsbuch } from "../buecher/statistik.js";
import { rentabilitaetJeBaustelle, defizitAnalyse } from "../../statistik/logic.js";

const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const e = (id, baustelle) => ({ id, date: "2026-11-03", baustelle, kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } });

describe("statistik W8 — les leviers du déficit se lisent", () => {
  const rent = rentabilitaetJeBaustelle({ einsaetze: [e("e1", "BS-Minus"), e("e2", "BS-A"), e("e3", "BS-B"), e("e4", "BS-Knapp")],
    lohnBy: { e1: 900, e2: 300, e3: 320, e4: 930 }, erloes: { e1: 600, e2: 1000, e3: 1000, e4: 1000 }, periode: "monat", ankerIso: "2026-11-01" });
  const { buch } = wirtschaftsbuch({ rent, kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: { margeGruen: 12 }, rechnungen: [] }, { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") });
  const hebel = (bs) => { const t = buch.objekte.find((o) => o.id === bs).bloecke.find((b) => b.titel === "Defizit-Analyse: Hebel"); return t ? t.zeilen.map((z) => z[t.kopf.indexOf("Hebel")]) : null; };

  it("① le moteur rend bien des clés — c'est la forme que le livre reçoit", () => {
    const z = rent.zeilen.find((r) => r.baustelle === "BS-Minus");
    expect(defizitAnalyse(z, rent.zeilen).massnahmen.map((m) => m.hebel)).toContain("posten_lohn");
  });

  it("② le livre écrit « Lohn » et « Marge niedrig », aucune clé", () => {
    expect(hebel("BS-Minus")).toContain("Lohn");
    expect(hebel("BS-Knapp")).toEqual(expect.arrayContaining(["Marge niedrig"]));
    expect([...hebel("BS-Minus"), ...hebel("BS-Knapp")].join(" ")).not.toMatch(/posten_|_fehlt|_hoch|_niedrig/);
  });
});

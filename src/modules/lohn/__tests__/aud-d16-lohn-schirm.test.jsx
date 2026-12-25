// ============================================================
//  04.11.2026 · Business-Audit, lot d16-lohn — les constats d'écran du
//  domaine Lohn (AUD-D16-G5-002 à -016, AUD-D04-G2-006, AUD-D20-G5-006).
//  Chaque bloc nomme le constat, la mesure du staging, et ce qui est exigé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sGetViele: vi.fn(async (keys) => Object.fromEntries(keys.map((k) => [k, null]))), sGet: vi.fn(async (k, fb) => fb) };
});

import { euro, euroTausend } from "../../../lib/format.js";
import { lohnVoll, statusWirkung } from "../../../lib/lohn.js";
import { monatLaeuftNoch, abschliessbarAb } from "../../abschluss/logic.js";
import { klaerungsKandidaten } from "../klaerung.js";
import { lohnZeilenAus, lohnAnomalien } from "../pruefassistent.js";
import SammelFreigabeKnopf from "../components/SammelFreigabeKnopf.jsx";
import { sGet, sGetViele } from "../../../lib/storage.js";

const src = (p) => readFileSync(p, "utf8");

describe("AUD-D16-G5-004 · l'euro des écrans Lohn porte son point de milliers", () => {
  it("2.556,80 € · 35.203,92 € · -25.306,32 € — et rien d'autre ne change", () => {
    expect(euroTausend(2556.8)).toBe("2.556,80 €");
    expect(euroTausend(35203.92)).toBe("35.203,92 €");
    expect(euroTausend(-25306.32)).toBe("-25.306,32 €");
    for (const x of [0, 1, 999.99, -0.004, 12.345, null, undefined]) expect(euroTausend(x)).toBe(euro(x));
  });
  it("les écrans Lohn (LohnBereich, Büro, Abzüge, Nachweis, Abschluss) lisent euroTausend", () => {
    for (const p of ["src/modules/lohn/components/LohnBereich.jsx", "src/modules/lohn/components/BueroTab.jsx",
      "src/modules/lohn/components/LohnabzuegeTab.jsx", "src/modules/lohn/components/NachweisTab.jsx",
      "src/modules/lohn/components/BueroPersonal.jsx", "src/modules/abschluss/components/MonatsAbschluss.jsx"])
      expect(src(p), p).toContain("euroTausend as euro");
    const app = src("src/legacy/App.jsx");
    const v = app.slice(app.indexOf("function LohnMonatView("));
    expect(v.slice(0, 6000)).toContain('const euro=geldSicht?euroTausend:()=>"—";');   // audit 10.11 Écrans M1 : euroTausend pour qui voit les montants par personne (LOHN_JE_PERSON), « — » sinon
  });
});

describe("AUD-D16-G5-002 · un mois se ferme après son dernier jour (Wortlaut 156)", () => {
  it("novembre ne se ferme pas le 04.11 ; octobre oui", () => {
    expect(monatLaeuftNoch("2026-11", "2026-11-04")).toBe(true);
    expect(monatLaeuftNoch("2026-12", "2026-11-04")).toBe(true);
    expect(monatLaeuftNoch("2026-10", "2026-11-04")).toBe(false);
    expect(monatLaeuftNoch("2026-13", "2026-11-04")).toBe(false);
    expect(abschliessbarAb("2026-11")).toBe("2026-12-01");
    expect(abschliessbarAb("2026-12")).toBe("2027-01-01");
  });
  it("le bouton et le geste lisent la règle ; le Prüfassistent ne dit plus « nicht abschließbar » à côté de « Trotzdem schließen »", () => {
    const m = src("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(m).toContain("!monatLaeuftNoch(monat, heuteIso()) && (");
    expect(m).toMatch(/const schliessen = async \(erzwungen\) => \{\n\s+if \(monatLaeuftNoch\(monat, heuteIso\(\)\)\)/);
    expect(src("src/modules/lohn/components/PruefassistentPanel.jsx")).toContain("nicht abschließbar — nur erzwungen („Trotzdem schließen“)");
  });
});

describe("AUD-D16-G5-001 · un mois fermé qui a bougé se dit en haut du Lohn-Monat et avant tout fichier", () => {
  it("bandeau + confirmation sur CSV, DATEV, Gesamt", () => {
    const b = src("src/modules/lohn/components/LohnBereich.jsx");
    expect(b).toContain('data-anker="lohn-monat-abschluss-abweichung"');
    expect((b.match(/if \(!\(await abweichungFreigeben\(\)\)\) return;/g) || []).length).toBe(3);
  });
});

describe("AUD-D16-G5-008 · « Kein Bestellung » n'est pas un cas de Klärung", () => {
  it("la remarque de la Dispo sort des candidats", () => {
    const e = (name) => ({ name, date: "2026-11-01", baustelle: "B", unbestaetigt: true, wirk: statusWirkung("Erfolgreich") });
    expect(klaerungsKandidaten([e("Kein Bestellung"), e("AUD-A")], "2026-11").map((k) => k.name)).toEqual(["AUD-A"]);
  });
});

describe("AUD-D16-G5-007 · dates lisibles (Abzüge, Klärung)", () => {
  it("les clés ISO passent par un formateur à l'affichage", () => {
    const a = src("src/modules/lohn/components/LohnabzuegeTab.jsx");
    expect(a).toContain("{anzeigeDatum(st.faellig)}");
    expect(a).toContain('" · " + anzeigeDatum(a.abzugMonat)');
    expect(src("src/modules/lohn/components/KlaerungTab.jsx")).toContain("berlinDatum(k.datum)");
  });
});

describe("AUD-D16-G5-005 / -006 · libellés", () => {
  it("allemand, sans référence interne", () => {
    expect(src("src/modules/lohn/components/BueroPersonal.jsx")).not.toContain("Fiche noch leer");
    expect(src("src/modules/lohn/components/BueroTab.jsx")).not.toContain("Cahier §6 + Bloc 15:");
  });
});

describe("AUD-D16-G5-011 · le libellé dit la base réelle des Zuschläge", () => {
  it("« % vom Grundlohn » (LN-ABGLEICH 04.11.2026 : la base EST le Grundlohn)", () => {
    expect(src("src/lib/lohn.js")).toContain('proz:"% vom Grundlohn"');
    expect(src("src/modules/lohn/components/ZuschlagSaetze.jsx")).toContain('"% vom Grundlohn"');
    expect(src("src/modules/lohn/components/ZuschlagSaetze.jsx")).not.toContain("Grundlohn + Funktionszusatz");
  });
});

describe("AUD-D16-G5-003 · Aufstockung 8 h visible à l'écran", () => {
  it("ligne, total, Verlauf, Monats-Detail", () => {
    const b = src("src/modules/lohn/components/LohnBereich.jsx");
    expect(b).toContain('data-testid="lohn-aufstockung-chip"');
    expect(b).toContain('data-testid="lohn-aufstockung-summe"');
    expect(b).toContain('{miVerlauf && <th className="r">{tt("Aufstockung 8 h")}</th>}');
    expect(b).toContain('data-testid="lohn-detail-aufstockung"');
  });
});

describe("AUD-D16-G5-009 · « Alle prüfbaren freigeben (n) » compte les prüfbaren", () => {
  const zeilen = ["A", "B", "C", "D"].map((n) => ({ name: n, auszahlung: 10 }));
  const html = (p) => renderToStaticMarkup(<SammelFreigabeKnopf monat="2026-11" zeilen={zeilen} darf maIdVon={(n) => n} {...p} />);
  it("sans verrou : 4", () => expect(html({})).toContain("(4)"));
  it("deux 🔒 : 2", () => expect(html({ gesperrt: (A) => A.name === "A" || A.name === "B" })).toContain("(2)"));
  it("mois clos : aucun bouton", () => expect(html({ monatZu: true })).toBe(""));
});

describe("AUD-D16-G5-015 · Krank sans Vertragsart : 0,00 € inchangé, mais dit", () => {
  it("le Prüfassistent nomme « Vertragsart fehlt »", () => {
    const res = { rows: [{ name: "D", maId: "d1", rows: [], netMin: 0, katJe: { krank: { kuerzel: "Krank", stunden: 8, bezahlt: false, summe: 0 } } }] };
    const z = lohnZeilenAus({ res, vorschuesse: [], kraftstoff: [], statusMap: null, sd: { mitarbeiter: [{ id: "d1", name: "D" }] } });
    const a = lohnAnomalien(z, null, "2026-11-04");
    expect(a.find((x) => x.typ === "vertrag_fehlt")).toMatchObject({ schwere: "mittel", name: "D" });
    const z2 = lohnZeilenAus({ res, vorschuesse: [], kraftstoff: [], statusMap: null, sd: { mitarbeiter: [{ id: "d1", name: "D", vertrag: "vollzeit_168" }] } });
    expect(lohnAnomalien(z2, null, "2026-11-04").some((x) => x.typ === "vertrag_fehlt")).toBe(false);
  });
});

describe("AUD-D16-G5-016 · Nachweis : les sources en une lecture groupée", () => {
  it("cinq clés par sGetViele, aucun sGet nu de plus que le dépôt Büro", async () => {
    const { nachweisQuellenLesen } = await import("../nachweisQuellen.js");
    sGet.mockClear(); sGetViele.mockClear();
    const q = await nachweisQuellenLesen();
    expect(sGetViele).toHaveBeenCalledTimes(1);
    expect(sGetViele.mock.calls[0][0]).toHaveLength(5);
    expect(sGet.mock.calls.length).toBeLessThanOrEqual(2);   // state:buero + state:buerokonfig, par leur dépôt
    expect(q).toMatchObject({ antraege: [], verwaltung: {}, merk: {}, azkKorrekturen: [], azkEinstellungen: [] });
  });
});

describe("AUD-D04-G2-006 · « Lohn ≈ » du Wochenplan : une estimation n'attend pas le constat", () => {
  const sd = { mitarbeiter: [{ id: "m", name: "M", vertrag: "vollzeit_168" }], loehne: { m: { std: 20 } }, funktionsZusaetze: {}, zuschlaege: { feiertage: [], regeln: [] } };
  const e = { id: "x", name: "M", funktion: "100 SI", von: "07:00", bis: "15:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), konstatOffen: true };
  it("la paie retient (D2), l'estimation compte", () => {
    const d = new Date(2026, 9, 14);
    expect(lohnVoll(sd, e, d, null).total).toBe(0);
    expect(lohnVoll(sd, e, d, null, { schaetzung: true }).total).toBe(160);
  });
  it("le bandeau du plan passe { schaetzung: true }", () => {
    // T42 P1 P54 (a) : l'appel a quitté App.jsx pour lib/lohnWocheSchaetzung.js (wochenLohnSchaetzung) ;
    // le bandeau lui passe le relevé Ist (befundKarteHier.istFuer) et la lib passe { schaetzung: true }
    // sur ses DEUX chemins (lohn:uez_je_tag AUS et AN). Citation mise à jour, aucune assertion retirée.
    expect(src("src/legacy/App.jsx")).toContain("wochenLohnSchaetzung(data.stammdaten,EV,(x)=>dayDate(week.monday,x.tag),(x)=>befundKarteHier.istFuer(x));");
    expect(src("src/lib/lohnWocheSchaetzung.js").split("datumVon(roh[i]), istVon(roh[i]), { schaetzung: true }).total").length - 1).toBe(2);
  });
});

describe("AUD-D20-G5-006 · « 100.3 Stunden gesamt »", () => {
  it("le nombre s'écrit à l'allemande", () => {
    expect(src("src/legacy/App.jsx")).toContain('(+a.stunden.wert).toLocaleString("de-DE",{maximumFractionDigits:2})');
  });
});

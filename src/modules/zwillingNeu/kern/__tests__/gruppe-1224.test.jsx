// Chef, 24.12.2026, sur son téléphone : « TÜV · seit 30.11. · … und 6 weitere Stellen » (un TÜV abgelaufen, six véhicules sans date) et
// « Fehlende oder ablaufende Nachweise · bis heute · … und 1 weitere Stelle ». Une ligne dit quoi et combien, et ne mêle jamais deux états.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../liste.js";
import { kurzTag, kurzTitel } from "../zeile.js";
import { ruheNeu } from "../ruhig.js";
import { reihenWort, woText } from "../gruppe.js";
import { ZnGruppen, ZnListe } from "../Karten.jsx";
import { lageStart, orteText } from "../../../smart/lageListe.js";
import { liegtForm, ohneMedizin, themaVon } from "../../../planspielFassung/josan/liegt.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";

const jetzt = Date.parse("2030-01-09T09:00:00Z"), HEUTE = "2030-01-09";
const lauf = (profil, faelle) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle } }, FAELLE: { faelle: [], nichtGelesen: [] }, DRAN: { vorgaenge: [], vertretung: {}, nichtGelesen: [] } } });
const zeile = (e) => [kurzTitel(e), kurzTag(e), e.wer || e.wo].filter(Boolean).join(" · ");
const tuev = (i, frist = null, stand = frist ? "abgelaufen" : "unbekannt") => ({ id: `fahrzeug_tuev_laeuft_ab:f${i}`, regel: "fahrzeug_tuev_laeuft_ab", schwere: "orange", text: stand === "unbekannt" ? "TÜV-Datum eines Fahrzeugs fehlt" : "TÜV", objekte: [`XX-UE ${i}`], frist, stand, anzahl: 1 });
const nach = (i, ort, r = {}) => ({ id: `nachweis_laeuft_ab:n${i}`, regel: "nachweis_laeuft_ab", schwere: "orange", text: "T", person: `Person ${i}`, objekte: ["Schein A"], baustelle: ort, tag: HEUTE, frist: HEUTE, stand: "fehlt", anzahl: 1, ...r });
const FLOTTE = [tuev(1, "2029-12-20"), ...[2, 3, 4, 5, 6, 7].map((i) => tuev(i))];

describe("eine Sammelzeile sagt was und wie viel", () => {
  it("ein TÜV abgelaufen und sechs Fahrzeuge ohne Datum: zwei Zeilen, keine vermischt sie", () => {
    const l = lauf("chefin", FLOTTE); expect(l.karten.map(zeile).sort()).toEqual(["6 Fahrzeuge ohne TÜV-Datum · XX-UE 2 und 5 weitere Fahrzeuge", "TÜV abgelaufen · seit 20.12. · XX-UE 1"]);
    expect(l.vorn).toHaveLength(2); expect(l.zahlen.offen).toBe(7); expect(l.karten.reduce((n, e) => n + e.anzahl, 0)).toBe(7);
    expect(renderToStaticMarkup(<ZnGruppen gruppen={l.gruppen} oeffnen={() => {}} eintraege={l.eintraege} />)).toContain("offene Punkte: 1 abgelaufen, 6 ohne Datum");
  });
  it("der Fuhrpark, der sie trägt, liest jedes Fahrzeug mit seinem eigenen Wort", () => {
    const z = lauf("fuhrpark", FLOTTE).karten.map(zeile); expect(z).toContain("TÜV abgelaufen · seit 20.12. · XX-UE 1"); expect(z.filter((x) => x.startsWith("TÜV-Datum fehlt · XX-UE"))).toHaveLength(6);
  });
  it("Nachweise: wie viele, was, für wann, wo", () => {
    const vier = [nach(1, "Ledermarkt"), nach(2, "Mühlfeld"), nach(3, "Ledermarkt"), nach(4, "Ledermarkt")], t = (l) => lauf("chefin", l).karten.map(zeile);
    expect(t(vier)).toEqual(["4 Nachweise fehlen für heute · Ledermarkt, Mühlfeld"]);
    expect(t([...vier, nach(5, "Testdorf", { tag: "2030-01-11", frist: "2030-01-11" })])).toEqual(["5 Nachweise fehlen, 4 für heute · Ledermarkt und 2 weitere Baustellen"]);
    expect(t([5, 6].map((i) => nach(i, "Testdorf", { tag: "2030-01-11", frist: "2030-01-11" })))).toEqual(["2 Nachweise fehlen für Fr 11.01. · Testdorf"]);
    const gemischt = t([...vier, nach(7, "Testdorf", { stand: "", frist: "2030-01-02" }), nach(8, "Testdorf", { stand: "", frist: "2030-01-05" })]); expect(gemischt).toHaveLength(2); expect(gemischt).toContain("2 Nachweise abgelaufen · am längsten seit 02.01. · Testdorf"); expect(gemischt).toContain("4 Nachweise fehlen für heute · Ledermarkt, Mühlfeld");
  });
  it("die Verwaltung, die sie trägt: auf einer Baustelle nie „abgelaufen“ unter „fehlt“", () => {
    const p = (i, stand, frist) => nach(i, "Musterstadt", { id: `pflicht_vor_einsatz:${i}`, regel: "pflicht_vor_einsatz", stand, objekte: [`Schein ${i}`], ...(frist ? { frist } : {}) });
    expect(lauf("verwaltung", [p(1, "fehlt"), p(2, "fehlt"), p(3, "abgelaufen", "2030-01-02"), p(4, "abgelaufen", "2030-01-03")]).karten.map((e) => [e.was, e.kurz]).sort()).toEqual([["2 Nachweise abgelaufen", "2 Nachweise abgelaufen"], ["2 Nachweise fehlen vor dem Einsatz", "2 Nachweise fehlen"]]);
  });
  it("das Wort folgt der Sache; Verschiedenes bekommt kein Wort; „Stellen“ steht nirgends", () => {
    const e = (wo, woArt, regel = "rechnung_ueberfaellig") => ({ wo, woArt, regel }); expect(woText([e("RE-1", "objekt"), e("RE-2", "objekt"), e("RE-3", "objekt")])).toBe("RE-1 und 2 weitere Rechnungen");
    expect(orteText([e("A", "baustelle"), e("B", "baustelle"), e("C", "baustelle")])).toBe("A, B und 1 weitere Baustelle"); expect(woText([e("A", "baustelle"), e("B", "person"), e("C", "baustelle")])).toBe("A und 2 weitere"); expect(woText([e("A", "person"), e("B", "person"), e("C", "person")])).toBe("A und 2 weitere Personen");
    expect(reihenWort([e("A", "baustelle"), e("B", "baustelle")])).toBe("Baustellen"); expect(reihenWort([e("A", "baustelle"), e("A", "baustelle")])).toBe("");
    for (const p of Object.keys(DROLE_LABEL).filter((x) => x !== "mitarbeiter")) { const l = lauf(p, [...FLOTTE, nach(1, "A"), nach(2, "B"), nach(3, "C")]); expect(renderToStaticMarkup(<ZnListe eintraege={l.karten} oeffnen={() => {}} />), p).not.toContain("Stelle"); for (const k of l.karten) if (k.anzahl > 1) expect(k.was, p).toMatch(/^\d+ /); }
  });
  it("die Lage: derselbe Grund, aber zwei Zustände, sind zwei Zeilen", () => {
    const u = lageStart(lauf("chefin", FLOTTE), jetzt).flatMap((g) => g.ursachen); expect(u.map((x) => x.eintraege.length).sort()).toEqual([1, 6]);
  });
  it("Josan sagt dasselbe: abgelaufen und ohne Datum getrennt; ohne das medizinische Recht bleibt die Zahl", () => {
    const l = lauf("chefin", [...FLOTTE, nach(1, "A"), nach(2, "B")]), namen = liegtForm(l).saetze.map((x) => x.karte && x.karte.name); expect(namen).toContain("6 Fahrzeuge ohne TÜV-Datum"); expect(namen).toContain("2 Nachweise fehlen für heute");
    expect(themaVon("fahrzeug_tuev")(l).saetze[0].text).toBe("1 Fahrzeug braucht einen neuen TÜV, 6 Fahrzeuge haben kein TÜV-Datum.");
    expect(ohneMedizin(lauf("fuhrpark", [nach(1, "A"), nach(2, "B")]), "fuhrpark").karten.map((e) => [e.was, e.wo])).toEqual([["2 Nachweise fehlen für heute", "A, B"]]);
  });
  it("die gezeigte Karte behält ihren Platz: neue Nummern, derselbe Zustand", () => {
    const R = ruheNeu(), a = R.zeigen("chefin", lauf("chefin", FLOTTE)), b = R.zeigen("chefin", lauf("chefin", FLOTTE.map((f) => ({ ...f, id: `${f.id}-neu` })))); const viele = (r) => r.vorn.filter((e) => e.anzahl > 1).map((e) => e.was); expect(viele(b)).toEqual(viele(a)); expect(viele(b)).toEqual(["6 Fahrzeuge ohne TÜV-Datum"]);
  });
});

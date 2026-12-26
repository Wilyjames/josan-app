// K7 26.12 (Z0, t17, u17, r24 ; COORD) : Wily sagt der Einsatzleitung, was ihr Schirm zeigt : die Scheine ihrer Leute und die fehlenden Papiere einer Baustelle. Nicht mehr. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { frag, text, id, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";
import { postfachLn } from "../../../../../modules/dateien/logic.js";

const TYP = [{ id: "sa", name: "Prüfungsschein 150 SA", kategorie: "pruefung" }, { id: "ks", name: "Kettensägen-Schein", kategorie: "pruefung" }, { id: "med", name: "GEHEIM-ARZT", kategorie: "medizinisch" }, { id: "tit", name: "Aufenthaltstitel", kategorie: "aufenthalt_arbeit" }, { id: "ver", name: "Arbeitsvertrag", kategorie: "vertrag" }];
const dok = (n, ma, typId, ablaufAm) => ({ id: n, mitarbeiterId: ma, typId, ablaufAm, createdAt: "2026-01-01", pruefung: { status: "geprueft" } });
const w = () => mit("verwaltung", { ...welt().fragen.verwaltung.wert, dokumentTypen: TYP, maDokumente: [dok("a", "m1", "sa", "2027-01-20"), dok("b", "m1", "med", "2027-01-21"), dok("c", "m1", "tit", "2027-01-22"), dok("d", "m1", "ver", "2027-01-23")] });

describe("die Scheine ihrer Leute", () => {
  for (const s of ["bis wann gilt der SA-Schein von Max Muster", "bei dem max muster wie lang gilt denn die sicherungs aufsicht noch der schein mein ich", "wie lange gilt die Sicherungsaufsicht von Max Muster noch?"]) it(s, () => { for (const p of ["einsatzleiter", "chefin"]) expect(text(frag(p, s, w())), p).toContain("gilt bis 20.01.2027"); });
  it("wem läuft er ab, was hat er : nur Scheine ; Arzt, Titel und Vertrag nie", () => {
    for (const s of ["wem läuft im jan der schein ab", "Welche Nachweise hat Max Muster?", "Welche Scheine laufen im Januar ab?"]) { const t = text(frag("einsatzleiter", s, w())); expect(t, s).toContain("150 SA"); expect(t, s).not.toMatch(/GEHEIM|Aufenthalt|Arbeitsvertrag/); }
    for (const s of ["Hat Max Muster einen Aufenthaltstitel?", "bis wann gilt der Aufenthaltstitel von Max Muster"]) expect(text(frag("einsatzleiter", s, w())), s).not.toMatch(/22\.01\.2027|angelegt/);
    expect(text(frag("verwaltung", "bis wann gilt der Aufenthaltstitel von Max Muster", w()))).toContain("22.01.2027");   // die Verwaltung wie bisher
  });
  it("« SA » steckt nicht in « Kettensägen » ; ein anderes Profil bleibt draußen", () => {
    expect(text(frag("chefin", "bis wann gilt der SA-Schein von Max Muster"))).not.toContain("Kettensägen"); expect(frag("fuhrpark", "bis wann gilt der SA-Schein von Max Muster", w()).refus.code).toBe("kein_recht");
  });
});

describe("die Papiere einer Baustelle", () => {
  it("dieselbe Zahl wie das Baustellen-Postfach ; die Audit-Mappe bleibt zu", () => {
    const a = frag("einsatzleiter", "in bahnhof muster welche papiere fehlen mir denn da noch für die baustelle"), W = welt(), M = W.fragen.lnMagazin.wert; expect(id(a)).toBe("dok-f1");
    let n = 0; for (const wo of W.data.weeks) wo.blocks.forEach((b, bi) => { if ((b.titles || []).includes("Bahnhof Muster")) n += postfachLn(wo, bi, M.lnState, M.dokumente).tage.filter((t) => !t.storniert && !t.ln && t.dd.getTime() < new Date(2026, 11, 16).getTime()).length; });
    expect(n).toBeGreaterThan(0); expect(text(a)).toContain(`${n} Leistungsnachweise fehlen`); expect(text(a)).toContain("Baustellen-Postfach"); expect(a.antwort.ziel).toEqual({ view: "postfach" }); expect(JSON.stringify(a)).not.toContain("auditmappe");
  });
  it("sind die Leistungsnachweise nicht gelesen, sagt er das ; die Leitung bekommt weiter die Mappe", () => {
    const b = frag("einsatzleiter", "Welche Unterlagen fehlen noch bei Gleis Beispiel?", mit("lnMagazin", null)); expect(b.antwort.gemessen).toBe(false); expect(text(b)).toContain("nicht gelesen");
    expect(frag("chefin", "Welche Unterlagen fehlen noch bei Gleis Beispiel?").antwort.quelle).toContain("Audit-Mappe"); expect(frag("fuhrpark", "Welche Unterlagen fehlen noch bei Gleis Beispiel?").refus.code).toBe("kein_recht");
  });
});

// JUMEAU-2 · 24.12.2026 — « Nur für Einsatzleitung und Verwaltung » : ein Knopf fragt sie. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import FragWerEsWeiss from "../../modules/planenSmart/gemeinsam/FragWerEsWeiss.jsx";
import { FRAGE_DECKUNG, wissenDe } from "../../modules/planenSmart/gemeinsam/wissenDe.js";
import { relaisVorschlagen } from "../../lib/assistent/staffelstab.js";

const html = (drole, grund = "gesperrt") => renderToStaticMarkup(<FragWerEsWeiss grund={grund} akteur={drole ? { drole, name: "Muster Büro", kontoId: "k1" } : null} />);
describe("fragen, wer es weiß", () => {
  it("jedes Profil ohne dieses Recht hat den Knopf ; die Einsatzleitung fragt die Verwaltung", () => {
    for (const p of ["fuhrpark", "unterkunft", "statistiker", "material", "lnb", "projektmanager", "kraftstoff", "teamleiter"]) expect(html(p), p).toContain("Fragen: Einsatzleitung");
    expect(wissenDe("einsatzleiter")).toBe("verwaltung"); expect(html("einsatzleiter")).toContain("Fragen: Verwaltung");
  });
  it("nur wenn das Recht fehlt : beim Laden, bei einem Fehler oder ohne Profil kein Knopf", () => { expect(html("fuhrpark", "laedt") + html("fuhrpark", "fehler") + html("fuhrpark", null) + html(null)).toBe(""); });
  it("die Frage geht an das Profil und die Antwort zurück an das Konto", () => {
    const v = relaisVorschlagen(null, { profil: "fuhrpark", konto: "k1", refus: { code: "kein_recht" }, besitzer: "einsatzleiter", frage: FRAGE_DECKUNG, fakten: [] });
    expect(v.meldung.an).toBe("dispo:einsatzleiter"); expect(JSON.stringify(v.meldung)).toContain("Reichen die Leute"); expect(JSON.stringify(v.meldung)).toContain("k1");
  });
});

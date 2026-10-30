// ============================================================
//  K1-MA-SCHUTZ (30.10.2026) — DIE SPALTE « MITARBEITER » IM RECHTE-SCHIRM.
//  Inhaber, QCM S1.b : « Verrouiller la colonne Salarié à l'écran Droits —
//  oui, sauf pour les droits prévus pour les salariés (ex. Sakra) ».
//  Vorgesehen = der Katalog-Standard nennt « mitarbeiter » (heute :
//  sonder.verdienst_eigen) — die Liste steht im Katalog, nicht im Schirm.
//   ① « Alle Rechte », Rolle Mitarbeiter : jeder Haken gesperrt, außer den
//     vorgesehenen ; ein gesetzter Haken bleibt abwählbar (Aufräumen).
//   ② jede andere Rolle : kein Haken mehr gesperrt als vorher.
//   ③ « Module je Profil », Rolle Mitarbeiter : jedes Modul gesperrt (kein
//     Menü ist für Mitarbeiter vorgesehen) ; Teamleiter : frei wie vorher.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import RechteMatrix, { ROLLEN } from "../../modules/rechte/RechteMatrix.jsx";
import ModuleJeProfil from "../../modules/rechte/ModuleJeProfil.jsx";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { modulListe } from "../../lib/rechteModule.js";

const KATALOG = rechteKatalog();
const VORGESEHEN = KATALOG.filter((e) => e.standard.includes("mitarbeiter")).map((e) => e.recht);
const haken = (h, d) => Object.fromEntries([...h.matchAll(/<input type="checkbox" data-anker="recht\.([^"]+)\.([a-z]+)"([^>]*)>/g)]
  .filter((m) => m[2] === d).map((m) => [m[1], { an: /checked=""/.test(m[3]), gesperrt: /disabled=""/.test(m[3]) }]));

afterEach(() => setRechteZeilen([]));

describe("K1-MA-SCHUTZ · die Spalte « Mitarbeiter » ist gesperrt (S1.b)", () => {
  it("① Alle Rechte · Mitarbeiter : gesperrt außer den vorgesehenen ; ein gesetzter Haken bleibt abwählbar", () => {
    expect(VORGESEHEN).toContain("sonder.verdienst_eigen");
    // die Tabelle geladen, mit einer (alten) Mitarbeiter-Zeile ansicht.plan
    setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }, { rolle: "mitarbeiter", permission: "ansicht.plan" },
      { rolle: "administrator", permission: "sonder.verdienst_eigen" }]);
    const h = haken(renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "mitarbeiter" })), "mitarbeiter");
    expect(Object.keys(h).length).toBe(KATALOG.length);
    const frei = Object.entries(h).filter(([, x]) => !x.gesperrt).map(([r]) => r).sort();
    expect(frei).toEqual([...VORGESEHEN, "ansicht.plan"].sort());
    expect(h["ansicht.plan"]).toEqual({ an: true, gesperrt: false });
    expect(h["schreiben.plan"]).toEqual({ an: false, gesperrt: true });
    expect(h["sonder.verdienst_eigen"]).toEqual({ an: false, gesperrt: false });
  });

  it("② jede andere Rolle : dieselben gesperrten Haken wie ohne die Mitarbeiter-Sperre", () => {
    setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }]);
    for (const d of ROLLEN.filter((x) => x !== "mitarbeiter")) {
      const h = haken(renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: d })), d);
      expect(Object.keys(h).length, d).toBe(KATALOG.length);
      // ein nicht gesetzter Haken ist nur bei rechte.write gesperrt (Administrator allein, fest)
      const gesperrt = Object.entries(h).filter(([, x]) => x.gesperrt && !x.an).map(([r]) => r);
      expect(gesperrt.filter((r) => r !== "rechte.write"), d).toEqual([]);
    }
  });

  it("③ Module je Profil · Mitarbeiter : jedes Modul gesperrt ; Teamleiter frei", () => {
    // live : die Tabelle geladen (sonst ist jedes Feld gesperrt, für jede Rolle)
    setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }]);
    const felder = (d) => [...renderToStaticMarkup(createElement(ModuleJeProfil, { rolleStart: d }))
      .matchAll(/<button[^>]*data-anker="module\.([a-z]+)\.([a-z]+)"[^>]*>/g)].filter((m) => m[2] === d)
      .map((m) => ({ ansicht: m[1], gesperrt: /\sdisabled=""/.test(m[0]) }));
    const ma = felder("mitarbeiter");
    expect(ma.length).toBe(modulListe().length);
    expect(ma.filter((f) => !f.gesperrt).map((f) => f.ansicht)).toEqual(
      modulListe().filter((m) => VORGESEHEN.includes("ansicht." + m.ansicht)).map((m) => m.ansicht));
    const tl = felder("teamleiter");
    expect(tl.length).toBe(modulListe().length);
    expect(tl.filter((f) => f.gesperrt)).toEqual([]);
    expect(DROLE_ZU_ROLLE.mitarbeiter).toBe("mitarbeiter");
  });
});

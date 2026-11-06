// ============================================================
//  LENTEUR 06.11 · POINT 2 — « MA schlank » ALLUMÉ SUR LA PROD.
//  Mesure (vite build de 0da52d588, fermeture des imports statiques, br q9) :
//  sans la coque, le Mitarbeiter charge 1,664 Mo br / 6,93 Mo bruts avant son
//  premier écran ; avec la coque, 0,224 Mo br / 0,83 Mo bruts.
//  Règle (ordre du coordinateur, 06.11) :
//   · VITE_MA_SCHLANK=an/aus décide avant tout (aus = interrupteur de secours) ;
//   · hôte de prod réel (josan-cockpit.de, www.) → AN ;
//   · staging → AN (merker v2:ma_schlank comme avant) ;
//   · tout autre hôte (localhost, vite preview, Capacitor, bancs) → AUS, comme avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { maSchlankEntscheid, maSchlankFuer, uebersteuerungLesen } from "../../lib/maSchlank.js";

describe("lenteur · point 2 · ma_schlank sur la prod", () => {
  it("hôte de prod réel → AN", () => {
    for (const h of ["josan-cockpit.de", "www.josan-cockpit.de", " JOSAN-COCKPIT.DE "])
      expect(maSchlankEntscheid({ umgebung: "produktion", host: h }), h).toBe(true);
  });
  it("le secours VITE_MA_SCHLANK=aus éteint la prod", () => {
    expect(maSchlankEntscheid({ env: "aus", umgebung: "produktion", host: "josan-cockpit.de" })).toBe(false);
    expect(maSchlankEntscheid({ env: " AUS ", umgebung: "produktion", host: "josan-cockpit.de" })).toBe(false);
  });
  it("hors hôte de prod : rien ne change (local, preview, bancs)", () => {
    for (const h of ["localhost", "127.0.0.1", "", undefined, "josan-cockpit.de.evil.example", "x.josan-cockpit.de"])
      expect(maSchlankEntscheid({ umgebung: "produktion", host: h }), String(h)).toBe(false);
    expect(maSchlankEntscheid({ umgebung: "produktion" })).toBe(false);
  });
  it("le merker staging n'est jamais lu en prod", () => {
    expect(uebersteuerungLesen("produktion", { getItem: () => { throw new Error("gelesen"); } })).toBeNull();
    expect(maSchlankEntscheid({ umgebung: "produktion", host: "josan-cockpit.de", ueber: "aus" })).toBe(true);
  });
  it("staging inchangé", () => {
    expect(maSchlankEntscheid({ umgebung: "staging", host: "josan-staging.x.workers.dev" })).toBe(true);
    expect(maSchlankEntscheid({ umgebung: "staging", ueber: "aus" })).toBe(false);
  });
  it("seul le mitarbeiter prend la coque", () => {
    expect(maSchlankFuer("mitarbeiter", true)).toBe(true);
    for (const r of ["disposition", "master", "chefin", "", null]) expect(maSchlankFuer(r, true)).toBe(false);
  });
});

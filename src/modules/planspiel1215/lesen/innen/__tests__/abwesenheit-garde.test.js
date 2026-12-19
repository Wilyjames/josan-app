// PLANSPIEL-2 · 19.12 — F43 B3 : la garde commune du motif d'absence (_innen.js), utilisée par les lecteurs qui montrent un
// Ablauf à côté d'un nom (mitarbeiter.js, baustelle.js : PLANSPIEL-3). Aucun motif, jamais.
import { describe, it, expect } from "vitest";
import K from "../../ablaeufeKatalog1217.gen.json";
import K1216 from "../../ablaeufeV2_1216.gen.json";
import { istAbwesenheitsAblauf, ablaufTitelSicher, ablaufSicher, ABWESENHEIT_TITEL } from "../_innen.js";

const MOTIF = /krank|urlaub|\bAU\b|arbeitsunf/i;   // « Abwesenheit » seul est le mot permis

describe("garde du motif d'absence", () => {
  it("les cas de la relecture : Krankmeldung, AU, Arbeitsunfall, Urlaub, Abwesenheit → « Abwesenheit », sans pas ni modèle", () => {
    expect(ablaufSicher({ modellId: "d1_app_krankmeldung", name: "Krankmeldung bestätigen", schritt: "Krankmeldung bestätigen" }))
      .toEqual({ modellId: null, name: "Abwesenheit", schritt: null });
    for (const t of ["Fehlende AU anmahnen", "d1_abwesenheit_au_mahnung", "d4_arbeitsunfall_melden", "Urlaubsantrag prüfen", "D1.abwesenheit.auMahnung"]) {
      expect(istAbwesenheitsAblauf(t), t).toBe(true);
      expect(ablaufTitelSicher(t), t).toBe(ABWESENHEIT_TITEL);
    }
    expect(ablaufTitelSicher("Schicht besetzen", "d1_app_krankmeldung")).toBe("Abwesenheit");   // l'id suffit
  });
  it("un Ablauf ordinaire garde son titre ; « au » ordinaire n'est pas une AU", () => {
    for (const t of ["Schicht besetzen", "Neue Baustelle anlegen", "Material ausgeben", "Bau auf Strecke", "Tankbeleg prüfen", "Fahrzeug Unfall melden"]) {
      expect(istAbwesenheitsAblauf(t), t).toBe(false);
      expect(ablaufTitelSicher(t)).toBe(t);
    }
    expect(ablaufSicher({ modellId: "d1_app_x", name: "Schicht besetzen", schritt: "Ersatz suchen" })).toEqual({ modellId: "d1_app_x", name: "Schicht besetzen", schritt: "Ersatz suchen" });
    expect(ablaufSicher()).toEqual({ modellId: null, name: null, schritt: null });
  });
  it("les deux catalogues : après la garde, aucun nom ni pas d'Ablauf ne dit le motif", () => {
    for (const a of [...K.ablaeufe, ...K1216.ablaeufe]) {
      const schritte = (a.schritte || []).map((s) => s.titel);
      const ab = istAbwesenheitsAblauf(a.id, a.name, ...schritte);
      const sicher = ab ? ablaufSicher({ modellId: a.id, name: a.name, schritt: schritte[0] || null }) : null;
      if (ab) expect(JSON.stringify(sicher), a.id).not.toMatch(MOTIF);
      else expect(`${a.id} ${a.name}`, a.id).not.toMatch(/krank|urlaub|\bAU\b|arbeitsunf|abwesen/);
    }
  });
});

// ============================================================
//  J2 · 13.12.2026 (Z1, concept ch. 6) — le Kraftstoff proposé d'après le trajet planifié.
//   ① la prochaine Fahrt (aujourd'hui ou après) sans Anfrage en cours, ses km et son montant = la somme des Fahrten
//      chiffrées par wochenVerbrauch (rien recalculé) ; un montant manquant garde son motif ;
//   ② de bout en bout : wochenVerbrauch (vrai fabricant, betragVorschlag) → naechsteFahrtVorschlag → la carte ;
//   ③ la carte : « Nach deinem Plan », le montant, le bouton ; montée dans TankMa clé allumée seulement.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { naechsteFahrtVorschlag } from "../../modules/kraftstoff/naechsteFahrt.js";
import { wochenVerbrauch } from "../../modules/kraftstoff/verbrauchSchaetzung.js";
import { betragVorschlag } from "../../modules/kraftstoff/logic.js";
import { distanzSchluessel, MATRIX_ART } from "../../modules/einsatzsteuerung/logic.js";
import TankPlanVorschlag from "../../modules/maB3/TankPlanVorschlag.jsx";

const F = (datumIso, schichtId, km, eur, grund = "") => ({ datumIso, schichtId, baustelle: "BS Nord", km, liter: km == null ? null : km / 10, eur, grund });
const Z = { fahrten: [F("2026-12-11", "s0", 100, 20), F("2026-12-14", "s1", 186, 32.4), F("2026-12-14", "s1b", 20, 3.5), F("2026-12-15", "s2", 186, 32.4), F("2026-12-16", "s3", null, null, "Adresse fehlt")] };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("① la prochaine Fahrt", () => {
  it("aujourd'hui ou après, la journée entière : km et € sommés tels quels", () => {
    expect(naechsteFahrtVorschlag(Z, { heute: "2026-12-13" })).toEqual({ datumIso: "2026-12-14", baustelle: "BS Nord", fahrten: 2, km: 206, eur: 35.9, grund: "", schichtId: "s1" });
  });
  it("une Schicht qui a déjà son Anfrage en cours est sautée ; refusée, elle redevient proposable", () => {
    const an = [{ schichtId: "s1", status: "eingereicht" }, { schichtId: "s1b", status: "angenommen" }];
    expect(naechsteFahrtVorschlag(Z, { heute: "2026-12-13", anfragen: an }).datumIso).toBe("2026-12-15");
    expect(naechsteFahrtVorschlag(Z, { heute: "2026-12-13", anfragen: [{ schichtId: "s1", status: "abgelehnt" }, { schichtId: "s1b", status: "abgelehnt" }] }).datumIso).toBe("2026-12-14");
  });
  it("un montant manquant reste null avec son motif ; rien à venir → null", () => {
    expect(naechsteFahrtVorschlag(Z, { heute: "2026-12-16" })).toMatchObject({ km: null, eur: null, grund: "Adresse fehlt" });
    expect(naechsteFahrtVorschlag(Z, { heute: "2026-12-17" })).toBe(null);
    expect(naechsteFahrtVorschlag(null, { heute: "2026-12-13" })).toBe(null);
  });
});

describe("② de bout en bout avec le vrai fabricant", () => {
  it("wochenVerbrauch → la proposition = betragVorschlag(km aller-retour, l/100, prix)", () => {
    const week = { tag: "14.12-20.12.26", monday: "2026-12-13T23:00:00.000Z", blocks: [{ titles: Array(7).fill("BS Nord"), addr: "Baustr. 1, Karlsruhe",
      days: Array(7).fill(null).map(() => ({ uhrzeit: "07:00-15:00" })), pers: [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "SAS", gemeldet: "Enno", maId: "m1", auto: "x" } : {})) }], mat: [] }] };
    const matrix = { [distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: "Hauptstr. 2, Bruchsal", nach: "Baustr. 1, Karlsruhe" })]: { km: 23 } };
    const w = wochenVerbrauch({ week, mitarbeiter: [{ id: "m1", name: "Enno", start: "Hauptstr. 2, Bruchsal" }], fahrzeuge: [{ id: "f", mitarbeiterId: "m1", verbrauch: 8 }], preisEurL: 1.8, matrix });
    const z = w.zeilen.find((x) => x.maId === "m1");
    expect(z).toBeTruthy();
    const v = naechsteFahrtVorschlag(z, { heute: "2026-12-13" });
    expect(v.datumIso).toBe("2026-12-14");
    expect(v.km).toBe(46);   // 23 km aller, aller-retour
    expect(v.eur).toBe(betragVorschlag(46, z.verbrauch.l100, 1.8, 0));
    expect(v.eur).toBeGreaterThan(0);
    // la matrice ne connaît pas la distance : le motif, jamais un chiffre inventé
    const ohne = naechsteFahrtVorschlag(wochenVerbrauch({ week, mitarbeiter: [{ id: "m1", name: "Enno", start: "Hauptstr. 2, Bruchsal" }], fahrzeuge: [{ id: "f", mitarbeiterId: "m1", verbrauch: 8 }], preisEurL: 1.8, matrix: {} }).zeilen.find((x) => x.maId === "m1"), { heute: "2026-12-13" });
    expect(ohne).toMatchObject({ km: null, eur: null, grund: "nicht berechnet" });
  });
});

describe("③ la carte", () => {
  it("« Nach deinem Plan », le montant arrondi, le trajet, et le bouton", () => {
    let n = 0;
    const h = renderToStaticMarkup(createElement(TankPlanVorschlag, { vorschlag: naechsteFahrtVorschlag(Z, { heute: "2026-12-13" }), onAnfrage: () => n++ }));
    expect(text(h)).toBe("Nach deinem Plan Vorschlag ca. 35,90 € Mo 14.12. · BS Nord · 206 km hin und zurück — geschätzt aus Plan und Fahrzeug, die Disposition prüft Anfrage stellen");
    expect(h).toContain('data-geste="tank.plan-vorschlag"');
  });
  it("sans montant : le motif, pas de chiffre ; sans proposition : rien", () => {
    const h = text(renderToStaticMarkup(createElement(TankPlanVorschlag, { vorschlag: naechsteFahrtVorschlag(Z, { heute: "2026-12-16" }) })));
    expect(h).toBe("Nach deinem Plan Betrag noch nicht berechenbar Mi 16.12. · BS Nord — eine Adresse fehlt: deine im Profil oder die der Baustelle. Du kannst trotzdem anfragen.");
    expect(renderToStaticMarkup(createElement(TankPlanVorschlag, { vorschlag: null }))).toBe("");
  });
  it("TankMa la monte clé allumée seulement, jamais en Nur-Ansicht", () => {
    const s = readFileSync(new URL("../../modules/maB3/TankMa.jsx", import.meta.url), "utf8");
    expect(s).toContain("{!nurLesen && maEinfachAn() && <TankPlanVorschlag vorschlag={naechsteFahrtVorschlag(mw.z, { heute: heuteIso(), anfragen })} onAnfrage={() => setAnsicht(\"neu\")} />}");
  });
});

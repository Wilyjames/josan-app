// QUELLEN · audit 16.5 — fix:v2_geld_sicht_1218 : hors GELD_PROFILE, aucun montant à aucune profondeur (Vergleich, Krise,
// Josan) ; profil Geld inchangé ; clé AUS = filtre d'avant, à l'octet (concept 16.5).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { vergleichSicht, kriseSicht, ohneGeldTief, darfGeld, V2_GELD_SICHT, GELD_PROFILE } from "../sicht.js";
import { GELD_PROFILE as GELD_PROPAGATION } from "../../propagation/sichtbarkeit.js";

const leser = (profil) => Object.freeze({ profil, gelesen: true, darf: Object.freeze({ plan: true, antraege: false, verwaltung: false, personalakte: false, fuhrpark: false, unterkunft: false, material: false }) });
const PLAN = leser("einsatzleiter");
const GELD = leser("chefin");
const variante = (id) => ({ id, name: `${id} · Plan · 480 €`, zustand: "bereit", verdikte: [], grund: "Alle Schichten bereit.", zusatz: "Bett C: 480 € statt 320 €",
  stunden: "12 Std.", kosten: [{ id: "bett", text: "Bett", betrag: "480 €" }], total: { gemessen: true, text: "480 €" },
  detail: { mehrkosten: 160, posten: [{ preis: 12.5, name: "x" }] } });
const VG = () => ({ von: "2026-12-14", bis: "2026-12-20", quellen: { Wochenplan: "gelesen" }, fehlend: [], varianten: [variante("P0"), variante("P1")], kopie: true, schreibt: false });
const KR = () => ({ titel: "t", ereignisse: [], bedeutung: [{ was: "Dienst-Std.", wert: "40 Std." }], plaene: { P0: variante("P0"), P1: variante("P1") }, rueckfall: "", quellen: {}, fehlend: [], kopie: true, schreibt: false });
const GELD_SPUR = /€|\bEUR\b|"(kosten|total|betrag|preis|mehrkosten)"/;
afterEach(() => schalterLeserSetzen(null));

describe("concept 16.5 — montants réservés aux profils Geld", () => {
  it("clé AN, profil plan sans Geld : aucun nombre monétaire, aucune clé d'argent, à toute profondeur", () => {
    schalterLeserSetzen(() => ({ [V2_GELD_SICHT]: "an" }));
    const v = vergleichSicht(VG(), PLAN), k = kriseSicht(KR(), PLAN);
    for (const x of [v, k]) expect(JSON.stringify(x)).not.toMatch(GELD_SPUR);
    expect(v.varianten[0].name).toBe("P0 · Plan · Betrag nicht freigegeben");
    expect(v.varianten[0].zusatz).toBe("");   // déjà vidé par textFuer (NIE), inchangé
    expect(v.varianten[0].stunden).toBe("12 Std.");   // les heures restent
    expect(k.bedeutung).toEqual([{ was: "Dienst-Std.", wert: "40 Std." }]);
  });
  it("clé AN, profil Geld : inchangé", () => {
    schalterLeserSetzen(() => ({ [V2_GELD_SICHT]: "an" }));
    expect(GELD_PROFILE).toEqual(GELD_PROPAGATION);
    for (const p of GELD_PROFILE) expect(darfGeld(leser(p)), p).toBe(true);
    const v = vergleichSicht(VG(), GELD);
    expect(v.varianten[0].kosten).toEqual([{ id: "bett", text: "Bett", betrag: "480 €" }]);
    expect(v.varianten[0].total).toEqual({ gemessen: true, text: "480 €" });
  });
  it("clé AUS : le filtre d'avant, même référence (octet) — l'écart relevé reste visible", () => {
    schalterLeserSetzen(() => ({}));
    const x = { kosten: [{ betrag: "1 €" }] };
    expect(ohneGeldTief(x, PLAN)).toBe(x);
    const v = vergleichSicht(VG(), PLAN);
    expect(v.varianten[0].kosten).toEqual([{ id: "bett", text: "Bett", betrag: "480 €" }]);
  });
  it("fiche de clé avec **Profil** et Rückweg", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/fix-v2-geld-sicht-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
  });
});

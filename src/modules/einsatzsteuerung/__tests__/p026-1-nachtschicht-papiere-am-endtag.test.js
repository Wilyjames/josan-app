// ============================================================
//  FAUTE P026-1 (part ① porte, routée par M1.r15a et A.u-app2, 11.11.2026).
//
//  Une Nachtschicht « Fr 22:00 → Sa 06:00 » passait la porte avec un
//  Pflicht-Nachweis valable jusqu'au vendredi inclus : `darfEingeplantWerden`
//  ne jugeait les papiers qu'au jour du DÉBUT. La porte lit maintenant
//  `schicht.bis` (le jour de fin, que App.jsx portera — part ②, A.u-app2) et
//  juge aussi ce jour-là.
//
//  CHANGE QUI EST PLANIFIABLE : livré derrière l'interrupteur AUS
//  `read_from["tuer_nachtschicht_ende"] = "an"` (PROTOCOLE §5, analogie avec
//  la décision n° 22). AUS = la porte ignore `bis`, octet pour octet comme
//  avant. Fiche : docs/schalter (à poser par A avec la bascule).
//  Le banc passe le drapeau par le contexte (`kontext.nachtEnde`), le seul
//  chemin qui ne dépend pas d'app_config. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { darfEingeplantWerden, sperrText, SPERRE, NACHTSCHICHT_ENDE_SCHALTER } from "../logic.js";

const MA = { id: "p026-ma", name: "Bank Nachtperson" };
const BASIS = {
  stammdaten: { mitarbeiter: [MA] },
  dokumentTypen: [{ id: "t-p026", name: "Testschein Pflicht", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }],
  maDokumente: [{ id: "d-p026", mitarbeiterId: MA.id, typId: "t-p026", ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-13",
    pruefung: { status: "geprueft", wer: "Bank Kontrolle", am: "2026-01-02T08:00:00.000Z" }, deletedAt: null }],
  maFunktionen: {},
};
const EIN = { ...BASIS, nachtEnde: true };
const AUS = { ...BASIS, nachtEnde: false };
const DONNERSTAG = new Date(2026, 10, 12), FREITAG = new Date(2026, 10, 13), SAMSTAG = new Date(2026, 10, 14);
const nacht = (datum, bis) => ({ datum, bis, funktion: "325", name: MA.name });

describe("P026-1 · la porte juge les papiers aussi au jour où la Nacht finit", () => {
  it("le nom de l'interrupteur est celui de la fiche", () => {
    expect(NACHTSCHICHT_ENDE_SCHALTER).toBe("tuer_nachtschicht_ende");
  });

  it("EIN : Fr 22:00 → Sa 06:00 avec un Nachweis échu le samedi est refusée, motif nommé", () => {
    const u = darfEingeplantWerden(MA, nacht(FREITAG, SAMSTAG), EIN);
    expect(u.erlaubt).toBe(false);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.DOKUMENT);
    expect(sperrText(u.gruende)).toContain("Testschein Pflicht (abgelaufen");
  });

  it("EIN : une Nacht qui finit avant l'échéance reste permise", () => {
    expect(darfEingeplantWerden(MA, nacht(DONNERSTAG, FREITAG), EIN).erlaubt).toBe(true);
  });

  it("EIN : une Schicht du jour (sans `bis`) ne change pas", () => {
    expect(darfEingeplantWerden(MA, nacht(FREITAG, null), EIN).erlaubt).toBe(true);
    expect(darfEingeplantWerden(MA, nacht(SAMSTAG, null), EIN).erlaubt).toBe(false);
  });

  it("AUS (défaut) : la porte ignore `bis`, comme avant", () => {
    expect(darfEingeplantWerden(MA, nacht(FREITAG, SAMSTAG), AUS).erlaubt).toBe(true);
    // sans drapeau dans le contexte ni app_config (banc hors navigateur) : AUS
    expect(darfEingeplantWerden(MA, nacht(FREITAG, SAMSTAG), BASIS).erlaubt).toBe(true);
  });
});

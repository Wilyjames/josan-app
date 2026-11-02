// ============================================================
//  R35 · U4″ (Retest Staging S2) — « Ändern » 650 → 700 sur une maison à bail
//  vivant : la fiche prenait 700, la ligne de bail et la pastille restaient à
//  650. Le formulaire acceptait un loyer qui n'arrivait nulle part. RÈGLE : un
//  bail vivant ne se réécrit pas en silence (des échéances ont couru) ; loyer,
//  von et bis sont verrouillés, avec « Miete ändern → Verträge & Zahlungen
//  (neuer Vertrag ab Datum) » et le lien. Sans bail vivant : comme U4′.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { hausAenderungPatch, lebenderVertrag } from "../anlegenMitVertrag.js";
import { UkFelder } from "../components/UnterkunftHaeuser.jsx";

const ALT = { name: "Haus ECRAN", typ: "", adresse: "Ringstraße 1", baustelle: "", entfernungKm: "", plaetze: 3,
  kostenMonat: 650, vertragsBeginn: "2026-11-01", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "" };
const NEU = { ...ALT, kostenMonat: "700", notiz: "Schlüssel beim Nachbarn" };
const VERTRAG = { id: "v1", unterkunftId: "u1", betrag: 650, von: "2026-11-01", status: "Aktiv" };
const felder = (props) => renderToStaticMarkup(createElement(UkFelder, { werte: ALT, setzen: () => {}, baustellen: [],
  kmBerechnen: async () => 0, toast: () => {}, id: "u1", ...props }));

describe("R35 · U4″ — un bail vivant tient le loyer", () => {
  it("avec bail vivant : 700 ne part pas dans la fiche ; le reste du changement, si", () => {
    expect(lebenderVertrag("u1", [VERTRAG])).toBe(VERTRAG);
    expect(lebenderVertrag("u1", [{ ...VERTRAG, status: "Beendet" }])).toBe(null);
    const p = hausAenderungPatch(ALT, NEU, { vertragGesperrt: true });
    expect(p).toEqual({ notiz: "Schlüssel beim Nachbarn" });
  });

  it("sans bail vivant : le loyer change comme avant (U4′ pose le bail)", () => {
    expect(hausAenderungPatch(ALT, NEU)).toEqual({ kostenMonat: 700, notiz: "Schlüssel beim Nachbarn" });
  });

  it("le formulaire verrouille loyer / von / bis et dit où changer le loyer", () => {
    const zu = felder({ vertragGesperrt: true, zuVertraegen: () => {} });
    expect(zu).toContain('data-anker="unterkunft.haeuser.aendern.vertrag-gesperrt"');
    expect(zu).toContain("Miete ändern → Verträge &amp; Zahlungen (neuer Vertrag ab Datum)");
    expect((zu.match(/disabled=""/g) || []).length).toBeGreaterThanOrEqual(3);
    const offen = felder({});
    expect(offen).not.toContain("vertrag-gesperrt");
    expect(offen).not.toContain('disabled=""');
  });
});

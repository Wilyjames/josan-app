// ============================================================
//  RETEST 3.5 · B2 (Staging 28.10) — « Ändern » sur ECRAN-TEST Haus 2 : le
//  champ €/Monat VERROUILLÉ montrait 700 (la fiche, reste de l'ancien défaut
//  U4″) quand le bail vivant et la pastille disaient 650. Les champs
//  verrouillés lisent le BAIL (betrag + nebenkosten, von, bis) ; rien n'est
//  réécrit (le patch saute ces champs).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { hausAenderungPatch, lebenderVertrag, vertragsfelderAusVertrag } from "../anlegenMitVertrag.js";
import { UkFelder } from "../components/UnterkunftHaeuser.jsx";
import { mieteAnzeige } from "../logic.js";

const HAUS = { id: "u2", name: "ECRAN-TEST Haus 2", adresse: "Seckenheimer Str. 12", plaetze: 2,
  kostenMonat: 700, vertragsBeginn: "2026-11-01", vertragsEnde: "2026-11-30", notiz: "" };
// 28.10 (Shard 8/8, n176 ③) : `felderVon` est revenu dans UnterkunftHaeuser.jsx,
// où la bank n176 le lit ; le bouton « Ändern » y compose la fiche et le bail.
// Ici, la même composition, sur la fonction pure du bail (le bouton lui-même :
// retest35-b2-der-aendern-knopf-oeffnet-den-vertrag.test.jsx).
const aendernStart = (u, vertraege) => ({ id: u.id, kostenMonat: u.kostenMonat ?? "", vertragsBeginn: u.vertragsBeginn || "",
  vertragsEnde: u.vertragsEnde || "", name: u.name || "", adresse: u.adresse || "", plaetze: u.plaetze ?? "", notiz: u.notiz || "",
  ...vertragsfelderAusVertrag(lebenderVertrag(u.id, vertraege)) });
const VERTRAG = { id: "v2", unterkunftId: "u2", betrag: 650, von: "2026-11-01", bis: "2026-11-30", status: "Aktiv" };

describe("RETEST 3.5 · B2 — le verrou montre le bail", () => {
  it("« Ändern » s'ouvre sur le loyer, von et bis du bail vivant, comme la pastille", () => {
    const w = aendernStart(HAUS, [VERTRAG]);
    expect(+w.kostenMonat).toBe(650);
    expect(+w.kostenMonat).toBe(mieteAnzeige(HAUS, [VERTRAG], new Date("2026-10-28")).betrag);
    expect(w.vertragsBeginn).toBe("2026-11-01");
    expect(w.vertragsEnde).toBe("2026-11-30");
    const html = renderToStaticMarkup(createElement(UkFelder, { werte: w, setzen: () => {}, baustellen: [],
      kmBerechnen: async () => 0, toast: () => {}, id: "u2", vertragGesperrt: true }));
    expect(html).toMatch(/€\/Monat<input[^>]*disabled=""[^>]*value="650"/);
    expect(html).not.toContain('value="700"');
  });

  it("Nebenkosten comptent comme sur la pastille", () => {
    expect(+aendernStart(HAUS, [{ ...VERTRAG, nebenkosten: 50 }]).kostenMonat).toBe(700);
  });

  it("rien n'est réécrit : enregistrer sans autre changement ne touche pas la fiche", () => {
    const w = aendernStart(HAUS, [VERTRAG]);
    const alt = { ...w }; delete alt.id;
    const fiche = { name: HAUS.name, typ: "", adresse: HAUS.adresse, baustelle: "", entfernungKm: "", plaetze: 2,
      kostenMonat: 700, vertragsBeginn: "2026-11-01", vertragsEnde: "2026-11-30", kontakt: "", eigentuemer: "", notiz: "" };
    expect(hausAenderungPatch(fiche, w, { vertragGesperrt: !!lebenderVertrag("u2", [VERTRAG]) })).toEqual({});
  });

  it("sans bail vivant : la fiche, comme avant", () => {
    expect(+aendernStart(HAUS, []).kostenMonat).toBe(700);
    expect(+aendernStart(HAUS, [{ ...VERTRAG, status: "Beendet" }]).kostenMonat).toBe(700);
  });
});

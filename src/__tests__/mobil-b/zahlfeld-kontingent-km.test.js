// ============================================================
//  MOBIL-B (30.11.2026) · P2-7 — h/Woche (pas de 0,5) et « Strecke (km) » : la virgule d'un iPhone.
//
//  · Stammdaten › Wochenkontingent (PlanungNachVertrag, WochenkontingentListe) : `GeduldigesFeld`
//    `type="number" step="0.5"`. Le champ garde SA porte (jugé au blur par `zahlUrteil`, posé par
//    `zahlWert`) et passe en texte à clavier décimal — `ZahlFeld` n'a pas cette porte au blur. La lecture
//    lit déjà la virgule : « 37,5 » et « 37.5 » posent le NOMBRE 37.5, comme hier « 37.5 ».
//  · Fuhrpark › Fahrzeug-Bedarf « Strecke (km) » : `ZahlFeld` (et, en lecture seule, le LeseFeld d'AUDIT
//    09-H1 lu par la même règle) ; `setKm` reçoit « 12.5 » comme d'un champ numérique.
//  ROUGE sur ec1f65c688 : les trois champs étaient `type="number"`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlUrteil, zahlWert } from "../../lib/eingabeUrteil.js";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";
import { KONTINGENT_MAX_H } from "../../lib/planung/vertragsKontingent.js";

const lies = (p) => readFileSync(p, "utf8");

describe("Wochenkontingent (h/Woche) : texte décimal, la même valeur posée", () => {
  for (const f of ["src/modules/stammdaten/PlanungNachVertrag.jsx", "src/modules/stammdaten/WochenkontingentListe.jsx"]) {
    it(f.split("/").pop() + " : plus de type=number, clavier décimal, la porte et l'écriture d'hier", () => {
      const s = lies(f);
      expect(s).toContain('ankerName="ma-wochenkontingent" type="text" inputMode="decimal"');
      expect(s).not.toContain('ankerName="ma-wochenkontingent" type="number"');
      expect(s).toContain("zahlUrteil(v, { min: 0, max: KONTINGENT_MAX_H })");
      expect(s).toContain("const wert = zahlWert(v);");
    });
  }
  it("« 37,5 » (iPhone), « 37.5 », « 40 », « 0,5 » : acceptés et posés comme le nombre d'hier", () => {
    const porte = (v) => zahlUrteil(v, { min: 0, max: KONTINGENT_MAX_H });
    for (const [komma, punkt] of [["37,5", "37.5"], ["40", "40"], ["0,5", "0.5"], ["", ""]]) {
      expect(porte(komma)).toBe(porte(punkt));
      expect(Object.is(zahlWert(komma), zahlWert(punkt))).toBe(true);
    }
    expect(zahlWert("37,5")).toBe(37.5);
    expect(porte(String(KONTINGENT_MAX_H + 1))).not.toBe("");   // la borne haute tient toujours
    expect(porte("-1")).not.toBe("");   // la borne basse aussi
  });
});

describe("Fuhrpark · Strecke (km) : ZahlFeld, setKm reçoit la forme d'un champ numérique", () => {
  it("le champ est LeseZahlFeld (ZahlFeld, LeseFeld en lecture seule), une décimale", () => {
    const s = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
    expect(s).toContain('<LeseZahlFeld className="inp sm w-menge" min="0" nachkomma={1}');
    expect(s).toContain("value={km} onChange={(e) => setKm(e.target.value)} /></label>");
    expect(s).toContain("function LeseZahlFeld({ onChange, nachkomma = 1, min, ...rest }) {\n  const nurLesen = useContext(NurLesenKontext);\n  if (!nurLesen) return <ZahlFeld ");
  });
  it("« 12,5 » → « 12.5 » → +km = 12,5 ; « 120 » identique ; vide = 0", () => {
    const gibt = (t) => { const r = zahlEingabeLesen(t, { nachkomma: 1, min: 0 }); return r.wert === "" ? "" : String(r.wert); };
    expect(+gibt("12,5")).toBe(12.5);
    expect(gibt("120")).toBe("120");
    expect(+gibt("") || 0).toBe(0);
  });
});

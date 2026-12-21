// C8 K8 (REPRISE, 17.12.2026) — le client sous hotfix:alt_weg_1217 : AUS = la même liste (même objet) ; AN = sans les anciens Modelle.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { ALT_WEG_SCHALTER, altWegAn, istAltAblauf, ohneAlteAblaeufe, maAblaufZu } from "../altWeg1217.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { bruecheFinden, ABLAUF_ZU, aktiveSorten } from "../../modules/zwillingMa/kette.js";
import KAT from "../../modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json";

const L = [{ ablauf_id: "tankbeleg", nr: 1 }, { ablauf_id: "d2_tagesbericht_tagesbericht_schreiben", nr: 1 }, { ablauf_id: "monatsabschluss_lohn", nr: 2 }, { ablauf_id: "audit_probe" }];
describe("altWeg1217", () => {
  it("AUS (absente, « aus », « AN », carte illisible) : la même liste, le même objet", () => {
    for (const k of [{}, { [ALT_WEG_SCHALTER]: "aus" }, { [ALT_WEG_SCHALTER]: "AN" }]) {
      expect(altWegAn(k)).toBe(false);
      expect(ohneAlteAblaeufe(L, undefined, k)).toBe(L);
    }
    expect(altWegAn()).toBe(false);   // banc : aucune carte posée
    expect(ohneAlteAblaeufe(L)).toBe(L);
  });
  it("AN : les anciens Modelle tombent (paie masquée), le catalogue reste ; un objet d'erreur passe tel quel", () => {
    const k = { [ALT_WEG_SCHALTER]: "an" };
    expect(ohneAlteAblaeufe(L, undefined, k)).toEqual([{ ablauf_id: "d2_tagesbericht_tagesbericht_schreiben", nr: 1 }]);
    const f = { fehler: "x" };
    expect(ohneAlteAblaeufe(f, undefined, k)).toBe(f);
    expect(istAltAblauf("ust_bwa#4")).toBe(true);
    expect(istAltAblauf("d4_abschluss_monat_schliessen")).toBe(false);
  });
  it("la liste et la migration sont celles du générateur", () => {
    expect(execFileSync("node", ["scripts/alt-weg-1217/alt-weg.mjs", "--check"]).toString()).toContain("à jour");
  });
});

describe("K8b : la MA-App relie chaque demande à l'Ablauf ACTUEL (clé hotfix:alt_weg_1217)", () => {
  const ok = (daten) => ({ ok: true, daten });
  const MA = { id: "ma-1", name: "MA Eins" };
  const antraege = ok({ alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-12-20" }, { id: "k", typ: "krank", status: "beantragt", von: "2026-12-07" }], sonstige: [] });
  const ablaeufe = ok([{ id: "urlaub_antrag", name: "Urlaubsantrag", schritte: [{ nr: 1, titel: "Prüfen", profil: "verwaltung" }, { nr: 2, titel: "Ohne" }] }]);
  const fuhrpark = ok({ pannen: [], bussgelder: [{ abzug: { status: "vorgeschlagen" } }] });
  const roh = (karte) => { schalterLeserSetzen(() => karte); try { return bruecheFinden({ ma: MA, heute: "2026-12-17", quellen: { antraege, ablaeufe, fuhrpark } }); } finally { schalterLeserSetzen(null); } };
  it("chaque sorte de ABLAUF_ZU a sa correspondance ; chaque cible est un Ablauf du catalogue, nom et pas compris", () => {
    expect(Object.keys(ABLAUF_ZU).sort()).toEqual(Object.keys(ALT_MA()).sort());
    for (const [sorte, z] of Object.entries(ALT_MA())) {
      if (z === null) { expect(sorte).toBe("bussgeld"); continue; }
      const a = KAT.ablaeufe.find((x) => x.id === z.id);
      expect([sorte, a && a.name]).toEqual([sorte, z.name]);
      expect(z.schritte.map((x) => x.nr)).toEqual(a.schritte.map((x) => x.nr));
    }
    expect(maAblaufZu("inconnue")).toBeUndefined();
  });
  it("AUS : les ruptures d'hier, à l'identique (ancien Modell, ancien id)", () => {
    const aus = roh({});
    expect(JSON.stringify(roh({ [ALT_WEG_SCHALTER]: "aus" }))).toBe(JSON.stringify(aus));
    const t = JSON.stringify(aus);
    expect(t).toContain("urlaub_antrag");
    expect(t).toContain("abwesenheit_ersatz");
    expect(t).toContain("strafzettel");
  });
  it("AN : aucun ancien id ; l'Ablauf actuel porte ses profils ; bussgeld sans Ablauf au catalogue le dit sans ancien id", () => {
    const an = roh({ [ALT_WEG_SCHALTER]: "an" });
    const t = JSON.stringify(an);
    for (const alt of ["urlaub_antrag", "abwesenheit_ersatz", "strafzettel"]) expect(t).not.toContain(alt);
    expect(an.filter((b) => /ablauf-fehlt|schritt-ohne/.test(JSON.stringify(b))).length).toBe(1);
    expect(t).toContain("„bussgeld“ ist kein Ablauf hinterlegt");
    expect(aktiveSorten({ antraege, fuhrpark }, MA).sort()).toEqual(["bussgeld", "krank", "urlaub"]);
  });
});
function ALT_MA() { return Object.fromEntries(Object.keys(ABLAUF_ZU).map((k) => [k, maAblaufZu(k)])); }

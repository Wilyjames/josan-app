// ============================================================
//  14.11.2026 · P1 P29 (16-M2) et P1 P31 (16-K2) — train 41, couloir LE-a.
//  Source fix/k3-sperre-failclosed (f497b31eec, c69bffb399, de6bf0a54f).
//   P29 buero:datev_vermerk_monat (AUS) : le DATEV (Büro) dit l'état du
//     BÜRO-Monat et demande avant d'écrire si le bureau est ouvert ;
//     AUS = le vermerk du chantier, aucune question.
//   P31 lohn:buero_satz_ein_ort (AUS) : la carte Konditionen MONTRE le
//     Stundenlohn (posé dans Büro-Personal) au lieu du champ Fix en mode
//     Stundenlohn — et seulement à qui voit les montants ; AUS = le champ Fix d'avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const SCH = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCH.an.has(k) }));
const V = await import("../../modules/lohn/bueroExportVermerk.js");
const BT = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
afterEach(() => { SCH.an.clear(); });

describe("P29 · buero:datev_vermerk_monat", () => {
  it("noms et AUS par défaut", () => {
    expect(V.DATEV_VERMERK_MONAT_SCHALTER).toBe("buero:datev_vermerk_monat");
    expect(V.datevVermerkMonatAn()).toBe(false);
    SCH.an.add("buero:datev_vermerk_monat");
    expect(V.datevVermerkMonatAn()).toBe(true);
  });
  it("le vermerk naît du Büro-Abschluss ; ouvert → question, refus → pas de fichier", async () => {
    expect(V.bueroExportVermerk({ status: "geschlossen" })).toEqual(V.bueroExportVermerk({ status: "zu" }));
    expect(V.bueroExportVermerk(null)).toEqual(V.bueroExportVermerk({ status: "offen" }));
    expect(V.bueroExportVermerk(null)).not.toEqual(V.bueroExportVermerk({ status: "geschlossen" }));
    expect(await V.bueroExportOffenBestaetigt({ geschlossen: true, monat: "2026-09", frage: null })).toBe(true);
    const fragen = [];
    expect(await V.bueroExportOffenBestaetigt({ geschlossen: false, monat: "2026-09", frage: async (q) => { fragen.push(q); return false; } })).toBe(false);
    expect(fragen[0].okLabel).toBe("Trotzdem exportieren");
    expect(await V.bueroExportOffenBestaetigt({ geschlossen: false, monat: "2026-09", frage: async () => true })).toBe(true);
  });
  it("BueroTab : AN = question + vermerk du bureau ; AUS = le vermerk du chantier d'avant", () => {
    expect(BT).toContain("if (datevVermerkMonatAn() && !(await bueroExportOffenBestaetigt({ geschlossen, monat, frage }))) return; let vermerk = null;");
    expect(BT).toContain("try { vermerk = datevVermerkMonatAn() ? bueroExportVermerk(bAbschluss) : abschlussVermerk(await abschlussRepository.fuerMonat(monat), baustelle); }");
  });
});

describe("P31 · lohn:buero_satz_ein_ort", () => {
  it("nom et AUS par défaut", () => {
    expect(V.BUERO_SATZ_EIN_ORT_SCHALTER).toBe("lohn:buero_satz_ein_ort");
    expect(V.bueroSatzEinOrtAn()).toBe(false);
  });
  it("BueroTab : en mode Stundenlohn sous AN, le taux se MONTRE (lecture seule, montants seulement si euroJePerson) ; AUS = champ Fix", () => {
    expect(BT).toContain('{bueroSatzEinOrtAn() && kForm.modus !== "fix" ? <label data-testid="buero-kondition-stundenlohn">');
    expect(BT).toContain('<input className="inp" readOnly value={kForm.maId && euroJePerson ? `${euro(bueroStundenlohnAnzeige(sd, kForm.maId).satz)} / h` : "—"} /></label> : <label>{tt("Fix €/Monat")}');
    expect(BT).toContain('onChange={(e) => setKForm({ ...kForm, fixgehalt: e.target.value })} /></label>}');
  });
});

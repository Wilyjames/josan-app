// ============================================================
//  AUDIT 05.11.2026 · LOT E2 — le champ « Eintritt » de la fiche Mitarbeiter
//  (décision du propriétaire, Vorschlag retenu). La table MITARBEITER des
//  Stammdaten ne portait pas la date d'entrée (Büro-Personal et import
//  seulement). Attendu : éditable sur la ligne, mêmes droits (maDarf), même
//  chemin (upd → mitarbeiterSchreiben), une entrée Verlauf par modification
//  (mitarbeiter_geaendert, avant → après), date de-DE (DatumFeld), pas plus
//  d'un an dans le futur ; l'import ne change pas. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { eintrittFehler, eintrittMax, eintrittInFrappe, EINTRITT_ZU_SPAET, EINTRITT_UNLESBAR } from "../../modules/stammdaten/eintritt.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

describe("Eintritt · la règle", () => {
  it("passé, aujourd'hui, jusqu'à +1 an : permis ; au-delà : refus nommé ; vide : effacer", () => {
    expect(eintrittFehler("2019-04-01", "2026-11-05")).toBeNull();
    expect(eintrittFehler("2026-11-05", "2026-11-05")).toBeNull();
    expect(eintrittMax("2026-11-05")).toBe("2027-11-06");
    expect(eintrittFehler("2027-11-06", "2026-11-05")).toBeNull();
    expect(eintrittFehler("2027-11-07", "2026-11-05")).toBe(EINTRITT_ZU_SPAET);
    expect(eintrittFehler("2207-01-01", "2026-11-05")).toBe(EINTRITT_ZU_SPAET);
    expect(eintrittFehler("", "2026-11-05")).toBeNull();
    expect(eintrittFehler("2026-02-30", "2026-11-05")).toBe(EINTRITT_UNLESBAR);
    expect(eintrittFehler("05.11.2026", "2026-11-05")).toBe(EINTRITT_UNLESBAR);
  });
  it("l'année en cours de frappe n'écrit rien", () => {
    expect(eintrittInFrappe("0002-04-01")).toBe(true);
    expect(eintrittInFrappe("0202-04-01")).toBe(true);
    expect(eintrittInFrappe("2026-04-01")).toBe(false);
    expect(eintrittInFrappe("")).toBe(false);
  });
});

describe("Eintritt · la fiche Mitarbeiter", () => {
  it("la colonne existe, à côté du Geburtstag, en DatumFeld (de-DE), sous les droits de la fiche", () => {
    expect(APP).toContain('<th>{tt("Geburtstag")}</th><th>{tt("Eintritt")}</th><th>E-Mail</th>');
    expect(APP).toMatch(/<td data-lbl=\{tt\("Eintritt"\)\} data-anker="stamm\.ma-eintritt"><DatumFeld className="inp cell" disabled=\{!maDarf\} value=\{m\.eintritt\|\|""\} max=\{eintrittMax\(heuteIso\(\)\)\}/);
  });
  it("même chemin que les autres champs : upd(m.id,\"eintritt\",…) après la règle", () => {
    expect(APP).toMatch(/if\(eintrittInFrappe\(v\)\)return;const fe=eintrittFehler\(v,heuteIso\(\)\);if\(fe\)\{toast\(tt\(fe\),"err"\);return;\}upd\(m\.id,"eintritt",v\);/);
  });
  it("upd écrit par mitarbeiterSchreiben et trace chaque modification au Verlauf, pour tout champ", () => {
    const i = APP.indexOf("const upd=async(id,f,v)=>{if(!(f===\"email\"?emailDarf:maDarf))return;");
    expect(i).toBeGreaterThan(0);
    const corps = APP.slice(i, i + 6000);
    expect(corps).toMatch(/await mitarbeiterSchreiben\(fr=>\(\{\.\.\.fr,mitarbeiter:/);
    expect(corps).toMatch(/if\(a0!==b0\)logEreignis\(\{domaene:"stammdaten",aktion:"mitarbeiter_geaendert",\s*ref:id\|\|"",vorher:a0,nachher:b0/);
  });
});

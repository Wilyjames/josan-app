// ============================================================
//  W1-k · 30.10.2026 — WÄCHTER-GATE (Audit Business 08-B2, 10-M5, 10-K1,
//  05-K1). Le banc tient deux étages :
//    A. la règle pure (`lib/waechterGate.js`) : qui fait tourner quel veilleur,
//       d'après la table des droits, sinon d'après le standard du domaine ;
//    B. la coque (`legacy/App.jsx`) : les deux veilleurs reçoivent leur
//       `aktiv`, la file du menu lit le Leitstand sous `enabled`, et le
//       battement de présence dépend du droit d'écrire le plan et de la
//       visibilité de l'onglet.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { unterkunftWaechterAktiv, kraftstoffWaechterAktiv, kraftstoffMenueLesen,
  praesenzTaktAktiv } from "../lib/waechterGate.js";
import { setRechteZeilen, setRechteKatalog } from "../lib/rechteSpeicher.js";
import { ansichtenVon } from "../lib/roles.js";

const APP = readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");

afterEach(() => { setRechteZeilen(null); setRechteKatalog(null); });

describe("A · die Regel", () => {
  it("08-B2 · Unterkunft-Wächter nur mit schreiben.unterkunft (Standard ohne Tabelle)", () => {
    for (const r of ["master", "chefin", "einsatzleiter", "verwaltung", "unterkunft"]) expect(unterkunftWaechterAktiv(r)).toBe(true);
    for (const r of ["lohn", "material", "qm", "kraftstoff", "fuhrpark", "statistiker", "teamleiter", ""]) expect(unterkunftWaechterAktiv(r)).toBe(false);
  });

  it("08-B2 · die Rechte-Tabelle entscheidet, nicht der Code", () => {
    setRechteZeilen([{ rolle: "lohn", permission: "schreiben.unterkunft" }]);
    expect(unterkunftWaechterAktiv("lohn")).toBe(true);
    expect(unterkunftWaechterAktiv("unterkunft")).toBe(false);
  });

  it("10-M5 · Kraftstoff-Wächter nur mit kraftstoff.bearbeiten", () => {
    for (const r of ["master", "chefin", "kraftstoff"]) expect(kraftstoffWaechterAktiv(r)).toBe(true);
    for (const r of ["lohn", "material", "qm", "unterkunft", "teamleiter", "einsatzleiter", ""]) expect(kraftstoffWaechterAktiv(r)).toBe(false);
    setRechteZeilen([{ rolle: "teamleiter", permission: "kraftstoff.bearbeiten" }]);
    expect(kraftstoffWaechterAktiv("teamleiter")).toBe(true);
    expect(kraftstoffWaechterAktiv("kraftstoff")).toBe(false);
  });

  it("10-K1 · die Menü-Lesung folgt der Sicht fuel (dieselbe Tür wie entscheidungenFuer)", () => {
    for (const r of ["master", "chefin", "kraftstoff", "teamleiter", "lohn", "material", "fuhrpark", "verwaltung", "lnb", "projektmanager", "qm"]) {
      expect(kraftstoffMenueLesen(r)).toBe(ansichtenVon(r).includes("fuel"));
    }
    expect(kraftstoffMenueLesen("kraftstoff")).toBe(true);
    expect(kraftstoffMenueLesen("material")).toBe(false);
  });

  it("05-K1 · Präsenz nur für Schreibende und nur sichtbar", () => {
    expect(praesenzTaktAktiv({ darfPlanen: true, sichtbar: true })).toBe(true);
    expect(praesenzTaktAktiv({ darfPlanen: false, sichtbar: true })).toBe(false);
    expect(praesenzTaktAktiv({ darfPlanen: true, sichtbar: false })).toBe(false);
  });
});

describe("B · die Hülle", () => {
  it("08-B2 · UnterkunftWaechter bekommt aktiv aus dem Gate", () => {
    expect(APP).toMatch(/<UnterkunftWaechter aktiv=\{unterkunftWaechterAktiv\(drole,/);
  });

  it("10-M5 · KraftstoffWaechter bekommt aktiv aus dem Gate", () => {
    expect(APP).toMatch(/<KraftstoffWaechter aktiv=\{kraftstoffWaechterAktiv\(drole\)\}\/>/);
  });

  it("10-K1 · die Menü-Lesung des Leitstands hat ein enabled", () => {
    expect(APP).toMatch(/const ltMenueQ=useQuery\(\{queryKey:\["kraftstoff","leitstand"\],queryFn:\(\)=>kraftstoffRepository\.leitstand\(\),enabled:kraftstoffMenueLesen\(drole\)\}\)/);
  });

  it("05-K1 · der Präsenz-Takt hängt am Gate und an der Sichtbarkeit", () => {
    const i = APP.indexOf("await planungRepository.praesenzSetzen(weekTag,offenerKasten);");
    expect(i).toBeGreaterThan(0);
    // RECALAGE MOTIVÉ — T44 · 41 P47 : la fenêtre autour de l'ancre passe de
    // (−400, +1400) à (−900, +1800), celle que le banc JUMEAU du même geste
    // emploie déjà (hotfix-1115-wochenplan-schnell/s9-presence-sans-boucle ⑦,
    // posé après le hotfix du 15.11.2026). W1K.3 pose une branche de plus sur
    // cette ligne ; les DEUX bancs du gel gardent leur ancre, mot pour mot, et
    // aucune de leurs assertions n'est touchée — seule la taille de la fenêtre
    // s'aligne sur la plus large des deux, déjà en vigueur.
    const block = APP.slice(i - 900, i + 1800);
    expect(block).toMatch(/if\(!weekTag\|\|!praesenzAn\)return undefined;/);
    expect(block).toMatch(/\},\[weekTag,offenerKasten,praesenzAn\]\);/);
    expect(APP).toMatch(/const praesenzAn=praesenzTaktAktiv\(\{darfPlanen:darfSchreiben\("plan",drole,\(data&&data\.stammdaten&&data\.stammdaten\.schreibrechte\)\|\|null\),sichtbar:seiteSichtbar\}\);/);
  });
});

describe("C · der Wächter selbst", () => {
  it("08-B2 · ausgeschaltet liest der Unterkunft-Wächter auch die Verbrauchs-Einstellungen nicht", () => {
    const W = readFileSync(path.join(process.cwd(), "src/modules/unterkunft/components/UnterkunftWaechter.jsx"), "utf8");
    expect(W).toMatch(/useVerbrauchEinstellungen\(\{ enabled: !!aktiv \}\)/);
    const H = readFileSync(path.join(process.cwd(), "src/modules/fuhrpark/hooks.js"), "utf8");
    expect(H).toMatch(/export function useVerbrauchEinstellungen\(\{ enabled = true \} = \{\}\)[\s\S]{0,300}enabled: !!enabled,/);
  });
});

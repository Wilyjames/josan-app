// ============================================================
//  F2 · le Vorschlag au Büro SEUL (M3 h403, 29.11) — plus de 403 de tagesbericht_herkunft_lesen pour la Leitung.
//   ① la porte vorschlagFuerProfil(drole) : Büro (verwaltung, lnb…) oui ; Leitung (master, chefin : sonder.vollzugriff),
//      un faux profil, rien : non ; clé AUS : non pour tous ;
//   ② TagEditor, clé AN : vorschlagErlaubt=false → ni HerkunftQuelle ni panneau, useHerkunft / useVorschlag JAMAIS
//      appelés (aucune requête) ; absent ou vrai : l'éditeur d'hier À L'OCTET, la provenance demandée comme avant ;
//      clé AUS : rien, avec ou sans la prop ;
//   ③ DialogTagRahmen passe la porte au TagEditor ; MeinTagesbericht la calcule sur le profil donné, et le Büro ne reçoit
//      aucune prop de plus ; le serveur ne change pas.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ useVorschlag: null, useHerkunft: null }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: async () => ({}), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => Promise.resolve(),
  useVorschlag: (...a) => { D.useVorschlag(...a); return { vorschlag: null, laedt: false, fehler: null, neuLaden: () => {} }; },
  useHerkunft: (...a) => { D.useHerkunft(...a); return { herkunft: null, laedt: false, fehler: null, setzen: async () => ({}), abwaehlen: async () => ({}), laeuft: false }; },
  useDialog: () => ({ dialog: null, laedt: false, fehler: null, neuLaden: () => {} }),
  useDialogAktion: () => ({ ausfuehren: async () => ({}), laeuft: false }),
}));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => true }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { VORSCHLAG_SCHALTER, vorschlagFuerProfil } from "../schalter.js";

const T1 = "00000000-0000-4000-8000-000000002901";
const HEUTE = new Date("2026-11-24T10:00:00Z");   // mardi 24.11.2026 (Berlin)
const DI = "2026-11-24";
const bericht = () => ({
  profil_id: "00000000-0000-4000-8000-0000000029aa", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "tank", name: "Tank", position: 1 }],
  zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [],
});
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const AN = { ...MODUL, [VORSCHLAG_SCHALTER]: "an" };
const quelle = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");

beforeEach(() => { D.useVorschlag = vi.fn(); D.useHerkunft = vi.fn(); });
afterEach(() => { karte(undefined); });

describe("① la porte vorschlagFuerProfil", () => {
  it("Büro oui ; Leitung, faux profil, rien : non ; clé AUS : non", () => {
    karte(AN);
    for (const d of ["verwaltung", "lnb", "kraftstoff", "teamleiter"]) expect(vorschlagFuerProfil(d), d).toBe(true);
    for (const d of ["master", "chefin", "", null, undefined, "kein_profil", "toString", "mitarbeiter"]) expect(vorschlagFuerProfil(d), String(d)).toBe(false);
    for (const k of [MODUL, { ...MODUL, [VORSCHLAG_SCHALTER]: "aus" }, { [VORSCHLAG_SCHALTER]: "an" }]) {
      karte(k);
      expect(vorschlagFuerProfil("verwaltung"), JSON.stringify(k)).toBe(false);
    }
  });
});

describe("② TagEditor : la porte décide du montage, et donc de l'appel", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: DialogTagRahmen } = await import("../components/DialogTagRahmen.jsx");
  const html = (extra = {}) => renderToStaticMarkup(<TagEditor bericht={bericht()} datum={DI} onGespeichert={() => {}} {...extra} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); });
  afterEach(() => { vi.useRealTimers(); });

  it("clé AN, vorschlagErlaubt=false (la Leitung) : rien de monté, aucun hook du Vorschlag appelé", () => {
    karte(AN);
    const h = html({ vorschlagErlaubt: false });
    expect(h).not.toMatch(/tb-vorschlag|Aus dem Cockpit|Vorschlag ansehen/);
    expect(D.useHerkunft).not.toHaveBeenCalled();
    expect(D.useVorschlag).not.toHaveBeenCalled();
    karte(MODUL);
    expect(h).toBe(html());   // = l'éditeur sans le Vorschlag (clé AUS)
  });

  it("clé AN, Büro (prop absente ou vraie) : l'éditeur d'hier à l'octet ; la provenance demandée comme avant", () => {
    karte(AN);
    const hier = html();
    expect(hier).toContain('class="tb-vorschlag"');
    expect(D.useHerkunft.mock.calls.some((c) => c[0] === DI && c[1] && c[1].an === true)).toBe(true);
    D.useHerkunft = vi.fn();
    expect(html({ vorschlagErlaubt: true })).toBe(hier);
    expect(D.useHerkunft.mock.calls.some((c) => c[0] === DI && c[1] && c[1].an === true)).toBe(true);
  });

  it("clé AUS : rien, avec ou sans la prop", () => {
    karte(MODUL);
    const aus = html();
    expect(html({ vorschlagErlaubt: false })).toBe(aus);
    expect(html({ vorschlagErlaubt: true })).toBe(aus);
    expect(D.useHerkunft).not.toHaveBeenCalled();
  });

  it("DialogTagRahmen passe la porte au TagEditor (Leitung : rien ; Büro : comme hier)", () => {
    karte(AN);
    const rahmen = (extra = {}) => renderToStaticMarkup(<DialogTagRahmen bericht={bericht()} datum={DI} heute={DI} onGespeichert={() => {}} {...extra} />);
    const buero = rahmen();
    expect(buero).toContain('class="tb-vorschlag"');
    D.useHerkunft = vi.fn();
    const leitung = rahmen({ vorschlagErlaubt: false });
    expect(leitung).not.toContain("tb-vorschlag");
    expect(D.useHerkunft).not.toHaveBeenCalled();
    expect(rahmen({ vorschlagErlaubt: true })).toBe(buero);
  });
});

describe("③ MeinTagesbericht : la porte sur le profil donné ; le serveur ne change pas", () => {
  it("le calcul et les deux montages", () => {
    const src = quelle("components/MeinTagesbericht.jsx");
    expect(src).toMatch(/const vorschlagProp = drole && !vorschlagFuerProfil\(drole\) \? \{ vorschlagErlaubt: false \} : \{\};/);
    expect((src.match(/\{\.\.\.lokalProp\} \{\.\.\.vorschlagProp\} \/>;/g) || []).length).toBe(2);
    expect(src).toMatch(/const netzAn = ablaufAn && netzFuerProfil\(drole\); {3}\/\/ NETZ : /);
    // le Büro : aucune prop de plus → l'objet vide ; la Leitung : la porte fermée
    karte(AN);
    const prop = (drole) => (drole && !vorschlagFuerProfil(drole) ? { vorschlagErlaubt: false } : {});
    expect(prop("verwaltung")).toEqual({});
    expect(prop("chefin")).toEqual({ vorschlagErlaubt: false });
    expect(prop("master")).toEqual({ vorschlagErlaubt: false });
  });

  it("le serveur ne change pas : aucune migration ne touche tagesbericht_herkunft_lesen ni tagesbericht_vorschlag_konto après 20261125280000", () => {
    const mig = path.join(process.cwd(), "supabase/migrations");
    const spaeter = fs.readdirSync(mig).filter((f) => f.slice(0, 14) > "20261125280000" && /create or replace function public\.tagesbericht_(herkunft_lesen|vorschlag_konto)\(/.test(fs.readFileSync(path.join(mig, f), "utf8")));
    expect(spaeter).toEqual([]);
  });
});

// ============================================================
//  F2 · le Vorschlag au Büro SEUL (M3 h403, 29.11) — plus de 403 de tagesbericht_herkunft_lesen pour la Leitung.
//   ① la porte vorschlagFuerProfil(drole) : Büro (verwaltung, lnb…) oui ; Leitung (master, chefin : sonder.vollzugriff),
//      un faux profil, rien : non ; clé AUS : non pour tous ;
//   ② TagEditor, clé AN : vorschlagErlaubt=false → ni HerkunftQuelle ni panneau, useHerkunft / useVorschlag JAMAIS
//      appelés (aucune requête) ; absent ou vrai : l'éditeur d'hier À L'OCTET, la provenance demandée comme avant ;
//      clé AUS : rien, avec ou sans la prop ;
//   ③ DialogTagRahmen passe la porte au TagEditor ; MeinTagesbericht la calcule sur le profil donné, et le Büro ne reçoit
//      aucune prop de plus ; le serveur ne change pas ;   ④ M9 : le COMPTE à plusieurs profils (l'UNION du serveur).
//  DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ useVorschlag: null, useHerkunft: null, bericht: null }));
vi.mock("../hooks.js", async (orig) => ({ ...(await orig()),
  useTagSpeichern: () => ({ speichern: async () => ({}), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => Promise.resolve(),
  useVorschlag: (...a) => { D.useVorschlag(...a); return { vorschlag: null, laedt: false, fehler: null, neuLaden: () => {} }; },
  useHerkunft: (...a) => { D.useHerkunft(...a); return { herkunft: null, laedt: false, fehler: null, setzen: async () => ({}), abwaehlen: async () => ({}), laeuft: false }; },
  useDialog: () => ({ dialog: null, laedt: false, fehler: null, neuLaden: () => {} }),
  useDialogAktion: () => ({ ausfuehren: async () => ({}), laeuft: false }), useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }), useHinweis: () => ({ hinweis: null, laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }), useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
}));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => true }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { VORSCHLAG_SCHALTER, vorschlagFuerProfil, vorschlagFuerKonto } from "../schalter.js";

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
    expect(src).toMatch(/const vorschlagProp = drole && !vorschlagFuerKonto\(drole, account\) \? \{ vorschlagErlaubt: false \} : \{\};/);
    expect((src.match(/\{\.\.\.lokalProp\} \{\.\.\.vorschlagProp\} \/>;/g) || []).length).toBe(2);
    expect(src).not.toMatch(/<NetzVorschlaege/);   // HOTFIX (30.11) : « Vorschläge des Netzes » n'est plus monté dans Mein Tagesbericht (Abläufe/Leitung seulement)
    // le Büro : aucune prop de plus → l'objet vide ; la Leitung : la porte fermée
    karte(AN);
    const prop = (drole, account = null) => (drole && !vorschlagFuerKonto(drole, account) ? { vorschlagErlaubt: false } : {});
    expect(prop("verwaltung")).toEqual({});
    expect(prop("chefin")).toEqual({ vorschlagErlaubt: false });
    expect(prop("master")).toEqual({ vorschlagErlaubt: false }); expect(prop("verwaltung", { role: "disposition", drole: "verwaltung", droles: ["verwaltung", "chefin"] })).toEqual({ vorschlagErlaubt: false });
  });

  it("le serveur ne change pas : aucune migration ne touche tagesbericht_herkunft_lesen ni tagesbericht_vorschlag_konto après 20261125280000", () => {
    const mig = path.join(process.cwd(), "supabase/migrations");
    const spaeter = fs.readdirSync(mig).filter((f) => f.slice(0, 14) > "20261125280000" && /create or replace function public\.tagesbericht_(herkunft_lesen|vorschlag_konto)\(/.test(fs.readFileSync(path.join(mig, f), "utf8")));
    expect(spaeter).toEqual([]);
  });
});

// ============================================================
//  ④ M9 herkunft-mehrprofil (29.11) — le 403 d'un compte à PLUSIEURS profils. Le serveur (tagesbericht_konto,
//   20261124210000) juge sonder.vollzugriff sur l'UNION de rollen_von (rolle + drole + droles) : un compte Büro dont un
//   profil, même secondaire, est la Leitung reçoit 'leitung', puis 42501 (banc vorschlag-pglite, compte à deux profils).
//   Le front ne montait plus rien pour la Leitung ACTIVE, mais montait encore pour le profil actif Büro d'un tel compte.
//   vorschlagFuerKonto : la porte d'hier ET aucun profil du compte (account.drole + droleListe) n'est la Leitung.
//  DONNÉES INVENTÉES.
// ============================================================
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => false }));

const MEHR = Object.freeze({ role: "disposition", drole: "verwaltung", droles: ["verwaltung", "chefin"] });

describe("④ M9 : la porte sur le COMPTE (tous ses profils), comme le serveur", () => {
  it("vorschlagFuerKonto : un profil Leitung n'importe où dans le compte ferme ; sans compte, la porte d'hier", () => {
    karte(AN);
    expect(vorschlagFuerKonto("verwaltung", MEHR)).toBe(false);
    expect(vorschlagFuerKonto("verwaltung", { role: "disposition", drole: "verwaltung", droles: ["verwaltung", "master"] })).toBe(false);
    // account.drole compte aussi, même quand droles est rempli (droleListe l'ignore alors)
    expect(vorschlagFuerKonto("verwaltung", { role: "disposition", drole: "chefin", droles: ["verwaltung"] })).toBe(false);
    // un compte Büro seul : ouvert, comme hier
    expect(vorschlagFuerKonto("verwaltung", { role: "disposition", drole: "verwaltung", droles: ["verwaltung", "lnb"] })).toBe(true);
    expect(vorschlagFuerKonto("verwaltung", { role: "disposition", drole: "verwaltung" })).toBe(true);
    expect(vorschlagFuerKonto("verwaltung", { role: "disposition", drole: "verwaltung", droles: ["verwaltung", "toString", "kein_profil"] })).toBe(true);
    // sans compte : vorschlagFuerProfil
    for (const d of ["verwaltung", "lnb", "chefin", "master", "", null, "kein_profil"]) {
      expect(vorschlagFuerKonto(d), String(d)).toBe(vorschlagFuerProfil(d));
      expect(vorschlagFuerKonto(d, null), String(d)).toBe(vorschlagFuerProfil(d));
    }
    // la Leitung active reste fermée ; un compte qui jette : faux
    expect(vorschlagFuerKonto("chefin", { role: "disposition", drole: "chefin", droles: ["chefin", "verwaltung"] })).toBe(false);
    const boese = { role: "disposition", get drole() { throw new Error("x"); } };
    expect(vorschlagFuerKonto("verwaltung", boese)).toBe(false);
    // clé AUS : faux pour tous
    karte(MODUL);
    expect(vorschlagFuerKonto("verwaltung", { role: "disposition", drole: "verwaltung" })).toBe(false);
  });

  describe("MeinTagesbericht monté (clé AN, profil actif verwaltung)", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
    const mein = (extra = {}) => { D.bericht = bericht(); return renderToStaticMarkup(<MeinTagesbericht heute={DI} datum={DI} ansicht="tag" drole="verwaltung" {...extra} />); };
    beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); karte(AN); });
    afterEach(() => { vi.useRealTimers(); });

    it("compte {verwaltung, chefin} : ni HerkunftQuelle ni panneau — useHerkunft et useVorschlag JAMAIS appelés", () => {
      const h = mein({ account: MEHR });
      expect(h).toContain("Tankkarten prüfen");   // l'éditeur est bien là
      expect(h).not.toMatch(/tb-vorschlag|Aus dem Cockpit|Vorschlag ansehen/);
      expect(D.useHerkunft).not.toHaveBeenCalled();
      expect(D.useVorschlag).not.toHaveBeenCalled();
    });

    it("compte Büro seul, ou sans compte : le Vorschlag d'hier, la provenance demandée", () => {
      for (const extra of [{ account: { role: "disposition", drole: "verwaltung", droles: ["verwaltung", "lnb"] } }, {}]) {
        D.useHerkunft = vi.fn();
        const h = mein(extra);
        expect(h, JSON.stringify(extra)).toContain('class="tb-vorschlag"');
        expect(D.useHerkunft.mock.calls.some((c) => c[0] === DI && c[1] && c[1].an === true), JSON.stringify(extra)).toBe(true);
      }
    });
  });

  it("la coque passe le compte : App.jsx l.6127, <MeinTagesbericht … account={props.account}/>", () => {
    const z = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n")[6126];
    expect(z.split("<MeinTagesbericht ")).toHaveLength(2);
    expect(z).toContain(" planMontag={week&&week.monday?isoDay(revDate(week.monday)):null} account={props.account}/>}");
  });
});

// ============================================================
//  TAGESBERICHT · ANHÄNGE (clé tagesbericht:anhang, migration 20261127100000) — l'écran et la porte.
//  MONDE INVENTÉ : le magasin de démo de demo.js (noms et uuid inventés), des fichiers simulés ; aucune personne réelle.
//   ① clé AUS (absente, "aus", autre valeur, "an" SANS le module) = le rendu de la carte sans la clé, AU MÊME OCTET, pour
//      chaque écran du module (Mein, Team, TagEditor), les autres clés de la saisie éteintes puis allumées ; aucune zone.
//      Sentinelle : clé AN, l'éditeur change (la zone paraît).
//   ② clé AN : SON jour → la zone « Anhänge » avec « Datei anhängen » et l'input file (accept : PDF, images, Office) ;
//      un jour futur ou une absence à l'avance : rien ; en lecture (Team › Lesen) : la zone, sans « Datei anhängen ».
//   ③ les gestes (moteur miniHooks) : la lecture appelle tagesbericht_anhaenge_lesen (soi : profil null ; lecture : le
//      profil lu) ; un fichier choisi part par anhangRepository.hochladen(datum, datei) et paraît dans la liste ; trop
//      gros / type refusé : le refus en clair, RIEN n'est envoyé ; « Entfernen » archive ; « Öffnen » demande l'URL.
//   ④ la porte : noms de RPC EN LITTÉRAL et posés par la migration ; paramètres p_* ; le bucket ; règles pures.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false, frage: true, repo: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => D.frage }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";
import { tagesberichtAnhangAn, ANHANG_SCHALTER } from "../schalter.js";
import { ANHANG_RPC, anhangRepository, _bancAnhangClientSetzen } from "../anhangRepository.js";
import { anhangPruefen, anhangTyp, anhangArt, groesseText, ANHANG_ACCEPT, FEHLER_GROSS, FEHLER_TYP, FEHLER_ANZAHL } from "../anhang.js";

const HEUTE = "2026-11-25";
const GESTERN = "2026-11-24";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", A = "tagesbericht:anhang";
const SAISIE = { "tagesbericht:schnell": "an", "tagesbericht:ziele": "an", "tagesbericht:vorschlag": "an", "tagesbericht:diktat": "an",
  "tagesbericht:josan": "an", "tagesbericht:design": "an", "tagesbericht:datenschutz": "an", "tagesbericht:erinnerung": "an",
  "tagesbericht:lernen": "an", "tagesbericht:kompakt": "an", "tagesbericht:vertretung": "an", "tagesbericht:fristen": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const FAELLE = {
  "mein tag": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" />,
  "mein kw": () => <MeinTagesbericht heute={HEUTE} ansicht="kw" />,
  "mein gestern": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" datum={GESTERN} />,
  "mein lesen": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />,
  "team lesen": () => <TagesberichteTeam heute={HEUTE} start="lesen" />,
  "editor heute": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={HEUTE} onGespeichert={() => {}} />,
  "editor gestern": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={GESTERN} onGespeichert={() => {}} />,
  "editor lesen": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={GESTERN} nurLesen />,
  "editor zukunft": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: "2026-12-10" })} datum="2026-11-28" onGespeichert={() => {}} />,
};
const rendu = (fall) => { D.bandAn = false; D.speicher = demoSpeicherErstellen(); return renderToStaticMarkup(FAELLE[fall]()); };

describe("Anhänge · l'écran (rendu serveur)", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it("① clé AUS (absente, aus, autre valeur, an sans module) = la carte sans la clé, au même octet ; aucune zone", () => {
    for (const basis of [{ [M]: "an" }, { [M]: "an", ...SAISIE }]) {
      for (const fall of Object.keys(FAELLE)) {
        karte(basis);
        const ohne = rendu(fall);
        expect(ohne).not.toContain("tb-anhaenge");
        for (const wert of ["aus", "ja", "AN"]) {
          karte({ ...basis, [A]: wert });
          expect(tagesberichtAnhangAn()).toBe(false);
          expect(rendu(fall), `${fall} · ${wert}`).toBe(ohne);
        }
        const { [M]: _weg, ...ohneModul } = basis;
        karte({ ...ohneModul, [A]: "an" });
        expect(tagesberichtAnhangAn()).toBe(false);
        karte(ohneModul);
        const leer = rendu(fall);
        karte({ ...ohneModul, [A]: "an" });
        expect(rendu(fall), `${fall} · ohne Modul`).toBe(leer);
      }
    }
    // sentinelle : la clé agit
    karte({ [M]: "an" });
    const ohne = rendu("editor heute");
    karte({ [M]: "an", [A]: "an" });
    expect(rendu("editor heute")).not.toBe(ohne);
  });

  it("② clé AN : SON jour = la zone et « Datei anhängen » ; futur : rien ; lecture : la zone sans bouton", () => {
    for (const basis of [{ [M]: "an", [A]: "an" }, { [M]: "an", ...SAISIE, [A]: "an" }]) {
      karte(basis);
      expect(ANHANG_SCHALTER).toBe(A);
      expect(tagesberichtAnhangAn()).toBe(true);
      const heute = rendu("editor heute");
      expect(heute).toContain('data-anker="tagesbericht.anhaenge"');
      expect(heute).toContain('data-modus="schreiben"');
      expect(heute).toContain("Datei anhängen");
      expect(heute).toMatch(/<input[^>]*type="file"[^>]*multiple=""[^>]*accept="[^"]*application\/pdf[^"]*image\/jpeg[^"]*"/);
      expect(heute.indexOf("tb-anhaenge")).toBeLessThan(heute.lastIndexOf(basis["tagesbericht:schnell"] ? "tb-schnell-leiste" : "tb-werkzeug"));
      expect(rendu("mein tag")).toContain("Datei anhängen");
      for (const fall of ["editor lesen", "mein lesen"]) {
        const l = rendu(fall);
        expect(l, fall).toContain('data-modus="lesen"');
        expect(l, fall).not.toContain("Datei anhängen");
      }
      expect(rendu("editor zukunft")).not.toContain("tb-anhaenge");
    }
  });
});

// ================================================================ ③ les gestes (miniHooks)
describe("Anhänge · les gestes", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  vi.doMock("../anhangRepository.js", () => ({ anhangRepository: new Proxy({}, { get: (_, k) => (...a) => D.repo[k](...a) }) }));
  const R = await import("react");
  const { default: AnhaengeBlock } = await import("../components/AnhaengeBlock.jsx");
  const ruhe = async () => { for (let k = 0; k < 30; k++) await Promise.resolve(); };
  const knopf = (b, t) => finden(b, "type", "button").find((n) => text(n).includes(t));
  const datei = (name, type, size) => ({ name, type, size });
  const PDF = { id: "a1", datum: HEUTE, name: "Lieferschein.pdf", typ: "application/pdf", groesse: 820 * 1024, pfad: "p/a1.pdf", hochgeladen: true, archiviert: false };

  beforeEach(() => {
    zuruecksetzen();
    D.frage = true;
    D.repo = {
      lesen: vi.fn(async () => ({ anhaenge: [PDF] })),
      hochladen: vi.fn(async ({ datum, datei: f, onPhase }) => { onPhase("anmelden"); onPhase("senden"); onPhase("bestaetigen");
        return { id: "a2", datum, name: f.name, typ: "image/jpeg", groesse: f.size, pfad: "p/a2.jpg", hochgeladen: true, archiviert: false }; }),
      archivieren: vi.fn(async ({ id }) => ({ id, archiviert: true })),
      oeffnen: vi.fn(async () => ({ url: "https://beispiel.invalid/signiert" })),
    };
  });

  it("SON jour : la liste lue (profil null), un fichier choisi part par hochladen(datum, datei) et paraît", async () => {
    let b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    expect(D.repo.lesen).toHaveBeenCalledWith({ profil: null, von: HEUTE, bis: HEUTE });
    expect(text(b)).toContain("Lieferschein.pdf");
    expect(text(b)).toContain("820 KB");
    const input = finden(b, "type", "file")[0];
    expect(input.props.accept).toBe(ANHANG_ACCEPT);
    expect(input.props.multiple).toBe(true);
    input.props.onChange({ target: { files: [datei("Baustelle.jpg", "image/jpeg", 2_400_000)], value: "x" } });
    await ruhe();
    b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    expect(D.repo.hochladen).toHaveBeenCalledTimes(1);
    expect(D.repo.hochladen.mock.calls[0][0]).toMatchObject({ datum: HEUTE, datei: { name: "Baustelle.jpg" }, schonDa: 1 });
    expect(text(b)).toContain("Baustelle.jpg");
    expect(finden(b, "data-art", "bild").length).toBeGreaterThan(0);
  });

  it("trop gros, type refusé : le refus en clair, rien n'est envoyé", async () => {
    let b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    finden(b, "type", "file")[0].props.onChange({ target: { files: [datei("riesig.pdf", "application/pdf", 11 * 1024 * 1024), datei("tool.exe", "application/x-msdownload", 10)], value: "x" } });
    await ruhe();
    b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    expect(D.repo.hochladen).not.toHaveBeenCalled();
    const fehler = finden(b, "role", "alert").map(text);
    expect(fehler).toEqual([FEHLER_GROSS, FEHLER_TYP]);
  });

  it("le serveur refuse : son message, et rien dans la liste", async () => {
    D.repo.hochladen = vi.fn(async () => ({ fehler: "Bitte den Tag zuerst speichern, dann Dateien anhängen", code: "22023" }));
    let b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    finden(b, "type", "file")[0].props.onChange({ target: { files: [datei("a.pdf", "application/pdf", 100)], value: "x" } });
    await ruhe();
    b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    expect(finden(b, "role", "alert").map(text)).toEqual(["Bitte den Tag zuerst speichern, dann Dateien anhängen"]);
    expect(finden(b, "className", "tb-anhang").length).toBe(1);   // seulement la pièce lue
  });

  it("jour pas encore enregistré : le bouton est éteint et le dit", async () => {
    const b = await rendern(<AnhaengeBlock datum={HEUTE} gespeichert={false} />, R);
    expect(knopf(b, "Datei anhängen").props.disabled).toBe(true);
    expect(text(b)).toContain("Bitte den Tag zuerst speichern");
  });

  it("Entfernen archive (après la question) ; Öffnen demande une URL signée", async () => {
    let b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    knopf(b, "Öffnen").props.onClick();
    await ruhe();
    expect(D.repo.oeffnen).toHaveBeenCalledWith({ pfad: "p/a1.pdf" });
    D.frage = false;
    knopf(b, "Entfernen").props.onClick();
    await ruhe();
    expect(D.repo.archivieren).not.toHaveBeenCalled();
    D.frage = true;
    knopf(b, "Entfernen").props.onClick();
    await ruhe();
    b = await rendern(<AnhaengeBlock datum={HEUTE} />, R);
    expect(D.repo.archivieren).toHaveBeenCalledWith({ id: "a1" });
    expect(text(b)).not.toContain("Lieferschein.pdf");
    expect(text(b)).toContain("Noch keine Anhänge.");
  });

  it("lecture (Team › Lesen) : le profil lu, ouvrir seulement", async () => {
    const b = await rendern(<AnhaengeBlock datum={GESTERN} profilId="p-ben" nurLesen />, R);
    expect(D.repo.lesen).toHaveBeenCalledWith({ profil: "p-ben", von: GESTERN, bis: GESTERN });
    expect(knopf(b, "Datei anhängen")).toBeUndefined();
    expect(knopf(b, "Entfernen")).toBeUndefined();
    expect(finden(b, "type", "file")).toEqual([]);
    expect(knopf(b, "Öffnen")).toBeTruthy();
  });
});

describe("Anhänge · la porte et les règles", () => {
  afterEach(() => _bancAnhangClientSetzen(null));
  const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261127100000_tagesbericht_anhang.sql"), "utf8");
  const QUELLE = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/anhangRepository.js"), "utf8");

  it("④ RPC en littéral, posées par la migration ; bucket nommé ; paramètres p_*", async () => {
    for (const rpc of ANHANG_RPC) {
      expect(QUELLE).toContain(`"${rpc}"`);
      expect(MIG).toContain(`create or replace function public.${rpc}(`);
    }
    expect(QUELLE).toContain('storage.from("tagesbericht-anhang")');
    expect(MIG).toContain("'tagesbericht-anhang'");
    const rufe = [];
    const hoch = [];
    _bancAnhangClientSetzen({
      rpc: async (name, p) => { rufe.push([name, p]); return name === "tagesbericht_anhang_anmelden"
        ? { data: { id: "x1", pfad: "u/2026-11-25/x1.pdf", typ: "application/pdf" }, error: null }
        : { data: { id: "x1", hochgeladen: true }, error: null }; },
      storage: { from: (b) => ({ upload: async (pfad, f, o) => { hoch.push([b, pfad, o]); return { data: { path: pfad }, error: null }; },
        createSignedUrl: async (pfad, s) => ({ data: { signedUrl: `https://beispiel.invalid/${pfad}?t=${s}` }, error: null }) }) },
    });
    const phasen = [];
    const r = await anhangRepository.hochladen({ datum: HEUTE, datei: { name: "a.pdf", type: "application/pdf", size: 10 }, onPhase: (p) => phasen.push(p) });
    expect(r).toEqual({ id: "x1", hochgeladen: true });
    expect(phasen).toEqual(["anmelden", "senden", "bestaetigen"]);
    expect(rufe).toEqual([
      ["tagesbericht_anhang_anmelden", { p_datum: HEUTE, p_name: "a.pdf", p_typ: "application/pdf", p_groesse: 10 }],
      ["tagesbericht_anhang_bestaetigen", { p_id: "x1" }]]);
    expect(hoch).toEqual([["tagesbericht-anhang", "u/2026-11-25/x1.pdf", { contentType: "application/pdf", upsert: false, cacheControl: "0" }]]);
    expect(await anhangRepository.oeffnen({ pfad: "u/x.pdf" })).toEqual({ url: "https://beispiel.invalid/u/x.pdf?t=120" });
    // un refus avant l'envoi : aucun appel
    rufe.length = 0;
    expect(await anhangRepository.hochladen({ datum: HEUTE, datei: { name: "a.exe", type: "", size: 10 } })).toEqual({ fehler: FEHLER_TYP, code: "22023" });
    expect(rufe).toEqual([]);
  });

  it("règles pures : types (extension ET MIME), 10 Mo, 10 par jour, tailles lisibles", () => {
    expect(anhangTyp("x.PDF", "application/pdf")).toBe("application/pdf");
    expect(anhangTyp("x.heic", "")).toBe("image/heic");
    expect(anhangTyp("x.docx", "application/octet-stream")).toBe("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    expect(anhangTyp("x.png", "application/pdf")).toBeNull();
    expect(anhangTyp("x.doc", "application/msword")).toBeNull();
    expect(anhangArt("a.xlsx")).toBe("excel");
    expect(anhangPruefen({ name: "a.pdf", type: "application/pdf", size: 10 * 1024 * 1024 })).toBeNull();
    expect(anhangPruefen({ name: "a.pdf", type: "application/pdf", size: 10 * 1024 * 1024 + 1 })).toBe(FEHLER_GROSS);
    expect(anhangPruefen({ name: "a.pdf", type: "application/pdf", size: 5 }, 10)).toBe(FEHLER_ANZAHL);
    expect(groesseText(512)).toBe("512 B");
    expect(groesseText(3.4 * 1024 * 1024)).toBe("3,4 MB");
  });
});

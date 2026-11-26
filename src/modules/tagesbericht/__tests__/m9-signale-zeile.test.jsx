// ============================================================
//  TAGESBERICHT · M9 schrift2 · Signale (capture de la GF, prod 26.11) — Team › Stamm › « Signale », clés design ET signale.
//   ① une PROPOSITION dont la fonction manque au Stamm : « — Funktion wählen — » et une note GRISE « Vorschlag nicht im
//      Stamm », aucun avertissement rouge « Regel ohne Funktion » ; les autres avertissements sur leur propre ligne ;
//   ② une ligne posée par la GF dont la fonction a disparu : l'avertissement rouge reste ;
//   ③ clé design AUS (signale AN) : la ligne d'hier (« · Regel ohne Funktion … » rouge en ligne), aucune classe neuve ;
//   ④ la feuille : l'avertissement sous le texte (ligne propre, 100 %), le code se coupe, tout sous .tb-modul[data-design].
//   ⑤ (lot Signale, bus n1ik) une PROPOSITION dont la tâche manque : note grise « Aufgabe nicht im Stamm — ohne feste
//      Aufgabe » ; une ligne posée dont la tâche est archivée : rouge ; aufgabe null : « ohne feste Aufgabe », aucune note ;
//      ⑤bis clé design AUS : le span rouge d'hier.
//  Mutants (rouges) : la note grise retirée (toujours rouge) → ① ; la garde design retirée → ③ ; la note Aufgabe retirée → ⑤.
//  Le monde : la démo de la maison (fonctions inventées), doubles des hooks de signale-ansicht.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
const S = vi.hoisted(() => ({ stamm: null, schreiben: null, plan: null, vplan: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: S.stamm || D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {},
    schreiben: (ops) => (S.schreiben ? S.schreiben(ops) : Promise.resolve(null)), laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  useVertretungsplan: (von, bis, { an = true } = {}) => { S.vplan.push([von, bis, !!an]); return { plan: an ? S.plan : null, laedt: false, fehler: null, neuLaden: () => {} }; },
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import { signaleTabelle } from "../signale.js";

const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", SG = "tagesbericht:signale", DS = "tagesbericht:design", VR = "tagesbericht:vorrat";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
function stamm() {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="stamm" />);
}
const zeile = (h, typ) => { const i = h.indexOf(`data-signal="${typ}"`); return i < 0 ? "" : h.slice(i, h.indexOf("</li>", i)); };
const tabelle = () => signaleTabelle(S.stamm || D.speicher.stammLesen(), HEUTE);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z"));
  try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ }
  S.stamm = null; S.schreiben = null; S.plan = null; S.vplan = [];
});
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("M9 schrift2 · Signale : la note grise et l'avertissement sous le texte", () => {
  it("① proposition sans fonction au Stamm : « — Funktion wählen — », note grise, aucun rouge « Regel ohne Funktion »", () => {
    karte({ [M]: "an", [SG]: "an", [DS]: "an", [VR]: "an" });
    const h = stamm();
    const t = tabelle();
    const fehlt = t.filter((z) => z.warnung === "funktion_fehlt" && !z.gesetzt);
    expect(fehlt.length).toBeGreaterThan(0);
    for (const z of fehlt) {
      const li = zeile(h, z.typ);
      expect(li, z.typ).toContain('<span class="tb-hinweis tb-signal-notiz" data-warnung="vorschlag_nicht_im_stamm">Vorschlag nicht im Stamm</span>');
      expect(li, z.typ).not.toContain("tb-fehler");
      expect(z.wahl.funktion_id).toBe("");
    }
    expect(h).not.toContain("Regel ohne Funktion");
    // les autres avertissements (hors propositions grises, ⑤) : rouges, sur leur ligne (classe propre), sans le « · » collé d'hier
    const grau = (z) => !z.gesetzt && (z.warnung === "funktion_fehlt" || z.warnung === "aufgabe_fehlt");
    const andere = t.filter((z) => z.warnung && !grau(z));
    for (const z of andere) expect(zeile(h, z.typ), z.typ).toMatch(new RegExp(`<span class="tb-fehler tb-signal-warnung" data-warnung="${z.warnung}">[^·<]`));
  });
  it("② une ligne de la GF dont la fonction a disparu : l'avertissement rouge reste", () => {
    karte({ [M]: "an", [SG]: "an", [DS]: "an", [VR]: "an" });
    D.speicher = demoSpeicherErstellen({ heute: HEUTE });
    S.stamm = { ...D.speicher.stammLesen(), signale: [{ typ: "tausch_offen", funktion_id: "verschwunden", thema_id: null, aktiv: true }] };
    const h = renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="stamm" />);
    expect(zeile(h, "tausch_offen")).toContain('<span class="tb-fehler tb-signal-warnung" data-warnung="funktion_fehlt">Regel ohne Funktion — die vorgeschlagene Funktion fehlt im Stamm</span>');
  });
  it("③ clé design AUS (signale AN) : la ligne d'hier, aucune classe neuve", () => {
    karte({ [M]: "an", [SG]: "an", [VR]: "an" });
    const h = stamm();
    expect(h).toContain('<span class="tb-fehler" data-warnung="funktion_fehlt"> · Regel ohne Funktion — die vorgeschlagene Funktion fehlt im Stamm</span>');
    expect(h).not.toMatch(/tb-signal-(notiz|warnung)/);
  });
  // Lot Signale (bus n1ik) : une PROPOSITION dont la tâche manque au Stamm → note grise ; une ligne POSÉE dont la tâche
  // est archivée → rouge ; aufgabe null dans la table → « ohne feste Aufgabe », aucune note.
  it("⑤ proposition sans tâche au Stamm : note grise « Aufgabe nicht im Stamm — ohne feste Aufgabe » ; posée et archivée : rouge ; null : rien", () => {
    karte({ [M]: "an", [SG]: "an", [DS]: "an", [VR]: "an" });
    D.speicher = demoSpeicherErstellen({ heute: HEUTE });
    const st = D.speicher.stammLesen();
    const arch = { id: "t-banc-arch", funktion_id: "verwaltung", titel: "Alte Ablage", position: 99, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: true };
    S.stamm = { ...st, themen: [...(st.themen || []), arch], signale: [{ typ: "tausch_offen", funktion_id: "verwaltung", thema_id: arch.id, aktiv: true }] };
    const h = renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="stamm" />);
    const t = tabelle();
    const auf = t.filter((z) => z.warnung === "aufgabe_fehlt" && !z.gesetzt);
    expect(auf.map((z) => z.typ)).toContain("ma_nicht_planbar");
    for (const z of auf) {
      const li = zeile(h, z.typ);
      expect(li, z.typ).toContain('<span class="tb-hinweis tb-signal-notiz" data-warnung="aufgabe_fehlt">Aufgabe nicht im Stamm — ohne feste Aufgabe</span>');
      expect(li, z.typ).not.toContain("tb-fehler");
    }
    expect(zeile(h, "tausch_offen")).toContain('<span class="tb-fehler tb-signal-warnung" data-warnung="aufgabe_archiviert">');
    const leer = zeile(h, "kontrolle_offen");
    expect(leer).toContain("Vorschlag: verwaltung · ohne feste Aufgabe");
    expect(leer).not.toMatch(/data-warnung=/);
  });
  it("⑤bis clé design AUS : la proposition sans tâche garde le span rouge d'hier", () => {
    karte({ [M]: "an", [SG]: "an", [VR]: "an" });
    const h = stamm();
    expect(zeile(h, "ma_nicht_planbar")).toMatch(/<span class="tb-fehler" data-warnung="aufgabe_fehlt"> · /);
    expect(h).not.toMatch(/tb-signal-(notiz|warnung)/);
  });
  it("④ la feuille : sous le texte, ligne propre, le code se coupe, tout sous la clé", () => {
    const css = TAGESBERICHT_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toContain(".tb-modul[data-design] .tb-stamm-zeile[data-signal]>:first-child{display:flex;flex-wrap:wrap;");
    expect(css).toMatch(/\.tb-modul\[data-design\] \.tb-stamm-zeile\[data-signal\] :is\(\.tb-signal-warnung,\.tb-signal-notiz\)\{flex:1 0 100%;[^}]*max-width:100%/);
    expect(css).toContain(".tb-modul[data-design] .tb-stamm-zeile[data-signal] code{overflow-wrap:break-word}");
    for (const r of css.split("}").filter((x) => /tb-signal-|\[data-signal\]/.test(x))) expect(r.trim().replace(/^@media[^{]*\{\s*/, ""), r).toMatch(/^\.tb-modul\[data-design\] /);
  });
});

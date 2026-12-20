// ============================================================
//  TAGESBERICHT · M9 schrift2 (26.11.2026, demande de la GF : « tu pouvais mettre ça plutôt sur chaque Kasten »).
//  Clé tagesbericht:design. « Schrift » et « Größe » quittent le dessus du jour (vue Tag) pour la barre d'outils de
//  CHAQUE Kasten (carte d'Aufgabe), à droite, en variante compacte ; Team › Lesen garde le contrôle d'hier (aucun éditeur).
//   ① présence : une paire par Kasten en saisie, à droite de la barre (hors du role=toolbar), rien au-dessus du jour ;
//      le title et la description discrète disent que le réglage vaut partout ; aucune paire en lecture (nurLesen) ;
//   ② un seul réglage : le changer dans le 2e Kasten l'applique à TOUS les Kästen, au conteneur, et à Team › Lesen ;
//   ③ clé AUS (absente, « aus », sans le module) : aucune rangée, aucune paire — SchreibFeld sans werkzeugEnde rend
//      la barre d'hier à l'octet ;
//   ④ la feuille : la rangée passe à la ligne au téléphone, cibles ≥ 44 px (--tap), tout sous .tb-modul[data-design].
//  Mutants (rouges) : la paire retirée de ThemaKarte (①) ; la paire dans CHAQUE champ (①) ; la garde `design` retirée (③).
//  Aucune personne réelle : la démo de la maison.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";


const D = vi.hoisted(() => ({ speicher: null, wahlen: [], gelesen: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => false }));
// le choix de la maison, réduit à ce que le banc lit : ses props (onChange compris), un bouton qui dit la valeur
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({
  default: (props) => { D.wahlen.push(props); return <button type="button" className="jw-knopf" data-wahl={props["data-wahl"]} data-wert={props.value}>{props.value}</button>; },
}));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";
import { demoSpeicherErstellen } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import SchreibFeld from "../components/SchreibFeld.jsx";

const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const AN = { [M]: "an", [DS]: "an" };
const AUS = { "sans clé design": { [M]: "an" }, "« aus »": { [M]: "an", [DS]: "aus" }, "design sans le module": { [DS]: "an" } };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
function speicherStellen() {
  const m = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() });
}
function rendern(el) { D.speicher = demoSpeicherErstellen({ heute: HEUTE }); D.wahlen = []; return renderToStaticMarkup(el); }
const mein = () => rendern(<MeinTagesbericht heute={HEUTE} ansicht="tag" />);
const lesen = () => rendern(<TagesberichteTeam heute={HEUTE} start="lesen" />);
const zahl = (h, re) => (h.match(re) || []).length;
// M8 design3, 2e passe (audit n° 8) : sous la clé design, les Aufgaben se replient au bureau (la 1re ouverte) — une tâche
// repliée n'a pas de Kasten ; on compte les Kästen OUVERTS, et une repliée ne porte aucune paire.
const KASTEN = /<article class="tb-thema"[ >]/g;
const ZU = /<article class="tb-thema tb-thema--zu"/g;
const PAAR = /class="tb-schriftwahl tb-schriftwahl--kompakt"/g;
/** Les morceaux « rangée » : la barre (role=toolbar) PUIS la paire, dans la même rangée. */
const zeilen = (h) => h.split('<div class="tb-werkzeug-zeile">').slice(1);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); speicherStellen(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karte(undefined); });

describe("M9 schrift2 · « Schrift » et « Größe » dans chaque Kasten", () => {
  it("① une paire par Kasten, à droite de la barre (hors du role=toolbar), rien au-dessus du jour", () => {
    karte(AN);
    const h = mein();
    const kaesten = zahl(h, KASTEN);
    expect(kaesten).toBeGreaterThanOrEqual(1);
    expect(zahl(h, ZU)).toBeGreaterThanOrEqual(1);
    expect(zahl(h, PAAR)).toBe(kaesten);
    expect(zahl(h, /class="tb-werkzeug-zeile"/g)).toBe(kaesten);
    expect(h).not.toMatch(/class="tb-schriftwahl" role="group"/);
    for (const z of zeilen(h)) {
      expect(z.startsWith('<div class="tb-werkzeugleiste" role="toolbar"')).toBe(true);
      const leiste = z.slice(0, z.indexOf("</div>") + 6);
      expect(leiste, "la barre ne porte aucun choix").not.toContain("data-wahl");
      expect(z.indexOf("tb-schriftwahl--kompakt")).toBeGreaterThan(z.indexOf("</div>"));
    }
    expect(h).toContain('title="Gilt für alle Aufgaben und das Lesen"');
    expect(h).toMatch(/<span class="tb-schriftwahl-alle" id="[^"]+">Gilt für alle Aufgaben und das Lesen<\/span>/);
    expect(h).toMatch(/data-ort="kasten"/);
  });
  it("① en lecture (Team › Lesen) : aucune paire de Kasten, le contrôle d'hier en tête", () => {
    karte(AN);
    const h = lesen();
    expect(zahl(h, PAAR)).toBe(0);
    expect(h).toMatch(/class="tb-schriftwahl" role="group" aria-label="Schrift und Größe"/);
  });
  it("② un seul réglage : le choix fait dans le 2e Kasten vaut pour tous les Kästen, le conteneur et la lecture", () => {
    karte(AN);
    mein();
    const schrift = D.wahlen.filter((w) => w["data-wahl"] === "schrift");
    const groesse = D.wahlen.filter((w) => w["data-wahl"] === "groesse");
    // design3 2e passe : un seul Kasten ouvert au rendu serveur (les autres repliés) ; le cas « 2e Kasten » se rejoue
    // dans Chromium (design3-browser ⑰ : on déplie la 2e tâche et on choisit dans SA paire)
    expect(schrift.length).toBeGreaterThanOrEqual(1);
    schrift.at(-1).onChange({ target: { value: "georgia" } });
    groesse.at(-1).onChange({ target: { value: "gross" } });
    const h = mein();
    const werte = D.wahlen.filter((w) => w["data-wahl"] === "schrift").map((w) => w.value);
    expect(new Set(werte)).toEqual(new Set(["georgia"]));
    expect(new Set(D.wahlen.filter((w) => w["data-wahl"] === "groesse").map((w) => w.value))).toEqual(new Set(["gross"]));
    expect(h).toMatch(/<div class="tb-modul"[^>]*data-schrift="georgia" data-schriftgroesse="gross"/);
    expect(zahl(h, /data-schrift="georgia" data-groesse="gross"/g)).toBe(zahl(h, PAAR));
    expect(lesen()).toMatch(/data-schrift="georgia" data-schriftgroesse="gross"/);
  });
  for (const [name, k] of Object.entries(AUS)) {
    it("③ clé AUS (" + name + ") : aucune rangée, aucune paire", () => {
      karte(k);
      const h = mein();
      expect(h).not.toContain("tb-werkzeug-zeile");
      expect(h).not.toContain("tb-schriftwahl");
      expect(D.wahlen.filter((w) => /schrift|groesse/.test(String(w["data-wahl"] || "")))).toEqual([]);
    });
  }
  it("③ SchreibFeld sans werkzeugEnde (ou null) : la barre d'hier, à l'octet", () => {
    const ohne = rendern(<SchreibFeld id="f1" value="Text" onChange={() => {}} />);
    expect(rendern(<SchreibFeld id="f1" value="Text" onChange={() => {}} werkzeugEnde={null} />)).toBe(ohne);
    expect(ohne).not.toContain("tb-werkzeug-zeile");
  });
  it("④ la feuille : la rangée passe à la ligne, la paire à droite, cibles ≥ 44 px, tout sous la clé", () => {
    const css = TAGESBERICHT_CSS;
    expect(css).toContain(".tb-modul[data-design] .tb-werkzeug-zeile{display:flex;flex-wrap:wrap;");
    expect(css).toMatch(/\.tb-modul\[data-design\] \.tb-werkzeug-zeile>\.tb-schriftwahl--kompakt\{[^}]*margin-inline-start:auto/);
    expect(css).toMatch(/\.tb-modul\[data-design\] \.tb-schriftwahl--kompakt \.jw-knopf\{min-height:var\(--tap\)/);
    // au téléphone : la barre elle-même passe à la ligne (rien de coupé), puis la paire descend sous elle
    expect(css).toMatch(/@media\(max-width:640px\)\{\s*\.tb-modul\[data-design\] \.tb-werkzeugleiste\{flex-wrap:wrap;overflow-x:visible\}\s*\.tb-modul\[data-design\] \.tb-werkzeug-zeile>\.tb-werkzeugleiste\{flex-basis:100%\}/);
    const regeln = css.replace(/\/\*[\s\S]*?\*\//g, "").split("}").filter((r) => /tb-werkzeug-zeile|tb-schriftwahl--kompakt|tb-schriftwahl-alle/.test(r));
    for (const r of regeln) expect(r.trim().replace(/^@media[^{]*\{\s*/, ""), r).toMatch(/^\.tb-modul\[data-design\] /);
  });
});

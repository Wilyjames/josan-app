// ============================================================
//  TAGESBERICHT · LOT « SCHRIFT » (26.11.2026) — police et taille du lecteur, rendu harmonieux des Berichte.
//  Demande de la propriétaire : « On doit pouvoir choisir la taille de la police et le style (par exemple Arial
//  usw)… les écritures actuelles (des Berichts passés) sont très moches et pas harmonieuses… corrige ».
//   ① le réglage : défaut sans stockage, écrit puis relu (localStorage, préfixe tagesbericht:), valeur inconnue
//     ignorée, stockage qui lève : le défaut, sans erreur ;
//   ② clé AN : le conteneur .tb-modul[data-design] porte data-schrift / data-schriftgroesse (Mein Tagesbericht, Team),
//     dont la feuille tire les deux variables CSS --tb-schrift et --tb-schriftgroesse ; le
//     contrôle « Schrift » / « Größe » dans la vue Tag et dans Team › Lesen ; un choix fait au contrôle s'écrit et
//     le conteneur le relit ;
//   ③ le texte repris d'Excel : puces et numéros TAPÉS lus comme des listes au rendu (le texte ne change pas) ;
//   ④ la feuille : chaque règle neuve sous .tb-modul[data-design], la pile et la taille lues dans les variables,
//     aucune police chargée de l'extérieur ;
//   ⑤ clé AUS (absente, « aus », sans le module) : aucune variable, aucune classe, même avec un réglage stocké.
//  Aucune personne réelle : la démo de la maison.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, wahlen: [] }));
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
import { SCHRIFTEN, GROESSEN, SCHRIFT_KEY, GROESSE_KEY, schriftLesen, schriftSchreiben, schriftAttribute } from "../schrift.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TextAnzeige from "../components/TextAnzeige.jsx";

const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const AN = { [M]: "an", [DS]: "an" };
const AUS = { "sans clé design": { [M]: "an" }, "« aus »": { [M]: "an", [DS]: "aus" }, "design sans le module": { [DS]: "an" } };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const stapel = (k) => SCHRIFTEN.find((s) => s.key === k).stapel;
const groesse = (k) => GROESSEN.find((g) => g.key === k).wert;

/** Un localStorage de banc (Map) ; `kaputt` : chaque accès lève, comme un navigateur aux données bloquées. */
function speicherStellen({ kaputt = false } = {}) {
  const m = new Map();
  const fehler = () => { throw new Error("SecurityError"); };
  vi.stubGlobal("localStorage", kaputt
    ? { getItem: fehler, setItem: fehler, removeItem: fehler, clear: fehler }
    : { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() });
  return m;
}
function rendern(el) { D.speicher = demoSpeicherErstellen({ heute: HEUTE }); D.wahlen = []; return renderToStaticMarkup(el); }
const mein = (p = {}) => rendern(<MeinTagesbericht heute={HEUTE} ansicht="tag" {...p} />);
const team = (start = "lesen") => rendern(<TagesberichteTeam heute={HEUTE} start={start} />);
/** La balise ouvrante du conteneur .tb-modul[data-design]. */
const modulTag = (h) => { const m = h.match(/<div class="tb-modul"[^>]*data-design="ja"[^>]*>/); return m ? m[0] : ""; };
const html = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
/** La variable posée : le conteneur porte l'attribut, et la feuille en tire la variable (pile ou taille). */
const traegt = (tag, art, gr) => {
  expect(tag).toContain(`data-schrift="${art}" data-schriftgroesse="${gr}"`);
  expect(TAGESBERICHT_CSS).toContain(`.tb-modul[data-design][data-schrift=${art}]{--tb-schrift:${stapel(art)}}`);
  expect(TAGESBERICHT_CSS).toContain(`.tb-modul[data-design][data-schriftgroesse=${gr}]{--tb-schriftgroesse:${groesse(gr)}}`);
};

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); speicherStellen(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karte(undefined); });

describe("① le réglage, par personne et par appareil (localStorage, sous try/catch)", () => {
  it("six polices système, quatre tailles ; défaut Standard (system-ui) et Normal (16 px, la base d'hier)", () => {
    expect(SCHRIFTEN.map((s) => s.name)).toEqual(["Standard", "Arial", "Verdana", "Calibri", "Georgia", "Times New Roman"]);
    expect(GROESSEN.map((g) => g.name)).toEqual(["Klein", "Normal", "Groß", "Sehr groß"]);
    expect(stapel("system")).toMatch(/^system-ui,.*'Segoe UI'/);
    expect(stapel("calibri")).toMatch(/Calibri,Carlito/);
    expect(groesse("normal")).toBe("max(1rem,var(--fs-md))");
    expect(schriftLesen()).toEqual({ art: "system", groesse: "normal" });
    expect(SCHRIFT_KEY).toBe("tagesbericht:schrift");
    expect(GROESSE_KEY).toBe("tagesbericht:schriftgroesse");
  });

  it("écrit puis relu ; une valeur inconnue est ignorée ; une valeur stockée inconnue rend le défaut", () => {
    const m = speicherStellen();
    expect(schriftSchreiben({ art: "georgia", groesse: "klein" })).toBe(true);
    expect(m.get("tagesbericht:schrift")).toBe("georgia");
    expect(m.get("tagesbericht:schriftgroesse")).toBe("klein");
    expect(schriftLesen()).toEqual({ art: "georgia", groesse: "klein" });
    expect(schriftSchreiben({ art: "comic" })).toBe(false);
    expect(schriftLesen().art).toBe("georgia");
    m.set("tagesbericht:schriftgroesse", "riesig");
    expect(schriftLesen()).toEqual({ art: "georgia", groesse: "normal" });
    expect(schriftAttribute({ art: "arial", groesse: "gross" })).toEqual({ "data-schrift": "arial", "data-schriftgroesse": "gross" });
    expect(schriftAttribute({ art: "x", groesse: "y" })).toEqual({ "data-schrift": "system", "data-schriftgroesse": "normal" });
  });

  it("sans stockage, ou un stockage qui lève : le défaut, sans erreur", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(schriftLesen()).toEqual({ art: "system", groesse: "normal" });
    expect(schriftSchreiben({ art: "arial" })).toBe(false);
    speicherStellen({ kaputt: true });
    expect(schriftLesen()).toEqual({ art: "system", groesse: "normal" });
    expect(() => schriftSchreiben({ art: "arial" })).not.toThrow();
    karte(AN);
    expect(() => mein()).not.toThrow();
    traegt(modulTag(mein()), "system", "normal");
  });
});

describe("② clé AN : les variables sur le conteneur, le contrôle, le choix relu", () => {
  it("Mein Tagesbericht (vue Tag) : --tb-schrift et --tb-schriftgroesse sur .tb-modul[data-design] ; le contrôle en allemand", () => {
    karte(AN);
    const h = mein();
    traegt(modulTag(h), "system", "normal");
    expect(TAGESBERICHT_CSS).toContain(`.tb-modul[data-design]{--tb-schrift:${stapel("system")};--tb-schriftgroesse:${groesse("normal")}}`);
    expect(h).toMatch(/class="tb-schriftwahl" role="group" aria-label="Schrift und Größe"/);
    expect(h).toContain(">Schrift</span>");
    expect(h).toContain(">Größe</span>");
    const [s, g] = D.wahlen;
    expect(s["data-wahl"]).toBe("schrift");
    expect(g["data-wahl"]).toBe("groesse");
  });

  it("le réglage stocké est relu : Arial Groß, Georgia Klein", () => {
    karte(AN);
    schriftSchreiben({ art: "arial", groesse: "gross" });
    traegt(modulTag(mein()), "arial", "gross");
    schriftSchreiben({ art: "georgia", groesse: "klein" });
    traegt(modulTag(mein()), "georgia", "klein");
  });

  it("un choix fait au contrôle s'écrit dans le navigateur, et le conteneur le relit au rendu suivant", () => {
    karte(AN);
    mein();
    const [s, g] = D.wahlen;
    s.onChange({ target: { value: "times" } });
    g.onChange({ target: { value: "sehrgross" } });
    expect(globalThis.localStorage.getItem("tagesbericht:schrift")).toBe("times");
    expect(globalThis.localStorage.getItem("tagesbericht:schriftgroesse")).toBe("sehrgross");
    const h = mein();
    traegt(modulTag(h), "times", "sehrgross");
    expect(h).toMatch(/data-schrift="times" data-groesse="sehrgross"/);
  });

  it("Team (Lesen et Kalender) : le même réglage pour la personne qui lit, sur le conteneur ; le contrôle en tête de Lesen", () => {
    karte(AN);
    schriftSchreiben({ art: "verdana", groesse: "gross" });
    for (const start of ["lesen", "kalender"]) {
      const tag = modulTag(team(start));
      expect(tag, start).toContain('data-anker="tagesbericht.team"');
      traegt(tag, "verdana", "gross");
    }
    expect(team("lesen")).toContain('class="tb-schriftwahl"');
  });
});

describe("③ le texte repris d'Excel : puces et numéros tapés, au rendu seulement", () => {
  const EXCEL = "Telefonate:\n• Kunde A angerufen\n•Kunde B  zurückgerufen\n* Angebot geschickt\n1)Rechnung geprüft\n2) Ablage";
  it("clé AN : une vraie liste (– et 1.), alignée comme celles de la barre ; le texte stocké est intact", () => {
    karte(AN);
    const vorher = EXCEL;
    const h = renderToStaticMarkup(<TextAnzeige text={EXCEL} />);
    expect(EXCEL).toBe(vorher);
    expect(h).toContain("<p>Telefonate:</p>");
    expect(h).toContain('<ul class="tb-schreib-liste" data-getippt="ja" data-fortsetzung="ja"><li>Kunde A angerufen</li><li>Kunde B  zurückgerufen</li><li>Angebot geschickt</li></ul>');
    expect(h).toContain('<ol class="tb-schreib-liste" data-getippt="ja" data-fortsetzung="ja"><li value="1">Rechnung geprüft</li><li value="2">Ablage</li></ol>');
  });
  it("ce qui n'est pas une puce reste une ligne : « 1.5 Std », « -5 € », « 2024 »", () => {
    karte(AN);
    const h = renderToStaticMarkup(<TextAnzeige text={"1.5 Std Pause\n-5 € Rabatt\n2024 abgeschlossen"} />);
    expect(h).toBe('<div class="tb-schreib-anzeige"><p>1.5 Std Pause<br/>-5 € Rabatt<br/>2024 abgeschlossen</p></div>');
  });
  it("Checkliste : la case et le texte sans espace tapé entre eux (l'écart est celui de la feuille)", () => {
    karte(AN);
    const h = renderToStaticMarkup(<TextAnzeige text={"[ ] offen\n[x] fertig"} />);
    expect(h).toContain('aria-label="offen">☐</span>offen</li>');
  });
});

describe("④ la feuille : sous la clé, lue dans les variables, rien de l'extérieur", () => {
  const regeln = TAGESBERICHT_CSS.split("\n").filter((z) => /--tb-schrift|tb-schriftwahl|data-fortsetzung/.test(z));
  it("chaque règle neuve vit sous .tb-modul[data-design]", () => {
    expect(regeln.length).toBeGreaterThan(5);
    for (const z of regeln) {
      if (z.startsWith("/*") || z.startsWith("   ")) continue;
      const sel = z.startsWith("@media") ? z.slice(z.indexOf("{") + 1) : z;
      for (const teil of sel.slice(0, sel.indexOf("{")).split(/,(?![^(]*\))/)) expect(teil.trim(), z).toMatch(/^\.tb-modul\[data-design\](\[data-schrift(groesse)?=[a-z]+\])?( |$)/);
    }
  });
  it("saisie et lecture : la même pile et la même taille ; interligne 1,5 ; titres et libellés d'Aufgabe dans la pile", () => {
    expect(TAGESBERICHT_CSS).toContain(".tb-modul[data-design] :is(.tb-schreib-text,.tb-schreib-anzeige){font-family:var(--tb-schrift);font-size:var(--tb-schriftgroesse);line-height:1.5");
    expect(TAGESBERICHT_CSS).toMatch(/\.tb-modul\[data-design\] \.tb-thema-kopf\{font-family:var\(--tb-schrift\);font-size:var\(--tb-schriftgroesse\)/);
    expect(TAGESBERICHT_CSS).toMatch(/\.tb-modul\[data-design\] \.tb-thema \.tb-feld-label\{font-family:var\(--tb-schrift\)/);
    expect(TAGESBERICHT_CSS).toMatch(/\.tb-modul\[data-design\] \.tb-thema \.tb-thema-vorschau\{font-family:var\(--tb-schrift\)/);
    expect(TAGESBERICHT_CSS).toContain(".tb-modul[data-design] .tb-schreib-anzeige :is(p,li){white-space:pre-line}");
  });
  it("aucune police de l'extérieur (ni @import, ni @font-face, ni url())", () => {
    expect(TAGESBERICHT_CSS).not.toMatch(/@import|@font-face|fonts\.googleapis|url\(/);
    for (const s of SCHRIFTEN) expect(s.stapel).not.toMatch(/url\(|https?:/);
  });
});

describe("⑤ clé AUS : aucune variable, aucune classe — même avec un réglage stocké", () => {
  for (const [name, k] of Object.entries(AUS)) {
    it(name, () => {
      karte(k);
      schriftSchreiben({ art: "arial", groesse: "gross" });
      for (const h of [mein(), mein({ datum: "2026-11-24" }), team("lesen"), team("kalender"), renderToStaticMarkup(<TextAnzeige text={"• eins\n• zwei"} />)]) {
        expect(h).not.toContain("--tb-schrift");
        expect(h).not.toMatch(/data-schrift(groesse)?=/);
        expect(h).not.toContain("tb-schriftwahl");
        expect(h).not.toContain("data-getippt");
      }
      expect(renderToStaticMarkup(<TextAnzeige text={"• eins\n• zwei"} />)).toBe('<div class="tb-schreib-anzeige"><p>• eins<br/>• zwei</p></div>');
    });
  }
});

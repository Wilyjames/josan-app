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
  D.gelesen = [];
  const fehler = () => { throw new Error("SecurityError"); };
  vi.stubGlobal("localStorage", kaputt
    ? { getItem: fehler, setItem: fehler, removeItem: fehler, clear: fehler }
    : { getItem: (k) => { D.gelesen.push(k); return m.has(k) ? m.get(k) : null; }, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() });
  return m;
}
/** Les lectures du réglage Schrift depuis le dernier remise à zéro (l'espion de la réserve R1). */
const schriftLesungen = () => D.gelesen.filter((k) => /^tagesbericht:schrift/.test(k));
/** La première paire Schrift / Größe rendue (M9 schrift2 : celle du premier Kasten ; d'autres JosanWahl précèdent). */
const wahlPaar = () => [D.wahlen.find((w) => w["data-wahl"] === "schrift"), D.wahlen.find((w) => w["data-wahl"] === "groesse")];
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
    // M9 schrift2 : le contrôle vit dans la barre d'outils de chaque Kasten (variante compacte), plus au-dessus du jour
    expect(h).toMatch(/class="tb-schriftwahl tb-schriftwahl--kompakt" role="group" aria-label="Schrift und Größe"/);
    expect(h).not.toMatch(/class="tb-schriftwahl" role="group"/);
    expect(h).toContain(">Schrift</span>");
    expect(h).toContain(">Größe</span>");
    const [s, g] = wahlPaar();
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
    const [s, g] = wahlPaar();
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

describe("③ le texte repris d'Excel : listes tapées au rendu seulement, jamais inventées (R2 du k97p)", () => {
  const an = (text) => { karte(AN); return renderToStaticMarkup(<TextAnzeige text={text} />); };
  const roh = (inner) => `<div class="tb-schreib-anzeige">${inner}</div>`;
  it("au moins deux lignes « • » suivies d'une espace : une liste à puces •, alignée comme celles de la barre", () => {
    const h = an("Telefonate:\n• Kunde A angerufen\n• Kunde B  zurückgerufen\n• **Angebot** geschickt");
    expect(h).toBe(roh('<p>Telefonate:</p><ul class="tb-schreib-liste" data-getippt="punkt" data-fortsetzung="ja"><li>Kunde A angerufen</li><li>Kunde B  zurückgerufen</li><li><strong>Angebot</strong> geschickt</li></ul>'));
  });
  it("au moins deux lignes « - » ou « 1. » (retrait de plus de trois espaces, que la barre ne lit pas) : une liste", () => {
    expect(an("Offen:\n    - Rechnung prüfen\n    - Ablage")).toBe(roh('<p>Offen:</p><ul class="tb-schreib-liste" data-getippt="ja" data-fortsetzung="ja"><li>Rechnung prüfen</li><li>Ablage</li></ul>'));
    expect(an("Offen:\n    3. Rechnung\n    4. Ablage")).toBe(roh('<p>Offen:</p><ol class="tb-schreib-liste" data-getippt="ja" data-fortsetzung="ja"><li value="3">Rechnung</li><li value="4">Ablage</li></ol>'));
  });
  // les cas du relecteur (VERDICT k97p Schrift, contrôle 3 et R2) : du texte, tel quel, toujours
  const BLEIBT = {
    "« 2.OG fertig » seul": "2.OG fertig",
    "« 3.Oktober Termin » seul": "3.Oktober Termin",
    "« 1.FC Köln » seul": "1.FC Köln",
    "« 2.OG » / « 3.OG » (sans espace)": "2.OG fertig\n3.OG offen",
    "« 1)Text » garde sa parenthèse": "1)Rechnung geprüft\n2)Ablage",
    "« 1) Text » garde sa parenthèse": "1) Rechnung\n2) Ablage",
    "« *Preise netto » garde son astérisque": "Angebot verschickt\n*Preise netto",
    "« * a » / « * b » gardent leurs astérisques": "* Angebot\n* Rechnung",
    "« → siehe oben » garde sa flèche": "Rückruf\n→ siehe oben",
    "« → a » / « → b » gardent leurs flèches": "→ Angebot\n→ Rechnung",
    "« • » une seule fois": "Telefonate:\n• Kunde A angerufen",
    "« •Text » sans espace": "•Kunde A\n•Kunde B",
    "« -Text » sans espace": "Notiz\n-Kunde A\n-Kunde B",
    "« 1.5 Std », « -5 € », « 2024 »": "1.5 Std Pause\n-5 € Rabatt\n2024 abgeschlossen",
    "« 1.234,56 € », « 12.30 Uhr », « 24.11.2026 »": "1.234,56 €\n12.30 Uhr\n24.11.2026",
    "« Wand - Decke », « A – B »": "Wand - Decke\nA – B",
  };
  for (const [name, text] of Object.entries(BLEIBT)) {
    it(name + " : reste du texte, ligne pour ligne, aucun signe perdu ni changé", () => {
      const h = an(text);
      expect(h).not.toMatch(/<(ul|ol|li)\b/);
      expect(h).toBe(roh(`<p>${text.split("\n").map((z) => z.replace(/&/g, "&amp;")).join("<br/>")}</p>`));
    });
  }
  it("Checkliste : la case et le texte sans espace tapé entre eux (l'écart est celui de la feuille)", () => {
    expect(an("[ ] offen\n[x] fertig")).toContain('aria-label="offen">☐</span>offen</li>');
  });
});

describe("④ la feuille : sous la clé, lue dans les variables, rien de l'extérieur", () => {
  /** Les règles d'un morceau de feuille (commentaires ôtés, @media dépliés) → [{ sel, body }]. */
  const regelnVon = (css) => {
    const out = [];
    const lesen = (t) => {
      let i = 0;
      while (i < t.length) {
        const a = t.indexOf("{", i);
        if (a < 0) break;
        let d = 1, j = a + 1;
        while (j < t.length && d) { if (t[j] === "{") d++; else if (t[j] === "}") d--; j++; }
        const sel = t.slice(i, a).trim(), body = t.slice(a + 1, j - 1);
        if (sel.startsWith("@")) lesen(body); else out.push({ sel, body });
        i = j;
      }
    };
    lesen(css.replace(/\/\*[\s\S]*?\*\//g, ""));
    return out;
  };
  const SCOPE = /^\.tb-modul\[data-design\](\[data-schrift(groesse)?=[a-z]+\])?( |$)/;
  const teile = (sel) => sel.split(/,(?![^(]*\))/).map((x) => x.trim());
  it("TOUTE règle du §31 vit sous .tb-modul[data-design] (sélecteur par sélecteur, @media compris)", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 31 ·"), b = TAGESBERICHT_CSS.indexOf("/* — 14 ·");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    const regeln = regelnVon(TAGESBERICHT_CSS.slice(a, b));
    expect(regeln.length).toBeGreaterThan(25);
    for (const r of regeln) for (const t of teile(r.sel)) expect(t, r.sel).toMatch(SCOPE);
  });
  it("hors du §31 aussi : toute règle qui lit les variables ou vise les classes du lot est sous la clé", () => {
    const regeln = regelnVon(TAGESBERICHT_CSS).filter((r) => /--tb-schrift/.test(r.body) || /tb-schriftwahl|data-fortsetzung|data-getippt|data-schrift/.test(r.sel));
    expect(regeln.length).toBeGreaterThan(20);
    for (const r of regeln) for (const t of teile(r.sel)) expect(t, r.sel).toMatch(SCOPE);
  });
  it("TÉMOIN · le détecteur voit une règle déscopée, dans un @media aussi", () => {
    const fautes = (css) => regelnVon(css).flatMap((r) => teile(r.sel)).filter((t) => !SCOPE.test(t));
    expect(fautes("ul.tb-schreib-liste{list-style-type:\"–\"}")).toEqual(["ul.tb-schreib-liste"]);
    expect(fautes("@media(pointer:coarse){.tb-schreib-text{font-size:1rem}}")).toEqual([".tb-schreib-text"]);
    expect(fautes(".tb-modul[data-design] .a,.b{color:var(--x)}")).toEqual([".b"]);
    expect(fautes(".tb-modul[data-design][data-schrift=arial]{--tb-schrift:Arial}")).toEqual([]);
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
      D.gelesen = [];
      for (const h of [mein(), mein({ datum: "2026-11-24" }), team("lesen"), team("kalender"), renderToStaticMarkup(<TextAnzeige text={"• eins\n• zwei"} />)]) {
        expect(h).not.toContain("--tb-schrift");
        expect(h).not.toMatch(/data-schrift(groesse)?=/);
        expect(h).not.toContain("tb-schriftwahl");
        expect(h).not.toContain("data-getippt");
      }
      expect(renderToStaticMarkup(<TextAnzeige text={"• eins\n• zwei"} />)).toBe('<div class="tb-schreib-anzeige"><p>• eins<br/>• zwei</p></div>');
      // R1 du k97p : clé AUS, le navigateur n'est JAMAIS lu pour le réglage Schrift (l'espion compte les lectures)
      expect(schriftLesungen()).toEqual([]);
    });
  }
  it("TÉMOIN de l'espion : clé AN, les mêmes écrans lisent bien le réglage", () => {
    karte(AN);
    D.gelesen = [];
    mein(); team("lesen");
    expect(schriftLesungen().length).toBeGreaterThan(0);
  });
});

// ⑥ ------------------------------------------------------------------------------------------------
//  N1 du k97p : le texte stocké est celui qui est TAPÉ. La saisie (SchreibFeld, clé AN) remonte à onChange la chaîne
//  telle quelle — puces tapées, espaces multiples, retraits, astérisques, flèches : rien n'est réécrit pour l'affichage.
describe("⑥ la saisie remonte le texte tapé, octet pour octet (clé AN)", async () => {
  vi.resetModules();
  const { miniReact, rendern, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: SchreibFeld } = await import("../components/SchreibFeld.jsx");
  const { schalterLeserSetzen: setzen } = await import("../../../lib/schalterKarte.js");
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  let aenderungen;
  function Buehne({ start = "" }) {
    const [v, setV] = R.useState(start);
    return <SchreibFeld id="f1" value={v} onChange={(t) => { aenderungen.push(t); setV(t); }} />;
  }
  beforeEach(() => { zuruecksetzen(); aenderungen = []; setzen(() => AN); });
  const EXCEL = "Telefonate:\n• Kunde A  angerufen\n•Kunde B\n   * Spam\n→ siehe oben\n1)Rechnung\n2.OG fertig\t(Tab)";
  it("frappe : onChange reçoit la chaîne exacte, et le champ la garde", async () => {
    const e = <Buehne />;
    let b = await rendern(e, R);
    const feld = alle(b, (n) => n.type === "textarea")[0];
    feld.props.onChange({ target: { value: EXCEL, selectionStart: EXCEL.length, selectionEnd: EXCEL.length } });
    b = await rendern(e, R, 1);
    expect(aenderungen.at(-1)).toBe(EXCEL);
    expect(alle(b, (n) => n.type === "textarea")[0].props.value).toBe(EXCEL);
  });
});

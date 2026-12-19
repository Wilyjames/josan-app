// QUELLEN · AUDIT-FACTICE (19.12.2026, après l'incident Planspiel p4/p5/p6) — « aucune donnée factice atteignable en prod
// sans garde ». Rapport : docs/plan-1217/AUDIT-FACTICE.md (branche bus).
// Trace STATIQUE depuis l'entrée de l'app (src/main.jsx) : imports statiques, import() paresseux, new URL(…) des workers.
// Sur-approximation voulue (un import mort en prod — branche DEV — compte quand même). Les fichiers de PAIE ne sont NI lus NI
// suivis (règle absolue) : ce qui n'est atteignable QUE par eux n'est pas vu ici.
// Un module est FACTICE par son nom (demo, beispiel, fixture, mock, seedPalette, planspiel.gen…) ou par un marqueur de son
// en-tête (« DONNÉES INVENTÉES », FICTIF, « Testdaten », Beispieldaten, daten.json du Planspiel).
// Le REGISTRE ci-dessous classe chacun : SICHTBAR (montré en prod, déclaré), SCHLUESSEL (derrière une clé d'écran),
// DEMO (mode démo explicite josan_demo, bandeau), DEV (import.meta.env.DEV seul), MOTOR (moteur pur : aucune donnée, cite
// « Testdaten » comme source admise d'un prix fourni en entrée), KEIN_FAKE (outillage, aucune donnée inventée).
// ① un module factice NOUVEAU atteignable et non classé → ROUGE (le classer avec sa garde, ou ne pas le brancher) ;
// ② une entrée qui n'est plus atteignable → ROUGE (le registre ne fait que rétrécir) ;
// ③ chaque garde nommée est encore là, à l'octet de son motif.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const ROOT = process.cwd();
const PAIE = /(^|\/)lohn[^/]*$|lohnsaetze|^src\/modules\/lohn\/|AbwesenheitenView\.jsx$|^src\/lib\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$/i;
const NAME = /(demo|beispiel|fixture|mock|fake|dummy|sample|attrappe|testdaten|daten\.json|kriseWelt|uebungswelt|tutorial\/welt|seedPalette|planspiel\.gen)/i;
const MARK = /(DONN[ÉE]ES INVENT[ÉE]ES|TOUT INVENT[ÉE]|FICTIF|«\s*Testdaten\s*»|\(Testdaten\)|Beispieldaten|docs\/planspiel-1215\/daten\.json)/;
const IMPORT = /(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|import\s*["']([^"']+)["']|new URL\(\s*["']([^"']+)["']/g;

const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const da = (p) => { try { return fs.statSync(path.join(ROOT, p)).isFile(); } catch { return false; } };
function aufloesen(von, s) {
  if (!s.startsWith(".")) return null;
  const b = path.posix.normalize(path.posix.join(path.posix.dirname(von), s));
  for (const c of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, `${b}/index.js`, `${b}/index.jsx`]) if (da(c)) return c;
  return null;
}
/** { erreichbar:Set, factice:[], von: Map<datei, importeurs[]> } depuis `eingang`. */
export function spur(eingang = "src/main.jsx") {
  const erreichbar = new Set();
  const von = new Map();
  const factice = [];
  const st = [eingang];
  while (st.length) {
    const m = st.pop();
    if (erreichbar.has(m)) continue;
    erreichbar.add(m);
    if (PAIE.test(m) || !/\.(jsx?|mjs)$/.test(m)) continue;
    const src = lies(m);
    if (NAME.test(m) || MARK.test(src)) factice.push(m);
    for (const x of src.matchAll(IMPORT)) {
      const t = aufloesen(m, x[1] || x[2] || x[3] || x[4]);
      if (!t) continue;
      (von.get(t) || von.set(t, []).get(t)).push(m);
      if (!erreichbar.has(t)) st.push(t);
    }
  }
  return { erreichbar, factice: factice.sort(), von };
}

const W = (datei, muster) => ({ datei, muster });
const APP_DEMO = W("src/legacy/App.jsx", 'sessionStorage.getItem("josan_demo")==="1"');
const APP_SAAT = W("src/legacy/App.jsx", "if(!(demoOn||(account&&account.__devDemo))||data)return;");
const DEV = (d) => W(d, "import.meta.env.DEV");
const COPIE_V2 = W("src/modules/v2/anschluss/schalter.js", "if (!an() || typeof echt !== \"function\") return { daten: kopie(), echt: false, grund: null };");

/** Le registre : datei → { klasse, wachen:[{ datei, muster }], warum }. */
export const REGISTRE = Object.freeze({
  // ---- SICHTBAR : montrés en prod aujourd'hui (rapport §VISIBLE) — à sortir d'ici quand la zone propriétaire les corrige
  "src/modules/planspiel1215/host/planspiel.gen.js": { klasse: "SICHTBAR", wachen: [W("src/modules/planspiel1215/host/PlanspielTor.jsx", 'import("./planspiel.gen.js")'), W("src/modules/planspiel1215/host/schalter.js", 'PLANSPIEL_SCHALTER = "concept:planspiel_1215"')], warum: "la ville du Planspiel (daten.json), concept:planspiel_1215 AN en prod — zone PLANSPIEL" },
  "src/modules/projektierung/beispiel.js": { klasse: "SICHTBAR", wachen: [W("src/modules/projektierung/components/ProjektierungBereich.jsx", '`${istBeispiel(dossier) ? `${tt("Beispiel")} · ` : ""}')], warum: "plans d'exemple choisis par l'utilisateur, étiquetés « Beispiel », aucune écriture" },
  // ---- SCHLUESSEL : copies V2 inventées, montrées seulement si une clé d'écran V2 est AN (et v2_echte_daten absente/AUS ou lecture tombée)
  "src/modules/v2/ansicht/kriseWelt.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2, W("src/modules/v2/ansicht/V2Krise.jsx", "if (!v2KriseAn()) return null;")], warum: "monde FICTIF Krise/Vergleich" },
  "src/modules/v2/ansicht/krise.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2, W("src/modules/v2/ansicht/V2Krise.jsx", "if (!v2KriseAn()) return null;")], warum: "écran Krise sur la copie" },
  "src/modules/v2/ansicht/krise/uebung.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2], warum: "exercice chiffré (Testdaten)" },
  "src/modules/v2/ansicht/ergebnis/beispiel.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2], warum: "copie de l'Ergebniskontrolle (concept:v2_ecran_ergebnis_1218)" },
  "src/modules/v2/ansicht/zwilling/kriseFinition.js": { klasse: "SCHLUESSEL", wachen: [W("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", "if (!v2SzenarienAn()) return null;")], warum: "Szenarien (Testdaten)" },
  "src/modules/v2/ansicht/zwilling/kriseFinition.jsx": { klasse: "SCHLUESSEL", wachen: [W("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", "if (!v2SzenarienAn()) return null;")], warum: "Szenarien (Testdaten)" },
  "src/modules/v2/ansicht/zwilling/modell.js": { klasse: "SCHLUESSEL", wachen: [W("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", "if (!v2ModiAn()) return null;")], warum: "4 modes (Testdaten)" },
  "src/modules/v2/ansicht/zwilling/zielUebung.js": { klasse: "SCHLUESSEL", wachen: [W("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", "if (!v2SzenarienAn()) return null;")], warum: "mandat d'exercice (Testdaten)" },
  // ---- DEMO : mode démo explicite (josan_demo, bandeau « demoact »), harnais DEV
  "src/lib/demoData.js": { klasse: "DEMO", wachen: [APP_DEMO, APP_SAAT], warum: "monde démo" },
  "src/lib/demoSchichtenDev.js": { klasse: "DEMO", wachen: [APP_SAAT], warum: "par demoData" },
  "src/lib/demoWeltOktober.js": { klasse: "DEMO", wachen: [APP_DEMO], warum: "semis démo" },
  "src/lib/demoWeltRest.js": { klasse: "DEMO", wachen: [APP_DEMO], warum: "semis démo" },
  "src/lib/demo/saatSitzung.js": { klasse: "DEMO", wachen: [APP_DEMO], warum: "semis démo" },
  ...Object.fromEntries(["altSchirme", "auditMappe", "datencenter", "datencenterVorschlaege", "dokumente", "erfahrung", "hostMagazine", "kontrolle", "palette", "qualitaet", "schichtDetail", "smart", "unterkunftPruefung", "zwillingKette"]
    .map((n) => [`src/lib/demo/${n}.demodata.js`, { klasse: "DEMO", wachen: [APP_DEMO], warum: "semis démo (paresseux)" }])),
  "src/lib/demo/paletteUnterschriften.demoData.js": { klasse: "DEMO", wachen: [APP_DEMO], warum: "par palette.demodata" },
  "src/modules/antraege/demoSonstige.js": { klasse: "DEMO", wachen: [APP_SAAT], warum: "par demoData / seedeDemo*" },
  "src/modules/tagesbericht/demo.js": { klasse: "DEMO", wachen: [W("src/modules/tagesbericht/repository.js", "return !!DEMO || harnischOhneNetz();")], warum: "demoAktiv()" },
  "src/modules/tagesbericht/auftragDemo.js": { klasse: "DEMO", wachen: [W("src/modules/tagesbericht/repository.js", "return !!DEMO || harnischOhneNetz();")], warum: "demoAktiv()" },
  "src/modules/tagesbericht/vorratDemo.js": { klasse: "DEMO", wachen: [W("src/modules/tagesbericht/repository.js", "return !!DEMO || harnischOhneNetz();")], warum: "demoAktiv()" },
  "src/lib/tutorial/welt.js": { klasse: "DEMO", wachen: [APP_DEMO], warum: "le tutoriel entre dans josan_demo" },
  "src/modules/tutorial/TutorialHost.jsx": { klasse: "DEMO", wachen: [APP_DEMO], warum: "tutoriel (Beispieldaten = monde démo)" },
  "src/modules/tutorial/TutorialStart.jsx": { klasse: "DEMO", wachen: [APP_DEMO], warum: "tutoriel" },
  "src/modules/zwillingRegler/leitstand/uebungswelt.js": { klasse: "DEMO", wachen: [APP_DEMO], warum: "Übungswelt du tutoriel" },
  "src/modules/zwillingRegler/leitstand/simulator.js": { klasse: "DEMO", wachen: [W("src/modules/zwillingRegler/leitstand/simulator.js", "Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen.")], warum: "mode training seulement, étiqueté, jamais übernehmbar" },
  // ---- DEV : morts en prod (import.meta.env.DEV)
  "src/lib/demo/kommWelt.js": { klasse: "DEV", wachen: [DEV("src/lib/demo/kommWelt.js")], warum: "?welt=komm en DEV" },
  "src/lib/demoWeltNetz.js": { klasse: "DEV", wachen: [DEV("src/lib/demoWeltNetz.js")], warum: "harnais DEV" },
  "src/modules/ma-design/seedPalette.js": { klasse: "DEV", wachen: [DEV("src/modules/ma-design/seedPalette.js")], warum: "monde palette DEV" },
  "src/modules/maDesign2/seedPalette.chat.js": { klasse: "DEV", wachen: [DEV("src/modules/ma-design/seedPalette.js")], warum: "fragment palette" },
  "src/modules/maDesign2/seedPalette.plan.js": { klasse: "DEV", wachen: [DEV("src/modules/ma-design/seedPalette.js")], warum: "fragment palette" },
  "src/modules/maTeamB1/seedPalette.maTeamB1.js": { klasse: "DEV", wachen: [DEV("src/modules/ma-design/seedPalette.js")], warum: "fragment palette" },
  "src/modules/maTeamB2/seedPalette.maTeamB2.js": { klasse: "DEV", wachen: [W("src/modules/maTeamB2/useMaGruppe.js", 'if (palette && import.meta.env.DEV) return import("./seedPalette.maTeamB2.js")')], warum: "fragment palette" },
  "src/modules/maTabbarB2/demoDaten.js": { klasse: "DEV", wachen: [DEV("src/modules/ma-design/seedPalette.js")], warum: "par seedPalette.maTeamB2" },
  // ---- MOTOR : moteurs purs, aucune donnée ; « Testdaten » = source admise d'un prix FOURNI en entrée
  "src/modules/v2/personal/fragen.js": { klasse: "MOTOR", wachen: [], warum: "renfort fictif sur une COPIE passée en entrée" },
  "src/modules/v2/resilienz/kosten.js": { klasse: "MOTOR", wachen: [], warum: "lit la source citée d'un prix" },
  "src/modules/v2/resilienz/modell.js": { klasse: "MOTOR", wachen: [], warum: "idem" },
  "src/modules/v2/szenario/krise.js": { klasse: "MOTOR", wachen: [], warum: "moteur de la crise, aucune donnée" },
  "src/modules/v2/ziel/kosten.js": { klasse: "MOTOR", wachen: [], warum: "idem" },
  // ---- KEIN_FAKE : outillage du master (photo du RÉEL, sortie d'usine), aucune donnée inventée
  "src/modules/demo/global.js": { klasse: "KEIN_FAKE", wachen: [], warum: "démo globale = photo du réel ; « Betrieb mit Testdaten » est un libellé de journal" },
  "src/modules/demo/neuerSpeicher.js": { klasse: "KEIN_FAKE", wachen: [], warum: "outillage" },
  "src/modules/demo/werksResetSicher.js": { klasse: "KEIN_FAKE", wachen: [], warum: "outillage" },
});

const S = spur();

describe("AUDIT-FACTICE · ① ② le registre = les modules factices atteignables depuis src/main.jsx", () => {
  it("aucun module factice NOUVEAU atteignable sans être classé (avec sa garde)", () => {
    const neu = S.factice.filter((d) => !REGISTRE[d]);
    expect(neu, `chemin factice atteignable sans garde déclarée — classe-le dans REGISTRE (ou ne le branche pas) :\n${neu.map((d) => `  ${d}  ← ${(S.von.get(d) || []).slice(0, 3).join(", ")}`).join("\n")}`).toEqual([]);
  });
  it("le registre ne fait que rétrécir : chaque entrée est encore atteignable et encore factice", () => {
    expect(Object.keys(REGISTRE).filter((d) => !S.factice.includes(d))).toEqual([]);
  });
  it("la trace part bien de l'app (témoins : App, Planspiel, V2) et ne lit aucun fichier de paie", () => {
    for (const d of ["src/legacy/App.jsx", "src/modules/planspiel1215/host/PlanspielTor.jsx", "src/modules/v2/anschluss/schalter.js"]) expect(S.erreichbar.has(d)).toBe(true);
    expect(S.factice.some((d) => PAIE.test(d))).toBe(false);
  });
});

describe("AUDIT-FACTICE · ③ chaque garde nommée est encore là", () => {
  for (const [d, e] of Object.entries(REGISTRE)) {
    for (const w of e.wachen) {
      it(`${e.klasse} · ${d} — garde ${w.datei}`, () => { expect(lies(w.datei).includes(w.muster)).toBe(true); });
    }
  }
  it("SICHTBAR : planspiel.gen.js n'est importé QUE paresseusement, par PlanspielTor.jsx", () => {
    const g = "src/modules/planspiel1215/host/planspiel.gen.js";
    expect([...new Set(S.von.get(g))]).toEqual(["src/modules/planspiel1215/host/PlanspielTor.jsx"]);
    expect(lies("src/modules/planspiel1215/host/PlanspielTor.jsx")).not.toMatch(/^\s*import[^(]*["']\.\/planspiel\.gen\.js["']/m);
  });
  it("SCHLUESSEL : les copies V2 inventées ne sont importées que sous src/modules/v2/", () => {
    for (const [d, e] of Object.entries(REGISTRE)) {
      if (e.klasse !== "SCHLUESSEL") continue;
      const hors = (S.von.get(d) || []).filter((i) => !i.startsWith("src/modules/v2/"));
      expect(hors, d).toEqual([]);
    }
  });
});

describe("AUDIT-FACTICE · témoin : le banc voit un nouveau chemin factice", () => {
  it("un module « …Beispiel… » ajouté à la trace est signalé non classé", () => {
    const faux = [...S.factice, "src/modules/neu/datenBeispiel.js"].filter((d) => !REGISTRE[d]);
    expect(faux).toEqual(["src/modules/neu/datenBeispiel.js"]);
    expect(NAME.test("src/modules/neu/datenBeispiel.js")).toBe(true);
    expect(MARK.test("// DONNÉES INVENTÉES")).toBe(true);
  });
});

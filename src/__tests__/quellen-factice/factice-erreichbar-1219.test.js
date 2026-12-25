// QUELLEN · AUDIT-FACTICE (19.12.2026, après l'incident Planspiel p4/p5/p6) — « aucune donnée factice atteignable en prod
// sans garde ». Rapport : docs/plan-1217/AUDIT-FACTICE.md (branche bus).
// Trace STATIQUE depuis l'entrée de l'app (src/main.jsx) : imports statiques, import() paresseux, new URL(…) des workers.
// Sur-approximation voulue (un import mort en prod — branche DEV — compte quand même). Les fichiers de PAIE ne sont NI lus NI
// suivis (règle absolue) : ce qui n'est atteignable QUE par eux n'est pas vu ici.
// Un module est FACTICE par son nom (demo, beispiel, fixture, mock, seedPalette, planspiel.gen…) ou par un marqueur de son
// en-tête (« DONNÉES INVENTÉES », FICTIF, « Testdaten », Beispieldaten, daten.json du Planspiel).
// Le REGISTRE ci-dessous classe chacun : SICHTBAR (montré en prod, déclaré), SICHTBAR_AKZEPTIERT (visible, accepté par COORD
// le 19.12 : étiqueté « Beispiel », lecture seule), SCHLUESSEL (derrière une clé d'écran),
// DEMO (mode démo explicite josan_demo, bandeau), DEV (import.meta.env.DEV seul), MOTOR (moteur pur : aucune donnée, cite
// « Testdaten » comme source admise d'un prix fourni en entrée), KEIN_FAKE (outillage, aucune donnée inventée).
// ① un module factice NOUVEAU atteignable et non classé → ROUGE (le classer avec sa garde, ou ne pas le brancher) ;
// ② une entrée qui n'est plus atteignable → ROUGE (le registre ne fait que rétrécir) ;
// ③ chaque garde nommée est encore là, à l'octet de son motif.
import fs from "node:fs";   // garde de paie retirée (C2-GARDES-RETRAIT-2, 21.12)
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { BEISPIELE, BEISPIEL_NUMMER, beispielModell, istBeispiel } from "../../modules/projektierung/beispiel.js";
import { datenWahl } from "../../modules/v2/anschluss/schalter.js";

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

const W = (datei, muster) => ({ datei, muster });   // muster : une chaîne, ou une liste (l'une suffit : prod OU essai, renommage déclaré)
const trifft = (w) => { const t = lies(w.datei); return (Array.isArray(w.muster) ? w.muster : [w.muster]).some((m) => t.includes(m)); };
const APP_DEMO = W("src/legacy/App.jsx", 'sessionStorage.getItem("josan_demo")==="1"');
const APP_SAAT = W("src/legacy/App.jsx", "if(!(demoOn||(account&&account.__devDemo))||data)return;");
const DEV = (d) => W(d, "import.meta.env.DEV");
// V2Krise : prod 0cfa530676 « v2KriseAn() » ; essai 636e18005b « v2SichtbarFuerIch(V2_ECRAN_KRISE) » (même clé concept:v2_ecran_krise_1217, + profil)
const KRISE_TOR = W("src/modules/v2/ansicht/V2Krise.jsx", ["if (!v2KriseAn()) return null;", "if (!v2SichtbarFuerIch(V2_ECRAN_KRISE)) return null;"]);
const COPIE_V2 = W("src/modules/v2/anschluss/schalter.js", "if (!an() || typeof echt !== \"function\") return an() ? { daten: null, echt: false, grund: \"Echte Daten nicht gelesen\" } : { daten: kopie(), echt: false, grund: null };");   // I160b : clé AN sans lecteur → null, jamais la copie

const PLAN_1222 = W("src/modules/planspiel1215/host/plan1222/konzept.js",   // dc07cd481b7 (24.12) : la clé se lit dans konzept.js, tor.js la réexporte
  "return an(PLAN_KONZEPT_SCHALTER) === true;");

/** Le registre : datei → { klasse, wachen:[{ datei, muster }], warum }. */
export const REGISTRE = Object.freeze({
  // ---- SICHTBAR : montrés en prod aujourd'hui (rapport §VISIBLE) — à sortir d'ici quand la zone propriétaire les corrige
  "src/modules/planspiel1215/host/planspiel.gen.js": { klasse: "SICHTBAR", wachen: [W("src/modules/planspiel1215/host/PlanspielTor.jsx", 'import("./planspiel.gen.js")'), W("src/modules/planspiel1215/host/schalter.js", 'PLANSPIEL_SCHALTER = "concept:planspiel_1215"')], warum: "la ville du Planspiel (daten.json), concept:planspiel_1215 AN en prod — zone PLANSPIEL" },
  "src/modules/projektierung/beispiel.js": { klasse: "SICHTBAR_AKZEPTIERT", wachen: [W("src/modules/projektierung/components/ProjektierungBereich.jsx", '`${istBeispiel(dossier) ? `${tt("Beispiel")} · ` : ""}')], warum: "plans d'exemple choisis par l'utilisateur, étiquetés « Beispiel », aucune écriture" },
  // ---- SCHLUESSEL : copies V2 inventées, montrées seulement si une clé d'écran V2 est AN (et v2_echte_daten absente/AUS ou lecture tombée)
  "src/modules/v2/ansicht/kriseWelt.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2, KRISE_TOR], warum: "monde FICTIF Krise/Vergleich" },
  "src/modules/v2/ansicht/krise.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2, KRISE_TOR], warum: "écran Krise sur la copie" },
  "src/modules/v2/ansicht/krise/uebung.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2], warum: "exercice chiffré (Testdaten)" },
  "src/modules/v2/ansicht/ergebnis/beispiel.js": { klasse: "SCHLUESSEL", wachen: [COPIE_V2], warum: "copie de l'Ergebniskontrolle (concept:v2_ecran_ergebnis_1218)" },
  // essai 636e18005b (absents de la prod 0cfa530676) : sous V2Krise ET leur propre clé ; echte_daten AN → « nicht gelesen », jamais la copie
  "src/modules/v2/ansicht/fristen/fristenBild.js": { klasse: "SCHLUESSEL", wachen: [KRISE_TOR, W("src/modules/v2/ansicht/fristen/fristenHost.jsx", "if (el == null || !fristenAn()) return el;"), W("src/modules/v2/ansicht/fristen/V2Fristen.jsx", "(echt ? null : fristenBild(planId))")], warum: "Fristen und Fragilität sur kriseWelt (concept:v2_fristen_fragil_1219, absente en prod)" },
  "src/modules/v2/ansicht/ressourcen/V2Nachweis.jsx": { klasse: "SCHLUESSEL", wachen: [KRISE_TOR, W("src/modules/v2/ansicht/ressourcen/nachweisHost.jsx", "if (!nachweisAn()) return el;"), W("src/modules/v2/ansicht/ressourcen/V2Nachweis.jsx", "(echt ? null : nachweisDerKopie())")], warum: "Machbarkeitsnachweis sur kriseWelt (concept:v2_ressourcen_1219, absente en prod)" },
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
  // PLAN 1222 (22.12, h93), derrière planspiel:plan_konzept_1222 : le mot seul, aucune donnée inventée
  "src/modules/planspiel1215/host/plan1222/heute/stand.js": { klasse: "KEIN_FAKE", wachen: [PLAN_1222], warum: "lit les signaux et les Abläufe du code ; docs/planspiel-1215/daten.json n'est cité que dans la note" },
  "src/modules/planspiel1215/host/plan1222/profile/module.js": { klasse: "KEIN_FAKE", wachen: [PLAN_1222], warum: "la liste des 73 modules ; « Beispieldaten » décrit le module maTabbarB2" },
  // S5 (24.12) : « Beispiele » = des PHRASES types du catalogue (questions et ordres de Wily), avec des jetons ⟦P1⟧ ⟦B1⟧ ⟦K1⟧ ; lu en entier le 25.12 : ni personne, ni
  // chantier, ni montant inventé, rien n'en est affiché comme une donnée. La garde : le contenu n'entre que comme modèle dans l'aufruf de l'IA (kiVertrag.js).
  "src/lib/ki/beispiele1224.js": { klasse: "KEIN_FAKE", wachen: [W("src/lib/ki/kiVertrag.js", "beispiele: Array.isArray(beispiele) && beispiele.length ? beispiele : [...KI_BEISPIELE]")], warum: "phrases types pour l'IA, aucune donnée" },
  "src/modules/planspielFassung/direkt/ablaufNamen.js": { klasse: "KEIN_FAKE", wachen: [], warum: "la table des noms de bureau des Abläufe ; « Demo laden: Beispieldaten anlegen » est le nom d'un Ablauf, aucune donnée" },
});

const S = spur();

describe("AUDIT-FACTICE · ① ② le registre = les modules factices atteignables depuis src/main.jsx", () => {
  it("aucun module factice NOUVEAU atteignable sans être classé (avec sa garde)", () => {
    const neu = S.factice.filter((d) => !REGISTRE[d]);
    expect(neu, `chemin factice atteignable sans garde déclarée — classe-le dans REGISTRE (ou ne le branche pas) :\n${neu.map((d) => `  ${d}  ← ${(S.von.get(d) || []).slice(0, 3).join(", ")}`).join("\n")}`).toEqual([]);
  });
  it("le registre ne fait que rétrécir : chaque entrée est encore atteignable et encore factice", () => {
    // une entrée dont le fichier n'existe pas (pas encore posé sur cette base : entrées de l'essai sur la prod) est ignorée ;
    // un fichier présent mais plus atteignable ou plus factice → rouge (l'entrée doit sortir).
    expect(Object.keys(REGISTRE).filter((d) => da(d) && !S.factice.includes(d))).toEqual([]);
  });
  it("la trace part bien de l'app (témoins : App, Planspiel, V2) et ne lit aucun fichier de paie", () => {
    for (const d of ["src/legacy/App.jsx", "src/modules/planspiel1215/host/PlanspielTor.jsx", "src/modules/v2/anschluss/schalter.js"]) expect(S.erreichbar.has(d)).toBe(true);
    expect(S.factice.some((d) => PAIE.test(d))).toBe(false);
  });
});

describe("AUDIT-FACTICE · ③ chaque garde nommée est encore là", () => {
  for (const [d, e] of Object.entries(REGISTRE)) {
    if (!da(d)) continue;
    for (const w of e.wachen) {
      it(`${e.klasse} · ${d} — garde ${w.datei}`, () => { expect(trifft(w)).toBe(true); });
    }
  }
  it("SICHTBAR : planspiel.gen.js n'est importé QUE paresseusement (import()), par des importeurs nommés et gardés par clé", () => {
    const g = "src/modules/planspiel1215/host/planspiel.gen.js";
    // PlanspielTor.jsx : l'onglet (concept:planspiel_1215). codeVorladen1219.js (essai, VITESSE 4) : préchargement du CODE seul,
    // sous perf:planspiel_vorladen_1219 (absente en prod) ET planspielAn() ET profil du bureau — aucun rendu, la ville reste dessinée par PlanspielTor.
    const ERLAUBT = {
      "src/modules/planspiel1215/host/PlanspielTor.jsx": 'if (!an() || (props && props.eingebettet)) return <Inner {...props} />;',
      "src/modules/planspiel1215/host/codeVorladen1219.js": "if (geplant || !an() || !spiel() || !BUERO_PROFILE.includes(profil())) return false;",
    };
    const imp = [...new Set(S.von.get(g))];
    expect(imp.filter((i) => !ERLAUBT[i]), "importeur de planspiel.gen.js non déclaré : DÉFAUT à signaler (COORD + PLANSPIEL)").toEqual([]);
    for (const i of imp) {
      const t = lies(i);
      expect(t, i).not.toMatch(/^\s*import[^(]*["']\.\/planspiel\.gen\.js["']/m);   // jamais un import statique
      expect(t, i).toMatch(/import\(\s*["']\.\/planspiel\.gen\.js["']\s*\)/);
      expect(t.includes(ERLAUBT[i]), `${i} : garde`).toBe(true);
    }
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
    const faux = [...S.factice.filter((d) => REGISTRE[d]), "src/modules/neu/datenBeispiel.js"].filter((d) => !REGISTRE[d]);
    expect(faux).toEqual(["src/modules/neu/datenBeispiel.js"]);
    expect(NAME.test("src/modules/neu/datenBeispiel.js")).toBe(true);
    expect(MARK.test("// DONNÉES INVENTÉES")).toBe(true);
  });
});

// ---- DÉCISIONS COORD 19.12 (docs/plan-1217/AUDIT-FACTICE.md §DÉCISIONS COORD)
describe("AUDIT-FACTICE · décision V2 (ACCEPTÉ) : projektierung/beispiel.js reste étiqueté et en lecture seule", () => {
  const PB = "src/modules/projektierung/components/ProjektierungBereich.jsx";
  it("chaque exemple est reconnu comme exemple (istBeispiel), numéro XX0-00-0000n — jamais un numéro réel", () => {
    expect(BEISPIELE.length).toBeGreaterThan(0);
    for (const b of BEISPIELE) {
      const m = beispielModell(b.id);
      expect(istBeispiel(m), b.id).toBe(true);
      expect(BEISPIEL_NUMMER.test(m.kopf.nummer), b.id).toBe(true);
      expect(istBeispiel({ modell: m }), b.id).toBe(true);   // un dossier créé à partir de l'exemple
    }
    expect(istBeispiel({ nummer: "DB1-23-45678" })).toBe(false);
  });
  it("le préfixe « Beispiel · » devant le numéro, aux deux lignes de l'en-tête", () => {
    const n = lies(PB).split("${istBeispiel(dossier) ? `${tt(\"Beispiel\")} · ` : \"\"}${dossier.nummer}").length - 1;
    expect(n).toBe(2);
  });
  it("istBeispiel bloque Wochenplan et Melden (lecture seule)", () => {
    const t = lies(PB);
    for (const m of [
      "if (!dossier || istBeispiel(dossier) || !akteur) return;",
      "const darfMelden = Boolean(updateWeek) && Boolean(dossier) && !istBeispiel(dossier) && Boolean(akteur);",
      "onWochenplan={updateWeek && !istBeispiel(dossier) ? wochenplanSchreiben : undefined} updateWeek={updateWeek && !istBeispiel(dossier) ? updateWeek : undefined}",
      "updateWeek: updateWeek && !istBeispiel(dossier) ? updateWeek : undefined",
      "nurLesen={gesperrt || istBeispiel(dossier)}",
    ]) expect(t.includes(m), m).toBe(true);
  });
});

describe("AUDIT-FACTICE · décision G2 : modi et szenarien restent absents/« aus » tant que leur lecture n'est pas réelle", () => {
  const KEYS = ["concept:v2_ecran_modi_1218", "concept:v2_ecran_szenarien_1218"];
  const V2Z = "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
  const echt = /datenWahl\(|EchtAnsicht|anschluss\/echt/.test(lies(V2Z));
  it("aujourd'hui : V2Modi / V2Szenarien n'ont AUCUNE lecture réelle (copie seule)", () => {
    expect(echt).toBe(false);
  });
  it("aucune migration ni source de l'app n'allume ces clés (tant que la lecture n'est pas réelle)", () => {
    const dateien = [];
    const lauf = (d) => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) { if (!/__tests__|__vorschau__|node_modules/.test(e.name)) lauf(p); }
      else if (/\.(sql|js|jsx|mjs|json)$/.test(e.name) && !PAIE.test(p) && !/\.test\./.test(e.name)) dateien.push(p);
    } };
    lauf("supabase"); lauf("src");
    const an = [];
    for (const d of dateien) {
      const t = lies(d);
      for (const k of KEYS) {
        const re = new RegExp(`["']${k}["']\\s*[:,]\\s*["']an["']|${k}["']?\\s*=>?\\s*["']an["']|'${k}'\\s*,\\s*'an'`);
        if (re.test(t)) an.push(`${d} : ${k}`);
      }
    }
    if (!echt) expect(an).toEqual([]);
  });
  it("témoin : le motif reconnaît un allumage", () => {
    const k = KEYS[0];
    const re = new RegExp(`["']${k}["']\\s*[:,]\\s*["']an["']`);
    expect(re.test(`{"${k}": "an"}`)).toBe(true);
    expect(re.test(`{"${k}": "aus"}`)).toBe(false);
  });
});

// ---- G1 (décision COORD 19.12, après HOTFIX7 4827b151a4) : PAS DE REPLI SOUS AN
describe("AUDIT-FACTICE · G1 : datenWahl ne rend JAMAIS la copie inventée quand echte_daten est AN", () => {
  const mitZaehler = () => { let n = 0; return { fiktiv: () => { n += 1; return { kopie: true }; }, n: () => n }; };
  it("AN, lecture réelle null → daten null (« nicht gelesen »), la copie n'est même pas construite", () => {
    const z = mitZaehler();
    const r = datenWahl({ fiktiv: z.fiktiv, echt: () => null, an: () => true });
    expect(r.daten).toBe(null);
    expect(r.echt).toBe(false);
    expect(r.grund).toMatch(/nicht gelesen/);
    expect(z.n()).toBe(0);
  });
  it("AN, lecture réelle qui lève → daten null, raison « nicht gelesen », copie jamais construite", () => {
    const z = mitZaehler();
    const r = datenWahl({ fiktiv: z.fiktiv, echt: () => { throw new Error("Probe"); }, an: () => true });
    expect(r.daten).toBe(null);
    expect(r.grund).toMatch(/nicht gelesen/);
    expect(z.n()).toBe(0);
  });
  it("AN, lecture réelle rendue → les données réelles, echt true", () => {
    const d = { echt: 1 };
    expect(datenWahl({ fiktiv: () => ({ kopie: true }), echt: () => d, an: () => true })).toEqual({ daten: d, echt: true, grund: null });
  });
  it("AUS (témoin, inchangé) : la copie, lecteur réel jamais appelé", () => {
    let gelesen = 0;
    const r = datenWahl({ fiktiv: () => ({ kopie: true }), echt: () => { gelesen += 1; return {}; }, an: () => false });
    expect(r).toEqual({ daten: { kopie: true }, echt: false, grund: null });
    expect(gelesen).toBe(0);
  });
  it("aucun autre chemin de repli dans schalter.js : `kopie()` n'est appelé que sous clé AUS", () => {
    const t = lies("src/modules/v2/anschluss/schalter.js");
    const aufrufe = t.split("\n").filter((z) => /kopie\(\)/.test(z) && !/const kopie = /.test(z));
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0]).toMatch(/if \(!an\(\) \|\| typeof echt !== "function"\) return an\(\) \? \{ daten: null, [^}]*\} : \{ daten: kopie\(\)/);   // I160b : kopie() seulement si !an()
  });
});

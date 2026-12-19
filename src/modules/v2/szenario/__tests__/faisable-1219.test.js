// ============================================================
//  C2-FAISABLE (compte 2, lot 2) — le moteur de faisabilité globale vu de la demande : concept 7.1, 7.2, 7.5.
//  Monde FICTIF du ch. 09 (_welt09.js : sites A, B, C ; aucune personne réelle ; prix « Testdaten »).
//  Cas chiffrés : C (nuit 22:00–06:00, R + SI = 16 Std.) ; A et B protégés (32 Std.) se disputent S1 (seul SI admissible).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs, { statSync } from "node:fs";   // fs.readFileSync : espionnable (contre-épreuve PAIE)
import { join, resolve } from "node:path";
import { machbarkeitAnfrage, anfragePruefen, gewissheit, optionenUndPaare, ANTWORT, FALL, STANDARD, ANFRAGE_TEILE } from "../anfrage.js";
import * as tor from "../anfrageTor.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { schichtSegment } from "../../kern/index.js";
import { welt09, NACHT, OPTIONEN, person, Q } from "./_welt09.js";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12 06:55) : la liste complète, appliquée AVANT toute lecture
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const ohneC = () => { const w = welt09(); const C = w.engagements.find((e) => e.engagementId === "C"); w.engagements = w.engagements.filter((e) => e.engagementId !== "C"); return { w, C }; };
const P = { von: NACHT.von, bis: NACHT.bis };
const einfach = ({ quellen = Q, si = true } = {}) => ({
  engagements: [],
  personal: { ressourcen: [person("X", ["R"]), ...(si ? [person("Y", ["SI"])] : [])], zuteilungen: [], quellen },
});
const N = { engagementId: "N", baustelle: "N", segment: NACHT, posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }] };

describe("concept 7.1 · le calcul attendu", () => {
  it("la demande a six parties ; une demande sans période ni état de référence rend une réponse incomplète, sans calcul", () => {
    expect(ANFRAGE_TEILE).toEqual(["geschuetzt", "neu", "periode", "referenz", "regeln", "ziel"]);
    expect(anfragePruefen({ neu: [N] }).fehlt).toEqual(["referenz", "periode"]);
    const r = machbarkeitAnfrage({ neu: [N] });
    expect(r.antwort).toBe(ANTWORT.UNVOLLSTAENDIG);
    expect(r.plaene).toEqual([]);
    expect(r.gewissheit.stufe).toBe(1);
  });
  it("ch. 09 : des plans réalisables, chacun avec son domaine de validité ; le meilleur tient A, B et C (E-A + V-L, 410 Testdaten)", () => {
    const { w, C } = ohneC();
    const r = machbarkeitAnfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: P, optionen: OPTIONEN, regeln: { domaenen: ["fahrzeug", "betten"] } });
    expect(r.antwort).toBe(ANTWORT.PLAENE);
    expect(r.plaene[0].name).toBe("E-A + V-L");
    expect(r.plaene[0].kosten).toEqual({ betrag: 410, quelle: "Testdaten + Testdaten" });
    expect(r.plaene[0].abdeckung).toMatchObject({ minutenGefordert: 960, minutenBedingt: 960, bestandGefordert: 1920, bestandBereit: 960, bestandBedingt: 960 });
    expect(r.plaene.map((p) => p.name)).toEqual(["E-A + V-L", "E-B + V-L", "V-L", "V-L + Bett-C"]);
    expect(r.geltung.text).toBe("Gültig für 2026-12-14 bis 2026-12-15 (Fenster ±11 Std.), 3 Engagements, geprüft: personal, fahrzeug, betten.");
    for (const p of r.plaene) expect(p.geltung).toBe(r.geltung.text);
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
  });
  it("« mobilisable localement » reste distinct du verdict commun : C seul = bereit (personnel), avec la semaine = nicht_moeglich", () => {
    const { w, C } = ohneC();
    const r = machbarkeitAnfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: P, regeln: { domaenen: ["fahrzeug", "betten"] } });
    expect(r.lokal).toEqual([{ engagementId: "C", lokal: "bereit", gemeinsam: "nicht_moeglich", text: "Lokal einsetzbar: bereit · mit der ganzen Woche vereinbar: nicht möglich" }]);   // AUDIT-07 : le mot, pas le code
  });
  it("incompatibilité expliquée : aucun SI nulle part, aucune option → « unvereinbar », niveau 3, avec l'explication", () => {
    const r = machbarkeitAnfrage({ referenz: einfach({ si: false }), neu: [N], periode: P });
    expect(r.antwort).toBe(ANTWORT.UNVEREINBAR);
    expect(r.plaene).toEqual([]);
    expect(r.unvereinbar).not.toBeNull();
    expect(r.gewissheit).toMatchObject({ fall: FALL.UNVEREINBAR, stufe: 3, stufeText: "Geprüft" });
  });
});

describe("concept 7.2 · construction d'une solution (les neuf étapes)", () => {
  it("la trace contient les neuf étapes dans l'ordre du concept", () => {
    const { w, C } = ohneC();
    const r = machbarkeitAnfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: P, optionen: OPTIONEN, regeln: { domaenen: ["fahrzeug", "betten"] } });
    expect(r.schritte.map((s) => s.nr)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(r.schritte[0].ergebnis.fingerabdruck).toMatch(/^[0-9a-f]{16}$/);
    expect(r.schritte[2].ergebnis.bedarf).toEqual([{ engagementId: "C", posten: 2, pflicht: 2, funktionen: ["R", "SI"], teilbar: false, fahrzeug: true, bett: true, material: 0 }]);
    expect(r.schritte[3].ergebnis.geschuetzt).toEqual(["A", "B"]);
    expect(r.schritte[5].ergebnis.reihenfolge[0].alternativen).toBeLessThanOrEqual(r.schritte[5].ergebnis.reihenfolge.at(-1).alternativen);   // ⑥ les plus rares d'abord
    expect(r.schritte[6].ergebnis.domaenen).toEqual(["personal", "fahrzeug", "betten"]);
    expect(r.schritte[7].ergebnis.geprueft).toBe(1 + 4 + 6);                                         // ⑧ référence + 4 options + 6 paires
    expect(r.schritte[8].ergebnis.kleinsteAenderung).toEqual({ option: "E-A + V-L", kosten: { betrag: 410, quelle: "Testdaten + Testdaten" } });
  });
  it("② fenêtre élargie de 660 min : un voisin 8 Std. après la fin est lu et protégé ; un engagement deux jours plus tard ne l'est pas", () => {
    expect(STANDARD.fensterMinuten).toBe(660);
    const w = einfach();
    const morgen = schichtSegment("2026-12-15", "14:00", "22:00");
    const spaeter = schichtSegment("2026-12-17", "06:00", "14:00");
    w.engagements = [{ engagementId: "M", baustelle: "M", segment: { von: morgen.von, bis: morgen.bis }, posten: [{ funktion: "R", anzahl: 1, pflicht: true }] },
      { engagementId: "S", baustelle: "S", segment: { von: spaeter.von, bis: spaeter.bis }, posten: [{ funktion: "R", anzahl: 1, pflicht: true }] }];
    const r = machbarkeitAnfrage({ referenz: w, neu: [N], periode: P });
    expect(r.schritte[1].ergebnis.nachbarn).toEqual(["M"]);
    expect(r.schritte[1].ergebnis.ausserhalb).toEqual(["S"]);
    expect(r.schritte[3].ergebnis.geschuetzt).toEqual(["M"]);
    expect(r.geltung.engagements).toEqual(["M", "N"]);
  });
  it("② une nuit qui traverse un lundi reste une seule mission (dimanche 22:00 → lundi 06:00 : un engagement, 16 Std.)", () => {
    const s = schichtSegment("2026-12-13", "22:00", "06:00");
    const so = { ...N, segment: { von: s.von, bis: s.bis } };
    const r = machbarkeitAnfrage({ referenz: einfach(), neu: [so], periode: { von: s.von, bis: s.bis } });
    expect(r.alle[0].abdeckung.minutenGefordert).toBe(960);
    expect(r.alle[0].abdeckung.minutenBereit).toBe(960);
  });
  it("⑧ une violation ferme élimine le plan : retirer R-A rend A impossible → plan écarté, jamais proposé", () => {
    const { w, C } = ohneC();
    const r = machbarkeitAnfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: P, optionen: [{ id: "ohne R-A", ohneRessourcen: ["R-A"], plusFahrzeuge: OPTIONEN[2].plusFahrzeuge, kosten: { betrag: 0, quelle: "Testdaten" } }], regeln: { domaenen: ["fahrzeug", "betten"] } });
    expect(r.verworfen.map((x) => x.name)).toContain("ohne R-A");
    expect(r.plaene.map((p) => p.name)).not.toContain("ohne R-A");
  });
  it("⑧ paires d'options : 4 options → 4 + 6 variantes ; au-delà de 6 options, seulement les options seules", () => {
    expect(optionenUndPaare(OPTIONEN)).toHaveLength(10);
    expect(optionenUndPaare(Array.from({ length: 7 }, (_, i) => ({ id: `O${i}` })))).toHaveLength(7);
    expect(optionenUndPaare([{ id: "a", kosten: { betrag: 1 } }, { id: "b" }])[2].kosten).toBeNull();   // coût inconnu : jamais 0 inventé
  });
  it("les hypothèses ne consomment aucune ressource réelle : l'état de référence est inchangé après la demande", () => {
    const { w, C } = ohneC();
    const avant = JSON.stringify(w);
    machbarkeitAnfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: P, optionen: OPTIONEN });
    expect(JSON.stringify(w)).toBe(avant);
  });
});

describe("concept 7.5 · degré de certitude (cinq cas, trois niveaux, ce qui manque pour monter)", () => {
  it("prêt sur le périmètre contrôlé : niveau 3, prochaine vérification datée", () => {
    const r = machbarkeitAnfrage({ referenz: einfach(), neu: [N], periode: P });
    expect(r.gewissheit).toMatchObject({ fall: FALL.BEREIT, stufe: 3, fuerNaechsteStufe: [] });
    // AUDIT-07 (7.5) : les versions lues sont dites (sources lues + empreinte de l'état figé)
    expect(r.gewissheit.text).toMatch(/^Eine gemeinsame Lösung ist geprüft\. Alle Pflichtbestätigungen liegen vor\. Gelesene Stände: (.+, )?Stand [0-9a-f]+\. Nächste Prüfung: 2026-12-14\.$/);
    expect(r.gewissheit.text).toContain(`Stand ${r.schritte[0].ergebnis.fingerabdruck}`);
  });
  it("solution conditionnelle : niveau 2, la liste exacte des confirmations à obtenir", () => {
    const { w, C } = ohneC();
    const r = machbarkeitAnfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: P, optionen: OPTIONEN, regeln: { domaenen: ["fahrzeug", "betten"] } });
    expect(r.gewissheit).toMatchObject({ fall: FALL.BEDINGT, stufe: 2, stufeText: "Unter Bedingungen" });
    expect(r.gewissheit.fuerNaechsteStufe).toEqual(["Annahme E-A + V-L bestätigen", "A: Personal bis 2026-12-14 bestätigen", "C: Fahrzeug, Unterkunft bis 2026-12-14 bestätigen"]);
    expect(r.gewissheit.text).toMatch(/Annahmen verbrauchen keine echte Ressource\.$/);
  });
  it("recherche interrompue : borne de 1 nœud → niveau 1, jamais une fausse impossibilité", () => {
    const r = machbarkeitAnfrage({ referenz: einfach({ si: false }), neu: [N], periode: P, regeln: { grenzeKnoten: 1 } });
    expect(r.antwort).toBe(ANTWORT.UNVOLLSTAENDIG);
    expect(r.gewissheit).toMatchObject({ fall: FALL.ABGEBROCHEN, stufe: 1 });
    expect(r.gewissheit.text).toBe("Beste Variante, die in der vorgegebenen Rechenzeit gefunden wurde. Andere Möglichkeiten können existieren.");
  });
  it("sources insuffisantes : les véhicules demandés mais non lus → niveau 1, « Fahrzeuge lesen » pour monter", () => {
    const r = machbarkeitAnfrage({ referenz: einfach(), neu: [N], periode: P, regeln: { domaenen: ["fahrzeug"] } });
    expect(r.gewissheit).toMatchObject({ fall: FALL.QUELLEN, stufe: 1, fuerNaechsteStufe: ["Fahrzeuge lesen"] });
    expect(r.gewissheit.text).toBe("Es fehlen Fahrzeuge nicht gelesen. Kein vollständiges Verdikt.");
    expect(r.geltung.nichtGeprueft).toEqual(["Fahrzeuge nicht gelesen"]);
    expect(r.antwort).toBe(ANTWORT.UNVOLLSTAENDIG);
    expect(r.plaene.length).toBeGreaterThan(0);                                  // le meilleur plan trouvé reste montré, dit incomplet
  });
  it("une source obligatoire du personnel non lue : jamais « bereit », niveau 1", () => {
    const r = machbarkeitAnfrage({ referenz: einfach({ quellen: { ...Q, Qualifikationen: "nicht gelesen" } }), neu: [N], periode: P });
    expect(r.gewissheit.fall).toBe(FALL.QUELLEN);
    expect(r.gewissheit.stufe).toBe(1);
  });
  it("« optimal » seulement avec un objectif explicite et une recherche complète", () => {
    const ohne = machbarkeitAnfrage({ referenz: einfach(), neu: [N], periode: P });
    expect(ohne.gewissheit.optimal).toBe(false);
    expect(ohne.gewissheit.optimalText).toBe("Nicht als optimal bewiesen.");
    const mit = machbarkeitAnfrage({ referenz: einfach(), neu: [N], periode: P, ziel: "kosten" });
    expect(mit.gewissheit.optimal).toBe(true);
    const ab = gewissheit({ antwort: ANTWORT.PLAENE, abgebrochen: true, zielExplizit: true, bester: null });
    expect(ab.optimal).toBe(false);
  });
});

describe("clé concept:v2_faisable_1219 (AUS) — app identique à l'octet", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("AUS : chaque entrée rend null, rien n'est calculé", () => {
    schalterLeserSetzen(() => ({}));
    expect(tor.V2_FAISABLE_SCHALTER).toBe("concept:v2_faisable_1219");
    const fns = Object.entries(tor).filter(([k, f]) => typeof f === "function" && k !== "v2FaisableAn");
    expect(fns.length).toBe(3);
    for (const [, f] of fns) expect(f({ referenz: einfach(), neu: [N], periode: P })).toBeNull();
  });
  it("AN : la demande est calculée", () => {
    schalterLeserSetzen(() => ({ "concept:v2_faisable_1219": "an" }));
    expect(tor.anfrage({ referenz: einfach(), neu: [N], periode: P }).antwort).toBe(ANTWORT.PLAENE);
  });
  it("aucun fichier hors de v2/szenario n'importe anfrage.js ; anfrageTor.js (la porte) seulement par l'écran choix", () => {
    const src = resolve(__dirname, "../../../..");
    const treffer = [], tor = [];
    // I145b (décision COORDINATION 2) : la liste fermée de la PORTE ne compte que le code applicatif ; un fichier de TEST
    // (src/**/__tests__/** ou *.test.js / *.test.jsx) peut citer le chemin (table de lecteurs de c2-cles-2bis). anfrage.js reste interdit partout.
    const TEST_DATEI = (rel) => /(^|\/)__tests__\//.test(rel) || /\.test\.jsx?$/.test(rel);
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); const rel = `src/${p.slice(src.length + 1)}`; if (/^lohn/i.test(n) || PAIE_NAME.test(rel) || PAIE_NAME.test(`${rel}/`)) continue;   // PAIE : jamais ouvert
      if (statSync(p).isDirectory()) { if (n !== "node_modules") lauf(p); continue; }
      if (!/\.(jsx?|mjs)$/.test(n) || p.includes("/v2/szenario/")) continue; const s = fs.readFileSync(p, "utf8"); if (/szenario\/anfrage(\.js)?["']/.test(s)) treffer.push(p); if (/szenario\/anfrageTor(\.js)?["']/.test(s) && !TEST_DATEI(p.slice(src.length + 1))) tor.push(p.slice(src.length + 1)); } };
    const spion = vi.spyOn(fs, "readFileSync");   // PAIE : contre-épreuve — le parcours n'ouvre AUCUN fichier de paie
    let gelesen;
    try { lauf(src); gelesen = spion.mock.calls.map(([f]) => `src/${String(f).slice(src.length + 1)}`); } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/a/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/a/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
    expect(treffer).toEqual([]); expect(tor.sort()).toEqual(["modules/v2/ansicht/choix/Choix.jsx", "modules/v2/ansicht/choix/choixWelt.js"]);   // BESOIN choix-tor (option 1, décidée par C1) : la porte, et seulement par l'écran choix (sous sa propre clé AUS)
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});

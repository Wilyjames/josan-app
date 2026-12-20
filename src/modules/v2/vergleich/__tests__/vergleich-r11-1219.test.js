// ============================================================
//  C2-VERGLEICH (lot F2 = R11) — concept 17.3 « Comparaison » et 17.4 « À chaque différence » : la comparaison V1 ↔ V2 sur
//  la MÊME population, et le registre des différences. ① cas chiffrés (pur) ; ② semaine réelle inventée (_echtWelt.js) avec
//  la vraie réponse V1 (wochePruefen) ; ③ clé AUS = octet, pureté.
// ============================================================
import "../../../../__tests__/_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
// lib/woche.js (einsatzsteuerung/wochePruefen.js:23 → lib/zwilling/machbarkeit.js:75) : attrappe NOMMÉE — les 51 noms importés
// de lib/woche.js par ses appelants non-paie (git grep, exclusions de paie) ; le fichier n'est pas ouvert. Chaque nom lève à l'appel
// (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" comme texte et une liste vide comme itérable. Aucune valeur de paie.
vi.mock("../../../../lib/woche.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/woche.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["DOPPELFUNKTIONEN_STANDARD", "EINGEBAUTE_CODES", "FUNKTIONEN", "FUNKTIONS_KATALOG", "MAT_STATUS", "NICHT_DURCHGEFUEHRT", "UNVOLLSTAENDIG_TEXT", "aktiveBaustellenNamen", "allEinsaetze", "auslastungStufe", "bestaetigungsTorLesen", "blockDays", "blockHatEinsatz", "buildAbsences", "buildICSWecker", "computeWeek", "effektiveZelle", "eigeneFunktionPruefen", "einsaetzeImZeitraum", "emptyBlock", "fingerprint", "funktionAnzeige", "funktionsCode", "funktionsKuerzel", "funktionsLabel", "geplanteSchicht", "gleicherFingerprint", "hinweisFuer", "isAbsent", "markenNormalisieren", "nextShifts", "niemandVorOrt", "normFeld", "normZeit", "packWeek", "problemSchichten", "ruheVerstoesse", "sakraOf", "schichtenVonQuelleSetzen", "schnappschuss", "setBestaetigungsTor", "setDurchfuehrung", "setEigeneFunktionen", "unpackWeek", "weekAuslastung", "weekEinsaetze", "weekEinsaetzeSichtbar", "weekIndexForDate", "zeileUnvollstaendig", "zusatzNormalisieren", "zusatzZusammenfassen"].map((n) => [n, A(n)])); });
// src/lib/lohn.js (lib/zwilling/machbarkeit.js:78) : attrappe NOMMÉE — les 43 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohn.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohn.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LNW_BIS_2400", "LNW_ZUSCHLAEGE_WIE_PAIE", "LOHNART_GRUNDLOHN", "MINDEST_PFLICHT_AB", "PAUSENREGEL", "RENTABILITAET_WIE_PAIE", "ZUSCHLAG_DEF", "ZUSCHLAG_TYP", "deutscheFeiertage", "einsatzAnzeigeTotal", "feiertageFuerJahr", "geldLinie", "gueltigAbVon", "isSakraEinsatz", "isSakraFn", "istEinsatz", "istTagVersatz", "kategorienLohn", "konstatOffen", "lohnMonatSperrtKosten", "lohnSchalterAn", "lohnStamm", "lohnVoll", "lohnartFuerRegel", "lohnartKollisionen", "maByName", "mitFestenLohnarten", "mitUezTagesVorlauf", "naechsteFreieLohnart", "netMinutes", "normSd", "pauseMinFor", "rateFor", "regelGiltAm", "satzHerkunft", "setAusfallBezahltZuschlaege", "setPausenregel", "statusWirkung", "vmaRegelAm", "vmaTagesSatz", "zuschlaegeFuer", "zuschlagPflicht", "zuschlagRegelnAm"].map((n) => [n, A(n)])); });
// src/lib/lohnEinstellungenWirkung.js (src/lib/urlaubRegel.js:36) : attrappe NOMMÉE — les 1 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnEinstellungenWirkung.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnEinstellungenWirkung.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["lohnEinstellungWert"].map((n) => [n, A(n)])); });
// src/modules/lohn/nachweis.js (src/modules/verwaltung/logic.js:24) : attrappe NOMMÉE — les 7 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../lohn/nachweis.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/lohn/nachweis.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["KATEGORIE_VORRANG", "arbeitsTageVon", "einTagEineKategorie", "istLeserFuer", "kategorienAusDaten", "kategorienVerlauf", "vmaRegel"].map((n) => [n, A(n)])); });
// src/lib/lohnMineurs.js (src/lib/vertrag.js:1) : attrappe NOMMÉE — les 2 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnMineurs.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnMineurs.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LOHN_MINEURS", "lohnMineurAn"].map((n) => [n, A(n)])); });
// src/modules/statistik/lohnSichtbarkeit.js (src/modules/statistik/logic.js:29) : attrappe NOMMÉE — les 3 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../statistik/lohnSichtbarkeit.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/statistik/lohnSichtbarkeit.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["KLEINE_GRUPPE_HINWEIS", "LOHN_NICHT_SICHTBAR", "istKleineGruppe"].map((n) => [n, A(n)])); });
// src/lib/lohnarten.js (src/modules/statistik/logic.js:35) : attrappe NOMMÉE — les 2 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnarten.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnarten.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["ABZUG_LOHNARTEN", "VMA_LOHNART"].map((n) => [n, A(n)])); });
import { resolve, join, sep } from "node:path";
import { readFileSync } from "node:fs";   // readdirSync = __ohnePaie (RECETTE) plus bas, union avec OHNE_PAIE (I163k)
// I163k : la liste de paie (PAIE_NAME de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs, chemins relatifs à src/) + « lohn » sans casse.
const OHNE_PAIE = /(^|\/)lohn|(^|\/)lohnsaetze|^modules\/lohn\/|^lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
import { v1v2Vergleichen, MOTIVE, NICHT } from "../vergleich.js";
import { vergleichEcht } from "../echt.js";
import { V2_VERGLEICH_SCHALTER, v2VergleichAn } from "../schalter.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { lauf, echteVerdikte, _laufLeeren } from "../../anschluss/echt.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../anschluss/werkzeugTor.js";
import { wochePruefen } from "../../../einsatzsteuerung/wochePruefen.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
// R7 (n°66, wache 18:33Z : REFUSER, jamais FILTRER) : un parcours récursif descend dossier par dossier (readdir NON récursif) et teste le NOM de chaque entrée AVANT d'y entrer ; un dossier de paie n'est jamais listé. Même résultat qu'avant (chemins relatifs, dossiers compris), paie exclue par le nom.
const __ohnePaie = (d, o) => {
  const wurzel = d instanceof URL ? d.pathname : String(d);
  const ohne = (dir, e) => !__istPaie(__join(dir, typeof e === "string" ? e : e.name));
  if (!o || !o.recursive) return __readdir(d, o).filter((e) => ohne(wurzel, e));
  const aus = [];
  const gehe = (rel) => { for (const e of __readdir(__join(wurzel, rel), { withFileTypes: true })) { const r = rel ? __join(rel, e.name) : e.name; if (!ohne(wurzel, r)) continue; aus.push(r); if (e.isDirectory()) gehe(r); } };
  gehe("");
  return aus;
};
const readdirSync = __ohnePaie;

const H = "2026-12-16";
beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(null); });
afterAll(() => { _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(null); });

const v = (engagementId, zustand, domaenen = null) => ({ engagementId, zustand, tag: `Tag ${engagementId}`, baustelle: "Nord", ...(domaenen ? { domaenen } : {}) });
const V1 = (jeSchicht) => ({ gelesen: true, jeSchicht });
const VERS = { rechnungsId: "rechnung-abc", quellen: { plan: "gelesen", verfuegbarkeit: "nicht gelesen" } };

describe("concept 17.3 / 17.4 — ① la comparaison, cas chiffrés", () => {
  it("rien de lu → « nicht gemessen » avec la raison, jamais 0", () => {
    for (const [arg, grund] of [[{}, "V2-Verdikte nicht gelesen"], [{ v2: [v("a", "bereit")] }, "V1 (Machbarkeit) nicht gelesen"],
      [{ v2: [v("a", "bereit")], v1: { gelesen: false } }, "V1 (Machbarkeit) nicht gelesen"], [{ v2: [], v1: V1({}) }, "Keine Schicht in der gezeigten Woche"]]) {
      const r = v1v2Vergleichen(arg);
      expect(r).toMatchObject({ stand: NICHT, grund, summe: null, register: [], kriterium: { erfuellt: null, offen: null } });
      expect(r.text).toContain(NICHT);
    }
  });

  it("5 Schichten : 2 gleich, 1 V2 strenger (wichtig), 1 V2 milder (wichtig), 1 nicht vergleichbar ; même population", () => {
    const r = v1v2Vergleichen({
      v2: [v("a", "bereit"), v("b", "nicht_moeglich"), v("c", "zu_bestaetigen"), v("d", "nicht_moeglich"), v("e", "bereit")],
      v1: V1({ c: { status: "zu_bestaetigen", offen: 1 }, d: { status: "luecke", offen: 2 }, e: { status: "luecke", offen: 1 }, b: { status: "nicht_beurteilbar", offen: 1 } }),
      versionen: VERS,
    });
    // a : pas de poste ouvert V1 = bereit → gleich ; b : V1 nicht beurteilbar ; c, d : gleich ; e : V1 Lücke, V2 bereit
    expect(r.stand).toBe("gemessen");
    expect(r.population).toMatchObject({ v2Schichten: 5, v1Schichten: 4, nurV1: [], gleich: true });
    expect(r.summe).toMatchObject({ verglichen: 5, gleich: 3, abweichend: 2, v2Strenger: 0, v2Milder: 1, ohneVergleich: 1, nurV1: 0, wichtig: 1 });
    const e = r.register.find((x) => x.engagementId === "e");
    expect(e).toMatchObject({ aktuell: "V1 (Machbarkeit): Lücke · 1 offen", v2: "V2: bereit", richtung: "V2 milder", wichtig: true, motiv: null,
      motivText: "offen – vom Verantwortlichen einzuordnen", entscheidung: null, begruendung: null, schreibt: false });
    expect(e.versionen).toEqual({ rechnungsId: "rechnung-abc", quellen: VERS.quellen });
    expect(r.register.find((x) => x.engagementId === "b")).toMatchObject({ richtung: "nicht vergleichbar", motiv: "daten_fehlen", wichtig: false });
    expect(r.kriterium).toEqual({ text: "Alle wichtigen Abweichungen erklärt oder korrigiert", erfuellt: false, offen: 1 });
    expect(r.text).toBe("5 Schichten verglichen · 3 gleich · 2 abweichend (1 wichtig)");
  });

  it("population différente : une Schicht jugée par la V1 seulement → « nur V1 », motif anderer Umfang, wichtig", () => {
    const r = v1v2Vergleichen({ v2: [v("a", "bereit")], v1: V1({ z: { status: "luecke", offen: 1 } }), versionen: VERS });
    expect(r.population).toMatchObject({ nurV1: ["z"], gleich: false, text: "Nicht dieselbe Population: 1 Schicht(en) nur in der V1" });
    expect(r.register).toHaveLength(1);
    expect(r.register[0]).toMatchObject({ engagementId: "z", richtung: "nur V1", motiv: "umfang", motivText: "anderer Umfang", wichtig: true });
  });

  it("motifs proposés seulement quand ils sont certains : fehlende Daten, anderer Umfang ; sinon offen", () => {
    const r = v1v2Vergleichen({
      v2: [
        v("q", "zu_bestaetigen", { personal: "bereit", fahrzeug: "bereit" }),          // fachlich bereit, Quelle nicht gelesen
        v("f", "nicht_moeglich", { personal: "bereit", fahrzeug: "nicht_moeglich" }),   // Personal wie V1, Fahrzeug fehlt
        v("p", "nicht_moeglich", { personal: "nicht_moeglich" }),                       // V1 ohne offenen Posten
      ],
      v1: V1({ q: { status: "gedeckt", offen: 1 }, f: { status: "gedeckt", offen: 1 } }), versionen: VERS,
    });
    const m = Object.fromEntries(r.register.map((x) => [x.engagementId, x]));
    expect(m.q).toMatchObject({ richtung: "V2 strenger", wichtig: false, motiv: "daten_fehlen", motivVorgeschlagen: true });
    expect(m.f).toMatchObject({ richtung: "V2 strenger", wichtig: true, motiv: "umfang" });
    expect(m.f.hinweis).toContain("fahrzeug");
    expect(m.p).toMatchObject({ aktuell: "V1 (Machbarkeit): kein offener Posten", richtung: "V2 strenger", wichtig: true, motiv: null, motivVorgeschlagen: false });
    expect(r.summe.proMotiv).toEqual({ umfang: 1, daten_fehlen: 1, regel_falsch: 0, echter_konflikt: 0, loesung_verpasst: 0, erklaerung_ungenuegend: 0 });
    expect(r.summe.motivOffen).toBe(1);
    expect(MOTIVE).toHaveLength(6);
  });

  it("aucune différence importante → critère 17.3 erfüllt", () => {
    const r = v1v2Vergleichen({ v2: [v("a", "bereit"), v("b", "zu_bestaetigen")], v1: V1({ b: { status: "gedeckt", offen: 1 } }), versionen: VERS });
    expect(r.summe).toMatchObject({ abweichend: 1, wichtig: 0 });
    expect(r.kriterium.erfuellt).toBe(true);
  });
});

describe("concept 17.3 — ② semaine réelle inventée, vraie réponse V1", () => {
  it("sans l'outil V1 : « nicht gemessen » ; avec wochePruefen : même population, une ligne par Schicht V2", () => {
    const S = echtStand();
    expect(vergleichEcht(S, { heute: H })).toMatchObject({ stand: NICHT, grund: "V1 (Machbarkeit) nicht gelesen" });
    expect(vergleichEcht(null, { heute: H })).toMatchObject({ stand: NICHT });
    _laufLeeren();
    schalterLeserSetzen(() => ({ "hotfix:machbarkeit_paar_1215": "an" }));
    v2WerkzeugeSetzen({ wochePruefen });
    const vs = echteVerdikte(S, { heute: H });
    const r = vergleichEcht(S, { heute: H });
    expect(r.stand).toBe("gemessen");
    expect(r.population.gleich).toBe(true);
    expect(r.summe.verglichen).toBe(vs.length);
    expect(r.zeilen.map((z) => z.engagementId)).toEqual(vs.map((x) => x.engagementId));
    expect(r.summe.gleich + r.summe.abweichend).toBe(vs.length);
    for (const z of r.register) {
      expect(z.versionen.rechnungsId).toMatch(/^rechnung-/);
      expect(z.entscheidung).toBeNull();
    }
    // la ligne V1 du registre est celle que les écrans montrent déjà (anschluss v1Zeile)
    for (const z of r.zeilen) expect(z.v1).toBe(vs.find((x) => x.engagementId === z.engagementId).v1);
  });
});

describe("③ clé AUS = octet, pureté", () => {
  it("la clé : « an » seulement", () => {
    expect(v2VergleichAn()).toBe(false);
    for (const w of ["aus", "ja", "AN", true]) { schalterLeserSetzen(() => ({ [V2_VERGLEICH_SCHALTER]: w })); expect(v2VergleichAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_VERGLEICH_SCHALTER]: "an" }));
    expect(v2VergleichAn()).toBe(true);
  });
  it("hors v2/vergleich, seul l'écran Pilot l'importe (A31), derrière la clé : clé AUS, app identique à l'octet", () => {
    const src = resolve(__dirname, "../../../..");
    // C2-CODIERT-GETESTET (I77, 5d18f3889c ; repris par A7 compte 3) : + l'import nu (`import "…"`) et l'import dynamique (`import("…")`), que le motif d'hier laissait passer.
    const muster = /(?:from\s+|import\s*\(?\s*)["'][^"']*\/vergleich\/(vergleich|echt|index|schalter)(\.js)?["']|(?:from\s+|import\s*\(?\s*)["'][^"']*\/v2\/vergleich["']/;
    const treffer = readdirSync(src, { recursive: true }).map((f) => String(f).split(sep).join("/"))
      .filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.startsWith("modules/v2/vergleich/") && !f.includes("/__tests__/"))
      .filter((f) => !OHNE_PAIE.test(f))   // I163k : PAIE — le nom est testé AVANT la lecture ; aucun fichier de paie n'est ouvert
      .filter((f) => muster.test(readFileSync(join(src, f), "utf8")));
    // A31 (audit DOSSIER 17.3b) : pilotDaten.js appelle vergleichEcht ; V2Pilot.jsx ne l'appelle que si v2VergleichAn().
    // C2-PILOT-BRANCHE (F36) : + la carte Pilot (clés concept:v2_pilot_1218 ET concept:v2_vergleich_1219 AN, sinon rien n'est appelé). Union I142.
    expect(treffer.sort()).toEqual(["modules/v2/ansicht/pilot/V2Pilot.jsx", "modules/v2/ansicht/pilot/pilotDaten.js", "modules/v2/ansicht/pilotbranche/PilotBranche.jsx"]);
    const pilot = readFileSync(join(src, "modules/v2/ansicht/pilot/V2Pilot.jsx"), "utf8");
    expect(pilot).toContain("v2VergleichAn() ? <V2PilotEcht {...p} /> : <V2PilotKern {...p} />");
    expect(pilot.match(/pilotDaten\(/g)).toHaveLength(1);
  });
  it("lire la comparaison ne change pas le calcul partagé", () => {
    const S = echtStand();
    schalterLeserSetzen(() => ({ "hotfix:machbarkeit_paar_1215": "an" }));
    v2WerkzeugeSetzen({ wochePruefen });
    const vorher = JSON.stringify(lauf(S, { heute: H }).g);
    vergleichEcht(S, { heute: H });
    expect(JSON.stringify(lauf(S, { heute: H }).g)).toBe(vorher);
  });
  it("vergleich.js : seul le kern ; echt.js : ni paie, ni module métier, ni supabase", () => {
    expect(reinheit(resolve(__dirname, "..", "vergleich.js"), { erlaubtUnter: resolve(__dirname, "../..") }).verboten).toEqual([]);
    for (const f of ["vergleich.js", "echt.js", "schalter.js", "index.js"]) {
      const d = reinheit(resolve(__dirname, "..", f)).dateien;
      expect(d.filter((x) => /lohn|woche\.js$|vertretungQuelle|AbwesenheitenView|einsatzsteuerung|supabase/.test(x))).toEqual([]);
    }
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

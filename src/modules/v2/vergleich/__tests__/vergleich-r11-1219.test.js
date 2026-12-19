// ============================================================
//  C2-VERGLEICH (lot F2 = R11) — concept 17.3 « Comparaison » et 17.4 « À chaque différence » : la comparaison V1 ↔ V2 sur
//  la MÊME population, et le registre des différences. ① cas chiffrés (pur) ; ② semaine réelle inventée (_echtWelt.js) avec
//  la vraie réponse V1 (wochePruefen) ; ③ clé AUS = octet, pureté.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { resolve, join, sep } from "node:path";
import { readFileSync } from "node:fs";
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
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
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
    const muster = /from\s+["'][^"']*\/vergleich\/(vergleich|echt|index|schalter)(\.js)?["']|from\s+["'][^"']*\/v2\/vergleich["']/;
    const treffer = readdirSync(src, { recursive: true }).map((f) => String(f).split(sep).join("/"))
      .filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.startsWith("modules/v2/vergleich/") && !f.includes("/__tests__/"))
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
    expect(__readdir(__join(__paieWurzel, "src/components")).filter((n) => /lohn/i.test(n)).length).toBeGreaterThan(0);   // de vrais fichiers sont retirés
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});

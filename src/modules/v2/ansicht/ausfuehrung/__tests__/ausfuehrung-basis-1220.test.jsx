// ============================================================
//  LOT concept:v2_ausfuehrung_basis_1220 (20.12.2026, compte 3) — concept 13.1, l. 937 : « Les actes réels retrouvent
//  obligatoirement l'état présent avant toute exécution. »
//  ① pur : basisPruefen (même état / état changé / illisible), ausfuehrungsBezug (heure de Berlin, TT.MM.JJJJ) ;
//  ② clé AUS : référence = l'écran rendu clé du lot ABSENTE, dans le même processus ; les variantes « aus », « AUS », « », « AN »,
//     « true », une valeur illisible et un lecteur de clés qui lève lui sont identiques (arbre, texte, appels, 4 parcours). Rien n'est écrit ni importé de plus :
//     le TEXTE de V2Ausfuehrung.jsx est lu pour compter ses lignes marquées « basis1220 » (le lot n'ajoute QUE ces lignes, 0
//     retirée). Identité (toBe) des services et de l'ordre passé au geste ;
//  ③ clé AN : relecture avant Ja et avant Rückgängig ; état changé → rien fait ; lecture en échec → « nicht gelesen », rien fait ;
//     aucune écriture hors des gestes de l'exécuteur.
//  Données inventées pour le banc seulement. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER, AUSFUEHRUNG_BASIS_SCHALTER, ausfuehrungBasisAn } from "../schalter.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { basisPruefen, basisDienste, basisZeile, BASIS_HINWEIS, BASIS_NICHT_GELESEN } from "../basis1220.js";
import { ausfuehrungsBezug } from "../../../zeit/genau.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

const HIER = dirname(fileURLToPath(import.meta.url));
const SCHIRM = join(HIER, "..", "V2Ausfuehrung.jsx");
const MARKE = "/*basis1220*/";
/** Le TEXTE de l'écran seulement (rien écrit, rien importé) : le lot n'y ajoute que ses lignes marquées. */
const marken = readFileSync(SCHIRM, "utf8").split("\n").filter((l) => l.includes(MARKE)).length;
afterEach(() => abbauen());

const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const AUS = karte(BASIS);   // la référence : la clé du lot ABSENTE, même processus
/** Les variantes qui doivent rendre la référence à l'octet : « aus », « AUS », « », « AN », « true » (texte), une valeur illisible
 *  (objet, NaN, undefined), et un lecteur de clés qui lève. */
const VARIANTEN = Object.freeze({ aus: "aus", AUS: "AUS", leer: "", AN: "AN", true: "true", objet: Object.freeze({ an: true }), nan: Number.NaN, undef: undefined });
const variante = (w) => (k) => (k === AUSFUEHRUNG_BASIS_SCHALTER ? w : BASIS.includes(k));
const LEVE = (k) => { if (k === AUSFUEHRUNG_BASIS_SCHALTER) throw new Error("illisible"); return BASIS.includes(k); };
const AUS_VARIANTEN = [...Object.values(VARIANTEN).map(variante), LEVE];
const AN = karte([...BASIS, AUSFUEHRUNG_BASIS_SCHALTER]);
const JETZT = Date.UTC(2026, 11, 20, 3, 10);   // So 20.12.2026 04:10 Berliner Zeit
const grund = { objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", mandat: { ziel: "Schicht B besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" }, fehlendeLesung: [] }, verlauf: [] };
const D_JA = () => ({ ...grund, id: "ent-0000000000000001", effekt: "wartet_ja", auftrag: { id: "a1", geste: "e.erinnern", status: "wartet_ja", ausgefuehrt_am: null } });
const D_AUSG = () => ({ ...grund, id: "ent-0000000000000002", effekt: "wartet_ja", auftrag: { id: "a2", geste: "e.erinnern", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z" } });
const D_FEHLER = () => ({ ...grund, id: "ent-0000000000000003", effekt: "wartet_ja", auftrag: { id: "a3", geste: "e.erinnern", status: "fehler", ausgefuehrt_am: null } });
const GESTE = { id: "e.erinnern", text: "Erinnerung senden", rueckgaengig: async () => ({}) };

/** Un serveur de banc : `lesungen` = la suite des réponses de zwilling_entscheidungen_lesen (la dernière se répète). */
function welt(lesungen) {
  const aufrufe = [], gesten = [];
  let n = 0;
  const lesen = () => { const r = lesungen[Math.min(n, lesungen.length - 1)]; n += 1; return typeof r === "function" ? r() : r; };
  const dienste = {
    rpc: async (name) => { aufrufe.push(name); if (name === "zwilling_entscheidungen_lesen") return lesen(); return { fehler: true, code: "42883" }; },
    gesteVon: () => GESTE,
    ja: async (a) => { aufrufe.push("ja"); gesten.push(["ja", a]); return { lief: true }; },
    nein: async (a) => { aufrufe.push("nein"); gesten.push(["nein", a]); return { lief: true }; },
    rueckgaengig: async (a) => { aufrufe.push("rueckgaengig"); gesten.push(["rueckgaengig", a]); return { lief: true }; },
    auftragLesen: async (id) => { aufrufe.push("auftragLesen"); return { id, geste: "e.erinnern", status: "ausgefuehrt" }; },
    jetzt: () => JETZT,
  };
  return { dienste, aufrufe, gesten };
}
const bild = (r) => JSON.stringify(r.alle.map((k) => [k.tag, Object.entries(k.props || {}).filter(([p, v]) => p !== "children" && ["string", "number", "boolean"].includes(typeof v)).sort(([a], [b]) => (a < b ? -1 : 1)), r.text(k)]));
async function szene(Ecran, k, lesungen, klicks = []) {
  const w = welt(lesungen);
  const el = createElement(Ecran, { dienste: w.dienste, karte: k, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const stufen = [{ bild: bild(r), text: r.allesText() }];
  for (const x of klicks) {
    const b = r.finde((kk) => kk.tag === "button" && r.text(kk) === x);
    expect(b.length).toBeGreaterThan(0);
    await b[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    stufen.push({ bild: bild(r), text: r.allesText() });
  }
  abbauen();
  return { stufen, ...w };
}

describe("① pur", () => {
  it("ausfuehrungsBezug : le présent, en heure de Berlin (TT.MM.JJJJ) ; illisible → nicht gelesen", () => {
    expect(ausfuehrungsBezug(JETZT / 60000).text).toBe("Heutiger Stand neu gelesen: So 20.12.2026 04:10 (Berliner Zeit)");
    expect(ausfuehrungsBezug(JETZT / 60000).hinweis).toBe("Vor jeder Ausführung wird der heutige Stand neu gelesen.");
    expect(ausfuehrungsBezug(null).text).toBe("Heutiger Stand nicht gelesen");
    expect(BASIS_HINWEIS).toBe("Vor jeder Ausführung wird der heutige Stand neu gelesen.");
  });
  it("basisPruefen : même état / état changé / illisible", () => {
    const a = D_JA().auftrag, m = JETZT / 60000;
    expect(basisPruefen(a, "wartet_ja", { lief: true, dossiers: [D_JA()] }, m)).toEqual({ ok: true, grund: "gleich", text: "Heutiger Stand neu gelesen: So 20.12.2026 04:10 (Berliner Zeit)" });
    const weiter = { ...D_JA(), auftrag: { ...D_JA().auftrag, status: "ausgefuehrt" } };
    expect(basisPruefen(a, "wartet_ja", { lief: true, dossiers: [weiter] }, m).grund).toBe("geaendert");
    expect(basisPruefen(a, "wartet_ja", { lief: true, dossiers: [{ ...D_JA(), phase: "verworfen" }] }, m).grund).toBe("geaendert");
    for (const g of [{ lief: false }, null, { lief: true, dossiers: [] }, { lief: true, dossiers: [{ ...D_JA(), auftrag: { id: "a1" } }] }]) {
      expect(basisPruefen(a, "wartet_ja", g, m)).toEqual({ ok: false, grund: "nicht_gelesen", text: BASIS_NICHT_GELESEN });
    }
    expect(basisPruefen(null, "wartet_ja", { lief: true, dossiers: [D_JA()] }, m).grund).toBe("nicht_gelesen");
  });
});

describe("② clé AUS = l'écran de la base du lot", () => {
  it("le TEXTE de l'écran ne porte que les 3 lignes marquées du lot ; clé absente / « aus » / « AUS » / « » / « AN » / « true » / valeur illisible / lecteur qui lève → AUS", () => {
    for (const k of AUS_VARIANTEN) expect(ausfuehrungBasisAn(k)).toBe(false);
    expect(marken).toBe(3);
    expect(ausfuehrungBasisAn(AUS)).toBe(false);
    expect(ausfuehrungBasisAn(() => { throw new Error("x"); })).toBe(false);
    expect(ausfuehrungBasisAn((k) => (k === AUSFUEHRUNG_BASIS_SCHALTER ? "an" : false))).toBe(false);
    expect(ausfuehrungBasisAn(AN)).toBe(true);
  });
  it("identité : services reçus rendus tels quels, aucune ligne", () => {
    const d = welt([[D_JA()]]).dienste;
    for (const k of [AUS, ...AUS_VARIANTEN]) expect(basisDienste(k, d, { lesen: () => { throw new Error("jamais"); } })).toBe(d);
    for (const k of [AUS, ...AUS_VARIANTEN]) expect(basisZeile(k, D_JA(), ["ja", "nein"], { a1: "x" })).toBe("");   // les 3 lignes ajoutées sont inertes : même objet (toBe), "" ; le useState ajouté ne rend rien
  });
  it("arbre, texte et appels identiques ; Ja et Rückgängig reçoivent le MÊME ordre (toBe)", async () => {
    const daten = () => [D_JA(), D_AUSG(), D_FEHLER()];
    for (const klicks of [[], ["Ja, ausführen"], ["Rückgängig …"], ["Rückgängig …", "Ja, zurücknehmen"]]) {
      const v = await szene(V2Ausfuehrung, AUS, [daten()], klicks);   // référence : clé du lot absente
      for (const k of AUS_VARIANTEN) {
        const n = await szene(V2Ausfuehrung, k, [daten()], klicks);
        expect(n.stufen).toEqual(v.stufen);
        expect(n.aufrufe).toEqual(v.aufrufe);
        expect(n.gesten.map(([g, a]) => [g, a.id, a.status])).toEqual(v.gesten.map(([g, a]) => [g, a.id, a.status]));
      }
      expect(v.stufen[0].text).not.toContain("Vor jeder Ausführung");
      expect(v.aufrufe.filter((x) => x === "zwilling_entscheidungen_lesen").length).toBe(1 + klicks.filter((x) => x !== "Rückgängig …").length);   // aucune relecture de plus que l'écran d'avant
    }
    const eine = [D_JA()];
    const n = await szene(V2Ausfuehrung, AUS, [eine], ["Ja, ausführen"]);
    expect(n.gesten[0][1]).toBe(eine[0].auftrag);
    expect(n.stufen[0].text).not.toContain("Vor jeder Ausführung");
  });
});

describe("③ clé AN : relire le présent avant d'agir", () => {
  it("même état → le geste part après UNE relecture ; la ligne le dit (Berliner Zeit)", async () => {
    const s = await szene(V2Ausfuehrung, AN, [[D_JA(), D_FEHLER()]], ["Ja, ausführen"]);
    expect(s.stufen[0].text).toContain(BASIS_HINWEIS);
    expect(s.aufrufe).toEqual(["zwilling_entscheidungen_lesen", "zwilling_entscheidungen_lesen", "ja", "zwilling_entscheidungen_lesen"]);
    expect(s.gesten.map(([g, a]) => [g, a.id])).toEqual([["ja", "a1"]]);
    expect(s.stufen[1].text).toContain("Ausgeführt.");
    expect(s.stufen[1].text).toContain("Heutiger Stand neu gelesen: So 20.12.2026 04:10 (Berliner Zeit)");
  });
  it("état changé entre l'affichage et le geste → rien fait, « Inzwischen geändert »", async () => {
    const weiter = { ...D_JA(), auftrag: { ...D_JA().auftrag, status: "ausgefuehrt" } };
    const s = await szene(V2Ausfuehrung, AN, [[D_JA()], [weiter]], ["Ja, ausführen"]);
    expect(s.gesten).toEqual([]);
    expect(s.stufen[1].text).toContain("Inzwischen geändert — bitte neu laden.");
    expect(s.stufen[1].text).toContain("Heutiger Stand weicht von der Anzeige ab: nichts ausgeführt.");
  });
  it("état présent illisible → rien fait, « nicht gelesen » à l'écran", async () => {
    const s = await szene(V2Ausfuehrung, AN, [[D_JA()], { fehler: true, code: "57014" }, [D_JA()]], ["Ja, ausführen"]);
    expect(s.gesten).toEqual([]);
    expect(s.stufen[1].text).toContain(BASIS_NICHT_GELESEN);
    expect(s.stufen[1].text).toContain("Nicht ausgeführt — bitte erneut versuchen.");
  });
  it("Rückgängig : confirmation d'abord, puis relecture, puis le geste ; changé → rien", async () => {
    const s = await szene(V2Ausfuehrung, AN, [[D_AUSG()]], ["Rückgängig …", "Ja, zurücknehmen"]);
    expect(s.aufrufe).toEqual(["zwilling_entscheidungen_lesen", "auftragLesen", "zwilling_entscheidungen_lesen", "rueckgaengig", "zwilling_entscheidungen_lesen"]);
    const zurueck = { ...D_AUSG(), auftrag: { ...D_AUSG().auftrag, status: "rueckgaengig" } };
    const t = await szene(V2Ausfuehrung, AN, [[D_AUSG()], [zurueck]], ["Rückgängig …", "Ja, zurücknehmen"]);
    expect(t.gesten).toEqual([]);
    expect(t.stufen[2].text).toContain("Inzwischen geändert — bitte neu laden.");
  });
  it("aucune écriture neuve : seuls la lecture des dossiers et les gestes de l'exécuteur ; aucun id à l'écran", async () => {
    const s = await szene(V2Ausfuehrung, AN, [[D_JA(), D_AUSG(), D_FEHLER()]], ["Ja, ausführen"]);
    expect([...new Set(s.aufrufe)].sort()).toEqual(["ja", "zwilling_entscheidungen_lesen"]);
    for (const st of s.stufen) { expect(st.text).not.toMatch(/\ba[123]\b|ent-0/); expect(st.text).not.toMatch(/€/); }
  });
});

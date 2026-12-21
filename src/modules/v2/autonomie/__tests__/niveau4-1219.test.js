// C2-NIVEAU4 (compte 2, 19.12.2026) — concept 14.5 · ce que signifie le niveau 4 observé. Monde INVENTÉ (catalogue de 765 entrées
// construit d'après le tableau du concept). katalog.js / zulaessigkeit.js ne sont pas touchés (leurs bancs ne sont pas relancés).
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { niveau4Bild, eintragPlatz, persoenlicheSicht, FAMILIEN, NIVEAU4_SCHALTER, niveau4An, PROJEKTE_SATZ, LOHN_SATZ } from "../niveau4.js";
import { INVENTAR_1214 } from "../katalog.js";
import * as AUT from "../index.js";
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

const AN = { [NIVEAU4_SCHALTER]: "an" };
const KONZEPT = { kommunikation: 161, ablaeufe: 121, konformitaet: 90, ressourcen: 72, terrain: 58, zentral: 49, planung: 42, leistung: 41, geld: 27 };
function katalog765() {
  const k = [];
  for (const [bereich, n] of Object.entries(KONZEPT)) for (let i = 0; i < n; i++) k.push({ id: `${bereich}:${i}`, bereich, stufe: 4 });
  for (let i = 0; i < 52; i++) k.push({ id: `projekte:${i}`, bereich: "projekte", stufe: 4 });   // AUTO-MAX : lu à 4, reste manuel
  for (let i = 0; i < 38; i++) k.push({ id: `eigen:${i}`, bereich: "kommunikation", stufe: 4, eigeneRegel: true });
  for (let i = 0; i < 14; i++) k.push({ id: `lohn:${i}`, bereich: "lohn", stufe: 4 });
  return k;
}

describe("concept 14.5 · le niveau 4 observé, par famille, sur le catalogue LU", () => {
  it("765 entrées → 661 « laut Einstellung » réparties comme le tableau ; 104 restent : 52 Projekte, 38 eigene Regel, 14 Lohn", () => {
    const b = niveau4Bild(AN, katalog765());
    expect(b).toMatchObject({ aktiv: true, eintraege: 765, laut_einstellung: 661, bleiben: { projekte: 52, eigene: 38, lohn: 14, summe: 104 }, unbekannt: 0, stimmig: true });
    expect(Object.fromEntries(b.familien.map((f) => [f.bereich, f.laut_einstellung]))).toEqual(KONZEPT);
    expect(b.familien.map((f) => f.bereich)).toEqual(Object.keys(KONZEPT));   // ordre du concept
    expect(b.text).toBe("661 Aktionen laut Einstellung automatisch · 104 bleiben bei dir (52 Projekte, 38 eigene Regel, 14 Lohn) · 765 Katalogeinträge · heute ausgeführt: nicht gelesen");
  });
  it("concordance avec le témoin d'archive du 14.12 (katalog.js INVENTAR_1214), sans jamais l'afficher", () => {
    expect(KONZEPT).toEqual({ ...INVENTAR_1214.jeBereich });
    expect(INVENTAR_1214.bleibenWarum).toEqual({ projekte: 52, eigene: 38, lohn: 14 });
    const b = niveau4Bild(AN, [{ id: "a", bereich: "planung", stufe: 4 }]);
    expect(b.text).not.toMatch(/765|661/);
  });
  it("la politique n'est pas l'activité : traces non lues → « nicht gelesen » partout, jamais 0 ; lues → par famille", () => {
    const b = niveau4Bild(AN, katalog765());
    expect(b.familien.every((f) => f.heute === "nicht gelesen")).toBe(true);
    const heute = Object.fromEntries(Object.keys(KONZEPT).map((k) => [k, 0]));
    heute.planung = 3; heute.kommunikation = 2;
    const c = niveau4Bild(AN, katalog765(), heute);
    expect(c.familien.find((f) => f.bereich === "planung").heute).toBe(3);
    expect(c.text).toMatch(/heute 5 ausgeführt$/);
    const teil = niveau4Bild(AN, katalog765(), { planung: 3 });
    expect(teil.text).toMatch(/heute ausgeführt: nicht gelesen$/);   // une famille non lue : pas de total inventé
  });
  it("catalogue non lu → « Katalog nicht gelesen », chaque famille « nicht gelesen »", () => {
    const b = niveau4Bild(AN, null);
    expect(b).toMatchObject({ aktiv: true, gelesen: false, text: "Katalog nicht gelesen" });
    expect(b.familien).toHaveLength(9);
    expect(b.familien.every((f) => f.laut_einstellung === "nicht gelesen")).toBe(true);
  });
  it("Lohn reste Stufe 1 même lu à 4 (signalé) ; Projekte manuel sans accord explicite ; niveau ≤ 3 → Vorschlag", () => {
    expect(eintragPlatz({ id: "lohn:x", bereich: "lohn", stufe: 4 })).toMatchObject({ platz: "bleiben", grund: "lohn", stufe: 1, hinweis: expect.stringMatching(/Lohn bleibt Stufe 1/) });
    expect(eintragPlatz({ id: "p", bereich: "projekte", stufe: 5 })).toMatchObject({ platz: "bleiben", grund: "projekte", hinweis: expect.stringMatching(/manuell/) });
    expect(eintragPlatz({ id: "p", bereich: "projekte", stufe: 4, ausdruecklicheZustimmung: true }).hinweis).toBeUndefined();
    expect(eintragPlatz({ id: "p", bereich: "projekte" })).toMatchObject({ platz: "bleiben", stufe: 2 });   // départ de Projekte : 2
    expect(eintragPlatz({ id: "x", bereich: "planung", stufe: 3 })).toMatchObject({ platz: "vorschlag" });
    expect(eintragPlatz({ id: "x", bereich: "planung", stufe: 5 })).toMatchObject({ platz: "allein", familie: "planung" });
    expect(eintragPlatz({ id: "x", bereich: "inconnu", stufe: 4 }).platz).toBe("unbekannt");
    expect(niveau4Bild(AN, []).saetze).toEqual([PROJEKTE_SATZ, LOHN_SATZ, "Die Einstellung beschreibt, was laufen darf, nicht was heute gelaufen ist."]);
  });
  it("vue personnelle : étape de paie ou d'argent → titre seul, sans geste ni détail", () => {
    expect(persoenlicheSicht({ titel: "Abrechnung prüfen", bereich: "lohn", geste: "lohn:x", detail: "…" })).toEqual({ titel: "Abrechnung prüfen", geste: null, detail: null, nurTitel: true });
    expect(persoenlicheSicht({ titel: "Beleg", bereich: "geld", geste: "g", detail: "d" }).nurTitel).toBe(true);
    expect(persoenlicheSicht({ titel: "Tausch", bereich: "planung", geste: "plan:tausch", detail: "d" })).toEqual({ titel: "Tausch", geste: "plan:tausch", detail: "d", nurTitel: false });
  });
  it("chaque famille a sa lecture en allemand, sans « h » ni px", () => {
    expect(FAMILIEN).toHaveLength(9);
    for (const f of FAMILIEN) { expect(f.lesart.length).toBeGreaterThan(10); expect(f.lesart).not.toMatch(/\d+\s?h\b|px/); }
  });
});

describe("concept 14.5 · clé concept:v2_niveau4_1219 AUS : même sortie qu'avant", () => {
  it("absente, aus, « AN », illisible → { aktiv: false } et rien d'autre", () => {
    for (const k of [null, undefined, {}, { [NIVEAU4_SCHALTER]: "aus" }, { [NIVEAU4_SCHALTER]: "AN" }, { [NIVEAU4_SCHALTER]: true }, "an"]) {
      expect(niveau4An(k)).toBe(false);
      expect(niveau4Bild(k, katalog765())).toEqual({ aktiv: false });
    }
    const piege = new Proxy({}, { get() { throw new Error("x"); } });
    expect(niveau4Bild(piege, [])).toEqual({ aktiv: false });
  });
  it("le point d'entrée autonomie/index.js garde exactement ses exports d'avant ; aucun fichier de l'app n'importe niveau4.js", () => {
    expect(Object.keys(AUT).sort()).toEqual(["BEREICH", "DOMAENEN", "EIGENE_BEREICHE", "EINSPRUCH_STUNDEN", "INVENTAR_1214", "INVENTAR_STAND", "LOHN_SATZ", "MEISTER", "PROJEKTE_DECKEL_SCHLUESSEL", "PROJEKTE_DECKEL_TEXT", "PROJEKTE_HOECHST", "REAL_STANDARD_SCHLUESSEL", "REGEL", "STANDARD_STUFE", "STANDARD_STUFE_REAL", "STUFE5_SCHLUESSEL", "VERNETZUNG_AUSFUEHRER", "VERNETZUNG_DOMAENEN", "VERNETZUNG_MEISTER", "domaeneSchluessel", "effektiveStufe", "gesteZulaessig", "katalogStand", "vernetzungSchluessel", "vertragsModus"]);   // + DOSSIER (19.12) : PROJEKTE_DECKEL_* de zulaessigkeit.js (A14 b6ba18d476, fusion 80, clé concept:v2_projekte_deckel_1219 AUS : plafond Projekte 2) — rien de niveau4.js
    const SRC = resolve(__dirname, "../../../..");
    const alle = (d, o = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alle(p, o); } else if (/\.(js|jsx)$/.test(n)) o.push(p); } return o; };
    // C2-INTEGRATION : seul consommateur admis, l'écran GF ansicht/nutzen/ (c2-ecran-nutzen, derrière sa propre clé AUS concept:v2_ecran_nutzen_1219).
    expect(alle(SRC).filter((f) => !f.endsWith("niveau4.js") && !f.includes("/v2/ansicht/nutzen/") && /niveau4(\.js)?["']/.test(readFileSync(f, "utf8")))).toEqual([]);
  });
  it("pur : aucun import dans le module", () => {
    expect(readFileSync(resolve(__dirname, "../niveau4.js"), "utf8")).not.toMatch(/^\s*import\s/m);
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

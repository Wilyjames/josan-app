// ============================================================
//  K3 · 01.10.2026 : LA MESURE, SUR UN CORPUS NOMMÉ, AVANT ET APRÈS.
//  (Concept Datencenter v3 §12 « La mesure » ; mission K3, livrable ⑥ : « N'annonce
//  AUCUN gain sans mesure ».)
//
//  CE QUE CE BANC MESURE, ET OÙ. Dans le processus Node de Vitest, sur le
//  corpus « K3-Muster-2000 » fabriqué ici de façon déterministe (2 000 pièces :
//  600 du personnel sur 150 personnes, 600 Tankbelege, 500 LN sur 40 Kästen,
//  300 pièces sans Zeiger), chaque opération en CACHE FROID (premier appel du
//  processus) et CHAUD (médiane de cinq appels suivants), et la mémoire du tas
//  avant et après la construction de l'index du texte.
//
//  CE QU'IL NE MESURE PAS, ET LE DIT DANS LE FICHIER : un téléphone, un
//  navigateur, le réseau, la première page réellement peinte, l'aperçu d'un
//  PDF, le délai d'indexation par pdf.js et l'OCR (ils tournent dans un
//  worker que Node n'a pas). Ces lignes sortent « nicht gemessen » avec leur
//  cause. Un banc n'est pas un navigateur, et une mesure faite ici ne se
//  prétend pas faite ailleurs.
//
//  « AVANT » ET « APRÈS ». Avant : `filtereDokumente` (la recherche d'avant
//  K3, sous-chaîne sur quatre champs). Après : `dokumenteSuchen`. Le fichier
//  écrit les deux nombres et leur rapport ; il ne conclut à aucun gain.
//
//  LE FICHIER ÉCRIT : docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json
// ============================================================
import { describe, it, expect } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { artefaktZiel } from "../../../__tests__/_artefakt.js";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { liste as leserListe, fuerObjekt } from "../../../lib/dokument/leser.js";
import { filtereDokumente } from "../logic.js";
import { dokumenteSuchen } from "../../../lib/dokument/suche.js";
import { textIndexNeu, textSetzen, textIndexFassade } from "../../../lib/dokument/textIndex.js";
import { deckungAusLesung, REGIME } from "../../../lib/dokument/deckung.js";
import { veille } from "../../../lib/dokument/veille.js";
import { vorschlaegeFuer } from "../../../lib/dokument/vorschlaege.js";
import { nutzenMessung } from "../../../lib/dokument/messung.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const ZIEL = join(ICI, "..", "..", "..", "..", "docs", "AUTOPILOT", "REPRISE-2026-10-01", "mesures", "k3-datencenter-messung.json");

// ------------------------------------------------------------
//  LE CORPUS NOMMÉ, déterministe (aucun hasard : la même graine rend le même monde).
// ------------------------------------------------------------
let graine = 42;
const zufall = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const tag = (n) => { const d = new Date(Date.UTC(2026, 8, 1) + n * 86400000); return d.toISOString().slice(0, 10); };
const zg = (art, id, rolle = "betrifft") => ({ ziel: { art, id }, rolle, bestaetigt: true, geschlossenAm: null, herkunft: "quelle", version: "aktuell" });
const TYPEN = [{ id: "bahnarzt", name: "Bahnarzt", pflicht: true }, { id: "g25", name: "G25", voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "bue", name: "BÜP", voraussetzungFuerFunktionen: ["325"] }, { id: "hib", name: "HIB", voraussetzungFuerFunktionen: ["375"] }];
const PERSONEN = Array.from({ length: 150 }, (_, i) => ({ id: `m-${i}`, name: `Person${i} Muster` }));
const KAESTEN = Array.from({ length: 40 }, (_, i) => ({ key: `W${i % 6}|${i}`, anr: `A-MUSTER-${100 + i}`, funktionen: ["100"],
  tage: Object.fromEntries(Array.from({ length: 5 }, (_, d) => [d, tag(i + d)])) }));
const KORPUS = [];
for (let i = 0; i < 600; i++) {
  const typ = TYPEN[i % TYPEN.length].id;
  KORPUS.push({ wurzel: `md:${i}`, kategorie: "ma_dokument", typ, name: `${typ}-${i}.pdf`, dateien: [{ dateiId: `f-md-${i}`, hash: null }],
    zeiger: [zg("person", `m-${i % 150}`)], gueltig: { von: null, bis: tag(20 + Math.floor(zufall() * 300)), quelleFeld: "ablaufAm" },
    pruefung: { stand: zufall() < 0.85 ? "geprueft" : "ungeprueft", autoritaet: "verwaltung" }, anzeige: { wer: "" }, geloescht: false });
}
for (let i = 0; i < 600; i++) {
  KORPUS.push({ wurzel: `tb:${i}`, kategorie: "tankbeleg", name: `Tankbeleg ${i}`, dateien: [{ dateiId: `f-tb-${i}`, hash: i % 97 === 0 ? "h-dup" : `h-tb-${i}` }],
    zeiger: [zg("beleg", String(i))], anzeige: { lieferant: `Tankstelle ${i % 12} Muster`, betragCt: 2000 + (i % 50) * 37, belegNr: `R-${4000 + i}`, datum: tag(i % 60), wer: "" }, geloescht: false });
}
for (let i = 0; i < 500; i++) {
  const k = KAESTEN[i % 40];
  const t = [tag((i % 40) + (i % 5))];
  KORPUS.push({ wurzel: `ln:${i}`, kategorie: "ln", name: `LN ${k.anr} ${i}.pdf`, dateien: [{ dateiId: `f-ln-${i}`, hash: `h-ln-${i}` }],
    zeiger: [zg("kasten", k.key, "decktSchichten")], leistung: { von: t[0], bis: t[0], tage: t }, anzeige: { wer: `Person${i % 150} Muster` }, geloescht: false });
}
for (let i = 0; i < 300; i++) {
  KORPUS.push({ wurzel: `dr:q:lose-${i}`, wurzelArt: "persistent", kategorie: "ln", name: `Scan ${KAESTEN[i % 40].anr}.pdf`, dateien: [{ dateiId: `f-lose-${i}`, hash: null }],
    zeiger: [], eingangAm: `${tag((i % 40) + 1)}T08:00:00Z`, anzeige: { wer: `Person${i % 150} Muster` }, geloescht: false });
}
const STAND = { fehlendeQuellen: [] };

// ------------------------------------------------------------
//  LA MONTRE.
// ------------------------------------------------------------
const ms = (f) => { const t0 = performance.now(); const r = f(); return { ms: Math.round((performance.now() - t0) * 100) / 100, r }; };
const messen = (f) => {
  const kalt = ms(f).ms;
  const warm = Array.from({ length: 5 }, () => ms(f).ms).sort((a, b) => a - b)[2];
  return { kaltMs: kalt, warmMs: warm };
};

describe("K3 · la mesure sur le corpus « K3-Muster-2000 »", () => {
  it("chaque opération est mesurée froid et chaud, et ce qui n'est pas mesurable le dit", () => {
    const zeilen = {};
    zeilen.erste_seite = messen(() => leserListe(KORPUS, {}).slice(0, 50));
    zeilen.dossier_oeffnen = messen(() => fuerObjekt(KORPUS, { art: "person", id: "m-7" }));
    const altZeilen = KORPUS.map((e) => ({ name: e.name, bezug: e.anzeige.lieferant || "", wer: e.anzeige.wer || "", kategorie: e.kategorie }));
    const vorher = messen(() => filtereDokumente(altZeilen, { suche: "A-MUSTER-117" }));
    const nachher = messen(() => dokumenteSuchen(KORPUS, "A-MUSTER-117", { kaesten: KAESTEN }));
    zeilen.suche_exakt = { vorher, nachher, verhaeltnisWarm: vorher.warmMs ? Math.round((nachher.warmMs / vorher.warmMs) * 100) / 100 : null,
      trefferVorher: filtereDokumente(altZeilen, { suche: "A-MUSTER-117" }).length,
      trefferNachher: dokumenteSuchen(KORPUS, "A-MUSTER-117", { kaesten: KAESTEN }).treffer.length };
    const heapVor = process.memoryUsage().heapUsed;
    const ix = textIndexNeu();
    zeilen.index_aufbau = ms(() => { for (const e of KORPUS) textSetzen(ix, { dateiId: e.dateien[0].dateiId,
      text: `${e.name} ${"Leistung Baustelle Muster Schicht ".repeat(15)} ${e.wurzel}`, am: "2026-10-01T06:00:00Z" }); });
    zeilen.index_speicher = { heapDeltaKB: Math.round((process.memoryUsage().heapUsed - heapVor) / 1024), dateien: KORPUS.length };
    const fassade = textIndexFassade(ix);
    zeilen.suche_text = { nachher: messen(() => dokumenteSuchen(KORPUS, "tb:599", { textIndex: fassade })),
      vorher: messen(() => filtereDokumente(altZeilen, { suche: "tb:599" })) };
    zeilen.deckung_neu_berechnen = messen(() => PERSONEN.map((p) => deckungAusLesung({ eintraege: KORPUS, stand: STAND, typen: TYPEN,
      regime: REGIME.NUR_ABGELAUFEN, autoritaet: "verwaltung", ziel: { art: "person", id: p.id }, stichtag: "2026-10-15", funktionen: ["100 SI"] })));
    zeilen.veille = messen(() => veille(KORPUS, { objekte: { person: new Set(PERSONEN.map((p) => p.id)), kasten: new Set(KAESTEN.map((k) => k.key)) }, ausgangsdokumente: [] }));
    zeilen.vorschlaege = messen(() => vorschlaegeFuer(KORPUS, { kaesten: KAESTEN, nurWurzeln: KORPUS.filter((e) => !e.zeiger.length).map((e) => e.wurzel) }));

    const ergebnis = {
      art: "josan-messung", korpus: { name: "K3-Muster-2000", stuecke: KORPUS.length, personen: PERSONEN.length, kaesten: KAESTEN.length,
        zusammensetzung: { ma_dokument: 600, tankbeleg: 600, ln: 500, ohne_zeiger: 300 } },
      umgebung: { ort: "vitest-node", node: process.version, plattform: process.platform, hinweis: "Ein Banc ist kein Browser : kein Telefon, kein Netz, kein Worker." },
      gemessen: zeilen,
      nichtGemessen: {
        telefon: "kein Gerät im Banc", netzvolumen: "kein Netz im Banc (Daten liegen im Prozess)",
        erste_seite_gezeichnet: "kein Browser : nur die Berechnung der Liste ist gemessen",
        vorschau: "pdf.js braucht seinen Worker", indexierungsverzug_pdf_ocr: "pdf.js und tesseract laufen in Workern, die Node nicht hat",
      },
      nutzen: nutzenMessung({ eintraege: KORPUS }),
      vorschlaegeAnzahl: vorschlaegeFuer(KORPUS, { kaesten: KAESTEN, nurWurzeln: KORPUS.filter((e) => !e.zeiger.length).map((e) => e.wurzel) }).length,
      aussage: "Gemessen, nicht beurteilt : dieser Banc behauptet keinen Gewinn.",
      erzeugtVon: "src/modules/datencenter/__tests__/k3-die-messung-auf-einem-benannten-korpus.test.js",
    };
    const AUS = artefaktZiel(ZIEL);   // 28.10.2026 : fichier suivi seulement avec ERZEUGEN=1
    mkdirSync(dirname(AUS), { recursive: true });
    writeFileSync(AUS, JSON.stringify(ergebnis, null, 1) + "\n", "utf8");

    for (const k of ["erste_seite", "dossier_oeffnen", "deckung_neu_berechnen", "veille", "vorschlaege"]) {
      expect(typeof zeilen[k].kaltMs, k).toBe("number");
      expect(typeof zeilen[k].warmMs, k).toBe("number");
    }
    expect(zeilen.suche_exakt.trefferNachher, "la recherche par A-Nummer a perdu des pièces").toBeGreaterThanOrEqual(1);
    expect(Object.keys(ergebnis.nichtGemessen).length).toBeGreaterThan(0);
    expect(ergebnis.nutzen.lesungOhneZeiger.wert).toBe(300);
  });
});

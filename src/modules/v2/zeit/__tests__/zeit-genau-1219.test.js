// ============================================================
//  V2 · ZEIT · banc zeit-genau-1219 (compte 2, C2-ZEIT, lot 8) — concept 13.1, concept 13.2, concept 13.3, concept 13.5.
//  Ajouts de zeit/genau.js (clé concept:v2_zeit_genau_1219, AUS). Données fictives, aucun nom réel, aucune écriture.
//  Toutes les dates en Europe/Berlin explicitement ; TZ=UTC et TZ=Europe/Berlin donnent le même résultat.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync, statSync } from "node:fs";
import * as Z from "../index.js";
import * as G from "../genau.js";
import { berlinMinuten, schichtSegment } from "../../kern/zeit.js";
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

const HIER = dirname(fileURLToPath(import.meta.url));
const ZEIT = resolve(HIER, ".."), SRC = resolve(ZEIT, "../../..");
const JETZT = berlinMinuten("2026-12-15", "01:40");

describe("concept 13.1 · plusieurs horizons, date de référence toujours affichée (Europe/Berlin)", () => {
  it("rückblick / jetzt / vorausschau, avec la Bezugszeit en Berlin et le retour au présent avant exécution", () => {
    const r = G.bezugsLeiste(berlinMinuten("2026-12-14", "08:00"), JETZT);
    expect([r.art, r.horizont, r.zeitzone]).toEqual(["rueckblick", "vergangen", "Europe/Berlin"]);
    expect(r.text).toBe("Rückblick · Bezugszeit Mo 14.12.2026 08:00 (Berliner Zeit)");
    expect(r.ausfuehrung.hinweis).toBe("Vor jeder Ausführung wird der heutige Stand neu gelesen.");
    expect(G.bezugsLeiste(JETZT + 30, JETZT).art).toBe("jetzt");
    const v = G.bezugsLeiste(berlinMinuten("2027-01-10", "06:00"), JETZT);
    expect([v.art, v.horizont, v.text]).toEqual(["vorausschau", "30t", "Vorausschau · Bezugszeit So 10.01.2027 06:00 (Berliner Zeit)"]);
    expect(G.bezugsLeiste(JETZT + 200 * 1440, JETZT).genau).toBe("jenseits von 90 Tagen: nur Annahmen");
    expect(G.JETZT_FENSTER).toBe(60);
  });
  it("à 30 j : plan publié, projet et hypothèses à part, jamais additionnés ; vide → « nicht gemessen »", () => {
    const r = G.planStaende([{ id: "a", stand: "veroeffentlicht", minuten: 600 }, { id: "b", stand: "entwurf", minuten: 480 }, { id: "c", stand: "???", minuten: 60 }]);
    expect(r.zeilen.map((z) => z.text)).toEqual(["veröffentlichter Plan: 10 Std.", "Planentwurf: 8 Std.", "Annahme: nicht gemessen"]);
    expect(r.unbekannt).toEqual(["c"]);
    expect(Object.keys(r)).toEqual(["zeilen", "unbekannt"]);
  });
});

describe("concept 13.2 · les quatre dates d'un fait ; nuit de changement d'heure", () => {
  it("quatre dates en heure Berlin ; une date non conservée → « nicht gelesen »", () => {
    const f = Z.fakt({ id: "f1", wert: 8, wirkung: berlinMinuten("2026-12-14", "06:00"), eingang: berlinMinuten("2026-12-14", "07:00"), pruefung: berlinMinuten("2026-12-14", "08:00") });
    expect(G.vierDaten(f).map((d) => d.text)).toEqual(["Wirkung: Mo 14.12.2026 06:00", "Meldung: nicht gelesen", "Eingang bei Josan: Mo 14.12.2026 07:00", "Letzte Prüfung: Mo 14.12.2026 08:00"]);
  });
  it("nuit du 24 au 25.10.2026 (heure d'hiver) : 22:00–06:00 = 9 Std. ; nuit du 28 au 29.03.2026 : 7 Std. ; jours locaux affichés", () => {
    const herbst = G.nachtDauer(schichtSegment("2026-10-24", "22:00", "06:00"));
    expect([herbst.text, herbst.tage.map((t) => t.text)]).toEqual(["9 Std.", ["24.10.2026: 2 Std.", "25.10.2026: 7 Std."]]);
    const fruehling = G.nachtDauer(schichtSegment("2026-03-28", "22:00", "06:00"));
    expect([fruehling.text, fruehling.tage.map((t) => t.text)]).toEqual(["7 Std.", ["28.03.2026: 2 Std.", "29.03.2026: 5 Std."]]);
    expect(G.nachtDauer(schichtSegment("2026-12-14", "22:00", "06:00")).text).toBe("8 Std.");
  });
});

describe("concept 13.3 · fiabilité d'une source : score lisible", () => {
  it("0 à 3 avec les raisons ; « veraltet » seulement avec une durée décidée ; « nicht erlaubt » sans détail", () => {
    const s = (q) => G.quelleZuverlaessigkeit(q, JETZT);
    expect(s({ name: "Wochenplan", gelesen: true, stand: JETZT - 10 }).text).toBe("Wochenplan: Zuverlässigkeit 3 von 3 · verlässlich · Stand Di 15.12.2026 01:30");
    expect(s({ name: "Material", gelesen: true, stand: JETZT - 150 }).text).toBe("Material: Zuverlässigkeit 2 von 3 · eingeschränkt (Stand vor 2,5 Std.) · Stand Mo 14.12.2026 23:10");
    expect(s({ name: "Fahrzeuge", gelesen: true, vollstaendig: false, teile: 5, teileGesamt: 7, stand: JETZT - 3000 }).punkte).toBe(0);
    expect(s({ name: "Fahrzeuge", gelesen: true, vollstaendig: false, teile: 5, teileGesamt: 7, stand: JETZT - 3000 }).gruende).toEqual(["teilweise: 5 von 7 gelesen", "Stand vor 50 Std. (über 24 Std.)"]);
    expect(s({ name: "Katalog", gelesen: true }).text).toBe("Katalog: Zuverlässigkeit 2 von 3 · eingeschränkt (Lesezeit nicht gemessen)");
    expect(s({ name: "Lager", gelesen: true, stand: JETZT - 3000 }).zustand).toBe("gelesen");
    expect([s({ name: "Lager", gelesen: true, stand: JETZT - 3000, maxAlter: 1440 }).zustand, s({ name: "Lager", gelesen: true, stand: JETZT - 3000, maxAlter: 1440 }).punkte]).toEqual(["veraltet", 0]);
    expect(s({ name: "LN", gelesen: true, widerspruch: true }).stufe).toBe("nicht verlässlich");
    expect(s({ name: "Unterkünfte", gelesen: false }).text).toBe("Unterkünfte: Zuverlässigkeit 0 von 3 · nicht verlässlich (nicht gelesen)");
    const n = s({ name: "Abwesenheiten", erlaubt: false, gelesen: true, stand: JETZT });
    expect([n.text, n.punkte, n.gruende]).toEqual(["Abwesenheiten: nicht erlaubt", null, []]);
  });
  it("aucun total « verlässlich » si une source critique ne l'est pas ; critique absente → nicht verlässlich", () => {
    const a = G.quelleZuverlaessigkeit({ name: "Wochenplan", gelesen: true, stand: JETZT }, JETZT);
    const b = G.quelleZuverlaessigkeit({ name: "Material", gelesen: true, stand: JETZT - 150 }, JETZT);
    expect(G.zuverlaessigkeitGesamt([a, b], ["Wochenplan"]).text).toBe("Alle kritischen Quellen verlässlich");
    expect(G.zuverlaessigkeitGesamt([a, b], ["Wochenplan", "Material"]).text).toBe("eingeschränkt: Material");
    expect(G.zuverlaessigkeitGesamt([a], ["Wochenplan", "Fahrzeuge"]).text).toBe("Nicht verlässlich: Fahrzeuge nicht gelesen");
    expect(G.zuverlaessigkeitGesamt([a], []).text).toBe("Keine kritische Quelle bewertet · nicht gemessen");
  });
});

describe("concept 13.5 · prévision juste : trois comparaisons, chacune à sa maturité", () => {
  const p = Z.prognose({ id: "p1", ausgegeben: berlinMinuten("2026-12-07", "09:00"), faellig: berlinMinuten("2026-12-14", "00:00"), umfang: "Baustelle A", regelVersion: "v1", wert: 100, ziele: ["plan", "durchfuehrung", "nachweis"] });
  const reife = { plan: berlinMinuten("2026-12-14", "06:00"), durchfuehrung: berlinMinuten("2026-12-16", "00:00"), nachweis: berlinMinuten("2026-12-21", "00:00") };
  const werte = [
    { ziel: "plan", wert: 96, eingang: berlinMinuten("2026-12-14", "05:00") },
    { ziel: "durchfuehrung", wert: 90, eingang: berlinMinuten("2026-12-15", "12:00") },
    { ziel: "nachweis", wert: 82, eingang: berlinMinuten("2026-12-20", "10:00") },
    { ziel: "plan", wert: 95, eingang: berlinMinuten("2026-12-18", "09:00") },
  ];
  it("exemple du concept 96 / 90 / 82 → −4 / −10 / −18 ; écart documentaire 8 Std. à qualifier ; jamais de total", () => {
    const r = G.prognoseGerecht(p, { reife, werte }, berlinMinuten("2026-12-22", "09:00"));
    expect(r.ziele.map((z) => z.text)).toEqual(["Plan, später neu gelesen: −4 Std. · Stichtag 14.12.2026", "Durchführung festgestellt: −10 Std. · Stichtag 16.12.2026", "LN akzeptiert: −18 Std. · Stichtag 21.12.2026"]);
    expect(r.dokumentLuecke.text).toBe("8 Std. zwischen Durchführung und Nachweis · noch zu qualifizieren");
    expect(Object.keys(r)).toEqual(["ziele", "dokumentLuecke"]);
    expect(r.ziele[0].spaeter.map((k) => k.text)).toEqual(["Korrektur 95 Std. · eingegangen Fr 18.12.2026 09:00"]);
    expect(r.ziele[0].amStichtag).toBe(96);
  });
  it("chaque cible a sa maturité ; avant : « erster Vergleich möglich am … » ; sans valeur : « nicht gemessen »", () => {
    const r = G.prognoseGerecht(p, { reife, werte }, berlinMinuten("2026-12-17", "09:00"));
    expect(r.ziele.map((z) => z.stand)).toEqual(["gemessen", "gemessen", "nicht_reif"]);
    expect(r.ziele[2].text).toBe("LN akzeptiert: erster Vergleich möglich am 21.12.2026");
    expect(r.ziele[0].spaeter).toEqual([]);
    expect(r.dokumentLuecke.text).toBe("Dokumentationslücke nicht gemessen");
    const leer = G.prognoseGerecht(p, {}, berlinMinuten("2026-12-22", "09:00"));
    expect(leer.ziele.map((z) => z.text)).toEqual(["Plan, später neu gelesen: nicht gemessen", "Durchführung festgestellt: nicht gemessen", "LN akzeptiert: nicht gemessen"]);
  });
});

describe("clé AUS : concept:v2_zeit_genau_1219 — même sortie qu'avant", () => {
  it("la clé n'est AN que si read_from vaut \"an\"", () => {
    expect(G.ZEIT_GENAU_SCHLUESSEL).toBe("concept:v2_zeit_genau_1219");
    expect([G.zeitGenauAn(undefined), G.zeitGenauAn({}), G.zeitGenauAn({ "concept:v2_zeit_genau_1219": "aus" }), G.zeitGenauAn({ "concept:v2_zeit_genau_1219": "an" })]).toEqual([false, false, false, true]);
  });
  it("zeit/index.js exporte exactement la même liste qu'avant (genau.js n'y est pas)", () => {
    expect(Object.keys(Z).sort()).toEqual(["AENDERUNGEN","ANSICHTEN","ARBEITSSTAENDE","ARBITRAGE","GLIEDER","GLOSSAR","HORIZONTE","ISTZIELE","LESE_STAENDE","NICHT_GEMESSEN","RELATION_ARTEN","ZEIT_SCHLUESSEL","abhaengigeSchluesse","angleichen","antwortGilt","ausfuehrungsBasis","bedarfsDeckung","bestaetigungsLuecke","deckungUndMachbarkeit","dokumentDeckung","einsatzBereitschaft","ersterStart","fakt","fehlerMasse","frageSchluessel","fristStand","gemeinsamerVerdikt","gesamtFrisch","gewinnKombiniert","gewinnMarginal","gleicheBasis","horizontVon","istMontag","kennzahl","korrekturenNach","lesung","lokalerTag","messungErgaenzen","nachweisImZeitraum","naechsteWoche","neuBewerten","operationEinmal","planBestaetigung","prognose","prognoseGegenIst","pruefeEngagement","pruefeFakt","pruefeMessung","pruefeOperation","pruefeRelation","pruefeResultat","pruefeSlot","pruefeSzenario","quelleBewerten","reihenAusKetteWoche","reihenfolge","relationGiltAm","reserve","slotUeberbucht","stundenJeDienst","varianteNeuBerechnen","vergleichBericht","verlustFestgestellt","wahrscheinlichkeitErlaubt","wissenAm","zusatzKosten"]);
  });
  it("le moteur aktiviert rend la même sortie (cas témoins du banc zeit, inchangés)", () => {
    const b = Z.quelleBewerten({ name: "fz", gelesen: false }, JETZT);
    expect(b).toEqual({ name: "fz", zustand: "nicht gelesen", schluss: "Kein Schluss über den Rest möglich", verhalten: "letzten datierten Wert zeigen, neu lesen", fuerVerdikt: "nicht gelesen" });
    const p = Z.prognose({ id: "p1", ausgegeben: berlinMinuten("2026-12-07", "09:00"), faellig: berlinMinuten("2026-12-14", "00:00"), umfang: "A", regelVersion: "v1", wert: 100, ziele: ["plan", "durchfuehrung", "nachweis"] });
    expect(Z.prognoseGegenIst(p, { plan: 96, durchfuehrung: 90, nachweis: 82 }, JETZT).abweichungen.map((a) => a.text)).toEqual(["Plan, später neu gelesen: −4 Std.", "Durchführung festgestellt: −10 Std.", "LN akzeptiert: −18 Std."]);
    expect(Z.horizontVon(JETZT + 600, JETZT)).toBe("24h");
  });
  it("seul l'écran ansicht/zeit (C2-ECRAN-ZEIT, derrière ses deux clés) importe genau.js : AUS = app identique à l'octet", () => {
    const treffer = [];
    const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f);
      if (statSync(p).isDirectory()) { if (f !== "node_modules" && f !== "__tests__") lauf(p); continue; }
      if (!/\.(jsx?|mjs)$/.test(f) || /\.test\./.test(f) || p === join(ZEIT, "genau.js")) continue;
      if (/["'][^"']*zeit\/genau(\.js)?["']|["']\.\/genau(\.js)?["']/.test(readFileSync(p, "utf8"))) treffer.push(p.slice(SRC.length + 1));
    } };
    lauf(SRC);
    expect(treffer).toEqual(["modules/v2/ansicht/ausfuehrung/basis1220.js", "modules/v2/ansicht/zeit/V2ZeitBand.jsx", "modules/v2/ansicht/zeitluecken1220/vierDaten.js"]);   // + vierDaten.js : clé concept:v2_vier_daten_basis_1220 (lot 16 n°105, AUS = écran identique, banc vier-daten-basis-1220)   // + basis1220.js : clé concept:v2_ausfuehrung_basis_1220 (AUS = écran identique, banc ausfuehrung-basis-1220)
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

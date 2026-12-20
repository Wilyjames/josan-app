// V2 · F30 C2-RESSOURCE-RETOUR — banc concept 16.2 / 16.3 / 16.7 « remise en service » (véhicule réparé, matériel de
// retour, personne « wieder da »). Données ENTIÈREMENT fictives (sites A, B ; véhicules FZ-… ; personnes P-…).
// À lancer sous TZ=UTC ET TZ=Europe/Berlin : mêmes résultats (minutes epoch, jours de Berlin par le kern).
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { rueckkehrErkennen, mitRueckkehr, rueckkehrAn, V2_RUECKKEHR_SCHALTER, NACHLAUF, RK_TEXT } from "../rueckkehr.js";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { materialPruefen } from "../material.js";
import { tagSegment, berlinMinuten, ZUSTAND } from "../kernBruecke.js";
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

const AN = { an: () => true };
const AUS = { an: () => false };
const tief = (o) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(tief); } return o; };

// ── Fuhrpark tel que l'app le tient (state:fuhrpark) ──
const fzRoh = () => tief([
  { id: "FZ-1", kennzeichen: "FZ-1", status: "werkstatt", panneWerkstatt: { panneId: "E-1", vorher: "verfuegbar" } },
  { id: "FZ-2", kennzeichen: "FZ-2", status: "werkstatt" },                                           // mis à la main
  { id: "FZ-3", kennzeichen: "FZ-3", status: "werkstatt", panneWerkstatt: { panneId: "E-3", vorher: "verfuegbar" } },
  { id: "FZ-4", kennzeichen: "FZ-4", status: "stillgelegt" },
]);
const ereignisse = () => tief([
  { id: "E-1", fahrzeugId: "FZ-1", typ: "panne", panneStatus: "erledigt" },
  { id: "E-3", fahrzeugId: "FZ-3", typ: "panne", panneStatus: "geschaetzt" },
]);
// ── les mêmes véhicules, lus par fahrzeugeAusApp (Ressource[]) ──
const fzV2 = () => tief(fzRoh().map((f) => ({ typ: "fahrzeug", id: f.id, verfuegbar: [{ von: 0, bis: 9e12 }],
  eigenschaften: { kennzeichen: f.kennzeichen, status: f.status, sperre: null, sitze: 4, reserve: null, zulaessigFuer: null, extern: false } })));
const SEG16 = { von: berlinMinuten("2026-12-16", "06:00"), bis: berlinMinuten("2026-12-16", "16:00") };
const SEG17 = { von: berlinMinuten("2026-12-17", "06:00"), bis: berlinMinuten("2026-12-17", "16:00") };
const fzBedarf = (seg) => [{ engagementId: "E-A", baustelle: "A", segment: seg, personen: 2, fahrer: [{ personId: "P-1", fuehrerschein: "gueltig" }] }];

// ── Material (concept 7.8 l. 555 : la radio de retour sur B ne sert à A qu'après contrôle et transfert) ──
const artikel = () => tief([{ id: "RAD", name: "Funkgerät", imLager: 0, jeBaustelle: { B: 2 }, defekt: 0, bestand: 2 },
  { id: "LAM", name: "Lampe", imLager: 0, jeBaustelle: { B: 1 }, defekt: 0, bestand: 1 }]);
const plan = () => tief([
  { artikelId: "RAD", menge: 2, segment: tagSegment("2026-12-14"), baustelle: "B", engagementId: "plan:B:14" },
  { artikelId: "RAD", menge: 2, segment: tagSegment("2026-12-15"), baustelle: "B", engagementId: "plan:B:15" },
]);
const matBedarf = (seg) => [{ engagementId: "M-A", baustelle: "A", segment: seg, posten: [{ artikelId: "RAD", name: "Funkgerät", menge: 2 }] }];

// ── Personnes ; le juge d'absence rend un objet AVEC motif : il ne doit jamais ressortir ──
const mitarbeiter = () => tief([{ id: "P-1", name: "P Eins" }, { id: "P-2", name: "P Zwei" }]);
const antraege = () => tief([{ maId: "P-1", von: "2026-12-13", bis: "2026-12-15", typ: "krank", grund: "Grippe" }]);
const abwesenheitAm = ({ antraege: l }, ma, iso) => l.find((a) => a.maId === ma.id && a.von <= iso && iso <= a.bis) || null;

const STICH = "2026-12-14";
const eingabeErkennen = () => ({ stichtag: STICH, tage: ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"],
  fahrzeugeRoh: fzRoh(), ereignisse: ereignisse(), artikel: artikel(), plan: plan(), mitarbeiter: mitarbeiter(), antraege: antraege(), abwesenheitAm });

describe("concept 16.6 — clé concept:v2_ressource_rueckkehr_1219 AUS = app identique", () => {
  it("la clé est AUS par défaut (carte vide)", () => {
    expect(V2_RUECKKEHR_SCHALTER).toBe("concept:v2_ressource_rueckkehr_1219");
    expect(rueckkehrAn()).toBe(false);
  });
  it("AUS : rien n'est détecté, et l'entrée ressort telle quelle (même référence)", () => {
    expect(rueckkehrErkennen(eingabeErkennen(), AUS)).toEqual({ zurueck: [], offen: [], quellen: {} });
    expect(rueckkehrErkennen(eingabeErkennen())).toEqual({ zurueck: [], offen: [], quellen: {} });   // clé réelle
    const e = { fahrzeuge: fzV2(), artikel: artikel(), reservierungen: plan() };
    const erkannt = rueckkehrErkennen(eingabeErkennen(), AN);
    expect(mitRueckkehr(e, erkannt, AUS).eingabe).toBe(e);
    expect(mitRueckkehr(e, erkannt).eingabe).toBe(e);   // clé réelle
  });
  it("moteurs aktiviert : même sortie qu'avant, clé AUS (fahrzeugePruefen, materialPruefen)", () => {
    const e = { fahrzeuge: fzV2(), artikel: artikel(), reservierungen: plan() };
    const k = mitRueckkehr(e, rueckkehrErkennen(eingabeErkennen(), AN), AUS).eingabe;
    expect(fahrzeugePruefen({ bedarfe: fzBedarf(SEG16), fahrzeuge: k.fahrzeuge, quellen: { fuehrerscheine: "gelesen" } }))
      .toEqual(fahrzeugePruefen({ bedarfe: fzBedarf(SEG16), fahrzeuge: fzV2(), quellen: { fuehrerscheine: "gelesen" } }));
    expect(materialPruefen({ bedarfe: matBedarf(SEG17), artikel: k.artikel, reservierungen: k.reservierungen }))
      .toEqual(materialPruefen({ bedarfe: matBedarf(SEG17), artikel: artikel(), reservierungen: plan() }));
  });
  it("aucun fichier de l'app n'importe le moteur (bundle inchangé tant qu'un écran ne le monte pas)", () => {
    const HIER = dirname(fileURLToPath(import.meta.url));
    const SRC = join(HIER, "../../../..");
    const alle = (d) => readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory()
      ? (x.name === "__tests__" || x.name === "node_modules" ? [] : alle(join(d, x.name))) : (/\.(js|jsx)$/.test(x.name) ? [join(d, x.name)] : [])));
    const nutzer = alle(SRC).filter((f) => /ressourcen\/rueckkehr\.js$/.test(f) === false && /from\s+["'][^"']*\/rueckkehr\.js["']/.test(readFileSync(f, "utf8")));
    // TRAIN-PRET-7 (décision C3) : 858a418706 (concept:v2_rueckkehr_ecran_1220, AUS = octet, fiche concept-v2-rueckkehr-ecran-1220.md)
    // monte le moteur dans anschluss/rueckkehrEcht1220.js — seul appelant, registre exact.
    expect(nutzer.map((f) => relative(SRC, f)).sort()).toEqual(["modules/v2/anschluss/rueckkehrEcht1220.js"]);
  });
});

describe("concept 16.2 l. 1219 / 16.7 l. 1270 — véhicule réparé", () => {
  const r = () => rueckkehrErkennen(eingabeErkennen(), AN);
  it("panne « erledigt » qui avait mis le véhicule en Werkstatt → de retour au jour du calcul, sans délai", () => {
    const fz = r().zurueck.filter((x) => x.typ === "fahrzeug");
    expect(fz.map((x) => x.id)).toEqual(["FZ-1"]);
    expect(fz[0].ab).toBe(tagSegment(STICH).von);
    expect(fz[0].nachlauf).toBe(NACHLAUF.fahrzeug);
    expect(fz[0].text).toBe(`FZ-1: ${RK_TEXT.FAHRZEUG}`);
  });
  it("Werkstatt à la main jamais libéré (dit « Rückkehr nicht gelesen ») ; panne en cours ; stillgelegt : rien", () => {
    const x = r();
    expect(x.offen.filter((o) => o.typ === "fahrzeug").map((o) => o.id)).toEqual(["FZ-2", "FZ-3"]);
    expect(x.offen[0].text).toBe(`FZ-2: ${RK_TEXT.FAHRZEUG_OFFEN}`);
    expect(x.zurueck.some((z) => z.id === "FZ-4")).toBe(false);
  });
  it("le calcul V2 sur la copie : FZ-1 est de nouveau attribuable ; l'entrée n'est pas touchée", () => {
    const e = { fahrzeuge: fzV2() };
    const avant = JSON.stringify(e);
    const vorher = fahrzeugePruefen({ bedarfe: fzBedarf(SEG16), fahrzeuge: e.fahrzeuge, quellen: { fuehrerscheine: "gelesen" } });
    expect(vorher.verdikte[0].zustand).toBe(ZUSTAND.NICHT_MOEGLICH);
    const { eingabe } = mitRueckkehr(e, r(), AN);
    const nachher = fahrzeugePruefen({ bedarfe: fzBedarf(SEG16), fahrzeuge: eingabe.fahrzeuge, quellen: { fuehrerscheine: "gelesen" } });
    expect(nachher.verdikte[0].zustand).toBe(ZUSTAND.BEREIT);
    expect(nachher.verdikte[0].fahrzeugId).toBe("FZ-1");
    expect(JSON.stringify(e)).toBe(avant);
    expect(eingabe.fahrzeuge.find((f) => f.id === "FZ-2").eigenschaften.status).toBe("werkstatt");
  });
  it("Fuhrpark non lu → « nicht gelesen », aucun retour inventé", () => {
    const x = rueckkehrErkennen({ ...eingabeErkennen(), ereignisse: null }, AN);
    expect(x.quellen.Fahrzeuge).toBe("nicht gelesen");
    expect(x.zurueck.some((z) => z.typ === "fahrzeug")).toBe(false);
  });
});

describe("concept 5 l. 309 + 7.8 l. 555 + 16.3 l. 1234 — matériel de retour après contrôle et transport", () => {
  const r = () => rueckkehrErkennen(eingabeErkennen(), AN);
  it("2 Funkgeräte sur B, plan à B jusqu'au 15.12 → au Lager le 17.12 00:00 Berlin (fin du 15 + 1 jour)", () => {
    const m = r().zurueck.filter((x) => x.typ === "material");
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ id: "RAD", baustelle: "B", menge: 2, nachlauf: 1440 });
    expect(m[0].ab).toBe(tagSegment("2026-12-17").von);
    expect(new Date(m[0].ab * 60000).toISOString()).toBe("2026-12-16T23:00:00.000Z");
  });
  it("la lampe sur B sans jour prévu : aucun retour inventé — « Rückgabe nicht gelesen »", () => {
    const o = r().offen.filter((x) => x.typ === "material");
    expect(o).toEqual([{ typ: "material", id: "LAM", baustelle: "B", menge: 1, text: `1 × Lampe auf B: ${RK_TEXT.MATERIAL_OFFEN}` }]);
  });
  it("A le 16.12 : toujours manquant ; A le 17.12 : servi — sur la copie seulement", () => {
    const e = { artikel: artikel(), reservierungen: plan() };
    const { eingabe } = mitRueckkehr(e, r(), AN);
    const am16 = materialPruefen({ bedarfe: matBedarf(SEG16), artikel: eingabe.artikel, reservierungen: eingabe.reservierungen });
    const am17 = materialPruefen({ bedarfe: matBedarf(SEG17), artikel: eingabe.artikel, reservierungen: eingabe.reservierungen });
    expect(am16.verdikte[0].zustand).not.toBe(ZUSTAND.BEREIT);
    expect(am17.verdikte[0].zustand).toBe(ZUSTAND.BEREIT);
    const ohne = materialPruefen({ bedarfe: matBedarf(SEG17), artikel: e.artikel, reservierungen: e.reservierungen });
    expect(ohne.verdikte[0].zustand).not.toBe(ZUSTAND.BEREIT);
    expect(e.artikel[0].imLager).toBe(0);
    expect(e.reservierungen).toHaveLength(2);
  });
});

describe("concept 5 l. 307 « le motif d'absence reste dans le module autorisé » — personne « wieder da »", () => {
  const r = () => rueckkehrErkennen(eingabeErkennen(), AN);
  it("absente jusqu'au 15.12 → « wieder da ab 16.12.2026 » ; présente tout du long → rien", () => {
    const p = r().zurueck.filter((x) => x.typ === "person");
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ id: "P-1", abTag: "2026-12-16", text: "wieder da ab 16.12.2026", nachlauf: 0 });
    expect(p[0].ab).toBe(tagSegment("2026-12-16").von);
  });
  it("jamais de motif : ni « krank » ni « Grippe » dans le résultat ni dans la copie", () => {
    const x = r();
    const { eingabe } = mitRueckkehr({ personen: [{ typ: "person", id: "P-1", verfuegbar: [], eigenschaften: { sperren: [] } }] }, x, AN);
    const s = JSON.stringify([x, eingabe]);
    expect(s).not.toMatch(/krank|grippe/i);
    expect(eingabe.personen[0].eigenschaften.wiederDa).toBe("2026-12-16");
  });
  it("juge ou demandes non lus → « nicht gelesen », personne n'est dit de retour", () => {
    const x = rueckkehrErkennen({ ...eingabeErkennen(), abwesenheitAm: null }, AN);
    expect(x.quellen.Abwesenheiten).toBe("nicht gelesen");
    expect(x.zurueck.some((z) => z.typ === "person")).toBe(false);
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

// ============================================================
//  V2 · ZEIT (R-A, vague 2) — banc des sections 02, 06.1/06.3–06.7, 13.1–13.6, 16.3, 16.8, 19.1–19.2.
//  Données fictives, aucun nom réel, aucune écriture. TZ=UTC et TZ=Europe/Berlin donnent le même résultat.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync, statSync } from "node:fs"; import { istPaie, istPaieMigration } from "../../../../../scripts/paie-garde.mjs";   // garde de paie (C 19.12, COORD) ; readdirSync = __ohnePaie (RECETTE) plus bas
import * as Z from "../index.js";
import * as kern from "../../kern/index.js";
import * as l0 from "../../l0/index.js";
import * as lvModell from "../../modell/lv.js"; import * as entscheidungModell from "../../dossier/entscheidung.js"; import * as fragilitaetModell from "../../resilienz/fragilitaet.js";   // AUDIT 19 G2
import { schichtSegment, segment, berlinMinuten } from "../../kern/zeit.js";
import { postenEinmal } from "../../l0/regeln.js";
import { reinheit } from "../../kern/__tests__/reinheit.js"; import * as autonomie from "../../autonomie/index.js";   // V2-SELBST LOT 4 : glossaire « Selbstständigkeit » → effektiveStufe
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
const ZEIT = resolve(HIER, ".."), V2 = resolve(ZEIT, ".."), SRC = resolve(V2, "../.."), WURZEL = resolve(SRC, "..");
const N = schichtSegment("2026-12-14", "22:00", "06:00");
const JETZT = berlinMinuten("2026-12-15", "01:40");

// ============================================================
describe("§2 · ce que montrent les écrans", () => {
  const pruefen = (x) => ({ zustand: x.offen ? "nicht_moeglich" : "bereit", fehlend: x.offen ? [{ funktion: "SI", segment: x.segment, anzahl: 1 }] : [], quellen: { wochenplan: "gelesen" } });
  // concept 2.1 : même verdict (id, état) depuis Lage, Wochenplan et Vergleich
  it("2.1 : la même question donne le même verdict (id et état) depuis Lage, Wochenplan et Vergleich", () => {
    const frage = { engagementId: "b:B|2026-12-14|22:00", segment: N, domaene: "personal", offen: true };
    const r = Z.ANSICHTEN.map((a) => Z.gemeinsamerVerdikt(a, frage, pruefen));
    expect(new Set(r.map((x) => x.verdikt.id)).size).toBe(1);
    expect(r.map((x) => x.verdikt.zustand)).toEqual(["nicht_moeglich", "nicht_moeglich", "nicht_moeglich"]);
    expect(r[0].verdikt.id).toBe(Z.frageSchluessel(frage));
    expect(r.map((x) => x.titel)).toEqual(["Lage · b:B|2026-12-14|22:00", "Wochenplan · b:B|2026-12-14|22:00", "Vergleich · b:B|2026-12-14|22:00"]);
  });
  it("2.2 / R51 : 280,5 Std. geplant, 211,5 bestätigt → 69 Std. noch zu klären, 75,4 %, Stornierungen sichtbar, nie ein Verlust", () => {
    const s = [{ id: "s1", stunden: 211.5, stand: "bestaetigt" }, { id: "s2", stunden: 60, stand: "offen", ueberfaellig: true }, { id: "s3", stunden: 9, stand: "offen" },
      { id: "s4", stunden: 8, stand: "storniert", wirksamAb: "2026-12-14" }];
    const r = Z.bestaetigungsLuecke(s, { tag: "14.12." });
    expect([r.geplant, r.bestaetigt, r.luecke, r.quote.text, r.ueberfaellig, r.verlust]).toEqual([280.5, 211.5, 69, "75,4 %", 1, null]);
    expect(r.satz).toBe("69 Std. noch zu klären · 211,5 von 280,5 Std. bestätigt · 14.12.");
    expect(r.storniert).toEqual([{ id: "s4", stunden: 8, wirksamAb: "2026-12-14" }]);
  });
  it("2.2 : une Schicht travaillée sans confirmation préalable est une anomalie explicite", () => {
    expect(Z.bestaetigungsLuecke([{ id: "x", stunden: 8, stand: "ohne_bestaetigung_gearbeitet" }]).anomalie).toEqual([{ id: "x", text: "gearbeitet ohne vorherige Bestätigung" }]);
  });
  // concept 2.3 : « −53 » et « 6 offen · machbar » coexistent, avec leur explication
  it("2.3 : « −53 » et « 6 offen · machbar » coexistent, avec l'explication ; le contrôle commun ajoute sa ligne", () => {
    const ohne = Z.deckungUndMachbarkeit({ deckung: { personentageFehlen: 53, kw: 51 }, machbarkeit: { offen: 6, machbar: 6 } });
    expect(ohne.zeilen.map((z) => z.satz)).toEqual(["53 Personentage fehlen rechnerisch · KW 51 · nach Funktion", "6 offene Stellen einzeln geprüft · gemeinsame Besetzung noch offen"]);
    expect(ohne.widerspruch).toBe(false);
    expect(ohne.einstellungenOffen).toBe("Anzahl der Einstellungen unbestimmt");
    const g = postenEinmal([{ id: "a", engagementId: "A", funktion: "SI", segment: N }, { id: "b", engagementId: "B", funktion: "SI", segment: N }], [{ id: "X", funktionen: ["SI"] }]);
    const mit = Z.deckungUndMachbarkeit({ deckung: { personentageFehlen: 53, kw: 51 }, machbarkeit: { offen: 6, machbar: 6 }, gemeinsam: g });
    expect(mit.zeilen[2].satz).toBe("1 von 2 Posten gemeinsam besetzbar · 1 fehlen");
  });
  // concept 2.4 et concept 2.5 : le Vergleich dit ce qu'il recalcule ; une conclusion sur un plan non lu attend
  it("2.4 / 2.5 : le Vergleich dit ce qu'il a recalculé ; une conclusion qui dépend du plan non lu attend", () => {
    expect(Z.vergleichBericht({ neuBerechnet: ["B", "A"], unveraendert: ["C"], quellen: { plan_kw52: "nicht gelesen", plan_kw51: "gelesen" } }).text)
      .toBe("2 neu berechnet · 1 unverändert · nicht gelesen: plan_kw52");
    const s = Z.abhaengigeSchluesse([{ id: "k1", braucht: ["plan_kw52"], text: "Reserve reicht" }, { id: "k2", braucht: ["plan_kw51"], text: "A gedeckt" }], { plan_kw51: "gelesen" });
    expect(s.map((x) => [x.stand, x.text])).toEqual([["wartet", "wartet auf: plan_kw52 (nicht gelesen)"], ["gilt", "A gedeckt"]]);
  });
});

// ============================================================
describe("§6.1 · sept maillons, la paie jamais lue", () => {
  it("7 maillons dans l'ordre ; « Freigegeben » ne rechnet aucun Lohn", () => {
    expect(Z.GLIEDER.map((g) => g.label)).toEqual(["Beauftragt", "Geplant", "Bestätigt", "Durchgeführt", "Nachgewiesen", "Freigegeben", "Bilanz"]);
    expect(Z.GLIEDER[5].regel).toContain("keinen Lohn");
  });
});

describe("§6.3 · trois calculs : exposition, gain marginal, gain combiné", () => {
  // Équipe de 16 h sur A : il faut un lit ET du matériel. B : 12 h fermes, dont le matériel peut être pris.
  const rechne = (fest) => (aktionen) => {
    const lit = aktionen.includes("bett"), mat = aktionen.includes("material"), transfer = aktionen.includes("transfer");
    const A = { bereit: (lit || transfer) && (mat || transfer) ? 16 : 0 };
    const B = { bereit: transfer ? 0 : 12, fest: fest ? 12 : 0 };
    return { A, B };
  };
  it("lit seul 0, matériel seul 0, les deux +16 ; la phrase recommande la combinaison", () => {
    expect(Z.gewinnMarginal(rechne(false), [], "bett").netto).toBe(0);
    expect(Z.gewinnMarginal(rechne(false), [], "material").netto).toBe(0);
    const k = Z.gewinnKombiniert(rechne(false), [], ["bett", "material"]);
    expect(k.beste).toMatchObject({ aktionen: ["bett", "material"], netto: 16 });
    expect(k.satz).toBe("bett allein: 0 Std. · material allein: 0 Std. · zusammen: 16 Std.");
  });
  it("transférer le matériel du site voisin : +4 sur les deux sites, ÉCARTÉ si les 12 h sont fermes", () => {
    const frei = Z.gewinnMarginal(rechne(false), [], "transfer");
    expect([frei.netto, frei.verworfen]).toEqual([4, false]);
    const fest = Z.gewinnMarginal(rechne(true), [], "transfer");
    expect([fest.netto, fest.verworfen, fest.grund]).toEqual([4, true, "Feste Stunden gehen verloren: B 12 Std."]);
  });
});

describe("§6.4 · indicateurs et dénominateurs", () => {
  it("dénominateur nul : « ohne Bezug » si l'absence de besoin est établie, sinon « nicht gemessen »", () => {
    expect(Z.kennzahl("x", 0, 0, { bedarfFestgestellt: true }).quote.text).toBe("ohne Bezug");
    expect(Z.kennzahl("x", 0, 0).quote.text).toBe("nicht gemessen");
  });
  it("couverture sans source indépendante → « Basis Plan » ; confirmation globale ET des seules Schichten échues", () => {
    expect(Z.bedarfsDeckung({ zugeteiltZulaessig: 80, festBestellt: 100 }).basis).toBe("Basis Plan");
    const s = [{ stunden: 8, bestaetigt: true, beginn: JETZT - 600 }, { stunden: 8, bestaetigt: false, beginn: JETZT - 60 }, { stunden: 8, bestaetigt: false, beginn: JETZT + 600 }];
    const b = Z.planBestaetigung(s, JETZT);
    expect([b.gesamt.quote.text, b.faellig.quote.text]).toEqual(["33,3 %", "50 %"]);
  });
  it("préparation, preuve dans le délai, perte établie, réserve, couverture documentaire, coût supplémentaire partiel", () => {
    expect(Z.einsatzBereitschaft([{ stunden: 16, alleBedingungenGeprueft: true }, { stunden: 16, teilteam: true }, { stunden: 8, quelleUnbekannt: true }]))
      .toMatchObject({ teilteams: 16, quelleUnbekannt: 8 });
    const n = Z.nachweisImZeitraum([{ stunden: 8, faelligAm: JETZT - 10, nachweisAm: JETZT - 20 }, { stunden: 8, faelligAm: JETZT - 10 }, { stunden: 8, faelligAm: JETZT + 10 }], JETZT);
    expect([n.quote.text, n.nichtFaellig]).toEqual(["50 %", 8]);
    expect(Z.verlustFestgestellt([{ stunden: 8, zustand: "endgueltig_nicht_erbracht" }, { stunden: 8, zustand: "nicht_erfasst" }]).text).toBe("8 Std. endgültig verloren · 1 Fälle offen, nicht als Verlust gezählt");
    expect(Z.reserve([{ id: "X", funktionen: ["SI", "SA"], frei: true }, { id: "X", funktionen: ["SA"], frei: true }], { funktion: "SA" }).anzahl).toBe(1);
    expect(Z.dokumentDeckung([{ bestimmbar: true }, { bestimmbar: false }]).quote.text).toBe("50 %");
    const k = Z.zusatzKosten({ renfort: 320, location: 0 }, { renfort: 320, location: null, bett: null });
    expect([k.zustand, k.fehlend]).toEqual(["teilweise", ["bett", "location"]]);
  });
});

describe("§6.5 · l'échéance change le sens de la couleur", () => {
  it("demain → wartet ; hier et absent → überfällig (rouge seulement avec un responsable) ; refusé → Korrektur ; inobservable → zu prüfen", () => {
    expect(Z.fristStand({ faelligAm: JETZT + 1440 }, JETZT).stand).toBe("wartet");
    expect(Z.fristStand({ faelligAm: JETZT - 1440, verantwortlich: "LN-Management" }, JETZT)).toEqual({ stand: "ueberfaellig", ton: "gefahr", text: "überfällig · zuständig: LN-Management" });
    expect(Z.fristStand({ faelligAm: JETZT - 1440 }, JETZT).ton).toBe("warnung");
    expect(Z.fristStand({ abgelehnt: true }, JETZT).stand).toBe("korrektur");
    expect(Z.fristStand({ beobachtbar: false }, JETZT).stand).toBe("zu_pruefen");
  });
  it("une urgence irréversible dans 10 min passe avant un grand écart hebdomadaire, et la règle est dite", () => {
    const r = Z.reihenfolge([{ id: "woche", abweichung: 157 }, { id: "nacht", abweichung: 2, unumkehrbarAb: JETZT + 10 }], JETZT);
    expect(r.map((x) => [x.id, x.regel])).toEqual([["nacht", "wird in 10 Min. unumkehrbar"], ["woche", "größte Abweichung zum Ziel"]]);
  });
});

describe("§6.6 · rapprocher deux indicateurs en trois gestes", () => {
  it("base dite, recalcul sur les Schichten communes, reliquat expliqué (propres, sans identité)", () => {
    const lage = { name: "Lage", fenster: { von: "2026-12-14", bis: "2026-12-15" }, schichten: [{ id: "a", stunden: 8, zaehlt: true }, { id: "b", stunden: 8, zaehlt: false }, { id: "", stunden: 4, zaehlt: true }] };
    const ziele = { name: "Ziele", fenster: { von: "2026-12-07", bis: "2026-12-16" }, schichten: [{ id: "a", stunden: 8, zaehlt: true }, { id: "b", stunden: 8, zaehlt: true }, { id: "c", stunden: 8, zaehlt: true }] };
    const r = Z.angleichen(lage, ziele);
    expect(r.gleicheBasis).toBe(false);
    expect([r.gleicherUmfang.schichten, r.gleicherUmfang.Lage.text, r.gleicherUmfang.Ziele.text]).toEqual([2, "50 %", "100 %"]);
    expect(r.rest).toEqual({ nurA: { name: "Lage", stunden: 0 }, nurB: { name: "Ziele", stunden: 8 }, ohneIdentitaet: 4 });
  });
});

describe("§6.7 · heures distinctes sans effacer le travail de chaque service", () => {
  const P = [{ id: "p", segment: N, teilbar: true }];
  it("logement 22–2, matériel 0–6 : 8 Std. communes ; Unterkunft 4, Material 6 restent à chaque service ; une alerte sans poste est à part", () => {
    const r = Z.stundenJeDienst(P, [
      { postenId: "p", ursache: "u", dienst: "Unterkunft", segment: schichtSegment("2026-12-14", "22:00", "02:00") },
      { postenId: "p", ursache: "m", dienst: "Material", segment: schichtSegment("2026-12-15", "00:00", "06:00") },
      { ursache: "x", dienst: "Fuhrpark", stundenGeschaetzt: 3 },
    ]);
    expect([r.gemeinsam.minutenBedroht / 60, r.jeDienst.Unterkunft / 60, r.jeDienst.Material / 60]).toEqual([8, 4, 6]);
    expect(r.ohnePosten).toEqual({ anzahl: 1, stundenGeschaetzt: 3 });
  });
  it("deux causes complètes : « 8 Std. bedroht · 2 Ursachen · 0 Std. durch einen einzelnen Eingriff · 8 Std., wenn alle behoben sind »", () => {
    const r = Z.stundenJeDienst([{ id: "p", segment: N }], [{ postenId: "p", ursache: "u", dienst: "Unterkunft" }, { postenId: "p", ursache: "m", dienst: "Material" }]);
    expect(r.text).toBe("8 Std. bedroht · 2 Ursachen · 0 Std. durch einen einzelnen Eingriff · 8 Std., wenn alle behoben sind");
  });
  it("deux personnes distinctes aux mêmes heures restent deux contributions", () => {
    const r = Z.stundenJeDienst([{ id: "p1", segment: N }, { id: "p2", segment: N }], [{ postenId: "p1", ursache: "u", dienst: "Unterkunft" }, { postenId: "p2", ursache: "u", dienst: "Unterkunft" }]);
    expect(r.jeDienst.Unterkunft / 60).toBe(16);
  });
});

// ============================================================
describe("§13 · le temps, la prévision et la qualité des données", () => {
  it("13.1 : horizons ; un acte réel repart du présent", () => {
    expect([JETZT - 1, JETZT + 30, JETZT + 600, JETZT + 3 * 1440, JETZT + 20 * 1440, JETZT + 60 * 1440, JETZT + 200 * 1440].map((t) => Z.horizontVon(t, JETZT)))
      .toEqual(["vergangen", "jetzt", "24h", "7t", "30t", "90t", "jenseits"]);
    expect(Z.ausfuehrungsBasis(JETZT - 1440, JETZT)).toEqual({ basis: JETZT, hinweis: "Vor jeder Ausführung wird der heutige Stand neu gelesen." });
  });
  it("13.2 : quatre dates ; ce qu'on savait lundi matin ≠ résultat corrigé ; la correction est présentée à part", () => {
    const montag = berlinMinuten("2026-12-14", "08:00");
    const f1 = Z.fakt({ id: "f1", wert: 8, wirkung: berlinMinuten("2026-12-14", "06:00"), meldung: berlinMinuten("2026-12-14", "06:30"), eingang: berlinMinuten("2026-12-14", "07:00"), pruefung: montag });
    const f2 = Z.fakt({ id: "f2", wert: 6, wirkung: f1.wirkung, eingang: berlinMinuten("2026-12-15", "10:00"), ersetzt: "f1" });
    expect(Z.wissenAm([f1, f2], montag).map((f) => f.wert)).toEqual([8]);
    expect(Z.wissenAm([f1, f2], JETZT + 1440).map((f) => f.wert)).toEqual([6]);
    expect(Z.korrekturenNach([f1, f2], montag).map((f) => f.id)).toEqual(["f2"]);
    expect(Z.lokalerTag(schichtSegment("2026-12-14", "22:00", "06:00").bis)).toBe("2026-12-15");
  });
  it("13.3 : six états de source et la conclusion permise ; pas d'indicateur global frais si une dépendance critique ne l'est pas", () => {
    const b = [
      Z.quelleBewerten({ name: "plan", gelesen: true, zeilen: 0 }, JETZT),
      Z.quelleBewerten({ name: "bett", gelesen: true, vollstaendig: false }, JETZT),
      Z.quelleBewerten({ name: "fz", gelesen: false }, JETZT),
      Z.quelleBewerten({ name: "lager", gelesen: true, stand: JETZT - 3000, maxAlter: 1440 }, JETZT),
      Z.quelleBewerten({ name: "ln", gelesen: true, widerspruch: true }, JETZT),
      Z.quelleBewerten({ name: "abw", erlaubt: false }, JETZT),
    ];
    expect(b.map((x) => [x.zustand, x.fuerVerdikt])).toEqual([["gelesen", "gelesen"], ["teilweise", "nicht gelesen"], ["nicht gelesen", "nicht gelesen"], ["veraltet", "nicht gelesen"], ["widerspruch", "nicht gelesen"], ["nicht erlaubt", "nicht gelesen"]]);
    expect(b[0].schluss).toBe("Nichts im tatsächlich abgefragten Umfang");
    expect(Z.gesamtFrisch(b, ["plan", "fz"])).toEqual({ frisch: false, text: "Nicht aktuell: fz" });
  });
  // concept 13.4 : prévision vérifiable, comparée à la référence simple, pas de probabilité sans validation
  it("13.4 : erreur moyenne, biais, part évaluable, comparés à la référence simple ; pas de probabilité sans validation", () => {
    const r = Z.fehlerMasse([{ prognose: 100, ist: 90, referenz: 80 }, { prognose: 100, ist: 110, referenz: 100 }, { prognose: 100, ist: null, grund: "Woche nicht dokumentiert" }]);
    expect([r.auswertbar, r.ausgegeben, r.mae, r.bias, r.referenzMae, r.besserAlsReferenz]).toEqual([2, 3, 10, 0, 10, false]);
    expect(r.ausgeschlossen).toEqual(["Woche nicht dokumentiert"]);
    expect(Z.fehlerMasse([{ prognose: 1, ist: null }]).text).toBe("0 von 1 auswertbar · Fehler nicht gemessen");
    expect(Z.wahrscheinlichkeitErlaubt({ validiertAusserhalbAnpassung: false, faelle: 100 })).toBe(false);
  });
  it("13.5 / R55 : cible nommée à la sauvegarde ; 96 / 90 / 82 → −4 / −10 / −18, jamais additionnés ; avant maturité, la date de la première comparaison", () => {
    const p = Z.prognose({ id: "p1", ausgegeben: berlinMinuten("2026-12-07", "09:00"), faellig: berlinMinuten("2026-12-14", "00:00"), umfang: "Baustelle A", regelVersion: "v1", wert: 100, ziele: ["plan", "durchfuehrung", "nachweis"] });
    expect(Z.prognoseGegenIst(p, {}, berlinMinuten("2026-12-10", "09:00")).text).toBe("Prognose gespeichert · erster Vergleich möglich ab 2026-12-14");
    const r = Z.prognoseGegenIst(p, { plan: 96, durchfuehrung: 90, nachweis: 82 }, JETZT);
    expect(r.abweichungen.map((a) => a.text)).toEqual(["Plan, später neu gelesen: −4 Std.", "Durchführung festgestellt: −10 Std.", "LN akzeptiert: −18 Std."]);
    expect(Z.prognoseGegenIst(p, { plan: 96 }, JETZT).stand).toBe("ergebnis_unvollstaendig");
    expect(() => Z.prognose({ id: "p", ausgegeben: 1, faellig: 2, regelVersion: "v1", wert: 1, ziele: ["irgendwas"] })).toThrow();
    expect(Z.ersterStart([], JETZT)).toBe("Keine Prognose für diesen Zeitraum gespeichert");
    expect(Z.ersterStart([p], berlinMinuten("2026-12-08", "09:00"))).toBe("Prognose gespeichert am 2026-12-07 · erster Vergleich möglich am 2026-12-14");
  });
  // concept 13.6 : semaine suivante illisible → hypothèse datée, réponse tardive ignorée, variante recalculée
  it("13.6 : semaine suivante illisible → hypothèse datée, application en attente ; réponse tardive ignorée ; variante recalculée si la version change", () => {
    const n = Z.naechsteWoche({ stand: "fehler", letzteVollstaendig: { zeitpunkt: berlinMinuten("2026-12-14", "18:00"), umfang: "KW 52, alle Baustellen", version: "v7" }, zustaendig: "Einsatzleitung" }, JETZT);
    expect([n.verwendbar, n.variante]).toEqual([false, "hypothese"]);
    expect(n.text).toBe("Fehler beim Lesen · Letzte vollständige Lesung 2026-12-14 18:00 · KW 52, alle Baustellen · Variante nur als Annahme ansehbar, Anwendung wartet · zuständig: Einsatzleitung");
    expect(Z.naechsteWoche({ stand: "leer" }, JETZT).verwendbar).toBe(true);
    expect(Z.antwortGilt({ montag: "2026-12-14", anfrageId: "q1" }, { montag: "2026-12-21", anfrageId: "q2" })).toBe(false);
    const v = { id: "var1", basisVersion: "v7", posten: [{ id: "a", wer: "X" }, { id: "b", wer: "Y" }] };
    const r = Z.varianteNeuBerechnen(v, { version: "v8" }, () => ({ posten: [{ id: "a", wer: "X" }, { id: "b", wer: "Z" }] }));
    expect([r.original.id, r.neu.basisVersion, r.neu.eltern, r.betroffen]).toEqual(["var1", "v8", "var1", ["b"]]);
    expect(Z.varianteNeuBerechnen(v, { version: "v7" }, () => { throw new Error("nicht rechnen"); }).neu).toBeNull();
  });
});

// ============================================================
describe("§16.3 · contrats de données ; §5.3 / §5.5 relations et états", () => {
  it("fait, relation, engagement, créneau, scénario, résultat, opération, mesure", () => {
    expect(Z.pruefeFakt({ id: "f", quelle: "plan", objekt: "s1", zustand: "ok", version: "1", gelesenAm: 1, wirkung: segment(0, 60) }).ok).toBe(true);
    expect(Z.pruefeFakt({ id: "f" }).ok).toBe(false);
    expect(Z.pruefeRelation({ von: "p", nach: "s", art: "pflicht", quelle: "plan", version: "1", beginn: 0, ende: 100 }).ok).toBe(true);
    expect(Z.relationGiltAm({ beginn: 0, ende: 100 }, 150)).toBe(false);
    expect(Z.pruefeEngagement({ id: "e", nachfrage: "Auftrag", baustelle: "A", einheit: "Std.", prioritaet: 1, kommerziell: "fest", segment: N, volumenFest: 16, volumenErkundung: 8 }).fehler)
      .toEqual(["Engagement: feste und erkundende Volumen getrennt halten"]);
    const slot = { id: "s", kapazitaet: 2, ort: "Lager", reservierung: "x", segment: N };
    expect(Z.pruefeSlot(slot).ok).toBe(true);
    expect(Z.slotUeberbucht(slot, [{ menge: 2, segment: N }, { menge: 1, segment: N }])).toEqual({ spitze: 3, ueber: 1 });
    expect(Z.pruefeSzenario({ id: "s", autor: "Dispo", basis: { plan: "v7" }, ablauf: 1, aenderungen: [] }).ok).toBe(true);
    expect(Z.gleicheBasis({ basis: { plan: "v7", lager: "v2" } }, { basis: { plan: "v8", lager: "v2" } })).toEqual({ gleich: false, unterschiede: ["plan"] });
    expect(Z.pruefeResultat({ id: "r", rechenzeitMs: 3, summeMinuten: 480, zuteilungen: [{ segment: N }] }).ok).toBe(true);
    expect(Z.pruefeResultat({ id: "r", rechenzeitMs: 3, summeMinuten: 960, zuteilungen: [{ segment: N }] }).ok).toBe(false);
    const op = { id: "o", entscheidungId: "d", verantwortlich: "Dispo", freigabe: "ja", version: "1", anfrageSchluessel: "k1", status: "gesendet" };
    expect(Z.pruefeOperation(op).ok).toBe(true);
    expect(Z.operationEinmal([op, { ...op, id: "o2" }])).toMatchObject({ doppelt: 1 });
    const spur = { prognose: 100, beobachtungen: [] };
    expect(Z.messungErgaenzen(spur, { ist: 90 })).toMatchObject({ prognose: 100, beobachtungen: [{ ist: 90 }] });
    expect(Z.pruefeMessung({ population: "A", referenzzeit: 1, ergebnis: 2 }).ok).toBe(true);
  });
  it("5.5 : seule la réalité constatée écrit ; une copie n'écrit jamais", () => {
    expect(Object.entries(Z.ARBEITSSTAENDE).filter(([, v]) => v.schreibt).map(([k]) => k)).toEqual(["real"]);
  });
});

describe("§16.8 · recalculer ou demander un nouvel accord", () => {
  const dossier = { abhaengig: { s1: ["v2", "v1"], bett1: ["v3"] }, operationenOffen: ["op2", "op1"] };
  it("horaire/qualification → recalcul, nouvel accord si les conséquences changent ; lit/stock → recalcul ; droit → nouvel accord ; libellé → rien", () => {
    expect(Z.neuBewerten({ art: "zeit_oder_quali", objektId: "s1" }, dossier)).toMatchObject({ ungueltig: ["v1", "v2"], entscheidung: "neu_rechnen" });
    expect(Z.neuBewerten({ art: "zeit_oder_quali", objektId: "s1" }, { ...dossier, folgenGeaendert: true }).entscheidung).toBe("neue_zustimmung");
    expect(Z.neuBewerten({ art: "bett_oder_bestand", objektId: "bett1" }, dossier)).toMatchObject({ ungueltig: ["v3"], entscheidung: "neu_rechnen" });
    expect(Z.neuBewerten({ art: "nachweis_korrigiert", objektId: "x" }, dossier).entscheidung).toBe("neu_rechnen");
    expect(Z.neuBewerten({ art: "recht_oder_mandat", objektId: "x" }, dossier)).toMatchObject({ ungueltig: ["op1", "op2"], entscheidung: "neue_zustimmung" });
    expect(Z.neuBewerten({ art: "nur_bezeichnung", objektId: "s1" }, dossier)).toMatchObject({ ungueltig: [], entscheidung: "beibehalten" });
  });
});

// ============================================================
describe("§19 · glossaire = noms du kern ; arbitrages tranchés", () => {
  const module = { "kern/zeit.js": kern, "kern/vertrag.js": kern, "kern/verdikt.js": kern, "l0/messung.js": l0, "l0/regeln.js": l0, "zeit/zahlen.js": Z, "zeit/lage.js": Z, "zeit/zeitachse.js": Z, "zeit/vertraege.js": Z, "autonomie/zulaessigkeit.js": autonomie, "modell/lv.js": lvModell, "dossier/entscheidung.js": entscheidungModell, "resilienz/fragilitaet.js": fragilitaetModell };   // + AUDIT 19 G2 (18.12) : pointeurs LV, Verlauf, Resilienz corrigés
  it("chaque terme pointe vers un nom de code qui existe", () => {
    for (const g of Z.GLOSSAR) {
      const [ort, name] = g.code.split("#");
      const datei = { Vernetzung: "src/lib/vernetzung/stufe.js" }[ort] || ort;   // A30 : « Vernetzung » nommée sans chemin dans glossar.js (banc stufe-v1)
      if (datei.startsWith("src/")) {   // A30 (19.12) : pointeur hors V2 (Projektierung, Netz) → l'export existe dans ce fichier
        const text = readFileSync(new URL(`../../../../../${datei}`, import.meta.url), "utf8");
        expect(new RegExp(`^export (async )?(function|const|class) ${name}\\b`, "m").test(text), `${g.begriff} → ${g.code}`).toBe(true);
        continue;
      }
      expect(module[datei], g.begriff).toBeTruthy();
      expect(name in module[datei], `${g.begriff} → ${g.code}`).toBe(true);
    }
    expect(Z.GLOSSAR.length).toBeGreaterThanOrEqual(23);
  });
  it("arbitrage « unteilbar » appliqué par le code : sans `teilbar`, lever une cause sur deux ne rend aucune heure", () => {
    expect(Z.ARBITRAGE.unteilbar).toBe(true);
    const r = l0.stundenEinmal([{ id: "p", segment: N }], [{ postenId: "p", ursache: "a", segment: schichtSegment("2026-12-14", "22:00", "02:00") }, { postenId: "p", ursache: "b", segment: schichtSegment("2026-12-15", "00:00", "06:00") }]);
    expect(r.gewinn.a).toBe(0);
  });
  it("arbitrage « Preise » : un prix absent reste « nicht gemessen »", () => {
    expect(l0.messText(l0.messwert({ wert: null, einheit: "€" }))).toBe("nicht gemessen");
  });
});

// ============================================================
describe("pureté, paie, AUS", () => {
  const alle = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? (f === "__tests__" ? [] : alle(join(d, f))) : f.endsWith(".js") ? [join(d, f)] : []));
  it("zeit : aucun supabase, paquet, réseau ; reste dans v2 ; n'importe jamais la paie", () => {
    for (const f of alle(ZEIT)) {
      const r = reinheit(f, { erlaubtUnter: V2 });
      expect(r.verboten, f).toEqual([]);
      expect(r.dateien.filter((d) => /lohn|AbwesenheitenView/i.test(d)), f).toEqual([]);
    }
  });
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises. ») :
  // la liste fermée V2_HOSTS (seuls les hôtes nommés importent la V2, chacun ses cibles) est retirée : elle bloquait le concept.
  it("la clé du module zeit", () => {
  // ROUGES 1218 : la garde d'hier cherchait le TEXTE « modules/v2/ » (un test qui lit stil.js par chemin la faisait tomber) et
  // ne voyait pas les imports RELATIFS (« ../../v2/… »). Elle juge maintenant les vraies instructions import / export … from /
  // import(), résolues, hors __tests__ et hors fichiers de test ; seuls les HÔTES NOMMÉS ci-dessous, chacun vers SES cibles,
  // ont le droit d'importer v2 — chacun ne rend ni ne lit rien clé AUS (clé entre parenthèses ; bancs de l'écran ou du raccord).
  // Tout autre importeur, ou une autre cible chez un hôte nommé, est rouge.
  const V2_HOSTS = {
    "src/modules/zwillingRegler/leitstandPremium/lageErgebnis.js": ["ansicht/schalter.js"],   // T4 (QUELLEN) : la porte de visibilité de la Lage, rien d'autre
    "src/modules/zwillingRegler/leitstand/Leitstand.jsx": ["ansicht/V2LageKopf.jsx", "ansicht/warum/kachelWeg.js", "ansicht/bedingungen/BedingungenLibell.jsx"],   // + QUELLEN L4 (concept:v2_bedingungen_libell_1218 ; arbitrage COORD 21:55) ;   // concept:v2_ecran_lage_1217 ; V2-MZ Lot C·A (concept:v2_warum_1218, arbitrage COORD 21:31) : AUS = la porte onGehZu elle-même, zeitraumStart absent
    "src/modules/zwillingRegler/etape7/ReglerSeite.jsx": ["ansicht/V2Vergleich.jsx", "ansicht/V2Krise.jsx", "ansicht/V2Selbst.jsx", "ansicht/zwilling/V2Zwilling.jsx", "ansicht/pilot/pilotHost.jsx"], "src/modules/tagesbericht/components/TagesberichteTeam.jsx": ["ansicht/zwilling/V2Zwilling.jsx"],   // concept:v2_ecran_vergleich_1217 / _krise / _selbst ; fenêtre P D-2 (ReglerSeite et TagesberichteTeam → V2Zwilling.jsx) : concept:v2_ecran_steuerung / _szenarien / _modi_1218 (AUS : null, banc zwilling-d2-1218) ; C2-PILOT : concept:v2_pilot_1219 (concept 17.3, 17.4)
    "src/modules/zwillingRegler/f5bAppHosts.js": ["ansicht/planHost.jsx"], "src/lib/v2Zufuhr.js": ["anschluss/werkzeugTor.js", "anschluss/zusatz.js"],   // concept:v2_ecran_wochenplan_1217 ; A61 (C) : la Zufuhr de QuellenBand, hors V2
    "src/modules/planspiel1215/host/PlanspielTor.jsx": ["ansicht/stadt/stadtHost.jsx"],   // concept:v2_ecran_stadt_1217
    "src/modules/ma-design/MaHeute.jsx": ["ansicht/terrain/V2TerrainMa.jsx"],   // V2-TERRAIN (AUS : rien rendu, rien lu)
    "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx": ["ansicht/fahrgemeinschaft/FgEcht.jsx", "ansicht/fahrgemeinschaft/fgEcht.js"],   // I167c/03 (R58, concept:v2_fg_echt_1219 AUS : fgEchtLesen rend { aus: true }, FgEcht rend null) ; hôte autorisé I167e
    "src/modules/signale1216/anbindung.js": ["anschluss/signaleTor.js"],   // concept:v2_signale_1218 (AUS : [])
    "src/lib/assistent/wissen/stellen.js": ["anschluss/assistent.js", "anschluss/schalter.js"],   // V2-RACCORD assistent (v2AssistentAn, AUS : rien)
    "src/modules/tagesbericht/v2BueroRelais.js": ["anschluss/appStand.js"],   /* RACCORD A52 (b) : concept:v2_buero_listen_1219 (AUS : import() jamais exécuté, rien de déposé) */
    "src/modules/tagesbericht/index.js": ["ansicht/mz/host.jsx", "audit104/HeuteZuerst.jsx", "anschluss/EchtAnsicht.jsx", "a53/rueckgabeLesen.js"],   /* V2-MZ A53-3 (fix:v2_a53_rueckweg_1219) : la porte des décisions du retour posée hors v2 (supabase.js tire la paie) ; AUS : jamais appelée */   /* RACCORD (19.12) : « Heute zuerst » concept:v2_audit_10_4_1219 (AUS : l'élément d'hier) */   // V2-MZ (reprise/v2-mz-1218) : concept:v2_ecran_mz_1217, mitV2Mz enveloppe MeinZwilling.jsx (à l'octet, il n'importe pas v2)
    // Libellés §10.2 (V2-TERRAIN LOT 3b, concept:v2_libellen_1218) : libellDazu rend l'élément de l'hôte TEL QUEL clé AUS ; le modèle est pur,
    // calculé sur des chiffres que l'hôte a déjà (aucune lecture). AUS = HTML identique : bancs libellen-1218 (WochePruefenErgebnis, Kraftstoff, Cockpit).
    "src/modules/einsatzsteuerung/components/WochePruefen.jsx": ["ansicht/libellen/LibellZeile.jsx", "ansicht/libellen/modell.js"],   // Machbarkeit au-dessus du résultat
    "src/modules/tagesbericht/components/TeamCockpit.jsx": ["ansicht/libellen/LibellZeile.jsx", "ansicht/libellen/modell.js"],   // Tagesberichte (cockpitDaten().gesamt)
    "src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx": ["ansicht/libellen/LibellZeile.jsx", "ansicht/libellen/modell.js"],   // Kraftstoff (Anfragen déjà lues)
    "src/modules/zwillingRegler/premium/MeinZwillingD1.jsx": ["ansicht/ausfuehrung/V2Ausfuehrung.jsx", "ansicht/entscheidung/EntscheidungAnlegen.jsx"],   // A2 (19.12) : concept:v2_entscheidung_anlegen_1219, entscheidungDazu() AUS = null (banc entscheidung-anlegen-a2 ①) ; LOT E (18.12) : concept:v2_ausfuehrung_1218 (+ v2_dossier_1218), ausfuehrungDazu() AUS = null, rien lu (banc ausfuehrung-e ①)
    "src/modules/planspiel1215/host/innenMotor.jsx": ["quellen/stempel.js", "quellen/QuellStempel.jsx", "anschluss/appStand.js", "anschluss/echt.js"],   /* RACCORD (19.12) : MONTAGES 1218 — tampon QUELLEN (montagen.js quellenStempelAn) ; Quartiere E5 (quartiereAn, import() au premier affichage) ; AUS : rien ; keine-paie vert (stempel, appStand, echt) ; QuellStempel.jsx n'importe que i18n et stempel.js */   "src/modules/bestaetigung/repository.js": ["kern/appTor.js"],   /* fusion prod (SELBST 19.12), même ligne pour garder les numéros de ligne des preuves : */ // I161b (19.12, fix:v2_bestaetigt_ungelesen_1219) : dépôt du RÉSULTAT « porte de confirmation chargée » (porte sans import)
    "src/modules/planspiel1215/lesen/quartiere.js": ["kern/zeit.js"],   // PLANSPIEL-2 E5 (clé planspiel:quartiere_echt_1218 AUS) : lecteur pur des quartiers, berlinTeile seulement (pur, aucune lecture)
    // Audit 10.4 · E-7 (V2-MZ, concept:v2_audit_10_4_1219 ; AUS : null, l'adresse n'est pas lue) : le cas arrivé de Mein Zwilling.
    "src/modules/unterkunft/components/FallNacht.jsx": ["ansicht/mz/fallOrt.js"],   // « Bett prüfen » → la nuit du cas
    "src/modules/material/components/FallEinheiten.jsx": ["ansicht/mz/fallOrt.js"],   // « Material bereitstellen » → les unités du cas
    // QUELLEN (19.12) — contrôle ÉTROIT : la cible est un module PUR SANS AUCUN import (banc keine-paie vert pour elle) ; l'hôte ne
    // fait que lui DÉPOSER ce qu'il a déjà, et rend la même valeur (rien de rendu, rien de lu en plus).
    "src/modules/bestaetigung/hooks.js": ["quellen/bestaetigungVersion.js"],   // A15 #107 : fix:bestaetigung_version_1219 AUS = rien déposé, même Map (banc bestaetigung-version-marken-a15-1219 ④)
    "src/supabase.js": ["kern/appTor.js", "anschluss/vertretungSicht1219.js"],   // QUELLEN 19.12 (COORD) : + import() DYNAMIQUE de la porte de la suppléance (A56 n°29 ; sicht.js reste une feuille ; banc vertretung-porte-1219) — A61 #121 : la porte commune se remplit du client (getter) ; aucune lecture, aucun rendu (banc app-tor-a61-1219 ③)
    "src/components/FaulerBildschirm.jsx": ["kern/appTor.js"],   // A61 #121 : la porte reçoit `faul` ; rendu identique prouvé (banc app-tor-a61-1219 ②)
    // V2 F16 (c2-chat-ereignis cc0e8ad3db + c2-relecture 9e4af07e67) : zwilling:chat_ereignis_1219 — AUS : useChatEreignisse ne calcule ni n'émet
    // rien ; einmalTorSetzen ne fait que poser la porte (jamais appelée). Banc : chiffres-einsatz-1215 ② (useC2Quellen = base hors F16, clé fausse).
    // C3 K-ROUGES-ESSAI-B (19.12) : I167c/I167d R58 (5666636c95, patch C1 r58-fg/03) — concept:v2_fg_echt_1219 AUS : fgEchtLesen rend
    // { aus: true } sans rien lire, FgEcht rend null (DOM identique) ; cibles exactes épinglées aussi par r58-hote-architektur ⑤.
    "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx": ["ansicht/fahrgemeinschaft/FgEcht.jsx", "ansicht/fahrgemeinschaft/fgEcht.js"],
    "src/modules/zwillingRegler/q6/q6Korrelation.js": ["kern/zeit.js"],   // K-Q6 f05f4bc6e68 (fix:v2_q6_korrelation_1219, AUS) : isoWoche/istIsoTag du noyau, ajouté exprès
    "src/modules/schale/erstesBild.js": ["zeit/glossar.js"],   // CORRIGÉ-BANC inter-lots train 6 : F10 6441f08add (concept:v2_erstes_bild_1219, AUS) — ARBITRAGE.erstesBild lu dans le glossaire
    "src/modules/smart/components/Lage.jsx": ["ansicht/heuteBuero/HeuteBuero.jsx"],   // CORRIGÉ-BANC inter-lots train 6 : K-HEUTE-BUERO 7c673760e5 (concept:v2_heute_buero_1219, AUS) — heuteBueroDazu
    "src/modules/assistent/wissen/useWissenQuellen.js": ["anschluss/nachDossierQuelle1220.js"],   // K-ROUGES-R7D lot 2 (20.12) : chemin anschluss depuis le git mv de K-ROUGES-T6 3a33ce49ae · CORRIGÉ-BANC inter-lots train 6 (2) : C-ENTSCH assistent_dossier b960372cd1 (concept:v2_assistent_dossier_1220, AUS)
    "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx": ["ansicht/tausch/TauschVerlauf.jsx"],   // CORRIGÉ-BANC inter-lots train 6 (2) : C-DIVERS2 tausch_verlauf 5ecefc1f52 (concept:v2_tausch_verlauf_1220, AUS)
    "src/modules/zwillingRegler/ablaeufeNeu/dossier.js": ["anschluss/schalter.js", "bildschirme/bildschirme.js"],   // CORRIGÉ-BANC inter-lots train 6 (2) : ablaeufe_dossier 3a505e149c (concept:v2_ablaeufe_dossier_1220, AUS)
    "src/modules/zwillingRegler/q2rest/prognoseBasen.js": ["anschluss/schalter.js", "bildschirme/bildschirme.js"],   // CORRIGÉ-BANC inter-lots train 6 (2) : prognose_ist c0370a7d03 (concept:v2_prognose_ist_1220, AUS)
    "src/hooks/useC2Quellen.js": ["ansicht/kanal/chatHost.js"],   // relais de v2/kanal/chatEreignis.js et v2/kanal/einmal.js
    "src/lib/rechte.js": ["kern/appTor.js"], "src/lib/fixProfileSicht1216.js": ["kern/appTor.js"], "src/lib/vernetzung/ausfuehren.js": ["kern/appTor.js"],   /* A61 (DOSSIER) : les gestes déposés ; aucune lecture */   // A61 (2) pilot : hatRecht / meineProfile déposés ; porte vide → fermé ([], false)   // A61 #121 : la porte reçoit `faul` ; rendu identique prouvé (banc app-tor-a61-1219 ②)
    "src/modules/planspiel1215/host/TafelBahnhof1221.jsx": ["ansicht/tafel/V2Tafel.jsx", "ansicht/ressourcen/V2BelegStand.jsx", "ansicht/ressourcen/V2Nachweis.jsx", "anschluss/leserHook.js", "anschluss/schalter.js", "zeit/anzeigeDatum.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221)
    "src/modules/planspiel1215/host/ZeitOrtAnsicht1221.jsx": ["ansicht/zeit/V2ZeitBand.jsx", "ansicht/prognose134/dazu.js", "ansicht/zeitluecken1220/dazu.js", "ansicht/zeit/kopie.js", "anschluss/schalter.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221)
    "src/modules/planspiel1215/host/DossierInnen1221.jsx": ["ansicht/V2Dossier.jsx", "ansicht/entscheidung/EntscheidungAnlegen.jsx", "ansicht/ausfuehrung/V2Ausfuehrung.jsx", "ansicht/V2Krise.jsx", "ansicht/V2Selbst.jsx", "anschluss/EchtAnsicht.jsx"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221)
    "src/modules/planspiel1215/host/WennR3Ansicht1221.jsx": ["ansicht/zwilling/V2Zwilling.jsx"],
    "src/modules/planspiel1215/host/WennSimulation1221.jsx": ["anschluss/appStand.js", "ansicht/szenarienEcht/modell.js"],   // C2 P1 21.12 (planspiel:wenn_simulation_1221, AUS : jamais chargé) : la Probe de l'onglet « Wenn? », calcul des Szenarien réels (Chef : « où fait-on les simulations ? »)   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : V2Modi (§10.3, §10.7)
    "src/modules/planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx": ["ansicht/nutzen/V2Nutzen.jsx", "ansicht/nutzen/schalter.js", "ansicht/zwilling/V2Zwilling.jsx", "ansicht/zwilling/schalter.js", "ansicht/zwilling/steuerungEcht.jsx"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221)
    "src/modules/planspiel1215/host/quartiereTeam1221.js": ["ansicht/teamEcran1219/NeueBaustelleKarte.jsx", "modell/auftrag.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : §3.2, §7.2, §7.6 (postenNachPrioritaet)
    "src/modules/planspiel1215/host/KanalOrt1221.jsx": ["ansicht/tausch/TauschVerlauf.jsx", "ansicht/tausch/tauschVerlaufEcht.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221)
    "src/modules/planspiel1215/host/assistentStimmeBlock1221.jsx": ["gedaechtnis/rahmenZeilen.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : « So wurde gerechnet »
    "src/modules/planspiel1215/host/pupitre/PilotPult.jsx": ["ansicht/pilot/V2Pilot.jsx"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : §17.3, §17.4
    "src/modules/planspiel1215/host/ficheVertrag1221.js": ["anschluss/appStand.js", "anschluss/echt.js", "anschluss/teilRechnen1220.js", "anschluss/vertragEcht.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221)
    "src/modules/planspiel1215/host/TerrainOrt1221.jsx": ["ansicht/terrain/V2TerrainLeitung.jsx", "ansicht/terrain/V2TerrainMa.jsx", "ansicht/terrain/maModell.js", "ansicht/terrain/fiktiv.js", "anschluss/appStand.js", "ansicht/terrain/maEcht.js", "kern/appTor.js"],   // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) ; appStand.js, maEcht.js : autorisation du Chef 21.12, L9 §10.5
  };
  it("AUS = l'app identique : hors src/modules/v2, seuls les hôtes nommés importent v2, chacun ses cibles", () => {
    const treffer = [];
    const rel = (x) => x.slice(WURZEL.length + 1).split("\\").join("/");
    const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (istPaie(p) || /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i.test(p) || /(^|\/)lohn/i.test(p)) continue; /* PAIE : union des deux gardes (fusion prod, COORD2 19.12) */ if (p === V2 || p.startsWith(V2 + "/") || p.startsWith(V2 + "\\")) continue;
      if (statSync(p).isDirectory()) { if (f !== "node_modules" && f !== "__tests__") lauf(p); continue; }
      if (!/\.(jsx?|mjs)$/.test(f) || /\.test\./.test(f)) continue;
      for (const m of readFileSync(p, "utf8").matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)) {
        const ziel = m[1].startsWith(".") ? resolve(dirname(p), m[1]) : m[1];
        if (!(ziel === V2 || ziel.startsWith(V2 + "/") || ziel.startsWith(V2 + "\\") || /(^|\/)modules\/v2\//.test(m[1]))) continue;
        const z = ziel.startsWith(V2) ? ziel.slice(V2.length + 1).split("\\").join("/") : m[1];
        if (!(V2_HOSTS[rel(p)] || []).includes(z)) treffer.push(`${rel(p)} → ${z}`);
      } } };
    lauf(SRC);
    expect(treffer).toEqual([]);
    expect(Z.ZEIT_SCHLUESSEL).toBe("concept:v2_zeit_1216");
  });
  it("§20 / ADAPTATION : chaque référence fichier:ligne citée existe et a au moins cette ligne", () => {
    const quelltexte = new Map();
    const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== "node_modules") lauf(p); } else if (/\.(jsx?|sql|md)$/.test(f) && !istPaie(p) && !istPaieMigration(p)) quelltexte.set(p, null); } };
    lauf(SRC);
    const doc = readFileSync(join(WURZEL, "docs/v2-1216/ADAPTATION.md"), "utf8");
    const refs = [...doc.matchAll(/`([A-Za-z0-9_./-]+\.(?:js|jsx)):(\d+)/g)].map((m) => [m[1], Number(m[2])]);
    expect(refs.length).toBeGreaterThan(40);
    const fehlt = refs.filter(([pfad, zeile]) => {
      const kand = [...quelltexte.keys()].filter((p) => p.endsWith(`/${pfad}`));
      return !kand.some((p) => readFileSync(p, "utf8").split("\n").length >= zeile);
    });
    expect(fehlt).toEqual([]);
  });
});

// ============================================================
describe("lesen · lignes zwilling_kette_woche (forme réelle, valeurs fictives)", () => {
  it("séries datées par lundi → wochenPaare ; semaine sans maillon 1 exclue ; source sans réponse = nicht gelesen", () => {
    const zeilen = [["2026-11-02", 1, 100], ["2026-11-02", 3, 75], ["2026-11-09", 1, 100], ["2026-11-09", 3, 90], ["2026-11-09", 5, 35],
      ["2026-11-16", 1, 100], ["2026-11-16", 3, 75], ["2026-11-16", 5, 60], ["2026-11-23", 1, 100], ["2026-11-23", 3, 90], ["2026-11-23", 5, 35],
      ["2026-11-30", 1, 100], ["2026-11-30", 3, 75], ["2026-11-30", 5, 60], ["2026-12-07", 1, 100], ["2026-12-07", 5, 35], ["2026-12-14", 3, 80]]
      .map(([montag, glied, stunden]) => ({ montag, glied, stunden }));
    const r = Z.reihenAusKetteWoche(zeilen);
    expect(r[3].map((x) => x.montag)).toEqual(["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"]);
    expect(l0.wochenPaare(r[3], r[5])).toMatchObject({ n: 4, r: -1, zustand: "gemessen" });
    expect(Z.quelleBewerten(Z.lesung("zwilling_kette_woche", { fehler: "HTTP 401" }), JETZT).zustand).toBe("nicht gelesen");
    expect(Z.quelleBewerten(Z.lesung("zwilling_kette_woche", { zeilen }), JETZT).fuerVerdikt).toBe("gelesen");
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

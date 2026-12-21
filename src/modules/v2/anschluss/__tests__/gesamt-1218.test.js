// ============================================================
//  V2-RACCORD LOT 4f — TOUS LES DOMAINES SUR LE CHEMIN RÉEL (ÉTUDE-V2-1 lot A / R5).
//  gesamtPruefen au lieu de personalPruefen seul ; besoins tirés de ce que l'app a ENREGISTRÉ ; « nur Personal geprüft »
//  remplacé par ce qui est vraiment jugé ; fenêtre J−1/J+1 ; Büro ; V1 (Machbarkeit) à côté ; même id partout ; sicht.js.
//  Semaine réelle inventée (_echtWelt.js). Les outils des métiers sont des doublures, sauf la réponse V1 (le vrai wochePruefen).
// ============================================================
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
import { resolve } from "node:path";
import { echtStand, echtWoche, PERSONEN } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { lauf, echteVerdikte, echterPlan, echterVergleich, echteKrise, nichtGeprueftText, _laufLeeren, _laufZaehler } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren, WERKZEUG_NAMEN } from "../werkzeugTor.js";
import { aktuellerLeser, verdikteSicht, planSicht, kriseSicht } from "../sicht.js";
import { appStandTeilMelden, appStandMelden, appStand, _appStandLeeren } from "../appStand.js";
import { personalPruefen } from "../../personal/motor.js";
import { wochePruefen } from "../../../einsatzsteuerung/wochePruefen.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EchtWochenplan } from "../EchtAnsicht.jsx";

const H = "2026-12-16";
const opt = { heute: H };
beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(null); });
afterAll(() => { _werkzeugeLeeren(); rechteLeeren(); schalterLeserSetzen(null); _appStandLeeren(); });

const FUHRPARK = (status = "werkstatt") => ({ fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status, sitze: 5 }], zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
const HAEUSER = [{ id: "H1", name: "Haus Ost", baustelle: "Ost", plaetze: 1, status: "Aktiv", belegungen: [] }];
const MATERIAL = { inventar: [{ id: "A1", name: "Funkgerät", bestand: 1 }], bewegungen: [] };
const PLAN_BUERO = { funktionen: [{ funktion_id: "f1", name: "Disposition", zellen: { "2026-12-14": { art: "gehalten", traeger: [] }, "2026-12-15": { art: "ungedeckt", traeger: [] } } }], raenge: [], fenster: [] };
const WERKZEUGE = { materialVerlauf: () => [{ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso: "2026-12-14", name: "Funkgerät", menge: 2, artikelId: "A1", baustelle: "Nord" }],
  artikelStand: () => ({ imLager: 1, jeBaustelle: {}, defekt: 0, bestand: 1 }) };
const voll = () => echtStand({ fuhrpark: FUHRPARK(), unterkuenfte: HAEUSER, material: MATERIAL, vertretungsplan: PLAN_BUERO });
const von = (vs, id) => vs.find((v) => v.engagementId === id);
const NORD0 = "KW51-2026|0|0", OST = "KW51-2026|2|2", WEST = "KW51-2026|3|3";

describe("① sans autre source : exactement le verdict personnel d'avant, et ce qui n'est pas jugé est dit", () => {
  it("mêmes ids, mêmes états que personalPruefen seul ; « Geprüft: Personal · nicht geprüft: … (raison) »", () => {
    const S = echtStand();
    const l = lauf(S, opt);
    expect(l.r.verdikte.map((v) => [v.id, v.zustand])).toEqual(personalPruefen(l.a.eingabe).verdikte.map((v) => [v.id, v.zustand]));
    for (const v of echteVerdikte(S, opt)) {
      expect(v.gruende.join(" ")).not.toMatch(/Nur Personal geprüft/);
      expect(v.gruende.at(-1)).toBe("Geprüft: Personal · nicht geprüft: Fahrzeug (Fahrzeuge nicht gelesen), Unterkunft (Unterkünfte nicht gelesen), Material (Material nicht gelesen).");
      expect(v.domaenen).toEqual({ personal: v.zustand });
    }
    expect(nichtGeprueftText(l)).toBe("Fahrzeug: nicht geprüft (Fahrzeuge nicht gelesen) · Unterkunft: nicht geprüft (Unterkünfte nicht gelesen) · Material: nicht geprüft (Material nicht gelesen) · Büro: nicht geprüft (Vertretungsplan nicht gelesen) · Katalog: in den Verdikten nicht geprüft.");
  });
});

describe("② chaque domaine, seulement là où l'app a enregistré un besoin", () => {
  it("Fahrzeug : la Zuordnung de MA-05 le 17.12 → West jugé ; véhicule en atelier → nicht möglich ; ailleurs « kein Fahrzeug zugeordnet »", () => {
    const S = echtStand({ fuhrpark: FUHRPARK() });
    const vs = echteVerdikte(S, opt);
    const w = von(vs, WEST);
    expect(w.zustand).toBe("nicht_moeglich");
    expect(w.domaenen).toMatchObject({ fahrzeug: "nicht_moeglich" });
    expect(w.gruende).toContain("Fahrzeug: XX-1: Fahrzeug in der Werkstatt (Panne)");
    expect(w.fehlend).toContain("1 × Fahrzeug: zulässiges Fahrzeug");
    expect(w.gruende.at(-1)).toMatch(/^Geprüft: Personal, Fahrzeug · nicht geprüft: Unterkunft \(Unterkünfte nicht gelesen\), Material/);
    expect(von(vs, OST).gruende.at(-1)).toMatch(/Fahrzeug \(kein Fahrzeug für dieses Team zugeordnet\)/);
    _laufLeeren();
    expect(von(echteVerdikte(echtStand({ fuhrpark: FUHRPARK("verfuegbar") }), opt), WEST).domaenen.fahrzeug).not.toBe("nicht_moeglich");
  });
  it("Unterkunft : une maison active rattachée à Ost → un lit par personne la nuit du 16.12, jugé ; les autres Baustellen : « keine Unterkunft erfasst »", () => {
    const vs = echteVerdikte(echtStand({ unterkuenfte: HAEUSER }), opt);
    const o = von(vs, OST);
    expect(o.domaenen.bett).toBeDefined();
    expect(o.gruende.some((g) => g.startsWith("Unterkunft: "))).toBe(true);
    expect(o.gruende.at(-1)).toMatch(/^Geprüft: Personal, Unterkunft · /);
    expect(von(vs, WEST).gruende.at(-1)).toMatch(/Unterkunft \(keine Unterkunft für diese Baustelle erfasst\)/);
  });
  it("Material : la ligne du Kasten Nord lundi (2 Funkgeräte, 1 en stock) → Nord nicht möglich, le manque nommé ; outil absent : « Materialplan nicht gelesen »", () => {
    const S = echtStand({ material: MATERIAL });
    expect(von(echteVerdikte(S, opt), NORD0).gruende.at(-1)).toMatch(/Material \(Materialplan nicht gelesen\)/);
    v2WerkzeugeSetzen(WERKZEUGE);
    const n = von(echteVerdikte(S, opt), NORD0);
    expect(n.zustand).toBe("nicht_moeglich");
    expect(n.domaenen).toMatchObject({ material: "nicht_moeglich" });
    expect(n.gruende).toContain("Material: Funkgerät: 2 gebraucht, 1 frei — 1 fehlt");
    expect(n.fehlend).toContain("1 × Material: Funkgerät");
  });
  it("Büro : le Vertretungsplan déposé → une ligne par fonction et par jour, à part des Schichten ; 15.12 « niemand hält die Funktion »", () => {
    const S = echtStand({ vertretungsplan: PLAN_BUERO });
    const b = echterPlan(S, opt).buero;
    expect(b.gelesen).toBe(true);
    expect(b.verdikte.map((v) => [v.datum, v.zustand])).toEqual([["2026-12-14", "bereit"], ["2026-12-15", "nicht_moeglich"], ...["16", "17", "18", "19", "20"].map((d) => [`2026-12-${d}`, "zu_bestaetigen"])]);
    expect(b.verdikte.map((v) => v.tag)).toEqual(["Mo 14.12.", "Di 15.12.", "Mi 16.12.", "Do 17.12.", "Fr 18.12.", "Sa 19.12.", "So 20.12."]);
    expect(echteKrise(S, opt).ereignisse).toContainEqual({ art: "fehlt", text: "Büro · Disposition · Di 15.12.: niemand hält die Funktion", domaene: "buero" });
    expect(echterPlan(echtStand(), opt).buero).toEqual({ gelesen: false, text: "Büro: Vertretungsplan nicht gelesen", verdikte: [] });
  });
  it("tout lu et tout enregistré : la phrase « nicht geprüft » d'une Schicht disparaît", () => {
    v2WerkzeugeSetzen(WERKZEUGE);
    const S = echtStand({ fuhrpark: { ...FUHRPARK("verfuegbar"), zuordnungen: [{ id: "z2", fahrzeugId: "F1", mitarbeiterId: "e01", von: "2026-12-14", bis: "2026-12-14" }] },
      unterkuenfte: [{ ...HAEUSER[0], baustelle: "Nord" }], material: MATERIAL });
    expect(von(echteVerdikte(S, opt), NORD0).gruende.at(-1)).toBe("Geprüft: Personal, Fahrzeug, Unterkunft, Material.");
  });
});

describe("③ fenêtre J−1 / J+1", () => {
  const block = (titel, d, uhr, leute) => { const days = Array.from({ length: 7 }, () => ({})); const titles = Array(7).fill(""); days[d] = { uhrzeit: uhr }; titles[d] = titel;
    return { titles, days, pers: leute.map(([f, w]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: f, gemeldet: w[0], maId: w[1] } : {})) })) }; };
  it("la nuit de dimanche (semaine d'avant) compte pour le lundi matin ; les Schichten des bords sont lues, jamais montrées", () => {
    const w51 = echtWoche(); w51.blocks.push(block("Ost", 0, "06:00-14:00", [["SIPO", PERSONEN[4]]]));
    const w50 = { tag: "KW50-2026", monday: "2026-12-07T11:00:00.000Z", blocks: [block("Süd", 6, "22:00-06:00", [["SIPO", PERSONEN[4]]])] };
    const w52 = { tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [block("Süd", 0, "06:00-14:00", [["SIPO", PERSONEN[3]]])] };
    const ohne = echtStand({ weeks: [w51], week: w51 });
    const mit = echtStand({ weeks: [w50, w51, w52], week: w51 });
    const id = "KW51-2026|4|0";
    expect(von(echteVerdikte(ohne, opt), id).gruende.join(" ")).not.toMatch(/MA-05/);
    expect(von(echteVerdikte(mit, opt), id).gruende[0]).toMatch(/^MA-05 steht im Plan auf .*, ist aber nicht mehr zulässig/);
    const l = lauf(mit, opt);
    expect(l.a.eingabe.bedarfe.map((b) => b.engagementId)).toEqual(expect.arrayContaining(["KW50-2026|0|6", "KW52-2026|0|0"]));
    expect([...l.woche].every((x) => x.startsWith("KW51-2026|"))).toBe(true);
    for (const liste of [echteVerdikte(mit, opt), echterPlan(mit, opt).zeilen, v2Lage(mit, opt).verdikte, echterVergleich(mit, opt).varianten[0].verdikte])
      expect(liste.every((x) => String(x.engagementId || x.id).startsWith("KW51-2026|"))).toBe(true);
  });
});

describe("④ V1 à côté, mêmes ids partout, un seul calcul", () => {
  it("la vraie réponse V1 (wochePruefen, hotfix:machbarkeit_paar_1215 AN) rangée par Schicht ; sans l'outil : « nicht gelesen »", () => {
    const S = echtStand();
    expect(lauf(S, opt).v1).toMatchObject({ gelesen: false, text: "V1 (Machbarkeit): nicht gelesen" });
    _laufLeeren();
    schalterLeserSetzen(() => ({ "hotfix:machbarkeit_paar_1215": "an" }));
    v2WerkzeugeSetzen({ wochePruefen });
    const l = lauf(S, opt);
    const echtV1 = wochePruefen({ week: S.week, weeks: S.weeks, sd: S.sd, verf: S.verf, antraege: S.antraege, dokumente: { maDokumente: null, dokumentTypen: null, qualis: S.qualis, schulungen: null }, jetzt: null });
    expect(l.v1).toMatchObject({ gelesen: true, posten: echtV1.posten, luecken: echtV1.luecken });
    const vs = echteVerdikte(S, opt);
    expect(von(vs, OST).v1).toMatch(/^V1 \(Machbarkeit\): .* · 1 offen$/);   // le seul poste ouvert de la semaine
    for (const id of [NORD0, WEST]) expect(von(vs, id).v1).toBe("V1 (Machbarkeit): kein offener Posten");
    expect(v2Lage(S, opt).kopf.v1).toBe(l.v1.text);
  });
  it("le même id dans la Lage, le Wochenplan, le Vergleich (P0 et P1) et la Krise ; P1 recalculé sur tous les domaines", () => {
    v2WerkzeugeSetzen(WERKZEUGE);
    const S = voll();
    const ids = echteVerdikte(S, opt).map((v) => v.id);
    expect(v2Lage(S, opt).verdikte.map((v) => v.id)).toEqual(ids);
    expect(echterPlan(S, opt).zeilen.map((z) => z.verdikt.id)).toEqual(ids);
    const [p0, p1] = echterVergleich(S, opt).varianten;
    expect(p0.verdikte.map((v) => v.id)).toEqual(ids);
    expect(p1.verdikte.map((v) => v.id)).toEqual(ids);
    expect(von(p1.verdikte, NORD0).domaenen.material).toBe("nicht_moeglich");   // une Verstärkung de personnel n'apporte pas de Funkgerät
    expect(echteKrise(S, opt).plaene.P0.verdikte.map((v) => v.id)).toEqual(ids);
  });
  it("un seul calcul pour un même état ; un outil déposé relance le calcul", () => {
    const S = voll();
    echteVerdikte(S, opt); echterPlan(S, opt); v2Lage(S, opt); echterVergleich(S, opt);
    expect(_laufZaehler()).toBe(1);
    v2WerkzeugeSetzen(WERKZEUGE);
    echteVerdikte(S, opt);
    expect(_laufZaehler()).toBe(2);
  });
});

describe("⑤ tout passe par sicht.js : le détail d'un domaine suit le droit du Verlauf de ce domaine", () => {
  it("Teamleiter (sans fuhrpark ni verwaltung) : « Fahrzeug: nicht freigegeben », pas de Büro ; Einsatzleiter : le véhicule ; Verwaltung : le Büro", () => {
    v2WerkzeugeSetzen(WERKZEUGE);
    const S = voll();
    alsProfil("teamleiter");
    let L = aktuellerLeser();
    let w = von(verdikteSicht(echteVerdikte(S, opt), L), WEST);
    expect(w.gruende.filter((g) => g.startsWith("Fahrzeug: "))).toEqual(["Fahrzeug: nicht freigegeben", "Fahrzeug: nicht freigegeben", "Fahrzeug: nicht freigegeben"]);
    expect(JSON.stringify(w)).not.toContain("XX-1");
    expect(von(verdikteSicht(echteVerdikte(S, opt), L), NORD0).gruende).toContain("Material: Funkgerät: 2 gebraucht, 1 frei — 1 fehlt");   // material : droit du Teamleiter
    expect(planSicht(echterPlan(S, opt), L).buero.verdikte).toEqual([]);
    expect(kriseSicht(echteKrise(S, opt), L).ereignisse.some((e) => e.domaene === "buero")).toBe(false);
    alsProfil("einsatzleiter");
    L = aktuellerLeser();
    w = von(verdikteSicht(echteVerdikte(S, opt), L), WEST);
    expect(w.gruende).toContain("Fahrzeug: XX-1: Fahrzeug in der Werkstatt (Panne)");
    alsProfil("verwaltung");
    L = aktuellerLeser();
    expect(planSicht(echterPlan(S, opt), L).buero.verdikte).toHaveLength(7);
    expect(kriseSicht(echteKrise(S, opt), L).ereignisse.some((e) => e.domaene === "buero")).toBe(true);
  });
});

describe("⑥ le relais et la porte des outils", () => {
  it("le Planspiel (ou tout appelant) dépose fuhrpark, unterkuenfte, material, vertretungsplan, katalog par appStandTeilMelden, et ses outils par v2WerkzeugeSetzen", () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    appStandMelden(echtStand(), { an: () => true });
    expect(appStandTeilMelden({ fuhrpark: FUHRPARK(), unterkuenfte: HAEUSER, material: MATERIAL, vertretungsplan: PLAN_BUERO, katalog: [] }, { an: () => true })).toBe(true);
    const st = appStand();
    for (const k of ["fuhrpark", "unterkuenfte", "material", "vertretungsplan", "katalog"]) expect(st[k]).not.toBeNull();
    v2WerkzeugeSetzen(WERKZEUGE);
    expect(echterPlan(st, opt).buero.gelesen).toBe(true);
    expect(von(echteVerdikte(st, opt), NORD0).domaenen.material).toBe("nicht_moeglich");
    expect(WERKZEUG_NAMEN).toEqual(expect.arrayContaining(["fahrzeugNutzungssperre", "fuehrerscheinStatus", "sitzplaetze", "artikelStand", "materialVerlauf", "suchLinks", "suchFiche", "planProjizieren", "wochePruefen"]));
    expect(v2WerkzeugeSetzen({ unbekannt: () => 1, materialVerlauf: "pas une fonction" })).toBe(v2WerkzeugeSetzen({}));   // rien d'autre n'entre
  });
  it("gesamtEcht.js et werkzeugTor.js ne tirent ni la paie ni un module métier", () => {
    for (const f of ["gesamtEcht.js", "werkzeugTor.js", "leserHook.js"]) {
      const d = reinheit(resolve(__dirname, "..", f)).dateien;
      expect(d.filter((x) => /lohn|woche\.js$|vertretungQuelle|fuhrpark\/logic|material\/logic|einsatzsteuerung|supabase/.test(x))).toEqual([]);
    }
  });
});

describe("⑦ à l'écran (clé AN)", () => {
  it("Wochenplan : la bande dit ce qui n'est pas jugé et la réponse V1 ; le Büro pour la Verwaltung, pas pour l'Einsatzleiter", () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    _appStandLeeren();
    v2WerkzeugeSetzen(WERKZEUGE);
    appStandMelden(echtStand(), { an: () => true });
    appStandTeilMelden({ vertretungsplan: PLAN_BUERO, material: MATERIAL }, { an: () => true });
    alsProfil("verwaltung");
    let html = renderToStaticMarkup(h(EchtWochenplan, null));
    expect(html).toContain("data-v2-nicht-geprueft");
    expect(html).toContain("Fahrzeug: nicht geprüft (Fahrzeuge nicht gelesen)"); expect(html).not.toMatch(/0 von \d+ Schichten geprüft \([^)]*nicht gelesen\)/);   // R2 R-2 (19.12)
    expect(html).toContain("V1 (Machbarkeit): nicht gelesen");
    expect(html).toContain("Büro · Funktion je Tag");
    expect(html).toContain("Di 15.12. · Büro · Disposition");
    alsProfil("einsatzleiter");
    html = renderToStaticMarkup(h(EchtWochenplan, null));
    expect(html).not.toContain("Büro · Disposition");
    expect(html).not.toContain("Büro · Funktion je Tag");
  });
});

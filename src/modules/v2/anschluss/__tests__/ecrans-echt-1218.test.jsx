// ============================================================
//  V2-RACCORD LOT 4 (plan 1217) — les écrans V2 sur les DONNÉES RÉELLES, clé concept:v2_echte_daten_1217.
//  ① le modèle réel (echt.js) : semaine lue, verdicts du moteur personal, jamais « bereit » sans les sources obligatoires,
//    mêmes ids dans Lage, Wochenplan, Dossier, Vergleich ; Doppelbelegung ; P1 avec Verstärkung fictive ; Krise ; Berlin.
//  ② le magasin (appStand.js) : AUS = rien ; AN = références déposées, réveil en microtâche, rien de copié.
//  ③ clé AUS (absente, « aus », « AN », « true », vide) : chaque écran rend sa copie, identique même avec un état déposé.
//  ④ clé AN : bandeau des sources au lieu de « Kopie », vues réelles, aucun « bereit », rien écrit.
//  ⑤ gardes : écrans de v2/ansicht sans ligne de plus ; App.jsx et fichiers épinglés intouchés ; textes ; aucune paie.
//  Données INVENTÉES (_echtWelt.js).
// ============================================================
import fs from "node:fs";
import { vorParcours } from "../../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
// src/lib/woche.js (src/modules/zwillingRegler/verhalten/AppZwilling.jsx:12) : attrappe NOMMÉE — les 51 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/woche.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/woche.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["DOPPELFUNKTIONEN_STANDARD", "EINGEBAUTE_CODES", "FUNKTIONEN", "FUNKTIONS_KATALOG", "MAT_STATUS", "NICHT_DURCHGEFUEHRT", "UNVOLLSTAENDIG_TEXT", "aktiveBaustellenNamen", "allEinsaetze", "auslastungStufe", "bestaetigungsTorLesen", "blockDays", "blockHatEinsatz", "buildAbsences", "buildICSWecker", "computeWeek", "effektiveZelle", "eigeneFunktionPruefen", "einsaetzeImZeitraum", "emptyBlock", "fingerprint", "funktionAnzeige", "funktionsCode", "funktionsKuerzel", "funktionsLabel", "geplanteSchicht", "gleicherFingerprint", "hinweisFuer", "isAbsent", "markenNormalisieren", "nextShifts", "niemandVorOrt", "normFeld", "normZeit", "packWeek", "problemSchichten", "ruheVerstoesse", "sakraOf", "schichtenVonQuelleSetzen", "schnappschuss", "setBestaetigungsTor", "setDurchfuehrung", "setEigeneFunktionen", "unpackWeek", "weekAuslastung", "weekEinsaetze", "weekEinsaetzeSichtbar", "weekIndexForDate", "zeileUnvollstaendig", "zusatzNormalisieren", "zusatzZusammenfassen"].map((n) => [n, A(n)])); });
// src/lib/lohn.js (src/lib/bedarfsprognose.js:96) : attrappe NOMMÉE — les 43 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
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
// src/modules/lohn/rechte.js (src/modules/antraege/repository.js:34) : attrappe NOMMÉE — les 4 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../lohn/rechte.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/lohn/rechte.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["NUR_SUIVI_ROLLEN", "darfLohn", "lohnSchreibRollen", "rechtEntzogenText"].map((n) => [n, A(n)])); });
// src/lib/lohnMineurs.js (src/modules/abschluss/repository.js:9) : attrappe NOMMÉE — les 2 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnMineurs.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnMineurs.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LOHN_MINEURS", "lohnMineurAn"].map((n) => [n, A(n)])); });
// src/modules/dateien/lohnexport.js (src/modules/abschluss/repository.js:21) : attrappe NOMMÉE — les 2 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../dateien/lohnexport.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/dateien/lohnexport.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["glockenDateien", "lohnExportRepository"].map((n) => [n, A(n)])); });
// src/modules/antraege/lohnAuditFix1208.js (src/modules/antraege/repository.js:36) : attrappe NOMMÉE — les 3 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../antraege/lohnAuditFix1208.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/antraege/lohnAuditFix1208.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["loeschSperre", "vorschussSperrstandPruefen", "vorschussZielMonat"].map((n) => [n, A(n)])); });
// src/lib/lohnarten.js (src/lib/sentinelle.js:33) : attrappe NOMMÉE — les 2 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnarten.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnarten.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["ABZUG_LOHNARTEN", "VMA_LOHNART"].map((n) => [n, A(n)])); });
// src/lib/lohnsaetze.js (src/modules/notation/antwortIdentitaet.js:20) : attrappe NOMMÉE — les 10 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnsaetze.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnsaetze.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LOHNSAETZE_KEY", "STAMMDATEN_KEY", "darfLohnsaetzePflegen", "gemerkteLohnsaetze", "lohnsaetzeMerken", "ohneLohnTeil", "saetzeLesbar", "stammdatenLesen", "stammdatenSchreiben", "verschmelzen"].map((n) => [n, A(n)])); });
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ECRAN_LAGE, V2_ECRAN_WOCHENPLAN, V2_ECRAN_DOSSIER, V2_ECRAN_VERGLEICH, V2_ECRAN_KRISE } from "../../ansicht/schalter.js";
import { V2_ECHTE_DATEN } from "../schalter.js";
import { appStandMelden, appStand, appStandAbonnieren, _appStandLeeren } from "../appStand.js";
import { echteVerdikte, echterPlan, echteDoppelbelegungen, echterVergleich, echteKrise, segmentText, wocheWaehlen } from "../echt.js";
import { V2LageKopf } from "../../ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "../../ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../../ansicht/V2Dossier.jsx";
import { V2Vergleich } from "../../ansicht/V2Vergleich.jsx";
import { V2Krise } from "../../ansicht/V2Krise.jsx";
import { PlanZwilling as PlanHost } from "../../ansicht/planHost.jsx";
import { KOPIE_SATZ } from "../../ansicht/tranche172.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { echtStand, echtWoche } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
alsProfil("einsatzleiter");   // LOT 4e : les vues réelles passent par le filtre de droits du profil courant

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const ECRANS = { [V2_ECRAN_LAGE]: "an", [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECRAN_DOSSIER]: "an", [V2_ECRAN_VERGLEICH]: "an", [V2_ECRAN_KRISE]: "an" };
const AN = { ...ECRANS, [V2_ECHTE_DATEN]: "an" };
beforeEach(() => _appStandLeeren());
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const melden = (s) => appStandMelden(s, { an: () => true });
const OST_MI = "KW51-2026|2|2";
// mercredi : seul MA-04 (déjà à Ost) est disponible → le poste SAKRA (code 150) d'Ost n'a personne
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };

describe("① le modèle réel", () => {
  it("la semaine affichée, les heures en Berlin", () => {
    expect(wocheWaehlen(echtStand(), "")).toMatchObject({ von: "2026-12-14", bis: "2026-12-20" });
    expect(wocheWaehlen({ weeks: [echtWoche()] }, "2026-12-16").von).toBe("2026-12-14");
    const p = echterPlan(echtStand());
    expect(p.zeilen.map((z) => z.zeit)).toEqual(["Mo 14.12., 22–6 Uhr", "Mo 14.12., 22–6 Uhr", "Di 15.12., 22–6 Uhr", "Mi 16.12., 6–14 Uhr", "Do 17.12., 8–16:30 Uhr"]);
    expect(segmentText(p.zeilen[0].verdikt.segment)).toBe("Mo 14.12., 22–6 Uhr");
  });
  it("juges SANS PAIE (LOT 4b) : Qualifikationen et Abwesenheiten « gelesen » ; Dokumente et Schulungen non relayées → toujours pas « bereit »", () => {
    const v = echteVerdikte(echtStand());
    expect(v).toHaveLength(5);
    expect(v.some((x) => x.zustand === "bereit")).toBe(false);
    for (const x of v) {
      expect(x.quellen).toMatchObject({ Wochenplan: "gelesen", Stammdaten: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen",
        "Mitarbeiter-Dokumente": "nicht gelesen", Schulungen: "nicht gelesen" });
      expect(x.zeile).toMatch(/^(zu bestätigen|nicht möglich)/);
      expect(x.gruende.some((g) => /^Quelle nicht gelesen/.test(g))).toBe(false);   // les pastilles le disent déjà
    }
    // Ost : le poste SAKRA ouvert au plan est tenu dans la solution commune par une personne titrée et disponible
    expect(v.find((x) => x.engagementId === OST_MI).zustand).toBe("zu_bestaetigen");
  });
  it("juges sans paie : titre expiré la veille → la personne n'est plus admissible ; absence genehmigt → idem", () => {
    const abgelaufen = echtStand(); abgelaufen.qualis = abgelaufen.qualis.map((q) => (q.maId === "e05" ? { ...q, ablauf: "2026-12-16" } : q));
    const west = (s) => echteVerdikte(s).find((x) => x.baustelle === "West");
    expect(west(abgelaufen).gruende.join(" ")).toMatch(/MA-05/);
    const urlaub = echtStand({ antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
    expect(west(urlaub).gruende.join(" ")).toMatch(/MA-05/);
    expect(JSON.stringify(echteVerdikte(urlaub))).not.toMatch(/[Uu]rlaub/);   // jamais le motif
    const beantragt = echtStand({ antraege: [{ typ: "urlaub", status: "beantragt", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
    expect(west(beantragt).gruende.join(" ")).not.toMatch(/MA-05/);
  });
  it("mêmes ids dans Lage, Wochenplan, Dossier, Vergleich", () => {
    const s = echtStand();
    const lage = echteVerdikte(s).map((x) => x.id).sort();
    expect(echterPlan(s).zeilen.map((z) => z.verdikt.id).sort()).toEqual(lage);
    expect(echterVergleich(s).varianten[0].verdikte.map((x) => x.id).sort()).toEqual(lage);
    const d = echteDoppelbelegungen(s).faelle;
    for (const v of d[0].verdikte) expect(lage).toContain(v.id);
  });
  it("Dossier : MA-01 deux fois lundi soir (Nord et Süd) ; la solution commune le dit", () => {
    const d = echteDoppelbelegungen(echtStand());
    expect(d.faelle.map((f) => [f.person, f.zeit, f.baustellen])).toEqual([["MA-01", "Mo 14.12., 22–6 Uhr", ["Nord", "Süd"]]]);
    expect(d.faelle[0].satz.length).toBeGreaterThan(10);
  });
  it("Vergleich : P1 comble le poste ouvert avec une Verstärkung fictive ; aucun prix", () => {
    const ost = echteVerdikte(MITTWOCH_NEIN()).find((x) => x.engagementId === OST_MI);
    expect(ost).toMatchObject({ zustand: "nicht_moeglich", fehlend: ["1 × 150"] });
    const [p0, p1] = echterVergleich(MITTWOCH_NEIN()).varianten;
    expect(p0.posten).toBe("9 von 10");
    expect(p1.posten).toBe("10 von 10");
    expect(p0.zustand).toBe("nicht_moeglich");
    expect(p1.zustand).toBe("zu_bestaetigen");
    expect(p1.zusatz).toMatch(/Verstärkung.*angenommen, nichts gespeichert · Kosten: nicht gemessen/); expect(p1.zusatz).not.toMatch(/Kopie/);   // HOTFIX7 : jamais « Kopie » avec les données réelles
    expect(JSON.stringify([p0, p1])).not.toMatch(/€/);
  });
  it("Krise : les manques réels, la Doppelbelegung, les sources non lues, le repli", () => {
    const k = echteKrise(MITTWOCH_NEIN());
    expect(k.titel).toBe("Diese Woche fehlt etwas.");
    const t = k.ereignisse.map((e) => e.text);
    expect(t).toContain("MA-01 zweimal eingeplant · Mo 14.12., 22–6 Uhr (Nord und Süd)");
    expect(t).not.toContain("Quelle nicht gelesen: Qualifikationen");
    expect(t).toContain("Quelle nicht gelesen: Mitarbeiter-Dokumente");
    expect(t).toContain("Ost · Mi 16.12., 6–14 Uhr: 1 × 150");
    expect(k.bedeutung[0]).toEqual({ was: "Dienst-Std. im Plan (alle Posten)", wert: "81 Std." });   // 5 Schichten × 2 Posten : 4 × 8 + 8,5 = 40,5 Std. par poste
  });
  it("rien de lu : tout « nicht gelesen », aucune ligne inventée", () => {
    expect(echteVerdikte(null)).toEqual([]);
    expect(echterPlan(null).zeilen).toEqual([]);
    expect(echteKrise(null).titel).toBe("Diese Woche: nicht gelesen.");   // I158f : plan non lu → « nicht gelesen », jamais « fehlt nichts »
  });
});

describe("② le magasin", () => {
  it("clé AUS : rien n'est déposé", () => {
    expect(appStandMelden(echtStand())).toBe(false);
    expect(appStand()).toBe(null);
  });
  it("clé AN : références déposées ; mêmes références → personne réveillé ; réveil en microtâche", async () => {
    const s = echtStand();
    let n = 0; const ab = appStandAbonnieren(() => { n += 1; });
    expect(melden(s)).toBe(true);
    expect(appStand().weeks).toBe(s.weeks);
    expect(n).toBe(0);
    await Promise.resolve();
    expect(n).toBe(1);
    expect(melden({ ...s })).toBe(false);
    ab();
  });
  it("le relais du Wochenplan dépose ce que l'app lui passe (clé AN seulement)", () => {
    const s = echtStand();
    karte({}); r(h(PlanHost, { an: false, ...s }));
    expect(appStand()).toBe(null);
    karte({ [V2_ECHTE_DATEN]: "an" }); r(h(PlanHost, { an: false, ...s }));
    expect(appStand().sd).toBe(s.sd);
  });
});

const ALLE = () => [
  ["lage", () => r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-16" }))],
  ["wochenplan", () => r(h(V2WochenplanBand))],
  ["dossier", () => r(h(V2Dossier))],
  ["vergleich", () => r(h(V2Vergleich))],
  ["krise", () => r(h(V2Krise))],
];

describe("③ clé AUS : la copie, identique", () => {
  for (const wert of [undefined, "aus", "AN", "true", ""]) it(`concept:v2_echte_daten_1217 = ${JSON.stringify(wert)}`, () => {
    karte({ ...ECRANS, ...(wert === undefined ? {} : { [V2_ECHTE_DATEN]: wert }) });
    const leer = ALLE().map(([n, f]) => [n, f()]);
    melden(echtStand());   // même un état déposé ne change rien
    const mit = ALLE().map(([n, f]) => [n, f()]);
    expect(mit).toEqual(leer);
    for (const [n, html] of mit) {
      expect(html, n).toContain(KOPIE_SATZ);
      expect(html, n).not.toContain("data-echt");
      expect(html, n).not.toContain("data-v2-quellen");
    }
  });
});

describe("④ clé AN : les vues réelles", () => {
  it("avant tout Wochenplan : sources « nicht gelesen », aucune donnée inventée", () => {
    karte(AN);
    const html = r(h(V2WochenplanBand));
    expect(html).toContain("Noch kein Wochenplan geöffnet");
    expect(html).toContain("In dieser Woche ist keine Schicht mit Uhrzeit geplant.");
    expect(html).not.toContain(KOPIE_SATZ);
  });
  it("Lage, Wochenplan, Dossier, Vergleich, Krise : réels, bandeau des sources, jamais « bereit »", () => {
    karte(AN); melden(echtStand());
    const ids = echteVerdikte(echtStand()).map((v) => v.id);
    for (const [n, f] of ALLE()) {
      const html = f();
      expect(html, n).toContain("data-v2-quellen");
      expect(html, n).toContain("Qualifikationen: gelesen");
      expect(html, n).toContain("Echte Daten · nur lesen");
      expect(html, n).not.toContain(KOPIE_SATZ);
      expect(html, n).not.toContain('data-zustand="bereit"');
      expect(html, n).not.toMatch(/Mitarbeiter X|Verstärkung Y|Krise A · B · C/);
    }
    const [lage, wp, dossier, vgl, krise] = ALLE().map(([, f]) => f());
    expect(lage).toContain("Einsätze dieser Woche");
    for (const id of ids) { expect(lage).toContain(`data-verdikt="${id}"`); expect(wp).toContain(`data-verdikt-id="${id}"`); }
    expect(wp).toContain("Ost · Mi 16.12., 6–14 Uhr");
    expect(wp).toMatch(/150 SA · offen/);   // le code de fonction de la maison (normFunktion : SAKRA → 150) ; R2 (19.12, COORD) : écriture officielle funktionsLabel « 150 SA »
    expect(dossier).toContain("MA-01 · Mo 14.12., 22–6 Uhr");
    expect(vgl).toContain("P1 · mit Verstärkung je offenem Posten");
    expect(vgl).toContain("nicht gemessen");
    expect(krise).toContain("Diese Woche fehlt etwas.");
  });
});

const BASIS = "6ac04942a6";   // reprise/pose-1217-k au départ du LOT 4
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
// DOSSIER (19.12, ordre COORD, modèle RACCORD 276014a48f / ecrans-172) : App.jsx a reçu, après la base, R7-FIX
// (aa71efdabb, c1a4d12f35, 7c9d345f77 ; clé fix:wochenplan_gleichzeitig_1218 AUS → la liste d'hier, titelKonflikt null) :
// 3 lignes existantes complétées, aucune ajoutée. Sa base devient 7c9d345f77 ; le test suivant prouve que l'écart avec la base
// du banc est exactement ces 3 lignes. Les autres fichiers gardent leur base.
const APP_R7 = (p) => execFileSync("git", ["show", `7c9d345f77:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const basisVon = (p) => (p === "src/legacy/App.jsx" ? APP_R7(p) : basis(p));
import { leitstandOhneErgaenzungen as ohneErgaenzungen } from "../../__tests__/_leitstandErgaenzungen.js";   // arbitrage COORD 21:55 : UNE liste nommée des compléments permis de Leitstand.jsx (MZ-A, QUELLEN-L4, …) ; un complément inconnu reste et fait tomber la garde
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)
const WC = (s) => (s.match(/\n/g) || []).length;
// K-BANCS-PROD-T5 (COORD3 00:01Z, même cause que warum-1218) : LISTE FERMÉE des blocs des lots postérieurs à la base qui touchent ces
// écrans, retirés AVANT le compte de lignes (« nachher » → « vorher ») ; chaque bloc trouvé EXACTEMENT une fois, sinon NON PROUVÉ.
// css:v2_ohne_marke_1219 (K-OHNE-MARKE 81ba000dab, AUS → rien) : 1 ligne d'import AJOUTÉE à Teile.jsx + 2 lignes complétées.
const LOT_ZEILEN = Object.freeze({
  "Teile.jsx": [
    ['import { ohneDazu, ohneMarkeAn } from "./ohneMarke1219.js";   /* css:v2_ohne_marke_1219 (AUS : rien) */\n', ""],
    [" + ohneDazu()}</style>;", "}</style>;"],
    ["export const NeuMarke = () => ohneMarkeAn() ? null : <span", "export const NeuMarke = () => <span"],
    // css:v2_<pages>_1221 (C2-CSS-PAGES-V2, compte 2, 21.12 ; AUS → "") : 2 lignes complétées, aucune ajoutée
    ['import { seitenDazu } from "./seiten1221.js";   /* C2-CSS-PAGES-V2 : css:v2_<pages>_1221 (AUS : "", à l\'octet) */ ', ""],
    [" + seitenDazu()", ""],
    // C2-QUELLEN-UNTEN (css:v2_quellen_unten_1221, AUS → l'élément tel quel) : 2 lignes existantes complétées, aucune ajoutée
    [' import { quellenUnten } from "./quellenUnten1221Punkt.js";   /* C2-QUELLEN-UNTEN : css:v2_quellen_unten_1221 (AUS : l\'élément tel quel) */', ""],
    ["return quellenUnten(<QuellenBand />);", "return <QuellenBand />;"],
  ],
});
const zeilenDazu = (f) => (LOT_ZEILEN[f] || []).reduce((n, [nach, vor]) => n + ((nach.match(/\n/g) || []).length - (vor.match(/\n/g) || []).length), 0);
function ohneLotZeilen(f, quelle) {
  let out = quelle;
  for (const [nach, vor] of LOT_ZEILEN[f] || []) {
    const n = out.split(nach).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${f} ${JSON.stringify(nach.slice(0, 60))}`);
    out = out.replace(nach, () => vor);
  }
  return out;
}
describe("⑤ gardes", () => {
  it("écrans de v2/ansicht : aucune ligne ajoutée (lignes existantes complétées)", () => {
    for (const f of ["Teile.jsx", "V2LageKopf.jsx", "V2WochenplanBand.jsx", "V2Dossier.jsx", "V2Vergleich.jsx", "V2Krise.jsx", "planHost.jsx"]) {
      const p = `src/modules/v2/ansicht/${f}`;
      const q = lies(p); const zurueck = ohneLotZeilen(f, q);
      expect(WC(q), f).toBe(WC(basis(p)) + zeilenDazu(f));   // lignes ajoutées : seulement celles de la liste fermée
      expect(WC(zurueck), f).toBe(WC(basis(p)));
    }
  });
  it("contre-épreuves : une ligne INCONNUE dans une copie de Teile.jsx → ROUGE ; un bloc doublé ou absent → NON PROUVÉ", () => {
    const p = "src/modules/v2/ansicht/Teile.jsx"; const q = lies(p);
    const inkonnu = q.replace("export const NeuMarke", "export const UNBEKANNT = 1;\nexport const NeuMarke");
    expect(WC(inkonnu)).not.toBe(WC(basis(p)) + zeilenDazu("Teile.jsx"));
    expect(WC(ohneLotZeilen("Teile.jsx", inkonnu))).not.toBe(WC(basis(p)));
    for (const [nach] of LOT_ZEILEN["Teile.jsx"]) {
      expect(() => ohneLotZeilen("Teile.jsx", q.replace(nach, () => nach + nach))).toThrow(/NON PROUVÉ.*2 fois/);
      expect(() => ohneLotZeilen("Teile.jsx", q.replace(nach, ""))).toThrow(/NON PROUVÉ.*0 fois/);
    }
  });
  it("App.jsx, AssistentFrage.jsx et les fichiers épinglés : identiques à la base", () => {
    for (const p of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx",
      "src/modules/zwillingRegler/verhalten/AppZwilling.jsx", "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", "src/modules/tagesbericht/components/MeinZwilling.jsx",
      "src/modules/tagesbericht/components/NetzCockpit.jsx", "src/modules/zwillingRegler/leitstand/Leitstand.jsx", "src/modules/zwillingRegler/f5bAppHosts.js"]) expect((p.endsWith("leitstand/Leitstand.jsx") ? ohneErgaenzungen(lies(p)) : ohneReiterEmoji(vorParcours(p, lies(p)), p)) === basisVon(p) ? "" : `${p} modifié`).toBe("");
  });
  it("App.jsx : depuis la base, seul R7-FIX 7c9d345f77 (3 lignes existantes complétées, AUS = inchangé) ; aucune ligne ajoutée", () => {
    const vorher = basis("src/legacy/App.jsx"); const r7 = APP_R7("src/legacy/App.jsx");
    expect((r7.match(/\n/g) || []).length).toBe((vorher.match(/\n/g) || []).length);
    const a = vorher.split("\n"); const b = r7.split("\n");
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([96, 9892, 22457]);
  });
  it("contre-épreuve (COPIE en mémoire, jamais le vrai fichier) : le nom du fichier de la semaine remis dans le commentaire de appStand.js → la garde de paie est ROUGE", () => {
    const echt = lies("src/modules/v2/anschluss/appStand.js");
    const SATZ = "(le fichier de la semaine, interdit ici)";
    expect(echt.split(SATZ).length - 1).toBe(1);
    const kopie = echt.replace(SATZ, `(${"woche"}.js, interdit ici)`);
    expect(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle/i.test(kopie)).toBe(true);
    expect(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle/i.test(echt)).toBe(false);
  });
  it("anschluss : textes (pas de <select>, pas de px hors 1px, « Std. » jamais « h ») ; aucune paie ni supabase", () => {
    for (const f of ["EchtAnsicht.jsx", "QuellenBand.jsx", "echt.js", "appStand.js"]) {
      const s = lies(`src/modules/v2/anschluss/${f}`);
      expect(s, f).not.toMatch(/<select|createElement\(["']select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?![-\w])/);
      expect(s, f).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle/i);
    }
    for (const f of ["echt.js", "appStand.js"]) {
      const x = reinheit(path.join(WURZEL, "src/modules/v2/anschluss", f));
      expect(x.verboten, f).toEqual([]);
      expect(x.dateien.filter((d) => /lohn|woche\.js|vertretungQuelle|AbwesenheitenView/.test(d)), f).toEqual([]);
    }
  });
});

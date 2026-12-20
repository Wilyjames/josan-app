// ============================================================
//  concept:v2_perf_1219 — ÉGALITÉ SUR UNE SEMAINE DENSE (n°126, 20.12.2026). Le banc de la clé (suchen-schnell-1219) prouve
//  l'égalité sur 200 petits mondes ; celui-ci la prouve sur l'échelle de la prod qui rend l'app lente : 150 personnes,
//  40 Kästen de jour + 20 de nuit, 4 postes, 7 jours = 420 Schichten (DONNÉES INVENTÉES). Clé ABSENTE puis « an » :
//  echteVerdikte et echterPlan rendent les MÊMES objets, champ par champ (toEqual), pour trois jours « heute ».
//  Les modules de paie atteints sont remplacés par leurs attrapes nommées, comme dans gesamt-1218 (même liste, recopiée).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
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
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { echteVerdikte, echterPlan, _laufLeeren } from "../echt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_PERF_SCHALTER } from "../../personal/perfSchalter.js";

afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _laufLeeren(); });
const N = 150, F = ["SIPO", "SAKRA", "SIPO", "BüP"];
const MA = Array.from({ length: N }, (_, i) => ({ id: `e${i}`, name: `Person ${i} (erfunden)`, kuerzel: `MA-${i}` }));
const kasten = (titel, uhr, b0) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: uhr })), soll: F.map((f) => ({ funktion: f, anzahl: 1 })),
  pers: F.map((funktion, j) => ({ perDay: Array.from({ length: 7 }, (_, t) => { const m = MA[(b0 * 4 + j + t) % N]; return { gemeldet: m.name, maId: m.id, funktion }; }) })) });
export function dichteWelt() {
  const week = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [...Array.from({ length: 40 }, (_, b) => kasten(`Baustelle ${b}`, "06:00-14:00", b)), ...Array.from({ length: 20 }, (_, b) => kasten(`Nacht ${b}`, "22:00-06:00", b + 7))] };
  const tage = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
  return { weeks: [week], week, sd: { mitarbeiter: MA }, verf: Object.fromEntries(MA.map((m) => [m.id, Object.fromEntries(tage.map((d) => [d, "ja"]))])),
    antraege: [], qualis: MA.map((m, i) => ({ maId: m.id, name: `Prüfungsschein ${F[i % 4]}`, ablauf: "2027-06-30" })) };
}
const rechnen = (an, heute) => {
  _laufLeeren(); const k = an ? { "concept:v2_echte_daten_1217": "an", [V2_PERF_SCHALTER]: "an" } : { "concept:v2_echte_daten_1217": "an" };
  schalterLeserSetzen(() => k); alsProfil("chefin");
  const t = Date.now(); const v = echteVerdikte(dichteWelt(), { heute }); const p = echterPlan(dichteWelt(), { heute }); return { v, p, ms: Date.now() - t };
};

describe("concept:v2_perf_1219 — semaine dense, mêmes verdicts AN et AUS", () => {
  for (const heute of ["2026-12-14", "2026-12-17", "2026-12-20"]) {
    it(`heute ${heute} : echteVerdikte et echterPlan égaux champ par champ (420 Schichten)`, () => {
      const aus = rechnen(false, heute), an = rechnen(true, heute);
      expect(aus.v.length).toBe(420);
      expect(an.v).toEqual(aus.v);
      expect(an.p).toEqual(aus.p);
      // témoin : le monde est réellement dense (des doublons de planification jugés)
      expect(aus.v.filter((x) => x.zustand !== "bereit").length).toBeGreaterThan(50);
    }, 300000);
  }
});

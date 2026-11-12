// ============================================================
//  QCM DES INHABERS, 30.10.2026 · LOS-F1 — FUHRPARK.
//
//  Quelle der Antworten: `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` auf
//  `docs/inhaber-entscheide`. Jede Antwort ist ein Entscheid des Inhabers;
//  der Wortlaut (Französisch, wie er ausgefüllt wurde) steht über jeder Bank
//  und wird nie aus der Umsetzung abgeschrieben.
//
//  SECHS IDs, SECHS BÄNKE:
//    FP.1    « Le conducteur lit la carte ADAC et l'assurance »
//            → a) Oui, lecture seule, ces deux types de documents seulement
//    REP.1   « Contrôle technique expiré : bloquer l'affectation »
//            → a) Oui, après adaptation des données de test
//    REP.4   « Parc auto : date d'événement dans le futur »
//            → a) Au plus aujourd'hui + 5 ans
//    REP.5   « Parc auto : une seule échelle d'alerte »
//            → a) Oui, une seule échelle 60/30/7
//    FP.2    « Parc auto : cloche aussi pour qui a le véhicule par protocole »
//            → a) Oui
//    K15.2b  « Prendre un véhicule "au garage" ou "immobilisé" »
//            → a) Refuser la prise en charge, comme pour le covoiturage (⚠ retrait)
//
//  WARUM `import * as FP`: auf der Basis `ad11ace5f` gibt es die neuen
//  Ausfuhren noch nicht. Ein benannter Import würde die DATEI beim Binden
//  zerreißen und alle sechs Bänke mit EINEM Fehler rot machen; über den
//  Namensraum fällt jede ID an ihrer EIGENEN Behauptung — so liest ein
//  Prüfer sechs Rote, nicht eines.
//
//  Keine Datumsangabe steht hier fest: alles zählt von `Date.now()` aus
//  (Haus-Bank `v10.keine-sonde-friert-ein-datum-ein`).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { berlinTag } from "../../../lib/dates.js";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import * as FP from "../logic.js";
import { FAHRT_GESPERRTE_STATUS } from "../../fahrgemeinschaft/logic.js";

// ------------------------------------------------------------
//  DER TAG IST DER TAG DER FIRMA, NICHT DER DES RECHNERS.
//
//  Vorher stand hier `new Date(Date.now() + t*86400000).toISOString()` — also
//  der Tag in UTC. Die Produktion fragt `berlinTag` (`lib/dates.js:380`):
//  `ereignisDatumGrenze` (logic.js:1431) und `tuevWartungInfo` rechnen den Tag
//  von Berlin. Zwischen Mitternacht und 01:00 Berliner Zeit sind das ZWEI
//  VERSCHIEDENE TAGE, und die Bank fiel genau in dieser Stunde — gemessen am
//  31.10.2026 um 00:18 CET (= 30.10. 23:18 UTC): erwartet „2031-10-30",
//  gerechnet „2031-10-31". Eine Bank, die 23 von 24 Stunden grün ist, ist
//  keine Wache, sondern eine Falle für den Nächsten.
//
//  Beide Helfer ankern deshalb auf dem BERLINER Tag und rechnen von MITTAG
//  aus weiter: um 12:00 UTC liegt kein Datumsrand und keine Sommerzeit-Kante
//  in Reichweite, also verschiebt auch ein Sprung über die Zeitumstellung den
//  Tag nicht mehr.
// ------------------------------------------------------------
const heuteBerlin = () => berlinTag(new Date());
const abMittag = (tagText) => new Date(`${tagText}T12:00:00Z`);
const tag = (t) => { const d = abMittag(heuteBerlin()); d.setUTCDate(d.getUTCDate() + t); return d.toISOString().slice(0, 10); };
/** Ein Berliner Tag plus `n` Jahre, über die Datumsrechnung des Laufzeitsystems.
 *  B-01 / K1E-12 (`docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md`): gibt
 *  es den Tag im Zieljahr nicht (29.02. → kein Schaltjahr), gilt der LETZTE
 *  Tag des Zielmonats, also der 28.02. — nicht der 01.03., auf den
 *  `setUTCFullYear` überlaufen würde. */
const jahrePlus = (tagText, n) => {
  const d = abMittag(tagText);
  const monat = d.getUTCMonth();
  d.setUTCFullYear(d.getUTCFullYear() + n);
  if (d.getUTCMonth() !== monat) d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
};
const QUELLE = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const WAECHTER = readFileSync(new URL("../components/FuhrparkWaechter.jsx", import.meta.url), "utf8");
const SCHIRM = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const DEPOT = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

/** Das Dossier für eine Bank: ein Wagen, ein Fahrer, nichts sonst. */
const dossier = (fahrzeug = {}, rest = {}) => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "P-QCM-F1", name: "P-Bank-Wagen", typ: "auto",
    status: "verfuegbar", tuevBis: tag(400), mitarbeiterId: null, ...fahrzeug }],
  zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
  dokumente: [], protokolle: [], fahrzeugAnfragen: [],
  fuehrerscheine: { "MA-EINS": { nummer: "FS-1", klasse: "B", gueltigBis: tag(900) } },
  einstellungen: {}, ...rest,
});

const uebernahme = (zusatz = {}) => ({
  fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "uebernahme",
  km: 12000, tank: "voll", zustand: "gut", bedingungenOk: true,
  schaedenUebernahme: true, unterschriftId: "sig-1", wer: "Anna", ...zusatz,
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, dossier());
});

// ════════════════════════════════════════════════════════════
//  FP.1 — « Le conducteur lit la carte ADAC et l'assurance »
//         a) Oui, LECTURE SEULE, CES DEUX TYPES DE DOCUMENTS SEULEMENT
// ════════════════════════════════════════════════════════════
describe("FP.1 · der Fahrer liest ADAC-Ausweis und Versicherung — nur lesend, nur diese zwei", () => {
  const papiere = [
    { id: "d1", fahrzeugId: "F1", art: "adac", titel: "ADAC-Ausweis", dateiId: "f-1" },
    { id: "d2", fahrzeugId: "F1", art: "versicherung", titel: "Versicherungsschein", dateiId: "f-2" },
    { id: "d3", fahrzeugId: "F1", art: "fahrzeugschein", titel: "Fahrzeugschein", dateiId: "f-3" },
    { id: "d4", fahrzeugId: "F1", art: "tuev", titel: "HU-Bericht", dateiId: "f-4" },
    { id: "d5", fahrzeugId: "F1", art: "rechnung", titel: "Werkstattrechnung", dateiId: "f-5" },
    { id: "d6", fahrzeugId: "F1", art: "sonstiges", titel: "Zettel", dateiId: "f-6" },
  ];
  const bestand = (extra = {}) => ({
    fahrzeuge: [{ id: "F1", kennzeichen: "P-QCM-F1", mitarbeiterId: "MA-EINS" }],
    protokolle: [], dokumente: papiere, zuordnungen: [], ...extra });

  it("① die Liste der erlaubten Arten ist GENAU zwei: adac und versicherung", () => {
    expect(FP.FAHRER_DOK_ARTEN, "der Wortlaut sagt „ces deux types … seulement“")
      .toEqual(["adac", "versicherung"]);
  });

  it("② der Fahrer bekommt die zwei Papiere seines Wagens — und sonst keines", () => {
    const aus = FP.meineFahrzeugPapiere(bestand(), "MA-EINS");
    expect(aus.map((x) => x.art).sort(), "nur ADAC und Versicherung")
      .toEqual(["adac", "versicherung"]);
    expect(aus.map((x) => x.dokument.id).sort()).toEqual(["d1", "d2"]);
    for (const verboten of ["fahrzeugschein", "tuev", "rechnung", "sonstiges"])
      expect(FP.fahrerDarfDokumentLesen(verboten), `${verboten} bleibt dem Fuhrpark`).toBe(false);
  });

  it("③ auch der Fahrer per PROTOKOLL liest sie (der Akt, nicht der Spiegel)", () => {
    const aus = FP.meineFahrzeugPapiere(bestand({
      fahrzeuge: [{ id: "F1", kennzeichen: "P-QCM-F1", mitarbeiterId: null }],
      protokolle: [{ id: "p1", fahrzeugId: "F1", art: "uebernahme", maId: "MA-EINS",
        maName: "Anna", ts: new Date().toISOString() }],
    }), "MA-EINS");
    expect(aus.map((x) => x.art).sort()).toEqual(["adac", "versicherung"]);
    expect(aus[0].grund, "er hat ihn per Übernahme").toBe("uebernahme");
  });

  it("④ wer den Wagen NICHT hat, liest nichts — und fremde Wagen auch nicht", () => {
    expect(FP.meineFahrzeugPapiere(bestand(), "MA-FREMD"), "kein Wagen, keine Papiere").toEqual([]);
    const zwei = FP.meineFahrzeugPapiere({
      fahrzeuge: [{ id: "F1", mitarbeiterId: "MA-EINS" }, { id: "F2", mitarbeiterId: "MA-ZWEI" }],
      protokolle: [], zuordnungen: [],
      dokumente: [...papiere, { id: "d7", fahrzeugId: "F2", art: "adac", dateiId: "f-7" }],
    }, "MA-EINS");
    expect(zwei.map((x) => x.dokument.id).sort(), "nur die Papiere SEINES Wagens")
      .toEqual(["d1", "d2"]);
  });

  it("⑤ NUR LESEND: die Schreibtür des Postfachs bleibt dem Fuhrpark", async () => {
    await expect(fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "F1",
      art: "adac", titel: "ADAC", dateiId: "f-9", wer: "Anna",
      rolle: "teamleiter", schreibRechte: {} }))
      .rejects.toThrow(/Schreibrecht/);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.dokumente, "ein Fahrer legt nichts ab").toEqual([]);
  });

  it("⑥ kein Recht steht fest im Code: die Regel liest den Akt, keine Rolle", () => {
    const start = QUELLE.indexOf("export function meineFahrzeugPapiere");
    expect(start, "die Regel steht im Quelltext").toBeGreaterThan(0);
    const stelle = QUELLE.slice(start);
    const koerper = stelle.slice(0, stelle.indexOf("\n}") + 2);
    for (const rolle of ["fuhrpark", "chefin", "master", "teamleiter", "kraftstoff"])
      expect(koerper.includes(`"${rolle}"`), `kein fest verdrahtetes „${rolle}“`).toBe(false);
  });
});

// ════════════════════════════════════════════════════════════
//  REP.1 — « Contrôle technique expiré : bloquer l'affectation »
//          a) Oui, après adaptation des données de test
// ════════════════════════════════════════════════════════════
describe("REP.1 · abgelaufener TÜV sperrt die ZUTEILUNG, nicht nur die Karte", () => {
  const MOTIF = "TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)";

  it("① der Satz der Sperre ist der, den der Schirm seit n°289 zeigt", () => {
    expect(FP.fahrzeugNutzungssperre({ tuevBis: tag(-1) }), "Wort für Wort").toBe(MOTIF);
    expect(FP.fahrzeugNutzungssperre({ tuevBis: tag(1) }), "gültig: keine Sperre").toBe(null);
  });

  it("② die SOFORTIGE Zuordnung wird abgewiesen — und nichts wird geschrieben", async () => {
    await sSet(FUHRPARK_KEY, dossier({ tuevBis: tag(-3) }));
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" })).rejects.toThrow(MOTIF);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId, "der Wagen bleibt frei").toBe(null);
    expect(S.zuordnungen, "keine Periode entsteht").toEqual([]);
  });

  it("③ die Zuordnung PER ZEITRAUM wird über die ganze Periode beurteilt", async () => {
    await sSet(FUHRPARK_KEY, dossier({ tuevBis: tag(10) }));
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna",
      von: tag(1), bis: tag(40), akteur: "Fuhrpark-Manager" })).rejects.toThrow(MOTIF);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.zuordnungen, "nichts geschrieben").toEqual([]);
  });

  it("④ mit gültigem TÜV geht beides durch — die Sperre sperrt nur, was sie soll", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge[0].mitarbeiterId).toBe("MA-EINS");
  });

  it("⑤ FREIGEBEN bleibt immer erlaubt, auch bei abgelaufenem TÜV", async () => {
    await sSet(FUHRPARK_KEY, dossier({ tuevBis: tag(-3), mitarbeiterId: "MA-EINS" }));
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: null,
      mitarbeiterName: null, akteur: "Fuhrpark-Manager" });
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge[0].mitarbeiterId,
      "einen Wagen aus dem Verkehr nehmen darf die Sperre nie verhindern").toBe(null);
  });

  it("⑥ beide Türen des Depots lesen dieselbe Sperre (Quelltext)", () => {
    const treffer = DEPOT.split("\n").filter((l) => l.includes("fahrzeugNutzungssperre(")
      && !l.trim().startsWith("//"));
    expect(treffer.length, "Zuordnung, Zeitraum und Übernahme").toBeGreaterThanOrEqual(3);
  });
});

// ════════════════════════════════════════════════════════════
//  REP.4 — « Parc auto : date d'événement dans le futur »
//          a) AU PLUS AUJOURD'HUI + 5 ANS
// ════════════════════════════════════════════════════════════
describe("REP.4 · das Ereignisdatum reicht höchstens heute + 5 Jahre", () => {
  /* ABSICHTLICH ANDERS GERECHNET ALS DIE PRODUKTION. `ereignisDatumGrenze`
     (logic.js:1431) setzt den Jahresteil als Text zusammen; hier läuft es
     über die Datumsrechnung des Laufzeitsystems. Nur die Zeitzonen-Frage ist
     dieselbe (`berlinTag`) — sonst prüfte die Klausel sich selbst. */
  const jahre = (n) => jahrePlus(heuteBerlin(), n);

  it("① die Zahl des Entscheids steht benannt im Code: fünf Jahre", () => {
    expect(FP.EREIGNIS_ZUKUNFT_JAHRE).toBe(5);
    expect(FP.ereignisDatumGrenze(), "heute + 5 Jahre, Tag von Berlin").toBe(jahre(5));
  });

  it("② heute, morgen und genau heute+5 Jahre gehen durch", () => {
    for (const d of [tag(0), tag(1), tag(365), jahre(5)])
      expect(FP.ereignisDatumFehler(d), `${d} ist erlaubt`).toBe(null);
  });

  it("③ ein Tag mehr als fünf Jahre wird abgewiesen, und der Tippfehler im Jahr auch", () => {
    const einTagZuWeit = new Date(new Date(jahre(5)).getTime() + 86400000).toISOString().slice(0, 10);
    expect(FP.ereignisDatumFehler(einTagZuWeit)).toBe(FP.EREIGNIS_ZUKUNFT_REFUS);
    expect(FP.ereignisDatumFehler("2206-03-14"), "2206 statt 2026").toBe(FP.EREIGNIS_ZUKUNFT_REFUS);
  });

  it("④ die Tür des Formulars weist ab — nicht erst die Anzeige", () => {
    const e = { fahrzeugId: "F1", typ: "wartung", datum: "2206-03-14", beschreibung: "Ölwechsel" };
    expect(FP.ereignisFehler(e)).toBe(FP.EREIGNIS_ZUKUNFT_REFUS);
    expect(FP.ereignisFehler({ ...e, datum: tag(30) }), "ein nahes künftiges Datum bleibt erlaubt").toBe(null);
    expect(FP.ereignisFehler({ ...e, datum: "" }), "und „Pflicht“ bleibt „Pflicht“").toBe("Datum ist Pflicht");
  });

  it("⑤ das Depot schreibt es nicht ins Dossier", async () => {
    await expect(fuhrparkRepository.ereignisSpeichern({ fahrzeugId: "F1", typ: "wartung",
      datum: "2206-03-14", beschreibung: "Ölwechsel", wer: "Fuhrpark-Manager" }))
      .rejects.toThrow(FP.EREIGNIS_ZUKUNFT_REFUS);
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse, "nichts geschrieben").toEqual([]);
  });
});

// ════════════════════════════════════════════════════════════
//  REP.4 am 29.02. — B-01 / K1E-12, ENTSCHIEDEN K1 31.10.: der 28.02.
//
//  `ereignisDatumGrenze` hängt +5 an die Jahreszahl. Am 29.02.2028 entstand
//  „2033-02-29“, ein Tag, den es nicht gibt (K3-PRÜFER-W #36 6536316796 §3,
//  Auflage 1). Wirksam war schon heute der 28.02.: „2033-02-28“ ging durch,
//  „2033-02-29“ und „2033-03-01“ nicht. Die Grenze wird darauf geklemmt; an
//  allen anderen Tagen ändert sich nichts.
//
//  GESTELLTE UHR, mit Absicht: nur Date wird gefälscht, keine Zeitgeber —
//  das Depot und die Promesse bleiben echt. Der Kalendertag ist hier der
//  Gegenstand der Bank, nicht ein eingefrorenes Datum aus Bequemlichkeit.
// ════════════════════════════════════════════════════════════
describe("REP.4 · am 29.02.2028 ist die Grenze der 28.02.2033 (K1E-12)", () => {
  // 29.02.2028, 12:00 Berlin (MEZ, UTC+1) — weit weg von jedem Tagesrand.
  const SCHALTTAG = new Date("2028-02-29T11:00:00Z");
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(SCHALTTAG); });
  afterEach(() => { vi.useRealTimers(); });

  it("① die Uhr steht wirklich auf dem 29.02.2028 (Berlin)", () => {
    expect(heuteBerlin()).toBe("2028-02-29");
  });

  it("② die Grenze ist ein Tag, den es gibt: der 28.02.2033 (REP.4 ①)", () => {
    const g = FP.ereignisDatumGrenze();
    expect(g, "nicht „2033-02-29“").toBe("2033-02-28");
    expect(Number.isNaN(Date.parse(`${g}T00:00:00Z`)), "ein gültiges Datum").toBe(false);
    expect(new Date(`${g}T00:00:00Z`).toISOString().slice(0, 10), "kein Überlauf").toBe(g);
    expect(g).toBe(jahrePlus("2028-02-29", 5));
  });

  it("③ das Verhalten bleibt genau wie vorher: 28.02. geht durch, 29.02. und 01.03. nicht (REP.4 ②)", () => {
    expect(FP.ereignisDatumFehler("2033-02-28")).toBe(null);
    expect(FP.ereignisDatumFehler("2033-03-01")).toBe(FP.EREIGNIS_ZUKUNFT_REFUS);
    expect(FP.ereignisDatumFehler("2028-02-29"), "heute selbst").toBe(null);
    expect(FP.ereignisFehler({ fahrzeugId: "F1", typ: "wartung", datum: "2033-02-28", beschreibung: "Ölwechsel" })).toBe(null);
  });

  it("④ 400 Tage, stündlich, ab dem 01.01.2028: Grenze = gültiger Tag = unabhängige Rechnung", () => {
    const start = Date.parse("2028-01-01T00:30:00Z");
    const abweichungen = [];
    let geprueft = 0;
    for (let h = 0; h < 400 * 24; h++) {
      vi.setSystemTime(new Date(start + h * 3600000));
      const heute = heuteBerlin();
      const g = FP.ereignisDatumGrenze();
      const soll = jahrePlus(heute, 5);
      const gueltig = !!g && new Date(`${g}T00:00:00Z`).toISOString().slice(0, 10) === g;
      if (g !== soll || !gueltig) abweichungen.push(`${heute}: ${g} statt ${soll}`);
      geprueft++;
    }
    expect(geprueft).toBe(9600);
    expect(abweichungen.slice(0, 5), `${abweichungen.length} Abweichungen`).toEqual([]);
  });
});

// ════════════════════════════════════════════════════════════
//  REP.5 — « Parc auto : une seule échelle d'alerte »
//          a) OUI, UNE SEULE ÉCHELLE 60/30/7
// ════════════════════════════════════════════════════════════
describe("REP.5 · eine einzige Warnstaffel 60/30/7 im ganzen Fuhrpark", () => {
  it("① es gibt EINE benannte Staffel, und sie ist 60/30/7", () => {
    expect(FP.FUHRPARK_WARN_STUFEN).toEqual([60, 30, 7]);
    expect(FP.FUHRPARK_WARN_NAMEN, "ein deutscher Name je Sprosse")
      .toEqual({ 60: "bald", 30: "dringend", 7: "kritisch" });
  });

  it("② die Leiter schaltet GENAU an den Sprossen der Staffel", () => {
    const [s60, s30, s7] = FP.FUHRPARK_WARN_STUFEN;
    expect(FP.fuhrparkWarnStufe(s60 + 1).name, "über der Staffel").toBe("ok");
    expect(FP.fuhrparkWarnStufe(s60).name).toBe("bald");
    expect(FP.fuhrparkWarnStufe(s30 + 1).name).toBe("bald");
    expect(FP.fuhrparkWarnStufe(s30).name).toBe("dringend");
    expect(FP.fuhrparkWarnStufe(s7 + 1).name).toBe("dringend");
    expect(FP.fuhrparkWarnStufe(s7).name).toBe("kritisch");
    expect(FP.fuhrparkWarnStufe(0).name, "der letzte Tag ist noch kritisch").toBe("kritisch");
    expect(FP.fuhrparkWarnStufe(-1).name, "darunter ist es keine Vorwarnung mehr").toBe("abgelaufen");
    expect(FP.fuhrparkWarnStufe(null), "unlesbar bleibt unlesbar").toBe(null);
  });

  it("③ alle vier Leitern des Fuhrparks schalten an Sprossen DIESER Staffel", () => {
    const [s60, s30, s7] = FP.FUHRPARK_WARN_STUFEN;
    // die Glocke
    expect(FP.TUEV_STUFEN).toEqual(FP.FUHRPARK_WARN_STUFEN);
    // die Wartung
    expect(FP.WARTUNG_WARNUNG).toEqual({ bald: s60, dringend: s30 });
    expect(FP.tuevWartungInfo(tag(s60)).stufe).toBe("bald");
    expect(FP.tuevWartungInfo(tag(s60 + 1)).stufe).toBe("ok");
    expect(FP.tuevWartungInfo(tag(s30)).stufe).toBe("dringend");
    // die TÜV-Ampel
    expect(FP.tuevInfo(tag(s30)).stufe).toBe("bald");
    expect(FP.tuevInfo(tag(s30 + 1)).stufe).toBe("ok");
    expect(FP.tuevInfo(tag(s7)).stufe).toBe("dringend");
    // der Führerschein
    expect(FP.fuehrerscheinStatus({ nummer: "FS-1", gueltigBis: tag(s60) }).status).toBe("laeuft_ab");
    expect(FP.fuehrerscheinStatus({ nummer: "FS-1", gueltigBis: tag(s60 + 1) }).status).toBe("gueltig");
  });

  it("④ KEINE Leiter des Moduls trägt eine Tagesgrenze, die keine Sprosse ist", () => {
    const erlaubt = new Set(FP.FUHRPARK_WARN_STUFEN.map(String));
    const fremde = [];
    for (const quelle of [{ n: "logic.js", t: QUELLE }, { n: "FuhrparkBereich.jsx", t: SCHIRM },
      { n: "FuhrparkWaechter.jsx", t: WAECHTER }]) {
      for (const [i, zeile] of quelle.t.split("\n").entries()) {
        const code = zeile.replace(/\/\/.*$/, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
        if (code.trim().startsWith("*") || code.trim().startsWith("/*")) continue;
        for (const m of code.matchAll(/\btage\s*<=\s*(\d+)/g))   // nur die Sprossen; `tage < 0` ist die Ablaufgrenze, keine Vorwarnung
          if (!erlaubt.has(m[1])) fremde.push(`${quelle.n}:${i + 1} → ${m[1]}`);
      }
    }
    expect(fremde, "jede Tagesgrenze ist 60, 30 oder 7").toEqual([]);
  });

  // ------------------------------------------------------------
  //  ④ bis · Nachtrag aus dem Urteil von K3-PRÜFER-W (#43, 30.10.2026).
  //
  //  Seine Mutante MF5 blieb GRÜN: er schrieb `tage <= FUHRPARK_WARN_STUFEN[2]`
  //  zurück auf `tage <= 7` — und ④ fand nichts, weil 7 eine Sprosse IST.
  //  ④ prüft, dass jede Grenze eine Sprosse ist; sie prüft nicht, dass sie
  //  AUS DER STAFFEL GELESEN wird. Der Rückfall in eine Zahl ist aber genau
  //  der Weg, auf dem eine zweite Staffel entsteht — die Sache, die REP.5
  //  abschafft. Also wird er hier benannt: jede Zeile, die eine Tagesgrenze
  //  zieht, muss die Staffel beim Namen nennen.
  // ------------------------------------------------------------
  it("④ bis · und JEDE Leiter nennt die Staffel, statt die Zahl erneut hinzuschreiben", () => {
    const blind = [];
    for (const quelle of [{ n: "logic.js", t: QUELLE }, { n: "FuhrparkBereich.jsx", t: SCHIRM },
      { n: "FuhrparkWaechter.jsx", t: WAECHTER }]) {
      for (const [i, zeile] of quelle.t.split("\n").entries()) {
        const code = zeile.replace(/\/\/.*$/, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
        if (code.trim().startsWith("*") || code.trim().startsWith("/*")) continue;
        if (!/\btage\s*<=\s*\d/.test(code)) continue;          // nur die Leitern
        if (!code.includes("FUHRPARK_WARN_STUFEN") && !code.includes("TUEV_STUFEN"))
          blind.push(`${quelle.n}:${i + 1} → ${code.trim()}`);
      }
    }
    expect(blind, "eine Leiter mit nackter Zahl ist eine zweite Staffel im Werden").toEqual([]);
  });

  it("⑤ und die drei Zahlen stehen nur noch an EINER Stelle als Zahl", () => {
    const zeilen = QUELLE.split("\n")
      .map((l, i) => [i + 1, l.replace(/\/\/.*$/, "")])
      .filter(([, l]) => /\[\s*60\s*,\s*30\s*,\s*7\s*\]/.test(l));
    expect(zeilen.length, `die Staffel als Zahlenreihe: ${JSON.stringify(zeilen)}`).toBe(1);
  });
});

// ════════════════════════════════════════════════════════════
//  FP.2 — « cloche aussi pour qui a le véhicule par protocole » → a) Oui
// ════════════════════════════════════════════════════════════
describe("FP.2 · die Glocke geht auch an den, der den Wagen per Protokoll hat", () => {
  const prot = (zusatz = {}) => ({ id: "p1", fahrzeugId: "F1", art: "uebernahme",
    maId: "MA-EINS", maName: "Anna", ts: new Date().toISOString(), ...zusatz });

  it("① die zwei Büroprofile bleiben, wie sie waren", () => {
    expect(FP.FUHRPARK_GLOCKE_BUERO).toEqual(["dispo:fuhrpark", "dispo:chefin"]);
    expect(FP.fuhrparkGlockeEmpfaenger("F1", []), "ohne Protokoll: niemand wird erfunden")
      .toEqual(["dispo:fuhrpark", "dispo:chefin"]);
  });

  it("② mit unterschriebener Übernahme kommt der Fahrer dazu", () => {
    expect(FP.fuhrparkGlockeEmpfaenger("F1", [prot()]))
      .toEqual(["dispo:fuhrpark", "dispo:chefin", "ma:MA-EINS"]);
    expect(FP.fahrerPerProtokoll([prot()], "F1").maName).toBe("Anna");
  });

  it("③ gelesen wird der AKT: Rückgabe, Widerruf und fremder Wagen zählen nicht", () => {
    expect(FP.fahrerPerProtokoll([prot({ art: "rueckgabe" })], "F1"),
      "zurückgegeben heißt: er hat ihn nicht mehr").toBe(null);
    expect(FP.fahrerPerProtokoll([prot({ widerrufen: true })], "F1"),
      "ein widerrufenes PV macht keinen Stand").toBe(null);
    expect(FP.fahrerPerProtokoll([prot({ fahrzeugId: "F2" })], "F1")).toBe(null);
  });

  it("④ das LETZTE nicht widerrufene PV entscheidet, nicht das erste", () => {
    const alt = prot({ id: "p1", maId: "MA-ALT", maName: "Bert", ts: "2026-01-01T08:00:00.000Z" });
    const neu = prot({ id: "p2", maId: "MA-NEU", maName: "Clara", ts: "2026-06-01T08:00:00.000Z" });
    expect(FP.fuhrparkGlockeEmpfaenger("F1", [alt, neu]).at(-1)).toBe("ma:MA-NEU");
  });

  it("⑤ der Wächter liest diese Liste, statt zwei Namen selbst zu schreiben", () => {
    expect(WAECHTER.includes("fuhrparkGlockeEmpfaenger(f, fp.protokolle, { abgelaufen })"),
      "die Empfänger kommen aus der Regel").toBe(true);
    expect(/const empfaenger = \[\s*"dispo:fuhrpark"/.test(WAECHTER),
      "und nicht mehr aus einer Liste im Schirm").toBe(false);
    expect(WAECHTER.includes("fp.protokolle, fp.geladen"),
      "die Protokolle wecken den Wächter mit").toBe(true);
  });

  // ------------------------------------------------------------
  //  ⑥ ⑦ · Auflage (b) aus dem Urteil von K3-PRÜFER-W (#43, 30.10.2026).
  //
  //  Der Train (`e404daaac`, Business-Audit 09 M2) beantwortet dieselbe
  //  Frage anders: er läutet beim Mann aus dem SPIEGEL `f.mitarbeiterId`,
  //  aber nur bei ABGELAUFENEM TÜV. Keine der zwei Regeln enthält die
  //  andere — ein Wagen, der per ZUORDNUNG bei jemandem steht, OHNE
  //  Übernahme-Protokoll, fiele bei einer Seitenwahl still heraus.
  //  Hier steht die Vereinigung, und diese zwei Klauseln halten BEIDE
  //  Hälften fest, damit ein späterer Merge keine davon verliert.
  // ------------------------------------------------------------
  it("⑥ ohne Protokoll läutet der SPIEGEL — aber erst, wenn der TÜV abgelaufen ist", () => {
    const fz = { id: "F1", mitarbeiterId: "MA-ZUORD" };
    expect(FP.fuhrparkGlockeEmpfaenger(fz, [], { abgelaufen: true }),
      "die Regel des Trains, Wort für Wort")
      .toEqual(["dispo:fuhrpark", "dispo:chefin", "ma:MA-ZUORD"]);
    expect(FP.fuhrparkGlockeEmpfaenger(fz, [], { abgelaufen: false }),
      "eine Vorwarnung geht nicht an den Spiegel — mehr wäre eine dritte Regel")
      .toEqual(["dispo:fuhrpark", "dispo:chefin"]);
    expect(FP.fuhrparkGlockeEmpfaenger({ id: "F1" }, [], { abgelaufen: true }),
      "ohne Spiegel wird niemand erfunden")
      .toEqual(["dispo:fuhrpark", "dispo:chefin"]);
  });

  it("⑦ und das PROTOKOLL schlägt den Spiegel — der Akt sagt, wer den Wagen hat", () => {
    const fz = { id: "F1", mitarbeiterId: "MA-ZUORD" };
    expect(FP.fuhrparkGlockeEmpfaenger(fz, [prot()], { abgelaufen: true }).at(-1)).toBe("ma:MA-EINS");
    expect(FP.fuhrparkGlockeEmpfaenger(fz, [prot()], { abgelaufen: false }).at(-1),
      "und auf JEDER Sprosse, das ist FP.2").toBe("ma:MA-EINS");
    // die blosse Id bleibt ein gültiger Aufruf (kein Spiegel, keine Erfindung)
    expect(FP.fuhrparkGlockeEmpfaenger("F1", [], { abgelaufen: true }))
      .toEqual(["dispo:fuhrpark", "dispo:chefin"]);
  });
});

// ════════════════════════════════════════════════════════════
//  K15.2b — « Prendre un véhicule "au garage" ou "immobilisé" »
//           a) REFUSER LA PRISE EN CHARGE, comme pour le covoiturage (⚠ retrait)
// ════════════════════════════════════════════════════════════
describe("K15.2b · die ÜBERNAHME eines Wagens in der Werkstatt wird verweigert", () => {
  it("① beide Zustände, die die Fahrgemeinschaft abweist, weist die Übernahme jetzt auch ab", () => {
    expect(Object.keys(FP.UEBERNAHME_GESPERRTE_STATUS).sort(),
      "dieselben zwei Zustände wie bei der Fahrgemeinschaft")
      .toEqual(Object.keys(FAHRT_GESPERRTE_STATUS).sort());
    for (const st of ["werkstatt", "stillgelegt"])
      expect(FP.uebernahmeStatusSperre({ status: st }), `${st} wird abgewiesen`).toBeTruthy();
    expect(FP.uebernahmeStatusSperre({ status: "verfuegbar" })).toBe(null);
    expect(FP.uebernahmeStatusSperre({ status: "unterwegs" }),
      "unterwegs ist kein Grund — der Wagen fährt ja").toBe(null);
  });

  it("② der Refus endet auf demselben Satz wie der TÜV-Refus", () => {
    expect(FP.uebernahmeStatusSperre({ status: "werkstatt" }))
      .toBe(`Fahrzeug ist in der Werkstatt — ${FP.TUEV_SPERR_HINWEIS}`);
    expect(FP.uebernahmeStatusSperre({ status: "stillgelegt" }))
      .toBe(`Fahrzeug ist stillgelegt — ${FP.TUEV_SPERR_HINWEIS}`);
  });

  it("③ die Tür des Depots verweigert — und schreibt nichts ins Dossier", async () => {
    for (const st of ["werkstatt", "stillgelegt"]) {
      await sSet(FUHRPARK_KEY, dossier({ status: st }));
      await expect(fuhrparkRepository.protokollAnlegen(uebernahme()))
        .rejects.toThrow(FP.TUEV_SPERR_HINWEIS);
      const S = await sGet(FUHRPARK_KEY, null);
      expect(S.protokolle, `${st}: kein Protokoll`).toEqual([]);
      expect(S.fahrzeuge[0].mitarbeiterId, `${st}: der Wagen wechselt die Hand nicht`).toBe(null);
    }
  });

  it("④ ein verfügbarer Wagen wird weiter übernommen (nur das ist gesperrt, was gesperrt ist)", async () => {
    const p = await fuhrparkRepository.protokollAnlegen(uebernahme());
    expect(p.art).toBe("uebernahme");
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge[0].mitarbeiterId).toBe("MA-EINS");
  });

  it("⑤ die RÜCKGABE bleibt möglich — sie ist der Weg aus der Werkstatt heraus", async () => {
    await fuhrparkRepository.protokollAnlegen(uebernahme());
    const S = await sGet(FUHRPARK_KEY, null);
    await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: S.fahrzeuge.map((f) => ({ ...f, status: "werkstatt" })) });
    const r = await fuhrparkRepository.protokollAnlegen(uebernahme({ art: "rueckgabe",
      km: 12500, unterschriftId: "sig-2" }));
    expect(r.art, "ein Wagen in der Werkstatt muss zurückgegeben werden können").toBe("rueckgabe");
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge[0].mitarbeiterId).toBe(null);
  });

  it("⑥ der Entscheid vom 02.09 (n°418) bleibt dort, wo er gilt: ZUORDNUNG und Karte", async () => {
    expect(FP.fahrzeugWarnung({ status: "werkstatt" }),
      "die Karte sagt es weiter, Wort für Wort")
      .toBe("Fahrzeug in der Werkstatt — Zuordnung möglich, Zustand vor Fahrtantritt prüfen");
    await sSet(FUHRPARK_KEY, dossier({ status: "werkstatt" }));
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge[0].mitarbeiterId,
      "die Zuordnung darf weiter vorbereiten").toBe("MA-EINS");
  });
});

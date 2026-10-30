// ============================================================
//  COCKPIT-TEST · Kapitel 09 « Personalverwaltung und Qualifikationen »
//  (Auftrag #20 6524717732, Josan_Cockpit_Beschreibung_DE.pdf, S. 09/32).
//
//  Eine Bank je Aussage des Kapitels, Punkt K09.n des Prüfkatalogs
//  docs/COCKPIT-TEST/ERGEBNIS-k3-k09.md. Ist die Aussage im Code falsch,
//  ist der Punkt hier rot. Die Schutz-Punkte (K09.15–K09.18) liegen in
//  k3-k09-schutz-pglite.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import {
  maPlanbar, dokumentStatus, dokumentPruefung, laeuftAbListe, dokumenteVon,
  schulungsSperren, inSchulung, psaUnterMindest, warnungTageParsen, DOKUMENT_REGEL_STANDARD,
} from "../../modules/verwaltung/logic.js";
import { angefragteSperren } from "../../modules/verwaltung/angefragteSperren.js";
import { darfEingeplantWerden, SPERRE } from "../../modules/einsatzsteuerung/logic.js";

const HEUTE = new Date("2026-10-30T10:00:00");
const NEU = "2026-10-20T08:00:00Z";                       // nach dem Prüf-Stichtag : kein Bestand
const GEPRUEFT = { status: "geprueft", von: "TEST-COCKPIT Verwaltung", am: "2026-10-21" };

const BAHNARZT = { id: "t-ba", name: "TEST-COCKPIT Bahnarzt", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
const HIB = { id: "t-hib", name: "TEST-COCKPIT Prüfungsschein 375 HIB", kategorie: "pruefung", pflicht: false,
  voraussetzungFuerFunktionen: ["375"], warnungTage: [30, 7] };
const SI = { id: "t-si", name: "TEST-COCKPIT Prüfungsschein 100 SI", kategorie: "pruefung", pflicht: false,
  voraussetzungFuerFunktionen: ["100"], warnungTage: [60, 30, 7] };
const TYPEN = [BAHNARZT, HIB, SI];
const dok = (id, typId, ablaufAm, extra = {}) => ({ id, mitarbeiterId: "ma-t", typId, ablaufAm,
  createdAt: NEU, pruefung: GEPRUEFT, ...extra });
const ALLES_GUT = [dok("d-ba", "t-ba", "2027-06-01"), dok("d-hib", "t-hib", "2027-06-01"), dok("d-si", "t-si", "2027-06-01")];
const mit = (ersatz) => ALLES_GUT.map((d) => (ersatz[d.id] ? { ...d, ...ersatz[d.id] } : d));
const STRENG = { dokumentRegel: "auch_fehlend" };
const MA = { id: "ma-t", name: "TEST-COCKPIT MA", funktionen: ["100 SI", "375 HIB"] };

describe("K09.1 · Die Personalakte bündelt Unterlagen, Gültigkeit und Verwaltungsangaben", () => {
  it("dokumenteVon liefert je Unterlage den Typ, die Kategorie, das Ablaufdatum und den Status", () => {
    const l = dokumenteVon(ALLES_GUT, TYPEN, "ma-t", HEUTE);
    expect(l).toHaveLength(3);
    for (const d of l) {
      expect(d.typName).toMatch(/^TEST-COCKPIT/);
      expect(d.kategorie).toBeTruthy();
      expect(d.ablaufAm).toBe("2027-06-01");
      expect(d.status).toBe("gueltig");
    }
  });
});

describe("K09.2 · Die Fristenübersicht zeigt bald ablaufende Nachweise rechtzeitig", () => {
  it("ein Nachweis in 20 Tagen steht in der Liste, einer in 200 Tagen nicht", () => {
    const docs = mit({ "d-hib": { ablaufAm: "2026-11-19" } });
    const l = laeuftAbListe(docs, TYPEN, [MA], HEUTE);
    expect(l.map((x) => x.typId || (x.dok && x.dok.typId) || x.id).join(" ")).toMatch(/t-hib|d-hib/);
    expect(JSON.stringify(l)).not.toMatch(/d-si/);
  });
  it("der Status heißt « läuft ab » innerhalb der Warnstufe, « gültig » davor", () => {
    expect(dokumentStatus("2026-11-19", [30, 7], HEUTE)).toBe("laeuft_ab");
    expect(dokumentStatus("2027-06-01", [30, 7], HEUTE)).toBe("gueltig");
  });
});

describe("K09.3 · Ein vom Mitarbeiter eingereichtes Dokument ist zunächst « noch nicht kontrolliert »", () => {
  it("ein neues Dokument ohne Prüfung gilt als ungeprueft", () => {
    expect(dokumentPruefung({ createdAt: NEU })).toBe("ungeprueft");
  });
});

describe("K09.4 · Die zuständige Stelle prüft und vervollständigt den Vorgang", () => {
  it("erst die Prüfung « geprüft » macht den Mitarbeiter planbar", () => {
    const vorher = maPlanbar(mit({ "d-hib": { pruefung: undefined } }), TYPEN, ["375 HIB"], HEUTE);
    const nachher = maPlanbar(ALLES_GUT, TYPEN, ["375 HIB"], HEUTE);
    expect(vorher.planbar).toBe(false);
    expect(nachher.planbar).toBe(true);
  });
});

describe("K09.5 · Ein Upload ist noch kein geprüfter Nachweis", () => {
  it("ein gültiges, aber ungeprüftes Dokument sperrt und nennt den Prüfstand", () => {
    const p = maPlanbar(mit({ "d-si": { pruefung: undefined } }), TYPEN, ["100 SI"], HEUTE);
    expect(p.planbar).toBe(false);
    expect(p.gruende).toEqual([expect.objectContaining({ typId: "t-si", pruef: "ungeprueft" })]);
  });
  it("ein Bild mit ungeklärtem Inhalt (« unklar ») ersetzt keinen Nachweis", () => {
    const p = maPlanbar(mit({ "d-si": { pruefung: { status: "unklar" } } }), TYPEN, ["100 SI"], HEUTE);
    expect(p.planbar).toBe(false);
    expect(p.gruende[0].pruef).toBe("unklar");
  });
});

describe("K09.6 · Ein Datum allein bestätigt keine Prüfung", () => {
  it("ein Ablaufdatum in der Zukunft ohne Prüfung ist nicht wirksam", () => {
    const d = { ...ALLES_GUT[2], pruefung: undefined };
    expect(dokumentStatus(d.ablaufAm, [30, 7], HEUTE)).toBe("gueltig");
    expect(dokumentPruefung(d)).toBe("ungeprueft");
    expect(maPlanbar([d], [SI], ["100 SI"], HEUTE).planbar).toBe(false);
  });
});

describe("K09.7 · Die Logik unterscheidet vorhanden, gültig und geprüft", () => {
  it("drei Gründe, drei Formen: fehlt, abgelaufen mit Datum, nicht kontrolliert", () => {
    const docs = [dok("d-ba", "t-ba", "2026-09-01"), dok("d-si", "t-si", "2027-06-01", { pruefung: undefined })];
    const p = maPlanbar(docs, TYPEN, ["100 SI", "375 HIB"], HEUTE, STRENG);
    const by = Object.fromEntries(p.gruende.map((g) => [g.typId, g]));
    expect(by["t-hib"]).toMatchObject({ fehlt: true });
    expect(by["t-ba"]).toMatchObject({ ablaufAm: "2026-09-01" });
    expect(by["t-si"]).toMatchObject({ pruef: "ungeprueft" });
  });
});

describe("K09.8 · Eine fehlende oder abgelaufene Qualifikation sperrt nur ihre Funktion", () => {
  it("abgelaufener HIB-Schein: als HIB gesperrt, als SI planbar", () => {
    const docs = mit({ "d-hib": { ablaufAm: "2026-10-01" } });
    expect(maPlanbar(docs, TYPEN, ["375 HIB"], HEUTE).planbar).toBe(false);
    expect(maPlanbar(docs, TYPEN, ["100 SI"], HEUTE).planbar).toBe(true);
    const beide = maPlanbar(docs, TYPEN, ["100 SI", "375 HIB"], HEUTE);
    expect(beide.alleFunktionen).toBe(false);
    expect(beide.gesperrteFunktionen).toEqual(["375"]);
  });
  it("die Matrix sagt « gesperrt für: HIB », nicht « alle »", () => {
    const s = angefragteSperren(mit({ "d-hib": { ablaufAm: "2026-10-01" } }), TYPEN, HEUTE, null, ["100", "375"]);
    expect(s.funktionen).toEqual(["375"]);
  });
  it("die Wochenplan-Tür sperrt die Zelle HIB und öffnet die Zelle SI", () => {
    const k = { maDokumente: mit({ "d-hib": { ablaufAm: "2026-10-01" } }), dokumentTypen: TYPEN, stammdaten: { mitarbeiter: [MA] } };
    expect(darfEingeplantWerden(MA, { datum: "2026-11-02", funktion: "375 HIB" }, k).erlaubt).toBe(false);
    expect(darfEingeplantWerden(MA, { datum: "2026-11-02", funktion: "100 SI" }, k).erlaubt).toBe(true);
  });
});

describe("K09.9 · Allgemeine Pflichtunterlagen wirken breiter", () => {
  it("abgelaufene Bahnarzt-Untersuchung sperrt alle Funktionen", () => {
    const p = maPlanbar(mit({ "d-ba": { ablaufAm: "2026-10-01" } }), TYPEN, ["100 SI", "375 HIB"], HEUTE);
    expect(p.planbar).toBe(false);
    expect(p.alleFunktionen).toBe(true);
  });
});

describe("K09.10 · Das Regelwerk unterscheidet « nur abgelaufen » und « auch fehlend »", () => {
  const ohneHib = ALLES_GUT.filter((d) => d.id !== "d-hib");
  it("Standard « nur abgelaufen »: ein fehlender HIB-Schein sperrt nicht", () => {
    expect(DOKUMENT_REGEL_STANDARD).toBe("nur_abgelaufen");
    expect(maPlanbar(ohneHib, TYPEN, ["375 HIB"], HEUTE).planbar).toBe(true);
  });
  it("« auch fehlend »: derselbe fehlende Schein sperrt, mit dem Grund « fehlt »", () => {
    const p = maPlanbar(ohneHib, TYPEN, ["375 HIB"], HEUTE, STRENG);
    expect(p.planbar).toBe(false);
    expect(p.gruende).toEqual([expect.objectContaining({ typId: "t-hib", fehlt: true })]);
  });
});

describe("K09.11 · Nicht jedes fehlende Dokument sperrt jede Planung", () => {
  it("selbst unter « auch fehlend »: der fehlende HIB-Schein sperrt einen reinen SI nicht", () => {
    const ohneHib = ALLES_GUT.filter((d) => d.id !== "d-hib");
    expect(maPlanbar(ohneHib, TYPEN, ["100 SI"], HEUTE, STRENG).planbar).toBe(true);
  });
  it("ein Typ ohne Pflicht und ohne Funktion sperrt niemanden", () => {
    const fs1 = { id: "t-fs", name: "TEST-COCKPIT Führerschein", kategorie: "schein", pflicht: false };
    expect(maPlanbar([], [fs1], ["100 SI"], HEUTE, STRENG).planbar).toBe(true);
  });
});

describe("K09.12 · Schulungen und Abwesenheiten wirken auf die Einsatzplanung", () => {
  const k = { maDokumente: ALLES_GUT, dokumentTypen: TYPEN, stammdaten: { mitarbeiter: [MA] },
    schulungen: [{ id: "s1", mitarbeiterId: "ma-t", datum: "2026-11-03", thema: "TEST-COCKPIT Schulung" }],
    antraege: [{ id: "a1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-t", name: MA.name, von: "2026-11-05", bis: "2026-11-06" }] };
  it("am Schulungstag sperrt die Tür mit « in Schulung »", () => {
    const r = darfEingeplantWerden(MA, { datum: "2026-11-03", funktion: "100 SI" }, k);
    expect(r.erlaubt).toBe(false);
    expect(r.gruende.map((g) => g.code)).toContain(SPERRE.SCHULUNG);
    expect(inSchulung(schulungsSperren(k.schulungen), "ma-t", "2026-11-03")).toBe("TEST-COCKPIT Schulung");
  });
  it("im genehmigten Urlaub sperrt die Tür mit « Urlaub genehmigt », am Tag davor nicht", () => {
    expect(darfEingeplantWerden(MA, { datum: "2026-11-05", funktion: "100 SI" }, k).gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
    expect(darfEingeplantWerden(MA, { datum: "2026-11-04", funktion: "100 SI" }, k).erlaubt).toBe(true);
  });
});

describe("K09.13 · Die Bearbeiter sehen, welche Unterlagen offen sind", () => {
  it("die Sperrliste nennt das fehlende Dokument beim Namen (für « Dokument anfordern »)", () => {
    const s = angefragteSperren(ALLES_GUT.filter((d) => d.id !== "d-hib"), TYPEN, HEUTE, STRENG, ["375"]);
    expect(s.fehlend).toEqual(["TEST-COCKPIT Prüfungsschein 375 HIB"]);
  });
});

describe("K09.14 · Eine Frist in der Oberfläche ist eine betriebliche Regel", () => {
  it("die Warnstufen kommen je Typ aus dem Register, nicht aus dem Code", () => {
    expect(warnungTageParsen("60, 30, 7")).toEqual([60, 30, 7]);
    expect(dokumentStatus("2026-12-20", SI.warnungTage, HEUTE)).toBe("laeuft_ab");   // 51 Tage, Stufe 60
    expect(dokumentStatus("2026-12-20", HIB.warnungTage, HEUTE)).toBe("gueltig");    // dieselbe Frist, Stufe 30
  });
  it("die Verwaltungs-Oberfläche nennt keine Frist « gesetzlich »", () => {
    const quelle = fs.readFileSync("src/modules/verwaltung/components/VerwaltungBereich.jsx", "utf8");
    const tts = [...quelle.matchAll(/tt\("([^"]+)"\)/g)].map((m) => m[1]);
    expect(tts.filter((s) => /gesetzlich/i.test(s))).toEqual([]);
  });
});

describe("K09.21 · PSA hängt am Personalbestand", () => {
  it("ein Artikel unter Mindestbestand wird gemeldet", () => {
    const l = psaUnterMindest([{ id: "p1", name: "TEST-COCKPIT Warnweste", bestand: 2, mindest: 5 }, { id: "p2", name: "x", bestand: 9, mindest: 5 }]);
    expect(l.map((a) => a.id)).toEqual(["p1"]);
  });
});

// ------------------------------------------------------------
//  K09.3 / K09.4 am Weg: Der Mitarbeiter legt im Profil einen Nachweis ab
//  (« MEINE NACHWEISE », state:qualis). Die Verwaltung sieht ihn unter
//  « 📥 Eingereichte Nachweise » und übernimmt ihn ; die Pièce kommt
//  « noch nicht kontrolliert » an und zählt erst nach der Prüfung.
// ------------------------------------------------------------
describe("K09.3 · Eingereicht → übernommen → noch nicht kontrolliert", () => {
  it("nachweisUebernehmen legt das Dokument ungeprüft an, mit Quelle und Ablauf", async () => {
    const { MEM, setDemo, sGet, sSet } = await import("../../lib/storage.js");
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    const { nachweisUebernehmen } = await import("../../modules/verwaltung/nachweisUebernahme.js");
    const { VERWALTUNG_KEY } = await import("../../modules/verwaltung/repository.js");
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setVerlaufAkteur({ name: "TEST-COCKPIT Verwaltung", rolle: "verwaltung", drole: "verwaltung" });
    await sSet(VERWALTUNG_KEY, { dokumentTypen: [], maDokumente: [] });
    await nachweisUebernehmen({ id: "q1", maId: "ma-t", name: "TEST-COCKPIT Sehtest", ablauf: "2027-03-01", fileId: "f1" });
    const S = await sGet(VERWALTUNG_KEY, null);
    const d = (S.maDokumente || []).find((x) => x.mitarbeiterId === "ma-t");
    expect(d).toMatchObject({ ablaufAm: "2027-03-01", quelle: expect.objectContaining({ art: "qualis", id: "q1" }) });
    // die Datei selbst liegt im geschützten Teil, state:personalakte (K09.15)
    const akte = await sGet("state:personalakte", null);
    expect(akte && akte.dokumente && akte.dokumente[d.id]).toMatchObject({ dateiId: "f1" });
    expect(dokumentPruefung(d)).toBe("ungeprueft");
    setVerlaufAkteur(null);
  });
});

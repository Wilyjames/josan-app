import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  LN-ZUSCHLAG (Inhaber-Entscheid 30.10.2026, ~20:25Z, über Deploy) — DIE
//  LNW-INFRAGO-VORBEREITUNG FÜLLT SVS, NZ, FZ UND ÜZ SELBST.
//
//  Der Entscheid hebt Klausel 238 ② für diese vier Spalten auf:
//   · SVS = Stunden ohne Pause (netto von–bis minus LN-Pause);
//   · NZ  = Nachtstunden, und zwar GENAU nach der Nachtregel der App
//           (`sd.zuschlaege`, Zeitfenster und gültig-ab je Datum) — Präzisierung
//           des Inhabers: im LN-Code ist nichts fest verdrahtet;
//   · FZ  = Feiertagsstunden, Feiertage aus der App (Büro-Liste, sonst national);
//   · ÜZ  = Nettostunden über der Schwelle des Kunden (Standard 8 h je Schicht).
//  NK, SZ und PKW/km bleiben leer und nicht editierbar (« rester vides »).
//  Die Stunden kommen aus `lohn.js#zuschlaegeFuer`, zugeordnet nach dem TYP der
//  Regel (nacht → NZ, feiertag → FZ), nie nach ihrem Namen.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { PAUSE_DEF, setPausenregel, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import {
  LNW_FWD, LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde, normKundenStamm, kundeSetzen,
  rollenCodeSetzen, lnwUezAbFuer, LNW_UEZ_AB_STANDARD,
} from "../../../lib/kunden.js";
import { lnwVorbereiten, lnwEntwurf, lnwPerioden } from "../../../lib/lnw.js";
import { INFRAGO_SPALTEN, INFRAGO_BUERO_HINWEIS } from "../../../lib/lnwVordruck.js";
import { lnwPlanVorbereitenArgs } from "../../../lib/lnwPlanEingaben.js";
import { darfSpalteAendern } from "../../../lib/dokument/korrektur.js";
import { neuesDokument } from "../../../lib/dokument/objekt.js";
import { dokumentPdfAusgabe, messeDokumentPdf } from "../../../lib/dokument/pdf.js";

await import("jspdf");
await import("jspdf-autotable");

const INFRA = normKunde({
  name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO,
  vorlageVersion: "SiLei (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const FWD = normKunde({
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD,
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const KOPF = { baustelle: "P-Bahnhof Musterstadt", anr: "A-999001", pnr: "P-2026-77", interneNr: "4711" };

const e = (datum, von, bis, o = {}) => ({
  id: `${datum}-${o.name || "P-01 Muster"}`, sid: `s-${datum}`, datum,
  name: o.name || "P-01 Muster", funktion: o.funktion || "150 SA", von, bis, status: o.status || "",
});

/** Die Stammdaten der App: die Zuschlagsregeln des Hauses (Standard). */
const SD = { zuschlaege: ZUSCHLAG_DEF };

function zeile(einsatz, { kunde = INFRA, sd = SD } = {}) {
  const p = lnwPerioden({ von: einsatz.datum, bis: einsatz.datum })[0];
  const r = lnwEntwurf({ kunde, periode: p, einsaetze: [einsatz], kopf: KOPF, sd });
  return r.entwurf.tabellen.blatt1[0];
}

const LEER = ["nk", "sz", "pkwKm"];

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

describe("LN-ZUSCHLAG · die vier Spalten füllen sich aus der App", () => {
  it("Tagschicht Mo 07:00–15:30: SVS 8, keine NZ/FZ/ÜZ — und diese bleiben BLANK, nicht « zu ergänzen »", () => {
    const z = zeile(e("2026-11-09", "07:00", "15:30"));
    expect(z.svs).toBe("8");
    for (const c of ["nz", "fz", "uez"]) { expect(z[c]).toBeNull(); expect(z.frei).toContain(c); }
    for (const c of LEER) expect(z[c]).toBeNull();
  });

  it("Nachtschicht über Mitternacht 22:00–06:00: SVS 7,5 und NZ 7,5", () => {
    const z = zeile(e("2026-11-10", "22:00", "06:00"));
    expect(z.svs).toBe("7,5");
    expect(z.nz).toBe("7,5");
    expect(z.fz).toBeNull();
    expect(z.uez).toBeNull();
  });

  it("Schicht am Feiertag (25.12.) tagsüber: FZ 8; Nacht 24./25.12.: FZ nur ab Mitternacht", () => {
    const tag = zeile(e("2026-12-25", "07:00", "15:30"));
    expect(tag.svs).toBe("8");
    expect(tag.fz).toBe("8");
    expect(tag.nz).toBeNull();
    const nacht = zeile(e("2026-12-24", "22:00", "06:00"));
    expect(nacht.nz).toBe("7,5");
    // 00:00–06:00 am 25.12. = 360 gelebte Minuten, anteilig netto (450/480).
    expect(nacht.fz).toBe("5,63");
  });

  it("10-h-Schicht (06:00–17:00, netto 10 h): ÜZ 2 (= 2,00 h) bei Standard 8 h", () => {
    const z = zeile(e("2026-11-11", "06:00", "17:00"));
    expect(z.svs).toBe("10");
    expect(z.uez).toBe("2");
  });

  it("ÜZ-Schwelle je Kunde einstellbar: 9 h am Kunden → ÜZ 1", () => {
    const k9 = normKunde({ ...INFRA, lnwUezAb: 9 });
    expect(lnwUezAbFuer(k9)).toBe(9);
    expect(zeile(e("2026-11-11", "06:00", "17:00"), { kunde: k9 }).uez).toBe("1");
  });

  it("Sonntag: keine Spalte (SZ bleibt leer), nur SVS", () => {
    const z = zeile(e("2026-11-15", "07:00", "15:30"));
    expect(z.svs).toBe("8");
    for (const c of ["nz", "fz", "uez", "sz"]) expect(z[c]).toBeNull();
  });

  it("FWD bleibt unverändert: keine dieser Spalten", () => {
    const z = zeile(e("2026-11-10", "22:00", "06:00"), { kunde: FWD });
    for (const c of ["svs", "nz", "fz", "uez", "nk", "sz", "pkwKm"]) expect(Object.keys(z)).not.toContain(c);
  });
});

describe("LN-ZUSCHLAG · Präzisierung: NZ und FZ folgen der Einstellung der App", () => {
  const regeln = (...r) => ({ zuschlaege: { ...ZUSCHLAG_DEF, regeln: r } });
  const NACHT = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "nacht");

  it("geänderte Nachtregel 23–05 → NZ folgt ihr (22:00–06:00 ergibt 6 h × 450/480)", () => {
    const sd = regeln({ ...NACHT, von: "23:00", bis: "05:00" });
    expect(zeile(e("2026-11-10", "22:00", "06:00"), { sd }).nz).toBe("5,63");
  });

  it("Nachtregel mit späterem gültig-ab wirkt erst ab diesem Datum", () => {
    const sd = regeln(NACHT, { ...NACHT, id: "z-nacht-neu", von: "23:00", bis: "05:00", gueltigAb: "2026-11-20" });
    expect(zeile(e("2026-11-10", "22:00", "06:00"), { sd }).nz).toBe("7,5");
    expect(zeile(e("2026-11-25", "22:00", "06:00"), { sd }).nz).toBe("5,63");
  });

  it("zwei GLEICHZEITIG gültige Nachtregeln, verschiedenes Fenster: es gilt die größte Stundenzahl, nicht die Summe", () => {
    // Auflage K3-PRÜFER-RELAIS (#43 6533882368). 22:00–06:30, netto 480 min :
    // 22–06 → 480 × 480/510 = 7,53 h ; 23–05 → 360 × 480/510 = 5,65 h.
    // Die Summe (13,18) würde dieselbe Nachtstunde zweimal zählen.
    const sd = regeln(NACHT, { ...NACHT, id: "z-nacht-2", von: "23:00", bis: "05:00" });
    expect(zeile(e("2026-11-10", "22:00", "06:30"), { sd }).nz).toBe("7,53");
  });

  it("Zuordnung nach TYP, nicht nach Namen: eine umbenannte Nachtregel zählt weiter als NZ", () => {
    const sd = regeln({ ...NACHT, name: "Nachtarbeit (Haus)" });
    expect(zeile(e("2026-11-10", "22:00", "06:00"), { sd }).nz).toBe("7,5");
  });

  it("Feiertage aus der Büro-Liste: ein dort eingetragener Tag zählt als FZ", () => {
    const sd = { zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-11-18"] } };
    expect(zeile(e("2026-11-18", "07:00", "15:30"), { sd }).fz).toBe("8");
    expect(zeile(e("2026-11-18", "07:00", "15:30")).fz).toBeNull();
  });
});

describe("LN-ZUSCHLAG · Vordruck, Weg und Kunde", () => {
  it("SVS/NZ/FZ/ÜZ sind keine freien Spalten mehr; NK/SZ/PKW-km bleiben frei, und der Hinweis ist gekürzt", () => {
    const art = (f) => INFRAGO_SPALTEN.find((s) => s.feld === f).art;
    for (const f of ["svs", "nz", "fz", "uez"]) expect(art(f)).toBeUndefined();
    for (const f of ["nk", "sz", "pkwKm"]) expect(art(f)).toBe("frei");
    expect(INFRAGO_BUERO_HINWEIS).toBe("NK, SZ und PKW/km: im Büro auszufüllen");
    // Der LN-Manager darf die vier Werte korrigieren, die drei Büro-Spalten nicht.
    expect(darfSpalteAendern(INFRAGO_SPALTEN.find((s) => s.feld === "svs"))).toBeNull();
    expect(darfSpalteAendern(INFRAGO_SPALTEN.find((s) => s.feld === "nk"))).not.toBeNull();
  });

  it("sd läuft durch lnwVorbereiten → lnwEntwurf → lnwZeilen, und der planFolger reicht dasselbe sd", () => {
    const sd = { zuschlaege: { ...ZUSCHLAG_DEF, regeln: [{ ...ZUSCHLAG_DEF.regeln[0], von: "23:00", bis: "05:00" }] } };
    const r = lnwVorbereiten({ kunde: INFRA, einsaetze: [e("2026-11-10", "22:00", "06:00")], kopf: KOPF, sd });
    expect(r.vorbereitungen[0].entwurf.tabellen.blatt1[0].nz).toBe("5,63");
    const g = { einsaetze: [], personalnummern: null, eingaben: {}, baustelleKey: "k", kopf: KOPF, sd };
    expect(lnwPlanVorbereitenArgs(g, INFRA).sd).toBe(sd);
  });

  it("das Kundenfeld lnwUezAb: Standard 8, bleibt beim Speichern und beim Setzen eines Codes erhalten, Unsinn wird abgelehnt", () => {
    expect(LNW_UEZ_AB_STANDARD).toBe(8);
    expect(lnwUezAbFuer(INFRA)).toBe(8);
    expect(normKunde({ ...INFRA, lnwUezAb: "9,5" }).lnwUezAb).toBe(9.5);
    expect(normKundenStamm([{ ...INFRA, lnwUezAb: 10 }])[0].lnwUezAb).toBe(10);
    const r = rollenCodeSetzen({ ...INFRA, lnwUezAb: 10 }, "100", "S");
    expect(r.kunde.lnwUezAb).toBe(10);
    expect(kundeSetzen([], { ...INFRA, lnwUezAb: "abc" }).refus).toBeTruthy();
    expect(kundeSetzen([], { ...INFRA, lnwUezAb: 30 }).refus).toBeTruthy();
    expect(kundeSetzen([], { ...INFRA, lnwUezAb: "" }).refus).toBeFalsy();
  });

  it("das Original-Formular InfraGO schreibt SVS, NZ, FZ und ÜZ in ihre Spalten — NK, SZ, PKW/km nie", async () => {
    const p = lnwPerioden({ von: "2026-12-24", bis: "2026-12-24" })[0];
    const v = lnwEntwurf({ kunde: INFRA, periode: p, einsaetze: [e("2026-12-24", "21:00", "08:00")], kopf: KOPF, sd: SD });
    const dok = neuesDokument({ id: "dok-lnz", jetzt: "2026-12-24T06:00:00.000Z", ...v.entwurf });
    const a = await dokumentPdfAusgabe(v.gabarit, dok, { erstelltAm: "24.12.2026" });
    expect(a.original).toBe("lnw-infrago");
    const orte = a.protokoll.geschrieben.map((x) => x.ort);
    for (const c of ["svs", "nz", "fz", "uez"]) expect(orte.filter((o) => o.endsWith(`.${c}`)), c).toHaveLength(1);
    expect(orte.filter((o) => /\.(nk|sz|pkwKm)$/.test(o))).toEqual([]);
  });

  it("der Tabellen-PDF trägt « 10,25 » in SVS und « 2,25 » in ÜZ ohne Überlauf", async () => {
    const p = lnwPerioden({ von: "2026-11-11", bis: "2026-11-11" })[0];
    const v = lnwEntwurf({ kunde: INFRA, periode: p, einsaetze: [e("2026-11-11", "06:00", "17:15")], kopf: KOPF, sd: SD });
    const z = v.entwurf.tabellen.blatt1[0];
    expect([z.svs, z.uez]).toEqual(["10,25", "2,25"]);
    const dok = neuesDokument({ id: "dok-lnz-2", jetzt: "2026-11-11T06:00:00.000Z", ...v.entwurf });
    expect((await messeDokumentPdf(v.gabarit, dok)).ueberlaeufe).toEqual([]);
  });
});

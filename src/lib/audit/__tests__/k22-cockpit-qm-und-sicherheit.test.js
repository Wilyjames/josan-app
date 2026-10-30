// ============================================================
//  K3-COCKPIT-22 · 30.10.2026 — SCHIRM-TEST NACH DER COCKPIT-BESCHREIBUNG,
//  KAPITEL 22 « Qualitätsmanagement und Sicherheit » (#20 6524717732).
//
//  Eine Aussage des Kapitels = ein Punkt K22.n = ein `it`. Der Katalog steht
//  in docs/COCKPIT-TEST/ERGEBNIS-k3-k22.md. Ist der Punkt kaputt, ist die
//  Bank rot.
//
//  ERFUNDENE DATEN : « TEST-COCKPIT … », « Musterstadt », « Theo Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { SCHREIB_BEREICHE, ALLE_PROFILE } from "../../roles.js";
import {
  nichtkonformitaetenRepository as REG, NK_HERKUNFT, NK_REFUS, nkFuerProbe,
} from "../nichtkonformitaeten.js";
import { QM_RAEUME, QM_PHASEN } from "../../../modules/audit/qmLage.js";
import { NK_BEREICH } from "../../../modules/audit/rechte.js";
import { qmFreigabeRepository, QM_VORLAGEN, freigabeVon, QM_FREIGABEN_KEY } from "../../../modules/projekte/qmFreigabe.js";
import { versionsKonflikt, KONTROLLE_VORLAGE_ID, KONTROLLE_INTERNE_VERSION, KONTROLLE_REFUS } from "../../kontrolle.js";
import { auditProbe, probeMaengel, PROBE_PUNKTE } from "../probe.js";
import { psaFuer, safeFuer } from "../../psa.js";

const ZIEL = { art: "akte", id: "AKTE-TEST-COCKPIT-22", bezeichnung: "TEST-COCKPIT Musterstadt" };
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const erfassen = (extra = {}) => REG.erfassen({
  herkunft: "kontrolle", herkunftRef: "KON-K22", ziel: ZIEL,
  titel: "TEST-COCKPIT GSM-R-Gerät fehlte", beschreibung: "Drei vorgesehen, zwei vorhanden.",
  jetzt: T(1), ...extra,
});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  sitzung("Gerda Muster", "chefin");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("K22 · Eine Übersicht vor, auf und nach der Baustelle", () => {
  it("K22.01 die QM-Lage gliedert den Ablauf in drei Phasen: vor, auf, nach der Baustelle", () => {
    expect(QM_PHASEN.map((p) => p.wort)).toEqual(["Vor der Baustelle", "Auf der Baustelle", "Nach der Baustelle"]);
  });
  it("K22.02 … und in sechs Arbeitsbereiche, mit den Namen der Beschreibung", () => {
    expect(QM_RAEUME.map((r) => r.wort)).toEqual([
      "Einsatzbereitschaft", "Baustellenkontrollen", "Abweichungen und Maßnahmen",
      "Qualifikationen und Entwicklung", "Audits und Wirksamkeit", "Datenqualität",
    ]);
  });
});

describe("K22 · Abweichungen systematisch bearbeiten", () => {
  it("K22.03 Meldungen entstehen aus verschiedenen betrieblichen Zusammenhängen; eine unbekannte Herkunft wird abgewiesen", async () => {
    expect(Object.keys(NK_HERKUNFT).length).toBeGreaterThanOrEqual(5);
    expect((await erfassen({ herkunft: "geruecht" })).refus.code).toBe("unbekannte_herkunft");
  });
  it("K22.04 das Register hält Ort, Titel, Beschreibung, Ursprung und Bewertung fest", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await REG.bewerten({ id: n.id, schwere: "hoch", wesentlich: true, begruendung: "Sicherungsrelevant", jetzt: T(2) });
    const [x] = await REG.liste();
    expect(x.ziel).toMatchObject({ art: "akte", id: ZIEL.id });
    expect(x.titel).toBe("TEST-COCKPIT GSM-R-Gerät fehlte");
    expect(x.beschreibung).toBe("Drei vorgesehen, zwei vorhanden.");
    expect(x.herkunft).toMatchObject({ art: "kontrolle", ref: "KON-K22" });
    expect(x.bewertung).toMatchObject({ schwere: "hoch", wesentlich: true });
  });
  it("K22.05 Sofortmaßnahme, Ursache, verantwortliche Person und Frist ergänzen den Vorgang; ohne Person oder Frist kein Vorgang", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    expect((await REG.sofortmassnahme({ id: n.id, text: "Ersatzgerät gestellt" })).refus).toBeFalsy();
    expect((await REG.massnahmeHinzufuegen({ id: n.id, text: "x", frist: "2026-11-10" })).refus.code).toBe("ohne_verantwortlich");
    expect((await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster" })).refus.code).toBe("ohne_frist");
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Prüfplan", verantwortlich: "Theo Muster", frist: "2026-11-10" });
    expect(m.massnahme).toMatchObject({ verantwortlich: "Theo Muster", frist: "2026-11-10" });
    const [x] = await REG.liste();
    expect(x.sofortmassnahme.text).toBe("Ersatzgerät gestellt");
  });
  it("K22.06 eine 5-Why-Betrachtung: unter fünf « Warum » gilt die Ursachenanalyse als unvollständig", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const vier = await REG.ursacheFesthalten({ id: n.id, warum: ["a", "b", "c", "d"] });
    expect(vier.nichtkonformitaet.fehlendeSchritte).toContain("ursache_unvollstaendig");
    const fuenf = await REG.ursacheFesthalten({ id: n.id, warum: ["a", "b", "c", "d", "e"], ergebnis: "Kein Prüfplan" });
    expect(fuenf.nichtkonformitaet.ursache.vollstaendig).toBe(true);
  });
  it("K22.07 sechs Schritte: Melden → Bewerten → Maßnahme → Korrektur → Wirksamkeit → Abschluss", async () => {
    const seen = [];
    const { nichtkonformitaet: n } = await erfassen(); seen.push(n.status);
    seen.push((await REG.bewerten({ id: n.id, schwere: "mittel", wesentlich: false, jetzt: T(2) })).nichtkonformitaet.status);
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Prüfplan", verantwortlich: "Theo Muster", frist: "2026-11-10" });
    seen.push(m.nichtkonformitaet.status);
    seen.push((await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, text: "erledigt" })).nichtkonformitaet.status);
    seen.push((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" })).nichtkonformitaet.status);
    seen.push((await REG.schliessen({ id: n.id, text: "wirksam" })).nichtkonformitaet.status);
    expect(seen).toEqual(["erfasst", "bewertet", "massnahmen", "korrektur_gemeldet", "wirksamkeit_geprueft", "geschlossen"]);
  });
});

describe("K22 · Eine Korrektur ist noch kein Abschluss", () => {
  it("K22.08 nach der gemeldeten Korrektur ist der Fall nicht schließbar, solange die Wirksamkeit nicht geprüft ist", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-11-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    const s = await REG.schliessen({ id: n.id });
    expect(s.refus.text).toBe(NK_REFUS.wirksamkeit_offen);
  });
  it("K22.09 die Wirksamkeitsprüfung ist von der Rückmeldung getrennt: vorher nicht möglich, und ein NEIN hält den Fall offen", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-11-10" });
    expect((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" })).refus.code).toBe("keine_korrektur_gemeldet");
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Nachkontrolle" });
    expect((await REG.schliessen({ id: n.id })).refus.text).toBe(NK_REFUS.wirksamkeit_fehlgeschlagen);
  });
  it("K22.10 die Einsatzleitung führt die operative Maßnahme durch, bewertet, prüft und schließt aber nicht (QM überwacht)", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    sitzung("Theo Muster", "einsatzleiter");
    expect((await REG.sofortmassnahme({ id: n.id, text: "Ersatz" })).refus).toBeFalsy();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-11-10" });
    expect(m.refus).toBeFalsy();
    expect((await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id })).refus).toBeFalsy();
    expect((await REG.bewerten({ id: n.id, schwere: "hoch", wesentlich: true })).refus.code).toBe("keine_berechtigung");
    expect((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" })).refus.code).toBe("keine_berechtigung");
    expect((await REG.schliessen({ id: n.id })).refus.code).toBe("keine_berechtigung");
  });
  it("K22.11 die Abschlussrechte folgen der Rollenmatrix, nicht einer Liste im Code", async () => {
    const std = SCHREIB_BEREICHE[NK_BEREICH.abschluss].standard;
    expect(std).toBeTruthy();
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-11-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" });
    sitzung("Quirin Muster", "qm");
    const qm = await REG.schliessen({ id: n.id });
    expect(!!qm.refus, "qm schließt genau dann nicht, wenn die Matrix ihm den Abschluss nicht gibt").toBe(!std.includes("qm"));
    // keine Profil-Liste in der Abschluss-Funktion selbst
    const src = readFileSync(new URL("../nichtkonformitaeten.js", import.meta.url), "utf8");
    const body = src.slice(src.indexOf("async schliessen("), src.indexOf("async wiedereroeffnen("));
    expect(body).not.toMatch(/"(chefin|teamleiter|master|qm)"/);
  });
});

describe("K22 · Vorlagen und Auditpakete", () => {
  it("K22.12 eine QM-Freigabe gilt einer Vorlage UND ihrer Version", async () => {
    await expect(qmFreigabeRepository.freigabeErteilen({ vorlage: KONTROLLE_VORLAGE_ID, version: "0.9-TEST-COCKPIT" }))
      .rejects.toThrow(KONTROLLE_REFUS.falsche_freigabe);
    expect(versionsKonflikt({ version: "0.9-TEST-COCKPIT" }).freigegeben).toBe(false);
    expect(versionsKonflikt({ version: KONTROLLE_INTERNE_VERSION }).freigegeben).toBe(true);
  });
  it("K22.13 sie ist keine pauschale Freigabe jeder Baustelle: sie wird je Vorlage geführt, ohne Baustellenbezug", async () => {
    await qmFreigabeRepository.freigabeErteilen({ vorlage: KONTROLLE_VORLAGE_ID, version: QM_VORLAGEN[KONTROLLE_VORLAGE_ID].version });
    const roh = MEM[QM_FREIGABEN_KEY] ?? (await qmFreigabeRepository.liste());
    const alle = typeof roh === "string" ? JSON.parse(roh) : roh;
    expect(Object.keys(alle)).toEqual([KONTROLLE_VORLAGE_ID]);
    expect(Object.keys(freigabeVon(alle, KONTROLLE_VORLAGE_ID)).sort()).toEqual(["am", "rolle", "version", "von"]);
  });
  it("K22.14 in der Baustellenakte wird eine Auditprobe gezogen; sie betrachtet ihre Quellen und liefert die Befunde für das Nachweispaket", () => {
    const p = auditProbe({ ziel: ZIEL, zeitraum: { von: "2026-10-01", bis: "2026-10-31" }, quellen: {} });
    expect(p.zeilen.map((z) => z.punkt)).toEqual(PROBE_PUNKTE.map((x) => x.punkt));
    expect(p.befunde).toHaveLength(PROBE_PUNKTE.length);
    for (const z of p.zeilen) expect(z).toHaveProperty("quellen");
  });
  it("K22.15 Deckung und Lücken werden sichtbar; nicht Gelesenes gilt nie als gedeckt", () => {
    const p = auditProbe({ ziel: ZIEL, quellen: null });
    expect(p.bilanz.gedeckt).toBe(0);
    expect(p.bilanz.nichtBewertet + p.bilanz.offen).toBe(p.bilanz.gesamt);
    expect(probeMaengel(p)).toHaveLength(PROBE_PUNKTE.length);
  });
  it("K22.16 eine Stichprobe beurteilt nur den untersuchten Ausschnitt (Ziel und Zeitraum)", async () => {
    const { nichtkonformitaet: hierNk } = await erfassen();
    await erfassen({ ziel: { art: "akte", id: "AKTE-TEST-COCKPIT-ANDERE" }, titel: "TEST-COCKPIT andere Akte" });
    const alle = await REG.liste();
    const hier = nkFuerProbe(alle, { ziel: ZIEL, zeitraum: { von: "2026-10-01", bis: "2026-10-31" } });
    expect(hier.map((n) => n.id)).toEqual([hierNk.id]);
    expect(nkFuerProbe(alle, { ziel: ZIEL, zeitraum: { von: "2026-09-01", bis: "2026-09-30" } })).toEqual([]);
    const p = auditProbe({ ziel: ZIEL, zeitraum: { von: "2026-10-01", bis: "2026-10-31" } });
    expect(p.ziel.id).toBe(ZIEL.id);
    expect(p.zeitraum).toEqual({ von: "2026-10-01", bis: "2026-10-31" });
  });
});

describe("K22 · Sicherheit im Einsatz", () => {
  it("K22.17 PSA-Hinweise und Sicherheitshinweise je Funktion", () => {
    expect(psaFuer({}, "100 SI")).toContain("Schutzhelm");
    expect(safeFuer({}, "100 SI").length).toBeGreaterThan(0);
    expect(APP).toMatch(/psaFuer\(/);
  });
  it("K22.18 Problemmeldungen: jedes Profil darf eine Abweichung melden, die Mitarbeiter-Meldung trägt ihre Herkunft", async () => {
    expect([...SCHREIB_BEREICHE[NK_BEREICH.melden].standard].sort()).toEqual([...ALLE_PROFILE].sort());
    sitzung("Heiner Muster", "kraftstoff");
    expect((await erfassen({ herkunft: "meldung" })).art).toBe("erfasst");
    const jsx = readFileSync(new URL("../../../modules/audit/components/MaAbweichungMelden.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/herkunft: "meldung"/);
  });
  it("K22.19 schichtbezogene Unterlagen und Checklisten sind von der Schicht aus erreichbar", () => {
    const sd = readFileSync(new URL("../../../modules/einsatzsteuerung/components/SchichtDetail.jsx", import.meta.url), "utf8");
    expect(sd).toMatch(/PHASEC_SCHIRME\.CHECKLISTE/);
  });
  const notfall = () => {
    const a = APP.indexOf('data-anker="mitarbeiter-notfall"');
    expect(a).toBeGreaterThan(0);
    return APP.slice(a, APP.indexOf("</div>", APP.indexOf("Meinen Standort senden", a)));
  };
  it("K22.20 im Notfall sind Kontaktaktionen vorgesehen (112, Geschäftsführung anrufen)", () => {
    const b = notfall();
    expect(b).toMatch(/href="tel:112"/);
    expect(b).toMatch(/Geschäftsführung anrufen/);
  });
  it("K22.21 die Standortsendung wird bewusst ausgelöst: nur im Klick, nirgends eine laufende Ortung", () => {
    const b = notfall();
    expect(b.indexOf("onClick")).toBeGreaterThan(-1);
    expect(b.indexOf("onClick")).toBeLessThan(b.indexOf("getCurrentPosition"));
    expect(APP).not.toMatch(/watchPosition/);
  });
  it("K22.22 ein einmaliger Standortlink geht an die Einsatzleitung", () => {
    const b = notfall();
    expect(b.match(/getCurrentPosition/g)).toHaveLength(1);
    expect(b).toMatch(/maps\.google\.com\/\?q=/);
    expect(b).toMatch(/Standort an die Einsatzleitung gesendet/);
  });
  it("K22.23 die App behauptet keinen Totmann-/Alleinarbeiterschutz und keine automatische Rettungskette", () => {
    const sichtbar = APP.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(sichtbar).not.toMatch(/Totmann|Alleinarbeiterschutz|Rettungskette/i);
  });
});

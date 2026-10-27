// ============================================================
//  R34 · 27.10.2026 — BAUSTELLENKONTROLLE : AUF PAPIER ODER IN DER APP.
//  Inhaber-Entscheid (über den Koordinator) : « on doit pouvoir choisir ».
//  Je Bogen „Auf Papier ausfüllen“ (Standard, wie bisher) oder „In der App
//  ausfüllen“ : Bewertungen (Skala des Bogens), Sicherungskräfte (Abschnitt
//  4), Bemerkungen inkl. 7b (O8), Mängel mit Frist, Verantwortlichem und
//  Fotos ; das Original-PDF trägt die Werte an ihren Stellen ; Mängel mit
//  Frist laufen in das Nichtkonformitäten-Register ; das Nachführen verliert
//  nichts und zieht keine Version beim Öffnen.
//  Fixtures sind erfunden.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { setVerlaufAkteur } from "../verlauf.js";
import { darfSchreiben } from "../roles.js";
import { saveFile, getFile } from "../files.js";
import { dokumentAblage } from "../dokument/ablage.js";
import { neuesDokument } from "../dokument/objekt.js";
import { dokumentPdfAusgabe } from "../dokument/pdf.js";
import { nachfuehrEntscheid, NACHFUEHRUNG } from "../dokument/nachfuehrung.js";
import { nichtkonformitaetenRepository } from "../audit/nichtkonformitaeten.js";
import { kontrolleGabarit, KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import {
  erfassungLesen, erfassungsModus, erfassungUebernehmen, ERFASSUNG, ERFASSUNG_VORLAGE,
} from "../kontrolleErfassung.js";
import { kontrolleErfassungSpeichern } from "../../modules/projekte/kontrolleErfassungSpeichern.js";
import KontrolleErfassung from "../../modules/projekte/components/KontrolleErfassung.jsx";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  const s = [];
  for (let i = 1; i <= doc.numPages; i += 1) s.push((await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
  return s.join("\n").replace(/\s+/g, " ");
}

const f = (wert) => ({ wert, schicht: "plan", herkunft: "Wochenplan" });
const FELDER = { baustelle: f("Musterstrecke Nord"), datum: f("27.10.2026"), sicherungsaufsicht: f("Anna Muster") };
const PERSONAL = [{ name: "Anna Muster", funktion: "150 SA" }, { name: "Bodo Muster", funktion: "200 ARB" }, { name: "Anna Muster", funktion: "150 SA" }];
const FOTO = { name: "mangel.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==" };

const ERFASSUNG_APP = (fotoId) => ({
  modus: ERFASSUNG.APP,
  bemerkungen: { bemerkung_2: "", bemerkung_3: "Plan liegt vor", bemerkung_4: "", bemerkung_5: "PSA vollständig",
    bemerkung_6: "", bemerkung_7: "Belehrung SA erfolgt", bemerkung_7b: "Posten Meier und Schulz belehrt", bemerkung_8: "" },
  bewertungen: { bewertung_3: "in_ordnung", bewertung_6: "nicht_in_ordnung" },
  kraefte: [
    { name: "Anna Muster", funktion: "150 SA", elba: "E-123456", gueltig: "gültig", einsatznachweis: "vorhanden", ergebnis: "in Ordnung" },
    { name: "Bodo Muster", funktion: "200 ARB", elba: "E-987654", gueltig: "ungültig", einsatznachweis: "fehlt", ergebnis: "nicht in Ordnung" },
  ],
  maengel: [
    { id: "M1", abschnitt: 6, beschreibung: "Absperrung lückenhaft", frist: "2026-10-30", verantwortlich: "Bodo Muster", fotos: fotoId ? [fotoId] : [] },
    { id: "M2", abschnitt: 8, beschreibung: "Bautagebuch unvollständig", frist: "", verantwortlich: "", fotos: [] },
  ],
});

const anlegen = async () => {
  const r = await dokumentAblage.entwurfAnlegen({
    vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", baustelle: "26.10-01.11.26|0",
    zeitraum: { von: "2026-10-27", bis: "2026-10-27" }, felder: FELDER,
    tabellen: { personal: PERSONAL, massnahmen: [], kontakte: [] }, zuErgaenzen: [], von: "Eva Einsatz",
  });
  expect(r.refus).toBeFalsy();
  return r.dokument;
};
const speichernAls = (drole, dokument, erfassung) => {
  setVerlaufAkteur({ name: "P-" + drole, drole });
  return kontrolleErfassungSpeichern({ dokument, erfassung, ablage: dokumentAblage, nk: nichtkonformitaetenRepository,
    darf: (b) => darfSchreiben(b, drole, null), von: "P-" + drole, drole, jetzt: "2026-10-27T09:00:00.000Z" });
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Eva Einsatz", drole: "einsatzleiter" });
});

describe("R34 · Kontrolle: Papier bleibt, wie es war", () => {
  it("ohne Wahl ist der Bogen „Auf Papier“; das PDF schreibt weder Kreuze noch Tabelle noch Mängel", async () => {
    const dok = await anlegen();
    expect(erfassungsModus(dok)).toBe(ERFASSUNG.PAPIER);
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), dok);
    expect(a.protokoll.geschrieben.filter((g) => /^bewertung_|^sicherungskraefte|^bemerkung_/.test(g.ort))).toEqual([]);
  }, 60000);

  it("ein Bogen mit Erfassung, aber „Auf Papier“ gewählt, druckt die Erfassung nicht (Hand schreibt)", async () => {
    const dok = await anlegen();
    const r = await speichernAls("einsatzleiter", dok, { ...ERFASSUNG_APP(null), modus: ERFASSUNG.PAPIER });
    expect(r.refus).toBeFalsy();
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), r.dokument);
    expect(a.protokoll.geschrieben.filter((g) => /^bewertung_|^sicherungskraefte|^bemerkung_/.test(g.ort))).toEqual([]);
    const text = await pdfText(a.bytes);
    expect(text).not.toContain("Absperrung");
    expect(text).not.toContain("Plan liegt vor");
  }, 60000);
});

describe("R34 · Kontrolle: in der App erfassen", () => {
  it("speichern und wieder anzeigen: alles kommt so zurück, wie es erfasst wurde (Schicht „befund“)", async () => {
    const dok = await anlegen();
    const r = await speichernAls("einsatzleiter", dok, ERFASSUNG_APP(null));
    expect(r.refus).toBeFalsy();
    const [zurueck] = await dokumentAblage.liste();
    const e = erfassungLesen(zurueck);
    expect(e.modus).toBe(ERFASSUNG.APP);
    expect(e.bewertungen).toEqual({ bewertung_3: "in_ordnung", bewertung_6: "nicht_in_ordnung" });
    expect(e.bemerkungen.bemerkung_7b).toBe("Posten Meier und Schulz belehrt");
    expect(e.kraefte.map((k) => k.elba)).toEqual(["E-123456", "E-987654"]);
    expect(e.maengel.map((m) => [m.id, m.abschnitt, m.beschreibung, m.frist, m.verantwortlich]))
      .toEqual([["M1", 6, "Absperrung lückenhaft", "2026-10-30", "Bodo Muster"], ["M2", 8, "Bautagebuch unvollständig", "", ""]]);
    expect(zurueck.felder.bemerkung_3).toMatchObject({ wert: "Plan liegt vor", schicht: "befund", herkunft: "kontrolleur" });
    // Der Schirm zeigt die gespeicherten Werte.
    const html = renderToStaticMarkup(<KontrolleErfassung dokument={zurueck} darfSchreiben onSpeichern={() => null} />);
    expect(html).toContain("Posten Meier und Schulz belehrt");
    expect(html).toContain("E-987654");
    expect(html).toContain("Absperrung lückenhaft");
    expect(html).toMatch(/data-testid="kvb-bewertung_6-nicht_in_ordnung"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*data-testid="kvb-bewertung_6-nicht_in_ordnung"/);
  }, 60000);

  it("das Original-PDF trägt die Werte an ihren Stellen: Kreuze, Tabelle 4, Bemerkungen, 7b, Mängel im Abschnitt", async () => {
    const dok = await anlegen();
    const r = await speichernAls("einsatzleiter", dok, ERFASSUNG_APP("foto-1"));
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), r.dokument);
    const orte = Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort + "@" + g.seite, g.text]));
    expect(orte["bewertung_3.in_ordnung@1"]).toBe("X");
    expect(orte["bewertung_6.nicht_in_ordnung@2"]).toBe("X");
    expect(orte["sicherungskraefte.2.gueltig@1"]).toBe("ungültig");
    expect(orte["bemerkung_7b@2"]).toBe("Posten Meier und Schulz belehrt");
    const text = await pdfText(a.bytes);
    for (const t of ["E-123456", "nicht in Ordnung", "PSA vollständig", "Belehrung SA erfolgt",
      "Mangel 1: Absperrung lückenhaft (Frist 30.10.2026, verantwortlich: Bodo Muster, 1 Foto)", "Mangel 2: Bautagebuch unvollständig"]) {
      expect(text, t).toContain(t);
    }
    expect(a.beiblattSeiten).toBe(0);
  }, 60000);

  it("Fotos: über den bestehenden Dateiweg abgelegt, am Mangel angehängt, im Register genannt", async () => {
    await saveFile("kontrolle-foto-1", FOTO);
    const dok = await anlegen();
    const r = await speichernAls("einsatzleiter", dok, ERFASSUNG_APP("kontrolle-foto-1"));
    const [zurueck] = await dokumentAblage.liste();
    expect(erfassungLesen(zurueck).maengel[0].fotos).toEqual(["kontrolle-foto-1"]);
    expect((await getFile("kontrolle-foto-1")).data).toBe(FOTO.data);
    const [nk] = await nichtkonformitaetenRepository.liste();
    expect(nk.beschreibung).toContain("kontrolle-foto-1");
    expect(r.nk.erfasst).toHaveLength(1);
  }, 60000);
});

describe("R34 · Kontrolle digital: Mängel mit Frist im Nichtkonformitäten-Register", () => {
  it("Mangel mit Frist → eine NK (Herkunft Kontrolle) mit Korrekturmaßnahme, Frist und Verantwortlichem; zweites Speichern legt nichts doppelt an", async () => {
    const dok = await anlegen();
    const r1 = await speichernAls("einsatzleiter", dok, ERFASSUNG_APP(null));
    expect(r1.nk.erfasst).toHaveLength(1);
    expect(r1.nk.massnahmen).toHaveLength(1);
    const r2 = await speichernAls("einsatzleiter", r1.dokument, { ...ERFASSUNG_APP(null), bemerkungen: { ...ERFASSUNG_APP(null).bemerkungen, bemerkung_8: "Nachtrag" } });
    expect(r2.refus).toBeFalsy();
    const alle = await nichtkonformitaetenRepository.liste();
    expect(alle).toHaveLength(1);
    expect(alle[0].herkunft).toEqual({ art: "kontrolle", ref: `${dok.id}#M1` });
    expect(alle[0].massnahmen.map((m) => [m.art, m.frist, m.verantwortlich])).toEqual([["korrektur", "2026-10-30", "Bodo Muster"]]);
  }, 60000);
});

describe("R34 · Kontrolle digital: Rechte je Rolle — „dateien“ ODER „qm_freigabe“ (Koordinator 27.10, Variante a; keine neue Vergabe)", () => {
  it("die Tür gilt für die Vorlage der Kontrolle", () => {
    expect(ERFASSUNG_VORLAGE).toBe(KONTROLLE_VORLAGE_ID);
  });

  it("qm (nur qm_freigabe) schreibt die Erfassung; der Mangel mit Frist geht mit Maßnahme ins Register", async () => {
    expect(darfSchreiben("dateien", "qm", null)).toBe(false);
    expect(darfSchreiben("qm_freigabe", "qm", null)).toBe(true);
    const dok = await anlegen();
    const r = await speichernAls("qm", dok, ERFASSUNG_APP(null));
    expect(r.refus).toBeFalsy();
    const [zurueck] = await dokumentAblage.liste();
    expect(erfassungsModus(zurueck)).toBe(ERFASSUNG.APP);
    expect(erfassungLesen(zurueck).maengel).toHaveLength(2);
    expect(r.nk.massnahmen).toHaveLength(1);
  }, 60000);

  it("einsatzleiter (dateien) schreibt", async () => {
    expect(darfSchreiben("dateien", "einsatzleiter", null)).toBe(true);
    const dok = await anlegen();
    const r = await speichernAls("einsatzleiter", dok, ERFASSUNG_APP(null));
    expect(r.refus).toBeFalsy();
    expect(erfassungsModus((await dokumentAblage.liste())[0])).toBe(ERFASSUNG.APP);
  }, 60000);

  it("ein Profil ohne beide Domänen (statistiker) wird abgelehnt, nichts geändert; der Schirm ist nur lesend", async () => {
    expect(darfSchreiben("dateien", "statistiker", null)).toBe(false);
    expect(darfSchreiben("qm_freigabe", "statistiker", null)).toBe(false);
    const dok = await anlegen();
    const nein = await speichernAls("statistiker", dok, ERFASSUNG_APP(null));
    expect(nein.refus && nein.refus.code).toBe("keine_berechtigung");
    expect(nein.refus.grund).toMatch(/Statistik/);
    const [unveraendert] = await dokumentAblage.liste();
    expect(erfassungsModus(unveraendert)).toBe(ERFASSUNG.PAPIER);
    expect(await nichtkonformitaetenRepository.liste()).toEqual([]);
    const html = renderToStaticMarkup(<KontrolleErfassung dokument={unveraendert} darfSchreiben={false} onSpeichern={() => null} />);
    expect(html).toContain("kvb-erfassung-nur-lesen");
    expect(html).not.toContain("kvb-erfassung-speichern");
  }, 60000);

  it("lohn: hat „dateien“, schreibt also nach der Regel; ohne NK-Maßnahmenrecht bleibt der Mangel ohne Maßnahme, die Antwort sagt es", async () => {
    expect(darfSchreiben("dateien", "lohn", null)).toBe(true);
    expect(darfSchreiben("nichtkonformitaet_massnahme", "lohn", null)).toBe(false);
    const dok = await anlegen();
    const r = await speichernAls("lohn", dok, ERFASSUNG_APP(null));
    expect(r.refus).toBeFalsy();
    expect(r.nk.massnahmen).toEqual([]);
    expect(r.nk.ohneRecht.length).toBeGreaterThan(0);
  }, 60000);

  it("die Tür ändert NUR die Erfassung: Kopfangaben des Plans bleiben, auch wenn der Aufrufer sie mitschickt", async () => {
    const dok = await anlegen();
    setVerlaufAkteur({ name: "P-qm", drole: "qm" });
    const gefaelscht = { ...dok, felder: { ...dok.felder, baustelle: { wert: "Andere Baustelle", schicht: "plan" },
      erfassung: { wert: "app", schicht: "befund", herkunft: "kontrolleur" } } };
    const r = await dokumentAblage.kontrolleErfassen(gefaelscht, { von: "P-qm" });
    expect(r.refus).toBeFalsy();
    const [zurueck] = await dokumentAblage.liste();
    expect(zurueck.felder.baustelle.wert).toBe("Musterstrecke Nord");
    expect(erfassungsModus(zurueck)).toBe(ERFASSUNG.APP);
  }, 60000);

  it("die Tür lehnt einen anderen Dokumenttyp ab", async () => {
    const r0 = await dokumentAblage.entwurfAnlegen({ vorlage: "P-ANDERE-VORLAGE", vorlageVersion: "1", baustelle: "26.10-01.11.26|0",
      felder: {}, tabellen: {}, zuErgaenzen: [], von: "Eva Einsatz" });
    const r = await dokumentAblage.kontrolleErfassen({ ...r0.dokument, felder: { erfassung: { wert: "app" } } }, { von: "Eva Einsatz" });
    expect(r.refus && r.refus.code).toBe("keine_kontrolle");
  }, 60000);

  it("ein unterschriebener Bogen ändert sich nicht (neue Version nötig); der Schirm sperrt", async () => {
    const dok = neuesDokument({ id: "dok-sig", vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", felder: FELDER,
      tabellen: {}, zuErgaenzen: [], jetzt: "2026-10-27T06:00:00.000Z" });
    const signiert = { ...dok, unterschriften: [{ zone: "kontrolleur", name: "P-Prüfer", zeit: "2026-10-27T10:00:00.000Z", bild: null }] };
    const html = renderToStaticMarkup(<KontrolleErfassung dokument={signiert} darfSchreiben onSpeichern={() => null} />);
    expect(html).toContain("Unterschrieben — Änderungen nur in einer neuen Version.");
  });
});

describe("R34 · Kontrolle digital: Nachführen ohne Schleife und ohne Verlust", () => {
  it("die Erfassung allein ist kein Unterschied zum Plan (keine Version beim Öffnen); eine Planänderung trägt sie mit", async () => {
    const dok = await anlegen();
    const r = await speichernAls("einsatzleiter", dok, ERFASSUNG_APP(null));
    const gespeichert = r.dokument;
    const planEntwurf = { ...dok, felder: { ...FELDER }, tabellen: { personal: PERSONAL, massnahmen: [], kontakte: [] } };
    // Ohne Übernahme sähe der Abgleich einen Unterschied (die Erfassung fehlt im Planentwurf).
    expect(nachfuehrEntscheid({ letzte: gespeichert, entwurf: planEntwurf, planStaende: [] }).art).toBe(NACHFUEHRUNG.NACHZIEHEN);
    // Mit Übernahme : nichts zu tun.
    expect(nachfuehrEntscheid({ letzte: gespeichert, entwurf: erfassungUebernehmen(planEntwurf, gespeichert), planStaende: [] }).art)
      .toBe(NACHFUEHRUNG.KEINE);
    // Der Plan ändert sich (andere SA) : die neue Fassung behält die Erfassung.
    const neuerPlan = { ...planEntwurf, felder: { ...FELDER, sicherungsaufsicht: f("Cem Muster") } };
    const u = nachfuehrEntscheid({ letzte: gespeichert, entwurf: erfassungUebernehmen(neuerPlan, gespeichert), planStaende: [] });
    expect(u.art).toBe(NACHFUEHRUNG.NACHZIEHEN);
    const e = erfassungLesen({ felder: u.inhalt.felder, tabellen: u.inhalt.tabellen });
    expect(e.modus).toBe(ERFASSUNG.APP);
    expect(e.maengel).toHaveLength(2);
    expect(e.bemerkungen.bemerkung_7b).toBe("Posten Meier und Schulz belehrt");
    expect(u.inhalt.felder.sicherungsaufsicht.wert).toBe("Cem Muster");
  }, 60000);

  it("der Schirm vergleicht mit Übernahme (KontrolleVorbereiten) und das Hôte speichert über die bestehenden Türen", () => {
    const kv = readFileSync("src/modules/projekte/components/KontrolleVorbereiten.jsx", "utf8");
    expect(kv).toContain("entwurf: erfassungUebernehmen(entwurf, aktuellesDokument)");
    expect(kv).toContain("onVorbereiten({ ...erfassungUebernehmen(entwurf, aktuellesDokument), ...u.inhalt }");
    const host = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    expect(host).toContain("darfErfassen={kannSchreiben || kannFreigeben} onErfassungSpeichern={kannSchreiben || kannFreigeben ? async (dok, erfassung) => { const r = await kontrolleErfassungSpeichern({ dokument: dok, erfassung, ablage: dokumentAblage, nk: nichtkonformitaetenRepository");
    expect(host).toContain("await saveFile(id, pf)");
  });
});

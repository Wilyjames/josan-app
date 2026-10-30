// ============================================================
//  COCKPIT-TEST · KAPITEL 10 — LEISTUNGSNACHWEISE UND UNTERSCHRIFTEN.
//  Auftrag #20 6524717732 (Schirm-Test nach der Josan-Cockpit-Beschreibung).
//
//  Eine Prüfung je Punkt K10.n des Katalogs
//  docs/COCKPIT-TEST/ERGEBNIS-k3-k10.md. Gespielt werden die ECHTEN Türen
//  (`lib/dokument/ablage.js`, `modules/ln/postfach.js`, `lib/dokument/*`)
//  gegen den echten `storage.js` im Speicher, nach dem Muster von
//  modules/ln/__tests__/wortlaut-266-postfach-kette.test.js.
//
//  ALLE DATEN SIND ERFUNDEN und tragen den Präfix „TEST-COCKPIT“.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

await import("../../lib/dokument/ablage.js");
await import("../../modules/ln/postfachRepository.js");
vi.resetModules();

beforeEach(() => { GLOCKE.lots.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); });

const P = "TEST-COCKPIT";
const KASTEN = { key: "27.09-03.10.26|0", weekTag: "27.09-03.10.26", bi: 0,
  titel: `${P} Baustelle A`, kunde: `${P} Kunde`, anr: "A-104",
  tage: { 0: "2026-09-27", 1: "2026-09-28", 2: "2026-09-29" } };
const MANAGER = `${P} Manager`;
const SAKRA = `${P} Sakra`;
const EINSAETZE = [{
  id: `2026-09-28-${SAKRA}`, datum: "2026-09-28", name: SAKRA,
  funktion: "150 SA", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null,
}];

/** Der echte Speicher der App, im Speicher, mit Versionskollision. */
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
}

async function frisch() {
  welt();
  vi.resetModules();
  const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
  const postfach = await import("../../modules/ln/postfach.js");
  const lesen = async () => postfach.postfachLesen({ dokumente: await dokumentAblage.liste(), klassisch: {}, kaesten: [KASTEN] });
  return { dokumentAblage, postfach, lesen };
}

let scanNr = 0;
async function scan(dokumentAblage, zuordnung = null) {
  scanNr += 1;
  const r = await dokumentAblage.papierLnAnlegen({
    datei: { name: `${P}-scan.pdf`, data: "data:application/pdf;base64," + globalThis.btoa(`%PDF-${P}-${scanNr}`) },
    herkunft: "Scan im Büro", empfangAm: "2026-09-30T09:00:00.000Z", zuordnung, von: MANAGER,
  });
  expect(r.refus).toBeUndefined();
  return r.dokument;
}

async function digitalerLn(dokumentAblage, typ = "FWD") {
  const { lnwEntwurf, lnwPerioden } = await import("../../lib/lnw.js");
  const { normKunde } = await import("../../lib/kunden.js");
  const v = lnwEntwurf({
    kunde: normKunde({ name: `${P} Kunde`, lnwTyp: typ }),
    periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
    einsaetze: EINSAETZE, kopf: { baustelle: KASTEN.titel, anr: KASTEN.anr },
  });
  expect(v.refus).toBeUndefined();
  const e = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, baustelle: KASTEN.key,
    zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: MANAGER });
  expect(e.refus).toBeUndefined();
  return { entwurf: v.entwurf, dok: e.dokument };
}

const freigeben = (dokumentAblage, id) => dokumentAblage.freigeben(id, {
  von: MANAGER, grund: "geprüft", einsaetze: EINSAETZE,
  empfaenger: [{ name: SAKRA, an: "ma:ma-test-cockpit" }],
  profile: [{ name: `${P} Leitung`, drole: "einsatzleiter" }],
});

// ------------------------------------------------------------
describe("K10.1 · ein gemeinsames LN-Postfach für Scans und digital vorbereitete Dokumente", () => {
  it("Scan und digitaler Entwurf erscheinen in DERSELBEN Postfach-Lesung", async () => {
    const { dokumentAblage, lesen } = await frisch();
    const s = await scan(dokumentAblage);
    const { dok } = await digitalerLn(dokumentAblage);
    const { dossiers } = await lesen();
    const ids = dossiers.map((d) => d.dokumentId);
    expect(ids).toContain(s.id);
    expect(ids).toContain(dok.id);
  });
});

describe("K10.2 · unterstützte Vorlagen InfraGO, FWD und FSG", () => {
  it("die drei Modelle sind bekannt und ein Entwurf jedes Modells wird als sein Modell erkannt", async () => {
    const { dokumentAblage, postfach } = await frisch();
    expect(postfach.LN_MODELLE).toEqual(["InfraGO", "FWD", "FSG"]);
    for (const typ of postfach.LN_MODELLE) {
      const { dok } = await digitalerLn(dokumentAblage, typ);
      expect(postfach.modellVonVorlage(dok.vorlage), typ).toBe(typ);
    }
  });
});

describe("K10.3 · Zuordnung zu Auftrag, Baustelle, Schicht und Leistungszeitraum", () => {
  it("ein Scan ohne Zuordnung verlangt sie; nach `zuordnen` trägt das Dossier Baustelle, ANr, Schicht und Zeitraum", async () => {
    const { dokumentAblage, lesen } = await frisch();
    const s = await scan(dokumentAblage);
    let d = (await lesen()).dossiers.find((x) => x.dokumentId === s.id);
    expect(d.zugeordnet).toBe(false);
    expect(d.aktion.code).toBe("zuordnen");
    const r = await dokumentAblage.zuordnen(s.id, { baustelle: KASTEN.key, sids: ["s1-test-cockpit"],
      zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: MANAGER });
    expect(r.refus).toBeUndefined();
    d = (await lesen()).dossiers.find((x) => x.dokumentId === s.id);
    expect(d.zugeordnet).toBe(true);
    expect(d.baustelleKey).toBe(KASTEN.key);
    expect(d.anr).toBe(KASTEN.anr);
    expect(d.sids).toContain("s1-test-cockpit");
    expect(d.zeitraum).toEqual({ von: "2026-09-27", bis: "2026-09-28" });
  });
});

describe("K10.4 · die sechs Stufen Vorbereiten → Prüfen → Freigeben → Adressieren → Annahme → Abdeckung", () => {
  it("die Stufen folgen aufeinander, jede mit ihrer eigenen nächsten Handlung", async () => {
    const { dokumentAblage, postfach, lesen } = await frisch();
    const { dok } = await digitalerLn(dokumentAblage);
    const dossier = async () => (await lesen()).dossiers.find((x) => x.wurzel === (dok.wurzel || dok.id));
    // Vorbereitet, noch nicht freigegeben.
    expect((await dossier()).freigabe).toBeNull();
    // Prüfen + Freigeben.
    const f = await freigeben(dokumentAblage, dok.id);
    expect(f.refus).toBeUndefined();
    expect((await dossier()).aktion.code).toBe("empfaenger_waehlen");
    // Adressieren.
    const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js").catch(() => ({}));
    const gab = typeof gabaritFuerDokument === "function" ? gabaritFuerDokument(f.dokument) : null;
    const v = await dokumentAblage.versenden(dok.id, gab, { empfaenger: [{ name: SAKRA, an: "ma:ma-test-cockpit" }], von: MANAGER });
    expect(v.refus).toBeUndefined();
    // Rücklauf als Papier, dann Annahme.
    const rk = await dokumentAblage.rueckgabe(dok.id, { datei: { name: `${P}-rueck.pdf`, data: "data:application/pdf;base64," + globalThis.btoa(`%PDF-${P}-r`) }, version: 1, woche: "40", von: MANAGER });
    expect(rk.refus).toBeUndefined();
    // Siehe FRAGE K10.4b: nach Papier-Rücklauf schlägt das Postfach heute
    // „unterschrift_anfordern“ vor (die App-Zonen sind digital leer).
    expect(["pruefen", "unterschrift_anfordern"]).toContain((await dossier()).aktion.code);
    expect((await dossier()).nachweise.papier).toBe(true);
    const a = await dokumentAblage.akzeptieren((await dossier()).dokumentId, { von: MANAGER });
    expect(a.refus).toBeUndefined();
    // Abdeckung — eigens beurteilt, über die Erwartungen des Plans.
    const erw = postfach.attentenAusPlan([{ sid: "s-x", baustelleKey: KASTEN.key, datum: "2026-09-28", bestaetigt: true }]);
    const st = postfach.deckung(erw, (await lesen()).dossiers);
    expect(st.erwartungen[0].stand).toBe("gedeckt");
  });
});

// FRAGE an den Koordinator (ERGEBNIS-k3-k10.md, K10.4b): ein digital vorbereiteter
// FWD-LN kommt auf PAPIER unterschrieben zurück. `naechsteAktion` (postfach.js:711)
// liest nur die App-Zonen und nennt „Fehlende Unterschrift anfordern“, nicht „Prüfen“.
describe.skip("FRAGE K10.4b · Papier-Rücklauf eines digital vorbereiteten LN → nächste Handlung „Prüfen“", () => { it("offen", () => {}); });

describe("K10.5 · Angaben aus dem Plan fließen in die Vorbereitung", () => {
  it("der Entwurf trägt Person und Zeiten aus den Einsätzen des Plans", async () => {
    const { dokumentAblage } = await frisch();
    const { dok } = await digitalerLn(dokumentAblage);
    const text = JSON.stringify(dok.tabellen) + JSON.stringify(dok.felder);
    expect(text.toUpperCase()).toContain(SAKRA.toUpperCase());
    expect(text).toContain("07:00");
    expect(text).toContain("15:30");
  });
});

describe("K10.6 · Beteiligte unterschreiben selbst auf dem Gerät", () => {
  it("nur die zuständige Person, nur mit eigenem Strich, mit der Uhrzeit des Geräts", async () => {
    const { neuesDokument } = await import("../../lib/dokument/objekt.js");
    const { unterschreiben, RECHT_ART } = await import("../../lib/dokument/unterschrift.js");
    const dok = neuesDokument({ id: `${P}-u1`, vorlage: "LNW-FWD", vorlageVersion: "1", jetzt: "2026-09-28T06:00:00.000Z", erstelltVon: MANAGER });
    const zonen = [{ id: "sakra", label: "Sakra", recht: { art: RECHT_ART.ZEILE, name: SAKRA } }];
    const bild = "data:image/png;base64,iVBORw0KGgo=";
    const fremd = unterschreiben(dok, zonen, { zone: "sakra", person: { name: `${P} Fremder` }, bild, zeit: "2026-09-28T16:00:00.000Z" });
    expect(fremd.refus.code).toBe("nicht_zustaendig");
    const ohneStrich = unterschreiben(dok, zonen, { zone: "sakra", person: { name: SAKRA }, bild: "", zeit: "2026-09-28T16:00:00.000Z" });
    expect(ohneStrich.refus.code).toBe("ohne_strich");
    const ok = unterschreiben(dok, zonen, { zone: "sakra", person: { name: SAKRA }, bild, zeit: "2026-09-28T16:00:00.000Z" });
    expect(ok.refus).toBeUndefined();
    expect(ok.dokument.unterschriften[0]).toMatchObject({ zone: "sakra", name: SAKRA, zeit: "2026-09-28T16:00:00.000Z" });
  });
});

describe("K10.7 · Dokumentversion, Beteiligte und Bearbeitungsschritte zusammengeführt", () => {
  it("die Unterschrift trägt Version-Empreinte und Person; der Verlauf nennt den Schritt", async () => {
    const { neuesDokument } = await import("../../lib/dokument/objekt.js");
    const { unterschreiben, RECHT_ART } = await import("../../lib/dokument/unterschrift.js");
    const dok = neuesDokument({ id: `${P}-u2`, vorlage: "LNW-FWD", vorlageVersion: "1", jetzt: "2026-09-28T06:00:00.000Z", erstelltVon: MANAGER });
    const zonen = [{ id: "sakra", label: "Sakra", recht: { art: RECHT_ART.ZEILE, name: SAKRA } }];
    const r = unterschreiben(dok, zonen, { zone: "sakra", person: { name: SAKRA }, bild: "data:image/png;base64,AA==",
      zeit: "2026-09-28T16:00:00.000Z", ereignisId: `${P}-e1`, inhaltEmpreinte: "sha256-test" });
    expect(r.dokument.version).toBe(1);
    expect(r.dokument.unterschriften[0]).toMatchObject({ name: SAKRA, ereignisId: `${P}-e1`, inhaltEmpreinte: "sha256-test" });
    const schritt = r.dokument.verlauf[r.dokument.verlauf.length - 1];
    expect(schritt).toMatchObject({ nach: "unterschrieben", wer: SAKRA });
  });
});

describe("K10.8 · vorbereitete Datei ≠ unterschriebene Fassung", () => {
  it("vor der Unterschrift ohne Träger, danach „digital“ und eingefroren", async () => {
    const { neuesDokument, istEingefroren } = await import("../../lib/dokument/objekt.js");
    const { unterschreiben, RECHT_ART } = await import("../../lib/dokument/unterschrift.js");
    const dok = neuesDokument({ id: `${P}-u3`, vorlage: "LNW-FWD", vorlageVersion: "1", jetzt: "2026-09-28T06:00:00.000Z", erstelltVon: MANAGER });
    expect(istEingefroren(dok)).toBe(false);
    const zonen = [{ id: "sakra", label: "Sakra", recht: { art: RECHT_ART.ZEILE, name: SAKRA } }];
    const r = unterschreiben(dok, zonen, { zone: "sakra", person: { name: SAKRA }, bild: "data:image/png;base64,AA==", zeit: "2026-09-28T16:00:00.000Z" });
    expect(r.dokument.zustand).toBe("unterschrieben");
    expect(istEingefroren(r.dokument)).toBe(true);
    const { postfachLesen } = await import("../../modules/ln/postfach.js");
    const [vorher] = postfachLesen({ dokumente: [dok], klassisch: {}, kaesten: [] }).dossiers;
    const [nachher] = postfachLesen({ dokumente: [r.dokument], klassisch: {}, kaesten: [] }).dossiers;
    expect(vorher.traeger).toBeNull();
    expect(nachher.traeger).toBe("digital");
  });
});

describe("K10.9 · ein Upload heißt zunächst nur: Datei eingegangen", () => {
  it("ein hochgeladener Scan ist weder angenommen noch deckend", async () => {
    const { dokumentAblage, postfach, lesen } = await frisch();
    const s = await scan(dokumentAblage, { baustelle: KASTEN.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" } });
    const d = (await lesen()).dossiers.find((x) => x.dokumentId === s.id);
    expect(d.kontrolle.stand).toBe("offen");
    expect(d.eingang).toMatchObject({ art: "papier", am: "2026-09-30T09:00:00.000Z" });
    const erw = postfach.attentenAusPlan([{ sid: "s-y", baustelleKey: KASTEN.key, datum: "2026-09-28", bestaetigt: true }]);
    expect(postfach.deckung(erw, [d]).erwartungen[0].stand).toBe("pruefung_erwartet");
  });
});

describe("K10.10 · die interne Freigabe bestätigt nur ihre Bearbeitungsstufe", () => {
  it("nach der Freigabe: „Bereit zur Unterschrift“, aber weder versendet noch angenommen", async () => {
    const { dokumentAblage, lesen } = await frisch();
    const { dok } = await digitalerLn(dokumentAblage);
    const f = await freigeben(dokumentAblage, dok.id);
    expect(f.refus).toBeUndefined();
    const { freigabeStand } = await import("../../lib/dokument/vertrauen.js");
    expect(freigabeStand(f.dokument).label).toBe("Bereit zur Unterschrift");
    expect(f.dokument.zustand).toBe("Entwurf");
    const d = (await lesen()).dossiers.find((x) => x.dokumentId === dok.id);
    expect(d.kontrolle.stand).toBe("offen");
  });
});

describe("K10.11 · ein Versand braucht Empfänger und Kanal", () => {
  it("ohne Empfänger und ohne Adresse (Kanal) wird nicht versendet", async () => {
    const { dokumentAblage } = await frisch();
    const { dok } = await digitalerLn(dokumentAblage);
    await freigeben(dokumentAblage, dok.id);
    const leer = await dokumentAblage.versenden(dok.id, null, { empfaenger: [], von: MANAGER });
    expect(leer.refus.code).toBe("keine_empfaenger");
    const ohneKanal = await dokumentAblage.versenden(dok.id, null, { empfaenger: [{ name: SAKRA }], von: MANAGER });
    expect(ohneKanal.refus.code).toBe("keine_empfaenger");
  });
});

describe("K10.12 · Kundenannahme und Abdeckung werden gesondert beurteilt", () => {
  it("ein angenommener LN deckt nur seinen Zeitraum; unterschrieben ohne Annahme deckt nicht", async () => {
    const { postfach } = await frisch();
    const basis = { zeitraumBestaetigt: true, baustelleKey: KASTEN.key, sids: [], neuPruefen: null, freigabe: null, zustand: "zurück erhalten" };
    const angenommen = { ...basis, id: "a", wurzel: "a", tage: ["2026-09-28"], kontrolle: { stand: "angenommen" }, nachweise: { papier: true, digital: false } };
    const nurUnterschrieben = { ...basis, id: "b", wurzel: "b", tage: ["2026-09-29"], kontrolle: { stand: "offen" }, nachweise: { papier: false, digital: true } };
    const erw = postfach.attentenAusPlan([
      { sid: "s-1", baustelleKey: KASTEN.key, datum: "2026-09-28", bestaetigt: true },
      { sid: "s-2", baustelleKey: KASTEN.key, datum: "2026-09-29", bestaetigt: true },
      { sid: "s-3", baustelleKey: KASTEN.key, datum: "2026-09-30", bestaetigt: true },
    ]);
    const st = postfach.deckung(erw, [angenommen, nurUnterschrieben]);
    expect(st.erwartungen.map((e) => e.stand)).toEqual(["gedeckt", "pruefung_erwartet", "ln_fehlt"]);
  });
});

describe("K10.13 · mehrere Unterlagen können einen Zeitraum gemeinsam abdecken", () => {
  it("zwei angenommene LN für zwei Tage decken die Woche; einer allein nicht", async () => {
    const { postfach } = await frisch();
    const ln = (id, tag) => ({ id, wurzel: id, zeitraumBestaetigt: true, baustelleKey: KASTEN.key, sids: [], tage: [tag],
      neuPruefen: null, freigabe: null, zustand: "zurück erhalten", kontrolle: { stand: "angenommen" }, nachweise: { papier: true, digital: false } });
    const erw = postfach.attentenAusPlan([
      { sid: "s-1", baustelleKey: KASTEN.key, datum: "2026-09-28", bestaetigt: true },
      { sid: "s-2", baustelleKey: KASTEN.key, datum: "2026-09-29", bestaetigt: true },
    ]);
    expect(postfach.deckung(erw, [ln("a", "2026-09-28")]).offen).toBe(1);
    const beide = postfach.deckung(erw, [ln("a", "2026-09-28"), ln("b", "2026-09-29")]);
    expect(beide.offen).toBe(0);
    expect(beide.gedeckt).toBe(2);
  });
});

describe("K10.14 · fehlende oder unpassende Unterlagen werden begründet zurückgegeben", () => {
  it("ohne Grund keine Rückgabe; mit Grund steht er im Dossier; abgelehnt deckt nicht", async () => {
    const { dokumentAblage, postfach, lesen } = await frisch();
    const s = await scan(dokumentAblage, { baustelle: KASTEN.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" } });
    const ohne = await dokumentAblage.korrekturAnfordern(s.id, { von: MANAGER, grund: "" });
    expect(ohne.refus.code).toBe("ohne_genannten_mangel");
    const mit = await dokumentAblage.korrekturAnfordern(s.id, { von: MANAGER, grund: "Unterschrift fehlt" });
    expect(mit.refus).toBeUndefined();
    const d = (await lesen()).dossiers.find((x) => x.dokumentId === s.id);
    expect(d.kontrolle).toMatchObject({ stand: "korrektur", grund: "Unterschrift fehlt" });
    const { ABLEHNUNG_GRUENDE } = await import("../../modules/ln/management.js");
    expect(ABLEHNUNG_GRUENDE.length).toBeGreaterThan(3);
    expect(postfach.dossierAbgelehnt({ kontrolle: { stand: "abgelehnt" } })).toBe(true);
  });
});

describe("K10.15 · eine Korrektur beruht auf dem richtigen Dokumentstand", () => {
  it("eine Fassung hat nur EINE Folgefassung; eine veraltete Fassung bekommt keine zweite", async () => {
    const { dokumentAblage } = await frisch();
    const { dok } = await digitalerLn(dokumentAblage);
    const v2 = await dokumentAblage.versionAnlegen(dok.id, { grund: "Korrektur", von: MANAGER });
    expect(v2.refus).toBeUndefined();
    expect(v2.dokument.version).toBe(2);
    expect(v2.dokument.vorgaenger).toBe(dok.id);
    const nochmal = await dokumentAblage.versionAnlegen(dok.id, { grund: "Korrektur auf altem Stand", von: MANAGER });
    expect(nochmal.refus.code).toBe("schon_nachfolger");
  });
});

describe("K10.16 · geänderter freigegebener Inhalt: Bestätigungen gehen nicht ungeprüft über", () => {
  it("Unterschriften, Annahme und Freigabe der alten Fassung gelten nicht für die neue (ohne offene Pflichtangaben)", async () => {
    const { neuesDokument, neueVersion, letzteFreigabe } = await import("../../lib/dokument/objekt.js");
    const alt = neuesDokument({ id: `${P}-v1`, vorlage: "LNW-FWD", vorlageVersion: "1", jetzt: "2026-09-28T06:00:00.000Z", erstelltVon: MANAGER });
    alt.entscheidungen = [
      { art: "freigabe", am: "2026-09-28T07:00:00.000Z", von: MANAGER, version: 1 },
      { art: "angenommen", am: "2026-09-29T07:00:00.000Z", von: MANAGER, version: 1 },
    ];
    alt.unterschriften = [{ zone: "sakra", name: SAKRA, zeit: "2026-09-28T16:00:00.000Z", bild: "data:image/png;base64,AA==" }];
    const r = neueVersion(alt, { id: `${P}-v2`, jetzt: "2026-09-30T07:00:00.000Z", von: MANAGER, grund: "Inhalt geändert",
      tabellen: { zeilen: [{ name: SAKRA, von: "08:00", bis: "16:00" }] } });
    expect(r.dokument.unterschriften).toEqual([]);
    expect(r.dokument.entscheidungen).toEqual([]);
    expect(letzteFreigabe(r.dokument)).toBeNull();
  });
  // FRAGE an den Koordinator (siehe ERGEBNIS-k3-k10.md, K10.16b): R35 Entscheid 1
  // (objekt.js neueVersion, „Freigabe übernommen aus vN“) trägt die Freigabe
  // AUTOMATISCH auf vN+1, wenn die offenen Pflichtangaben gleich sind — auch wenn
  // sich Tabellen-Inhalt geändert hat. Die Beschreibung sagt „nicht ohne Prüfung“.
  it.skip("FRAGE K10.16b · Freigabe geht bei geändertem Tabelleninhalt + gleichen offenen Pflichtangaben NICHT über", () => {});
});

describe("K10.17 · keine Aussage über qualifizierte elektronische Signatur", () => {
  it("kein Bildschirmtext der App behauptet QES, eIDAS oder Rechtsgültigkeit der Unterschrift", () => {
    const wurzel = join(process.cwd(), "src");
    const treffer = [];
    const lauf = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); continue; }
        if (!/\.(jsx?|json)$/.test(e.name)) continue;
        const t = readFileSync(p, "utf8");
        if (/qualifizierte[n]? elektronische Signatur|eIDAS|rechtsg(ü|ue)ltig unterschrieben|rechtsverbindlich unterschrieben/i.test(t)) treffer.push(p);
      }
    };
    lauf(wurzel);
    expect(treffer).toEqual([]);
  });
});

// ------------------------------------------------------------
//  K10.3s · AM SCHIRM (Staging, p-rolle-lnb, Leistungsnachweise › Kompass):
//  „Leistungsnachweis ohne Zuordnung  kl:05.10-11.10.26|0#0“ — der Bearbeiter
//  sieht den internen Schlüssel statt eines Namens, an dem er den LN erkennt.
// ------------------------------------------------------------
describe("K10.3s · ein LN ohne Zuordnung ist am Schirm lesbar benannt, nie mit seinem internen Schlüssel", () => {
  const ohneKasten = {
    id: "kl:05.10-11.10.26|0#0", herkunft: "klassisch", baustelle: undefined, anr: undefined,
    baustelleKey: null, zeitraumBestaetigt: false, empfangAm: "2026-10-06T08:00:00.000Z",
    klassischSchluessel: "05.10-11.10.26|0|0", dateien: [{ fileId: "f1", fname: `${P}-ln-scan.pdf` }],
    aktion: { code: "zuordnen", grund: "Scan ohne Zuordnung" },
  };
  it("postfachQuellen (Kompass-Quelle) nennt keinen internen Schlüssel", async () => {
    const { postfachQuellen } = await import("../../modules/ln/postfach.js");
    const q = postfachQuellen({ dossiers: [ohneKasten], quellen: { plan: "gelesen" } });
    const [e] = q.lnScanOhneZuordnung;
    for (const feld of ["name", "titel"]) {
      expect(e[feld], feld).not.toMatch(/^kl:|#\d|\|/);
      expect(e[feld], feld).toBeTruthy();
    }
    expect(e.id).toBe(ohneKasten.id);
  });
});

// ------------------------------------------------------------
//  K10.14s · AM SCHIRM (Staging, p-rolle-lnb, LN-Postfach): „✎ Korrektur
//  anfordern“ schickt ohne Rückfrage den erfundenen Grund „Der Manager hat
//  einen Mangel festgestellt.“ (LnPostfach.jsx:698/788). Fix-Zweig:
//  fix/cockpit-k10-korrektur-grund.
// ------------------------------------------------------------
describe("K10.14s · das Postfach erfindet keinen Rückgabegrund", () => {
  it("der Knopf ruft die Tür nicht direkt, und es gibt keinen Standardgrund", () => {
    const s = readFileSync(join(process.cwd(), "src/modules/ln/components/LnPostfach.jsx"), "utf8");
    const i = s.indexOf('data-anker="ln-postfach.korrektur"');
    expect(i).toBeGreaterThan(0);
    expect(s.slice(i, s.indexOf("</button>", i))).not.toMatch(/korrekturAnfordern\(/);
    expect(s).not.toMatch(/Der Manager hat einen Mangel festgestellt/);
  });
});

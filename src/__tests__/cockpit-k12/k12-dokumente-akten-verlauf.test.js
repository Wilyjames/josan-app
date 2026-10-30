// ============================================================
//  COCKPIT-TEST · K3-COCKPIT-12 · 30.10.2026 — KAPITEL 12
//  « Dokumente, Akten und Verlauf » (Josan_Cockpit_Beschreibung_DE, S. 12).
//
//  Auftrag des Inhabers #20 6524717732 : Schirm für Schirm, Punkt für Punkt.
//  Je Punkt K12.n des Prüfkatalogs (docs/COCKPIT-TEST/ERGEBNIS-k3-k12.md)
//  ein `describe` ; ist der Punkt kaputt, ist sein Block rot.
//  Die Serverseite (Papierkorb, event_log) steht in k12-server-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo } from "../../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { mitKorrekturen, istKorrektur } from "../../lib/konsequenzen.js";
import { verlaufRepository } from "../../modules/verlauf/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import {
  sammleDokumente, sichtbareKategorien, nurSichtbareKategorien, KATEGORIEN,
  BEARB_STATUS, bearbBilanz, wendeOverlayAn,
} from "../../modules/datencenter/logic.js";
import { DATEI_STATUS, postfachBaustellen } from "../../modules/dateien/logic.js";
import { darfPapierkorbLesen, darfPapierkorbWiederherstellen, DOMAENE_LABEL } from "../../modules/papierkorb/logic.js";
import { lesungGueltig, aushaengeZuBestaetigen, hatGueltigGelesen } from "../../modules/anschlaege/logic.js";

const MONTAG = "2026-10-26";
const weeks = [{
  tag: "KW44-2026", monday: MONTAG,
  blocks: [{ titles: ["TEST-COCKPIT Baustelle"], addr: "", days: [{ uhrzeit: "07:00-15:00", anr: "A-1" }] }],
}];
const quellen = () => ({
  weeks,
  fuelreq: { belege: [{ id: "b1", dateiId: "f-tank", belegBetrag: 40, createdAt: "2026-10-27T08:00:00Z", erfasstVon: "TEST-COCKPIT MA", note: "Tank" }] },
  fuhrpark: { fahrzeuge: [{ id: "fz1", kennzeichen: "TEST-1" }],
    dokumente: [{ id: "d1", fahrzeugId: "fz1", art: "sonstig", titel: "TEST-COCKPIT Fahrzeugschein", dateiId: "f-fz", wer: "TEST", ts: "2026-10-27T09:00:00Z" }] },
  fotos: { "KW44-2026|0": [{ id: "p1", fileId: "f-foto", name: "TEST-COCKPIT Foto", ts: "2026-10-27T10:00:00Z", von: "TEST" }] },
});

describe("K12.1 · die Akte bleibt für andere Berechtigte auffindbar", () => {
  it("ein Tankbeleg eines Mitarbeiters ist für Kraftstoff, LNB und Admin sichtbar", () => {
    const tb = sammleDokumente(quellen()).filter((d) => d.kategorie === "tankbeleg");
    expect(tb.length).toBe(1);
    for (const p of ["kraftstoff", "lnb", "master"]) expect(nurSichtbareKategorien(tb, p).length, p).toBe(1);
  });
});

describe("K12.2 · das Datencenter ordnet nach Zusammenhang", () => {
  it("Tankbeleg, Fahrzeugunterlage und Baustellenfoto landen je in ihrer Kategorie, mit Herkunft", () => {
    const d = sammleDokumente(quellen());
    const k = (id) => d.find((x) => x.dateiId === id);
    expect(k("f-tank").kategorie).toBe("tankbeleg");
    expect(k("f-fz").kategorie).toBe("fahrzeug");
    expect(k("f-foto").kategorie).toBe("foto");
    for (const x of [k("f-tank"), k("f-fz"), k("f-foto")]) expect(x.herkunft && x.herkunft.view).toBeTruthy();
  });
  it("die Kategorien decken LN, Tankbelege, Personalunterlagen und Baustellenfotos", () => {
    const ids = KATEGORIEN.map((x) => x.id);
    for (const id of ["ln", "tankbeleg", "ma_dokument", "foto", "fahrzeug"]) expect(ids).toContain(id);
  });
});

describe("K12.3 · das Datencenter ist der übergreifende Zugang", () => {
  it("Admin sieht alle fachlichen Kategorien", () => {
    const s = sichtbareKategorien("master");
    for (const id of ["ln", "rechnung", "tankbeleg", "fahrzeug", "ma_dokument", "foto"]) expect(s).toContain(id);
  });
});

describe("K12.4 · das Baustellenpostfach zeigt die Unterlagen der Baustelle", () => {
  it("das Foto zeigt auf den Schlüssel des Baustellenpostfachs", () => {
    const key = postfachBaustellen(weeks)[0].key;
    const f = sammleDokumente(quellen()).find((x) => x.dateiId === "f-foto");
    expect(f.herkunft).toEqual({ view: "postfach", key });
  });
});

describe("K12.5 · das Fahrzeugpostfach zeigt die Unterlagen des Fahrzeugs", () => {
  it("die Fahrzeugunterlage zeigt auf ihr Fahrzeug im Fahrzeugpostfach", () => {
    const f = sammleDokumente(quellen()).find((x) => x.dateiId === "f-fz");
    expect(f.herkunft).toEqual({ view: "fzpostfach", id: "fz1" });
  });
});

describe("K12.6 · Bearbeitungsstände trennen neu, offen, erledigt, archiviert", () => {
  it("die Stände existieren, und offen = neu + in Bearbeitung", () => {
    expect(BEARB_STATUS).toEqual(["neu", "in_bearbeitung", "bearbeitet", "archiviert"]);
    const z = bearbBilanz([{ bearbStatus: "neu" }, { bearbStatus: "in_bearbeitung" }, { bearbStatus: "bearbeitet" }, { bearbStatus: "archiviert" }, { bearbStatus: "neu", geloescht: true }]);
    expect(z).toMatchObject({ gesamt: 4, neu: 1, in_bearbeitung: 1, bearbeitet: 1, archiviert: 1, offen: 2 });
  });
});

describe("K12.7 · ein Dokument, mehrere Zugänge, die Datei bleibt ihrem Ursprung", () => {
  it("Umbenennen im Datencenter lässt die Quelle unberührt, Datei und Herkunft bleiben", () => {
    const q = quellen();
    const roh = JSON.stringify(q);
    const d = sammleDokumente(q);
    const tb = d.find((x) => x.dateiId === "f-tank");
    const [neu] = wendeOverlayAn([tb], { [tb.id]: { name: "TEST-COCKPIT umbenannt", von: "TEST", am: "2026-10-30" } });
    expect(neu.name).toBe("TEST-COCKPIT umbenannt");
    expect(neu.dateiId).toBe("f-tank");
    expect(neu.herkunft).toEqual(tb.herkunft);
    expect(JSON.stringify(q)).toBe(roh);
  });
});

describe("K12.8 · Papierkorb und Wiederherstellung sind von endgültiger Löschung getrennt", () => {
  it("entfernt im Datencenter = Papierkorb-Sicht, umkehrbar", () => {
    const d = sammleDokumente(quellen());
    const tb = d.find((x) => x.dateiId === "f-tank");
    const ov = { [tb.id]: { geloescht: true } };
    expect(wendeOverlayAn(d, ov).some((x) => x.id === tb.id)).toBe(false);
    expect(wendeOverlayAn(d, ov, { papierkorb: true }).map((x) => x.id)).toEqual([tb.id]);
    expect(wendeOverlayAn(d, {}).some((x) => x.id === tb.id)).toBe(true);
  });
  it("Lesen und Wiederherstellen des Papierkorbs sind Rechte, kein Mitarbeiter-Zugang", () => {
    expect(darfPapierkorbLesen("master")).toBe(true);
    expect(darfPapierkorbWiederherstellen("master")).toBe(true);
    expect(darfPapierkorbWiederherstellen("verwaltung")).toBe(false);
    expect(darfPapierkorbLesen("mitarbeiter")).toBe(false);
  });
  it("der Papierkorb-Schirm bietet kein endgültiges Löschen an (nur Wiederherstellen)", () => {
    const src = readFileSync("src/modules/papierkorb/components/PapierkorbAnsicht.jsx", "utf8");
    expect(src).toMatch(/Wiederherstellen/);
    expect(src).not.toMatch(/papierkorb_leeren|endgültig löschen/i);
  });
});

describe("K12.8b · die angezeigte 30-Tage-Frist wird auch ausgeführt", () => {
  // Der Schirm sagt: « Endgültig entfernt werden sie nach 30 Tagen … ».
  // Die Funktion papierkorb_frist_leeren() existiert (20261030270000), aber
  // « aucun cron ici » : niemand ruft sie. FRAGE an den Koordinator.
  it.fails("eine Migration plant papierkorb_frist_leeren() ein (ROT bis FRAGE K12.8b beantwortet)", () => {
    const dir = "supabase/migrations";
    const plant = readdirSync(dir).filter((f) => f.endsWith(".sql"))
      .some((f) => /cron\.schedule\([\s\S]{0,400}papierkorb_frist_leeren/.test(readFileSync(join(dir, f), "utf8")));
    expect(plant, "Papierkorb verspricht 30 Tage, kein Cron ruft papierkorb_frist_leeren()").toBe(true);
  });
});

describe("K12.9 · nicht jedes Objekt hat denselben Lebenszyklus", () => {
  it("Eingangsdateien kennen « gelöscht », der Bearbeitungsstand des Datencenters nicht; der Papierkorb kennt mehrere Domänen", () => {
    expect(DATEI_STATUS).toContain("geloescht");
    expect(BEARB_STATUS).not.toContain("geloescht");
    expect(Object.keys(DOMAENE_LABEL).length).toBeGreaterThan(3);
  });
});

describe("K12.10 · Lesen vor Bestätigen: was zu bestätigen ist, wird genannt", () => {
  it("ein neues Aushang-Dokument steht als « neu » zur Bestätigung an", () => {
    const store = { items: [{ id: "a1", titel: "TEST-COCKPIT Unterweisung", text: "x", ts: "2026-10-27T08:00:00Z" }] };
    const offen = aushaengeZuBestaetigen(store, {}, { id: "ma1" }, { jetzt: new Date("2026-10-28T08:00:00Z") });
    expect(offen.map((x) => [x.id, x.grund])).toEqual([["a1", "neu"]]);
  });
});

describe("K12.11 · Lesestand, Version und Entscheidung gehören zusammen", () => {
  it("eine Lesung gilt für den Stand, den sie gelesen hat", () => {
    const a = { id: "a1", inhaltGeaendertAm: "2026-10-27T10:00:00Z" };
    expect(lesungGueltig(a, "2026-10-27T11:00:00Z")).toBe(true);
    expect(lesungGueltig(a, "2026-10-27T09:00:00Z")).toBe(false);
  });
});

describe("K12.12 · wird eine Version ausgetauscht, werden die Bestätigungen geprüft", () => {
  it("nach einer inhaltlichen Änderung ist die alte Bestätigung nicht mehr gültig, bleibt aber gespeichert", () => {
    const a = { id: "a1", titel: "TEST-COCKPIT", ts: "2026-10-27T08:00:00Z", inhaltGeaendertAm: "2026-10-28T10:00:00Z" };
    const lesungen = { a1: { ma1: "2026-10-27T12:00:00Z" } };
    expect(hatGueltigGelesen(a, lesungen, "ma1")).toBe(false);
    const offen = aushaengeZuBestaetigen({ items: [a] }, lesungen, { id: "ma1" }, { jetzt: new Date("2026-10-28T12:00:00Z") });
    expect(offen.map((x) => x.grund)).toEqual(["geaendert"]);
    expect(lesungen.a1.ma1).toBe("2026-10-27T12:00:00Z");
  });
});

describe("K12.13–K12.15 · der globale Verlauf", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "TEST-COCKPIT Admin", rolle: "master" }); });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); _resetDemo(); });

  it("K12.13 · Bearbeiter, Rolle, Zeitpunkt und fachlicher Kontext stehen in jeder Zeile", async () => {
    const e = await logEreignis({ domaene: "datencenter", aktion: "status_geaendert", akteur: "TEST-COCKPIT Disponent", rolle: "einsatzleiter", ref: { dokument: "tb:b1" } });
    const z = (await verlaufListe()).find((x) => x.id === e.id);
    expect(z.akteur).toBe("TEST-COCKPIT Disponent");
    expect(z.rolle).toBe("einsatzleiter");
    expect(Number.isNaN(Date.parse(z.ts))).toBe(false);
    expect(z.domaene).toBe("datencenter");
    expect(z.ref).toEqual({ dokument: "tb:b1" });
  });

  it("K12.14 · Grund und Zustandsänderung (vorher → nachher) bleiben erhalten", async () => {
    const e = await logEreignis({ domaene: "datencenter", aktion: "status_geaendert", akteur: "TEST-COCKPIT", rolle: "master", vorher: "neu", nachher: "bearbeitet", grund: "geprüft" });
    const z = (await verlaufListe()).find((x) => x.id === e.id);
    expect([z.vorher, z.nachher, z.grund]).toEqual(["neu", "bearbeitet", "geprüft"]);
  });

  it("K12.15 · die Richtigstellung ergänzt, die ursprüngliche Zeile bleibt sichtbar", async () => {
    const orig = await logEreignis({ domaene: "datencenter", aktion: "status_geaendert", akteur: "TEST-COCKPIT A", rolle: "einsatzleiter", vorher: "neu", nachher: "bearbeitet" });
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "TEST-COCKPIT falscher Bearbeiter", richtig: "akteur=TEST-COCKPIT B" });
    expect(r.ok, r.fehler || "").toBe(true);
    const log = await verlaufListe();
    const alt = log.find((x) => x.id === orig.id);
    expect(alt.akteur).toBe("TEST-COCKPIT A");
    expect(log.filter((x) => istKorrektur(x).korrigiert === orig.id)).toHaveLength(1);
    expect(mitKorrekturen(log).find((x) => x.id === orig.id).ueberholt).toBe(true);
    expect(Object.keys(verlaufRepository).filter((k) => /loesch|entfern|delete/i.test(k))).toEqual([]);
  });
});

describe("K12.15b · der Verlauf-Kopf widerspricht der Richtigstellung nicht", () => {
  // Am Schirm (Staging, 30.10.2026): « Nur Lesen: ein Verlauf wird nie korrigiert. »,
  // und jede Zeile darunter bietet « Diese Eintragung richtigstellen » an.
  it("der Kopftext sagt nicht « nie korrigiert », sondern dass die Richtigstellung ergänzt", () => {
    const src = readFileSync("src/modules/verlauf/components/VerlaufView.jsx", "utf8");
    expect(src).toMatch(/Diese Eintragung richtigstellen/);
    expect(src).not.toMatch(/ein Verlauf wird nie korrigiert/);
  });
});

describe("K12.16 · keine Behauptung externer Zertifizierung am Schirm", () => {
  it("kein UI-Text verspricht revisionssichere/zertifizierte Archivierung", () => {
    const treffer = [];
    const lauf = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "audit") lauf(p); continue; }
        if (!/\.jsx$/.test(e.name)) continue;
        const t = readFileSync(p, "utf8");
        const m = t.match(/tt\("[^"]*(revisionssicher|GoBD-konform|zertifiziert|rechtssichere Archiv)[^"]*"\)/i);
        if (m) treffer.push(`${p}: ${m[0]}`);
      }
    };
    lauf("src");
    expect(treffer).toEqual([]);
  });
});

// V2 · KERN (R-A) — banc du socle : formes, temps Berlin, verdict, pureté transitive.
// Tourne en TZ=UTC et TZ=Europe/Berlin (même résultat attendu : rien ne dépend de l'horloge de l'appareil).
import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readdirSync, readFileSync } from "node:fs";
import {
  segment, istSegment, ueberlappt, schnitt, vereinigung, schnittListen, ohne, minutenEinmal, enthaelt,
  berlinMinuten, berlinTeile, berlinVersatz, tagVon, schichtSegment, tagSegment, nacht, naechteVon,
  aufenthaltNaechte, tagesStuecke, plusTage, tageZwischen, isoWoche, stundenText, istIsoTag,
} from "../zeit.js";
import { pruefeBedarf, pruefeRessource, pruefeZuteilung, pruefeVerdikt, zuteilungKonflikte } from "../vertrag.js";
import { verdikt, stabileId, schlechtester, datenFehlen, GRUND, fnv64 } from "../verdikt.js";
import * as kern from "../index.js";
import { reinheit } from "./reinheit.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const KERN = resolve(HIER, "..");

describe("kern · Segmente [von, bis)", () => {
  it("lehnt leere und verkehrte Segmente ab", () => {
    expect(() => segment(10, 10)).toThrow();
    expect(() => segment(10, 5)).toThrow();
    expect(() => segment(1.5, 3)).toThrow();
    expect(istSegment({ von: 0, bis: 1 })).toBe(true);
  });
  it("aneinanderstoßend ist keine Überlappung, Vereinigung fügt zusammen", () => {
    expect(ueberlappt(segment(0, 10), segment(10, 20))).toBe(false);
    expect(vereinigung([segment(10, 20), segment(0, 10), segment(15, 30)])).toEqual([{ von: 0, bis: 30 }]);
    expect(schnitt(segment(0, 10), segment(5, 20))).toEqual({ von: 5, bis: 10 });
    expect(schnitt(segment(0, 10), segment(10, 20))).toBeNull();
  });
  it("Union statt Summe : 22–2 Uhr und 0–6 Uhr = 8 Std., Schnitt 2 Std. (concept 6.7)", () => {
    const a = schichtSegment("2026-12-14", "22:00", "02:00"), b = schichtSegment("2026-12-14", "00:00", "06:00");
    // b commence le 14 à 00:00 : on veut la nuit suivante → on le construit sur le 15
    const b2 = schichtSegment("2026-12-15", "00:00", "06:00");
    expect(b.von < a.von).toBe(true);
    expect(minutenEinmal([a, b2])).toBe(8 * 60);
    expect(minutenEinmal(schnittListen([a], [b2]))).toBe(2 * 60);
    expect(minutenEinmal(ohne([a, b2], [a]))).toBe(4 * 60);
    expect(enthaelt(schichtSegment("2026-12-14", "22:00", "06:00"), [a, b2])).toBe(true);
  });
});

describe("kern · Berlin, unabhängig von der Uhr des Geräts", () => {
  it("Winterzeit +60, Sommerzeit +120", () => {
    expect(berlinVersatz(berlinMinuten("2026-12-14", "12:00"))).toBe(60);
    expect(berlinVersatz(berlinMinuten("2026-07-14", "12:00"))).toBe(120);
    expect(berlinTeile(berlinMinuten("2026-12-14", "22:00"))).toMatchObject({ tag: "2026-12-14", uhr: "22:00" });
    expect(berlinMinuten("2026-12-14", "00:00") * 60000).toBe(Date.UTC(2026, 11, 13, 23, 0));
  });
  it("29.03.2026 : 02:30 gibt es nicht → 03:30 ; der Tag hat 23 Std. (R05)", () => {
    expect(berlinTeile(berlinMinuten("2026-03-29", "02:30")).uhr).toBe("03:30");
    expect(tagSegment("2026-03-29").bis - tagSegment("2026-03-29").von).toBe(23 * 60);
    expect(dauerVon(schichtSegment("2026-03-28", "22:00", "06:00"))).toBe(7 * 60);
  });
  it("25.10.2026 : 02:30 kommt zweimal ; der Tag hat 25 Std. ; eine Nacht wird nie kürzer (R05)", () => {
    const frueh = berlinMinuten("2026-10-25", "02:30"), spaet = berlinMinuten("2026-10-25", "02:30", { wahl: "spaet" });
    expect(spaet - frueh).toBe(60);
    expect(tagSegment("2026-10-25").bis - tagSegment("2026-10-25").von).toBe(25 * 60);
    expect(dauerVon(schichtSegment("2026-10-24", "22:00", "06:00"))).toBe(9 * 60);
    expect(dauerVon(schichtSegment("2026-10-25", "02:00", "03:00"))).toBe(120);
  });
  it("Tagesstücke : eine Nacht über Mitternacht teilt sich in zwei Tage", () => {
    const s = schichtSegment("2026-12-14", "22:00", "06:00");
    expect(tagesStuecke(s).map((x) => [x.tag, x.segment.bis - x.segment.von])).toEqual([["2026-12-14", 120], ["2026-12-15", 360]]);
    expect(tagVon(s.von)).toBe("2026-12-14");
  });
});

describe("kern · Nacht(D) und Nächte eines Aufenthalts", () => {
  it("Nacht(D) beginnt am Abend von D", () => {
    const n = nacht("2026-12-14");
    expect(berlinTeile(n.segment.von)).toMatchObject({ tag: "2026-12-14", uhr: "18:00" });
    expect(berlinTeile(n.segment.bis)).toMatchObject({ tag: "2026-12-15", uhr: "06:00" });
    expect(naechteVon(schichtSegment("2026-12-14", "22:00", "06:00"))).toEqual(["2026-12-14"]);
    expect(naechteVon(schichtSegment("2026-12-15", "08:00", "16:00"))).toEqual([]);
  });
  it("Anreise inklusive, Abreise exklusiv : 15. → 16. = Nacht vom 15. ; Abreise am Anreisetag = nichts", () => {
    expect(aufenthaltNaechte("2026-12-15", "2026-12-16")).toEqual(["2026-12-15"]);
    expect(aufenthaltNaechte("2026-12-15", "2026-12-15")).toEqual([]);
    expect(aufenthaltNaechte("2026-12-14", "2026-12-19")).toHaveLength(5);
  });
  it("Kalender : Tage, ISO-Woche über den Jahreswechsel", () => {
    expect(plusTage("2026-12-31", 1)).toBe("2027-01-01");
    expect(tageZwischen("2026-12-30", "2027-01-02")).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
    expect(isoWoche("2026-12-14")).toEqual({ jahr: 2026, woche: 51, montag: "2026-12-14" });
    expect(isoWoche("2027-01-01")).toEqual({ jahr: 2026, woche: 53, montag: "2026-12-28" });
    expect(isoWoche("2026-01-01")).toEqual({ jahr: 2026, woche: 1, montag: "2025-12-29" });
    expect(istIsoTag("2026-02-30")).toBe(false);
    expect(stundenText(450)).toBe("7,5 Std.");
  });
});

describe("kern · Formen des Vertrags", () => {
  const s = segment(0, 480);
  it("Bedarf, Ressource, Zuteilung", () => {
    expect(pruefeBedarf({ engagementId: "b:A|0", baustelle: "A", segment: s, posten: [{ funktion: "SI", anzahl: 1, pflicht: true }] }).ok).toBe(true);
    expect(pruefeBedarf({ engagementId: "b:A|0", baustelle: "A", segment: s, posten: [{ funktion: "SI", anzahl: 0, pflicht: false }] }).fehler).toHaveLength(2);
    expect(pruefeRessource({ typ: "person", id: "p1", verfuegbar: [s], eigenschaften: {} }).ok).toBe(true);
    expect(pruefeRessource({ typ: "auto", id: "", verfuegbar: null }).fehler.length).toBe(4);
    expect(pruefeZuteilung({ ressourceId: "p1", engagementId: "A", segment: s, rolle: "SI" }).ok).toBe(true);
  });
  // concept 1.1 : l'engagement de service est l'unité de décision ; mêmes ressources testées contre tous les engagements
  it("eine Ressource, ein Zeitpunkt, ein Engagement", () => {
    const k = zuteilungKonflikte([
      { ressourceId: "X", engagementId: "A", segment: segment(0, 480), rolle: "SI" },
      { ressourceId: "X", engagementId: "B", segment: segment(240, 720), rolle: "SA" },
      { ressourceId: "X", engagementId: "C", segment: segment(720, 900), rolle: "SA" },
    ]);
    expect(k).toEqual([{ ressourceId: "X", a: "A", b: "B", segment: { von: 240, bis: 480 } }]);
  });
});

describe("kern · Verdikt", () => {
  const s = schichtSegment("2026-12-14", "22:00", "06:00");
  it("stabile ID : gleiche Eingabe, gleiche ID ; anderes Segment oder Domäne, andere ID", () => {
    const a = stabileId("b:A|2026-12-14|22:00", s, "personal");
    expect(a).toMatch(/^v2-[0-9a-f]{16}$/);
    expect(stabileId("b:A|2026-12-14|22:00", { von: s.von, bis: s.bis }, "personal")).toBe(a);
    expect(stabileId("b:A|2026-12-14|22:00", s, "bett")).not.toBe(a);
    expect(stabileId("b:A|2026-12-14|22:00", segment(s.von, s.bis + 1), "personal")).not.toBe(a);
    expect(fnv64("")).toBe("cbf29ce484222325");
  });
  // concept 1.4 : sans information lue, pas de « bereit » — la recommandation reste à vérifier
  it("Regel 1 : „bereit“ mit einer nicht gelesenen Quelle wird „zu_bestaetigen“", () => {
    const v = verdikt({ engagementId: "A", segment: s, domaene: "personal", zustand: "bereit", quellen: { wochenplan: "gelesen", unterkunft: "nicht gelesen" } });
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.gruende).toEqual([{ code: GRUND.QUELLE_NICHT_GELESEN, text: "Quelle nicht gelesen: unterkunft. Prüfe sie, bevor du dich darauf verlässt.", quelle: "unterkunft" }]);
    expect(v.kopie).toBe(true);
    expect(Object.isFrozen(v)).toBe(true);
  });
  it("ein unbekannter Quellenzustand zählt als nicht gelesen", () => {
    const v = verdikt({ engagementId: "A", segment: s, domaene: "x", zustand: "bereit", quellen: { plan: "teilweise" } });
    expect(v.quellen).toEqual({ plan: "nicht gelesen" });
    expect(v.zustand).toBe("zu_bestaetigen");
  });
  it("alles gelesen, nichts fehlt : bereit", () => {
    expect(verdikt({ engagementId: "A", segment: s, domaene: "x", zustand: "bereit", quellen: { plan: "gelesen" } }).zustand).toBe("bereit");
  });
  it("„bereit“ mit fehlenden Posten ist ein Aufruffehler ; der Prüfer lehnt eine bereit-Kopie mit ungelesener Quelle ab", () => {
    expect(() => verdikt({ engagementId: "A", segment: s, domaene: "x", zustand: "bereit", fehlend: [{ funktion: "SI", segment: s, anzahl: 1 }] })).toThrow();
    const roh = { id: "v2-x", zustand: "bereit", gruende: [], fehlend: [], quellen: { plan: "nicht gelesen" }, kopie: true };
    expect(pruefeVerdikt(roh).ok).toBe(false);
    expect(pruefeVerdikt({ ...roh, quellen: { plan: "gelesen" }, kopie: false }).ok).toBe(false);
  });
  it("Daten fehlen, schlechtester Zustand", () => {
    expect(datenFehlen(["Mietpreis Fahrzeug"]).text).toBe("Daten fehlen: Mietpreis Fahrzeug");
    expect(schlechtester(["bereit", "nicht_moeglich", "zu_bestaetigen"])).toBe("nicht_moeglich");
    expect(schlechtester([])).toBe("zu_bestaetigen");
  });
});

describe("kern · Reinheit (transitiv)", () => {
  it("jede Datei des Kerns : kein supabase, kein Paket, kein Netz, bleibt im Kern", () => {
    const dateien = readdirSync(KERN).filter((f) => f.endsWith(".js"));
    expect(dateien.sort()).toEqual(["appFaul.js", "appTor.js", "index.js", "verdikt.js", "vertrag.js", "zeit.js"]);   // + A61 (QUELLEN) : la porte (aucun import) et appFaul (n'importe que ./appTor.js), purs comme le reste du kern
    // A61 (QUELLEN) : la porte vers l'app. appTor.js NOMME supabase (elle rend le client DÉPOSÉ par src/supabase.js) sans rien importer ;
    // pour ces deux fichiers seulement (chemins exacts), contrôle PLUS STRICT que reinheit : la liste exacte de leurs imports.
    const TOR = { "appTor.js": [], "appFaul.js": ["./appTor.js"] };
    const importe = (f) => [...readFileSync(resolve(KERN, f), "utf8").matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)["']([^"']+)["']/g)].map((m) => m[1]);
    for (const f of dateien) {
      if (Object.hasOwn(TOR, f)) { expect(importe(f), f).toEqual(TOR[f]); continue; }
      const r = reinheit(resolve(KERN, f), { erlaubtUnter: KERN });
      expect(r.verboten, f).toEqual([]);
    }
    expect(Object.keys(TOR).filter((f) => !dateien.includes(f))).toEqual([]);   // aucun nom périmé
    expect(typeof kern.verdikt).toBe("function");
  });
  it("die Prüfhilfe erkennt supabase wirklich (Gegenprobe)", () => {
    const r = reinheit(resolve(KERN, "../../../lib/zwilling/machbarkeit.js"));
    expect(r.verboten.length).toBeGreaterThan(0);
  });
});

function dauerVon(s) { return s.bis - s.von; }

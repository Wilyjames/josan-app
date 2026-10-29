// ============================================================
//  29.10.2026 · Koordinator #36 6497736891 (Analyse PRÜFER-5 6497720709) —
//  EINE REGEL FÜR « AKTUELL », auch bei doppelter `version` in einer Kette
//  (Dokumentenrettung : Fassungen der Sicherung neben der Nacharbeit).
//   ① versionsKette bricht Gleichstände deterministisch : KV-Pfad (Array-
//      Reihenfolge) und Server-Pfad (dokument_kette_lesen, `order by id`)
//      liefern dieselbe Kette und dieselbe « aktuelle » Fassung.
//   ② nachfuehren baut auf der Fassung, die aktuelleVersion nennt (lebend vor
//      archiviert/abgelehnt) — nicht auf der höchsten Nummer allein.
//   ③ beschreibend (bleibt so) : versionAnlegen aus dem Kopf der Sicherung ;
//      Refus schon_nachfolger, wenn eine Fassung diesen Kopf als vorgaenger hat.
//  Vor dem Fix : ① und ② rot. Nach dem Fix : alles grün.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
const S = await import("../../storage.js");
S.setDemo(true);
const { neuesDokument, neueVersion, versionsKette, aktuelleVersion, Z_ARCHIVIERT } = await import("../objekt.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");

const nv = (d, id, jetzt, extra = {}) => ({ ...neueVersion(d, { id, jetzt }).dokument, ...extra });
// Sicherung : b1 → b2 → b3 (Kopf, v3). Nacharbeit danach : x3 (v3, Nachfolger von b2, später erstellt).
const b1 = neuesDokument({ id: "dok-b1", vorlage: "V-TEST", vorlageVersion: 1, akte: "A-1", baustelle: "K-1", jetzt: "2026-10-01T08:00:00.000Z" });
const b2 = nv(b1, "dok-b2", "2026-10-02T08:00:00.000Z");
const b3 = nv(b2, "dok-b3", "2026-10-03T08:00:00.000Z");
const x3 = nv(b2, "dok-x3", "2026-10-20T08:00:00.000Z");
const W = "dok-b1";
const ids = (k) => k.map((d) => d.id);
const nachId = (l) => [...l].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));   // Server-Pfad : order by id (20261031021000 l.223)
const umgekehrt = (l) => [...l].reverse();

describe("① eine Kette, eine « aktuelle » — gleich auf jedem Lesepfad", () => {
  for (const [name, liste] of [
    ["beide lebend auf v3", [b1, b2, x3, b3]],
    ["Nacharbeit archiviert", [b1, b2, { ...x3, zustand: Z_ARCHIVIERT }, b3]],
  ]) {
    it(`${name} : KV-Reihenfolge, Server-Reihenfolge und umgekehrte Reihenfolge ergeben dieselbe Kette`, () => {
      const soll = ids(versionsKette(liste, W));
      expect(ids(versionsKette(nachId(liste), W))).toEqual(soll);
      expect(ids(versionsKette(umgekehrt(liste), W))).toEqual(soll);
    });
    it(`${name} : dieselbe « aktuelle » Fassung auf jedem Pfad`, () => {
      const soll = aktuelleVersion(liste, W).id;
      expect(aktuelleVersion(nachId(liste), W).id).toBe(soll);
      expect(aktuelleVersion(umgekehrt(liste), W).id).toBe(soll);
    });
  }
  it("Nacharbeit archiviert : « aktuell » ist die Sicherung (Entscheid des Inhabers)", () => {
    expect(aktuelleVersion([b1, b2, { ...x3, zustand: Z_ARCHIVIERT }, b3], W).id).toBe("dok-b3");
  });
});

describe("② nachfuehren baut auf der « aktuellen » Fassung", () => {
  beforeEach(() => { S.MEM && S.MEM.clear && S.MEM.clear(); });
  it("archivierte Nacharbeit auf derselben Nummer : Basis ist die Sicherung dok-b3, nicht dok-x3", async () => {
    await S.sSet(DOKUMENTE_KEY, [b1, b2, { ...x3, zustand: Z_ARCHIVIERT }, b3]);
    const aktuell = aktuelleVersion(await dokumentAblage.liste(), W).id;
    expect(aktuell).toBe("dok-b3");
    const r = await dokumentAblage.nachfuehren({ vorlage: "V-TEST", vorlageVersion: 1, akte: "A-1", baustelle: "K-1", felder: { neu: "x" }, von: "Test", id: "dok-n4", am: "2026-10-29T18:00:00.000Z" });
    expect(r.art).toBe("neue_version");
    expect(r.dokument.vorgaenger).toBe(aktuell);
    expect(r.dokument.version).toBe(4);
  });
});

describe("③ beschreibend : versionAnlegen aus dem Kopf der Sicherung (bleibt so)", () => {
  beforeEach(() => { S.MEM && S.MEM.clear && S.MEM.clear(); });
  it("ohne Nachfolger von b3 : v4 entsteht, kein Refus", async () => {
    await S.sSet(DOKUMENTE_KEY, [b1, b2, { ...x3, zustand: Z_ARCHIVIERT }, b3]);
    const r = await dokumentAblage.versionAnlegen("dok-b3", { felder: { neu: "y" }, von: "Test" });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.version).toBe(4);
  });
  it("hat eine Fassung b3 als vorgaenger : Refus schon_nachfolger (Befund B, gewollt)", async () => {
    const x4 = nv(b3, "dok-x4", "2026-10-21T08:00:00.000Z", { zustand: Z_ARCHIVIERT });
    await S.sSet(DOKUMENTE_KEY, [b1, b2, b3, x4]);
    const r = await dokumentAblage.versionAnlegen("dok-b3", { felder: { neu: "y" }, von: "Test" });
    expect(JSON.stringify(r.refus || null)).toMatch(/schon_nachfolger/);
  });
});

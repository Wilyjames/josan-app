// ============================================================
//  K4 · Cockpit-Test Kapitel 25 — Offline-Nutzung und technische Grundlage.
//  Teil 2 : DIE UNTERWEGS-MAPPE und „LOKAL ERFASST HEISST NOCH NICHT
//  BESTÄTIGT“ (K25.8–K25.15). Quelle : beschreibung.txt Z. 1201–1212.
//  Echte Regeln aus lib/unterwegs-mappe.js und lib/dokument/unterwegs-sync.js,
//  ein localStorage im Speicher, keine echten Daten.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const M = await import("../../lib/unterwegs-mappe.js");
const S = await import("../../lib/dokument/unterwegs-sync.js");

const HEUTE = new Date("2026-10-06T06:00:00.000Z");
const GESTE_AM = "2026-10-06T07:12:00.000Z";
const STRICH = "data:image/png;base64,iVBORw0KGgo=";
const mappeMit = (ids) => ({
  tag: "2026-10-06", gemessen: true,
  schichten: [{
    einsatz: { id: "e1", baustelle: "Musterstadt", uhrzeit: "07:00-15:30", treffpunkt: "Bahnhof Musterstadt" },
    kontakte: { gemessen: true, liste: [{ name: "Erfunden Eins", telefon: "0000 000" }] },
    hinweise: { gemessen: true, liste: [{ text: "Warnweste" }] },
    dokumente: { gemessen: true, liste: ids.map((id) => ({ id })) },
  }],
});
function magasin() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), roh: m };
}
let ls;
beforeEach(() => { ls = magasin(); vi.stubGlobal("localStorage", ls); });
afterEach(() => { vi.unstubAllGlobals(); });

const geste = (o = {}) => M.gesteErfassen({ art: "unterschreiben", dokumentId: "d1", zone: "z1", bild: STRICH,
  gesteAm: GESTE_AM, konto: "k-a", revision: 7, person: { name: "Erfunden Eins" }, ...o });

describe("K25 · Vorbereitete Unterwegs-Mappe", () => {
  it("K25.8 Schichtinformationen und Dokumente des Tages werden als Lesekopie abgelegt", () => {
    const r = M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k-a", jetzt: HEUTE, revision: { v: 7 } });
    expect(r.gespeichert).toBe(true);
    const kopie = JSON.parse(ls.getItem(M.UNTERWEGS_MAPPE_KEY));
    expect(kopie.tag).toBe("2026-10-06");
    expect(kopie.schichten[0].einsatz.baustelle).toBe("Musterstadt");
    expect(kopie.schichten[0].kontakte.liste).toHaveLength(1);
    expect(kopie.dokumente.map((d) => d.id)).toEqual(["d1"]);
    // offline zeigt der Schirm die Dokumente der Kopie mit „gelesen am“
    const a = M.anzeigeDokumente({ live: [], frisch: false, konto: "k-a", jetzt: HEUTE });
    expect(a.quelle).toBe("geraet");
    expect(a.gelesenAm).toBe(HEUTE.toISOString());
  });

  it("K25.9 kein vollständiger Offline-Spiegel: nur die Dokumente der eigenen Schichten", () => {
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }, { id: "d-fremd" }, { id: "d-andere-schicht" }], konto: "k-a", jetzt: HEUTE });
    const kopie = JSON.parse(ls.getItem(M.UNTERWEGS_MAPPE_KEY));
    expect(kopie.dokumente.map((d) => d.id)).toEqual(["d1"]);
    // ohne frische Lesung wird nichts vorbereitet (nie ein Spiegel aus dem Spiegel)
    expect(M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: null, jetzt: HEUTE })).toEqual({ gespeichert: false, grund: "dokumente_nicht_gelesen" });
  });

  it("K25.10 zeitlich begrenzt: eine Kopie von gestern wird beim Lesen gelöscht", () => {
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k-a", jetzt: new Date("2026-10-05T10:00:00Z") });
    expect(M.mappeLesen({ konto: "k-a", jetzt: HEUTE })).toEqual({ mappe: null, grund: "anderer_tag" });
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBeNull();
    expect(M.MAPPE_GRUND_TEXT.anderer_tag).toMatch(/anderen Tag und wurde gelöscht/);
  });

  it("K25.11 kontobezogen: Kontowechsel löscht die Kopie; Abmelden löscht sie, die Warteschlange bleibt", () => {
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k-a", jetzt: HEUTE });
    expect(M.mappeLesen({ konto: "k-b", jetzt: HEUTE })).toEqual({ mappe: null, grund: "anderes_konto" });
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBeNull();
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k-a", jetzt: HEUTE });
    expect(geste().geste).toBeTruthy();
    M.mappeVerwerfen();
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBeNull();
    expect(M.gestenLesen({ konto: "k-a" })).toHaveLength(1);
    // der Abmelde-Weg ruft es auf
    const gate = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    const ab = gate.slice(gate.indexOf("const signOut = async () => {"));
    expect(ab.slice(0, 2000)).toMatch(/mappeVerwerfen\(\)/);
  });
});

describe("K25 · Lokal erfasst heißt noch nicht bestätigt", () => {
  it("K25.12 Unterschrift und Rückmeldung können offline vorgemerkt werden", () => {
    expect(M.gesteGehtInDieFile({ quelle: "geraet" })).toBe(true);
    expect(M.gesteGehtInDieFile({ quelle: "live", frisch: true, online: false })).toBe(true);
    expect(M.gesteGehtInDieFile({ quelle: "live", frisch: true, online: true })).toBe(false);
    expect(geste().geste.status).toBe("ausstehend");
    expect(geste({ art: "zurueck", dokumentId: "d2", zone: null, bild: null, ereignisId: "x2" }).geste.status).toBe("ausstehend");
  });

  it("K25.13 bis zur Übermittlung zeigt der Ablauf „lokal erfasst, nicht bestätigt“", () => {
    expect(M.GESTE_STATUS_CHIP.ausstehend).toBe("lokal erfasst, nicht bestätigt");
    expect(M.GESTE_STATUS_TEXT.ausstehend).toMatch(/^Lokal erfasst, nicht bestätigt/);
    expect(M.gesteMeldung({ ausstehend: true }, "unterschreiben", "gespeichert").text).toMatch(/^Lokal erfasst, nicht bestätigt/);
    expect(M.gesteMeldung({ ausstehend: null }, "unterschreiben", "gespeichert").text).toMatch(/nicht gemessen/);
  });

  it("K25.14 erst die Serverantwort bestätigt: ohne frische Lesung bleibt alles „ausstehend“, die Fiche mit dem Geste bestätigt", async () => {
    const g = geste().geste;
    const basis = { konto: "k-a", warteschlange: () => [], revisionLesen: () => ({ v: 7 }), jetzt: () => GESTE_AM,
      melden: async () => [], logEreignis: async () => null, drolen: () => [] };
    const tot = await S.synchronisieren({ ...basis, ablage: { liste: async () => [] }, frisch: () => false });
    expect(tot).toMatchObject({ gelaufen: false, grund: "nicht_frisch_gelesen" });
    expect(M.gestenLesen({ konto: "k-a" })[0].status).toBe("ausstehend");
    const dok = { id: "d1", version: 1, zustand: "offen", unterschriften: [{ zone: "z1", name: "Erfunden Eins", zeit: GESTE_AM, bild: STRICH, ereignisId: g.ereignisId, empfangAm: "2026-10-06T09:00:00.000Z" }] };
    const ok = await S.synchronisieren({ ...basis, ablage: { liste: async () => [dok] }, frisch: () => true });
    expect(ok.bestaetigt).toBe(1);
    const nach = M.gestenLesen({ konto: "k-a" })[0];
    expect([nach.status, nach.empfangAm]).toEqual(["bestaetigt", "2026-10-06T09:00:00.000Z"]);
    expect(M.GESTE_STATUS_TEXT.bestaetigt).toBe("Vom Server bestätigt.");
  });

  it("K25.15 neue Dokumentversion zwischendurch: erneute Prüfung statt stiller Übernahme", () => {
    const g = { ...geste().geste, revision: 6, wurzel: "d1" };
    const alt = { id: "d1", wurzel: "d1", version: 1, zustand: "offen", unterschriften: [] };
    const neu = { id: "d1-v2", wurzel: "d1", version: 2, vorgaenger: "d1", zustand: "offen", unterschriften: [] };
    const u = S.gesteUrteil(g, { dokumente: [alt, neu], revision: { v: 9 } });
    expect(u.art).toBe("reexamen");
    expect(M.GESTE_STATUS_TEXT.reexamen).toMatch(/^Erneut prüfen: das Dokument hat sich inzwischen geändert\. Nichts wurde übertragen\./);
  });
});

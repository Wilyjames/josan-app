// ============================================================
//  K1-UMZUG-D5 · WRITE-SKEW (Pflicht-Nachtrag Review U5) — je Regel über
//  mehrere Einträge : zwei Geräte versuchen gleichzeitig, sie zu brechen.
//  Erwartet : genau eines kommt durch, das andere bekommt eine benannte
//  Kollision ODER die Regel hält (Fehler « D5-Regel R-.. »), nichts still
//  verloren. Gerät B schreibt zwischen Lesen und Schreiben von A.
//   (c) Server-Regel trg_41_d5_regeln (20261031500200) : R-F1 R-F2 R-V1 R-V2 R-V3 ;
//   (b) Wächter-Zeile : Urlaubskonto, PSA-Bestand, Typen-Standardpflege ;
//   (a) BLOB : fuhrpark.zuordnungen ;
//   AUS : die Server-Regel schweigt (Verhalten unverändert).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { buehne, abbau, zeile, bSchreibt, nachweis, admin, als, B } from "./_buehne.js";
import { WERTE } from "./_werte.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const kopie = (x) => JSON.parse(JSON.stringify(x));
const FP = "state:fuhrpark";
const VW = "state:verwaltung";
let S; let start; let schalter;
beforeAll(async () => { ({ S, start, schalter } = await buehne({ werte: WERTE })); }, 300000);
afterAll(abbau);

/** B schreibt `b(wert)`, dann A (auf dem Stand VOR B) `a(wert)` ; Rückgabe : Fehler von A, Wert danach. */
async function zweiGeraete(key, d, b, a, an = true) {
  const r = await start(key, d, an, WERTE[key]);
  const wb = b(kopie(WERTE[key]));
  const rb = await bSchreibt(key, wb).then((x) => x, (f) => f);
  const e = await S.sSet(key, a(r)).then(() => null, (f) => f);   // strukturteilend (KERN v2c ⑤ Erzeugungsbasis)
  return { e, rb, w: (await zeile(key)).wert };
}
// Über die Tür : Fehler mit `d5Regel` und Meldung OHNE Präfix der Tür (d5Zeilen.js d5RegelFehler).
const regel = (e, name) => !!e && (e.d5Regel === name || new RegExp("D5-Regel " + name).test(nachweis(e)))
  && !/^kv_zeilen_setzen/.test(nachweis(e));

describe("D5 · (c) Server-Regeln — Schalter EIN", () => {
  it("R-F1 Kennzeichen eindeutig : B legt « B-DF 9 » an, A gleichzeitig « b-df 9 » → genau eines", async () => {
    const { e, w } = await zweiGeraete(FP, "fuhrpark",
      (v) => ({ ...v, fahrzeuge: [...v.fahrzeuge, { id: "f-3", kennzeichen: "B-DF 9" }] }),
      (v) => ({ ...v, fahrzeuge: [...v.fahrzeuge, { id: "f-4", kennzeichen: "b-df 9 " }] }));
    expect(regel(e, "R-F1"), nachweis(e)).toBe(true);
    expect(w.fahrzeuge.filter((f) => f.kennzeichen.trim().toUpperCase() === "B-DF 9").map((f) => f.id)).toEqual(["f-3"]);
  });

  it("R-F2 Kinder nur mit Fahrzeug : B löscht f-2 samt Kindern, A legt gleichzeitig eine Versicherung für f-2 an → Regel hält", async () => {
    const { e, w } = await zweiGeraete(FP, "fuhrpark",
      (v) => ({ ...v, fahrzeuge: v.fahrzeuge.filter((f) => f.id !== "f-2"), versicherungen: v.versicherungen.filter((x) => x.fahrzeugId !== "f-2") }),
      (v) => ({ ...v, versicherungen: [...v.versicherungen, { id: "v-9", fahrzeugId: "f-2", nummer: "9" }] }));
    expect(regel(e, "R-F2"), nachweis(e)).toBe(true);
    expect(w.versicherungen.map((x) => x.id)).toEqual(["v-1"]);
  });

  it("R-V1 Typname eindeutig : B legt « Neu » an, A gleichzeitig « neu » → genau eines", async () => {
    const { e, w } = await zweiGeraete(VW, "verwaltung",
      (v) => ({ ...v, dokumentTypen: [...v.dokumentTypen, { id: "t-3", name: "Neu", kategorie: "sonstiges" }] }),
      (v) => ({ ...v, dokumentTypen: [...v.dokumentTypen, { id: "t-4", name: " neu", kategorie: "sonstiges" }] }));
    expect(regel(e, "R-V1"), nachweis(e)).toBe(true);
    expect(e.d5Regel, "über die Tür benannt").toBe("R-V1");
    expect(nachweis(e), "die Meldung nennt den Typnamen").toMatch(/Dokumenttyp-Name bereits vergeben \((Neu|neu)\)/);
    expect(w.dokumentTypen.map((t) => t.id)).toEqual(["t-1", "t-2", "t-3"]);
  });

  it("R-V2 lebendes Dokument braucht aktiven Typ : B legt t-2 in den Papierkorb (ohne Träger), A lädt gleichzeitig ein t-2-Dokument hoch → Regel hält", async () => {
    const { e, w } = await zweiGeraete(VW, "verwaltung",
      (v) => ({ ...v, dokumentTypen: v.dokumentTypen.filter((t) => t.id !== "t-2"), dokumentTypenPapierkorb: [...v.dokumentTypenPapierkorb, v.dokumentTypen[1]] }),
      (v) => ({ ...v, maDokumente: [...v.maDokumente, { id: "d-3", mitarbeiterId: "ma-1", typId: "t-2", ablaufAm: "2029-01-01" }] }));
    expect(regel(e, "R-V2"), nachweis(e)).toBe(true);
    expect(w.maDokumente.map((d) => d.id)).toEqual(["d-1", "d-2"]);
    expect(w.dokumentTypenPapierkorb.map((t) => t.id)).toEqual(["t-9", "t-2"]);
  });

  it("R-V3 jedes Dokument braucht einen Typ : B löscht t-9 endgültig, A legt gleichzeitig ein (archiviertes) t-9-Dokument ab → Regel hält", async () => {
    const { e, w } = await zweiGeraete(VW, "verwaltung",
      (v) => ({ ...v, dokumentTypenPapierkorb: [] }),
      (v) => ({ ...v, maDokumente: [...v.maDokumente, { id: "d-4", mitarbeiterId: "ma-1", typId: "t-9", deletedAt: "2026-10-31T10:00:00.000Z" }] }));
    expect(regel(e, "R-V3"), nachweis(e)).toBe(true);
    expect(w.maDokumente.map((d) => d.id)).toEqual(["d-1", "d-2"]);
  });

  it("Altlast blockiert nichts : ein Dokument ohne Typ von früher, A ändert ein anderes → geht durch", async () => {
    const alt = kopie(WERTE[VW]); alt.maDokumente.push({ id: "d-alt", mitarbeiterId: "ma-1", typId: "t-unbekannt" });
    await start(VW, "verwaltung", false, alt);          // die Altlast entsteht bei AUS (wie in Prod)
    await schalter("verwaltung", true);
    S._resetFuerTests && S._resetFuerTests();
    const r = await S.sGet(VW, null, { frisch: true });
    const e = await S.sSet(VW, { ...r, maDokumente: r.maDokumente.map((d) => (d.id === "d-1" ? { ...d, ablaufAm: "2031-01-01" } : d)) }).then(() => null, (f) => f);
    expect(nachweis(e)).toBeNull();
  });
});

describe("D5 · R-F2 Fahrzeug-Anfragen", () => {
  it("neue OFFENE Anfrage für f-2 gleichzeitig mit dem Löschen von f-2 → Regel hält", async () => {
    const { e, w } = await zweiGeraete(FP, "fuhrpark",
      (v) => ({ ...v, fahrzeuge: v.fahrzeuge.filter((f) => f.id !== "f-2"), versicherungen: v.versicherungen.filter((x) => x.fahrzeugId !== "f-2") }),
      (v) => ({ ...v, fahrzeugAnfragen: [...v.fahrzeugAnfragen, { id: "an-1", fahrzeugId: "f-2", status: "offen" }] }));
    expect(regel(e, "R-F2"), nachweis(e)).toBe(true);
    expect(w.fahrzeugAnfragen).toEqual([]);
  });
  it("eine ERLEDIGTE Alt-Anfrage auf f-2 blockiert das Löschen von f-2 nicht", async () => {
    const alt = kopie(WERTE[FP]); alt.fahrzeugAnfragen = [{ id: "an-alt", fahrzeugId: "f-2", status: "erledigt" }];
    await start(FP, "fuhrpark", true, alt);
    const rb = await bSchreibt(FP, { ...alt, fahrzeuge: alt.fahrzeuge.filter((f) => f.id !== "f-2"), versicherungen: alt.versicherungen.filter((x) => x.fahrzeugId !== "f-2") });
    expect(rb).toHaveLength(1);
  });
});

describe("D5 · Auslöser : Upsert, echtes INSERT, KERN fehlt", () => {
  it("Upsert mit Altlast (insert … on conflict do update, Rückfall des Clients) : alter Zustand = vorhandener Wert, die Altlast blockiert nicht", async () => {
    const alt = kopie(WERTE[VW]); alt.maDokumente.push({ id: "d-alt", mitarbeiterId: "ma-1", typId: "t-unbekannt" });
    await start(VW, "verwaltung", false, alt);
    await schalter("verwaltung", true);
    const neu = { ...alt, maDokumente: alt.maDokumente.map((d) => (d.id === "d-1" ? { ...d, ablaufAm: "2032-01-01" } : d)) };
    const r = await als(B, `insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning key`, [VW, JSON.stringify(neu)]);
    expect(r).toHaveLength(1);
    expect((await zeile(VW)).wert.maDokumente.find((d) => d.id === "d-1").ablaufAm).toBe("2032-01-01");
  });
  it("Upsert, der eine Regel NEU verletzt, wird abgelehnt", async () => {
    await start(VW, "verwaltung", true, WERTE[VW]);
    const neu = { ...WERTE[VW], dokumentTypen: [...WERTE[VW].dokumentTypen, { id: "t-7", name: "g25" }] };
    await expect(als(B, `insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [VW, JSON.stringify(neu)])).rejects.toThrow(/D5-Regel R-V1/);
  });
  it("echtes INSERT (Schlüssel fehlt) : alter Zustand leer, ein doppeltes Kennzeichen wird abgelehnt", async () => {
    await start(FP, "fuhrpark", true, WERTE[FP]);
    await admin("delete from public.app_state where key = 'state:fuhrpark'");
    try {
      const dop = { ...WERTE[FP], fahrzeuge: [...WERTE[FP].fahrzeuge, { id: "f-6", kennzeichen: "B-DF 1" }] };
      await expect(admin("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["state:fuhrpark", JSON.stringify(dop)])).rejects.toThrow(/D5-Regel R-F1/);
      await admin("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["state:fuhrpark", JSON.stringify(WERTE[FP])]);
    } finally {
      await admin("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", ["state:fuhrpark", JSON.stringify(WERTE[FP])]);
    }
    expect((await zeile(FP)).wert).toEqual(WERTE[FP]);
  });
  it("KERN-Migration fehlt (schreib_zeile_an nicht da) : wie AUS, nichts blockiert", async () => {
    await start(FP, "fuhrpark", true, WERTE[FP]);
    await admin("alter function public.schreib_zeile_an(text) rename to schreib_zeile_an_d5_weg");
    try {
      const rb = await bSchreibt(FP, { ...WERTE[FP], fahrzeuge: [...WERTE[FP].fahrzeuge, { id: "f-7", kennzeichen: "B-DF 2" }] });
      expect(rb).toHaveLength(1);
    } finally { await admin("alter function public.schreib_zeile_an_d5_weg(text) rename to schreib_zeile_an"); }
  });
});

describe("D5 · Client so streng wie der Server (Rückweg der Verwaltung)", () => {
  it("dokumentWiederherstellen : Typ nicht aktiv → verständliche Meldung im Client (R-V2), nichts geschrieben", async () => {
    const alt = kopie(WERTE[VW]); alt.maDokumente.push({ id: "d-5", mitarbeiterId: "ma-1", typId: "t-9", deletedAt: "2026-10-30T10:00:00.000Z" });
    await start(VW, "verwaltung", true, alt);
    const vor = await zeile(VW);
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const e = await verwaltungRepository.dokumentWiederherstellen({ id: "d-5", grund: "Irrtum", akteur: "A", drole: "master" }).then(() => null, (f) => f);
    expect(nachweis(e)).toMatch(/Dokumenttyp dieses Dokuments ist nicht aktiv/);
    expect(await zeile(VW)).toEqual(vor);
  });
  it("dokumentTypWiederherstellen : aktiver Typ gleichen Namens → verständliche Meldung im Client (R-V1), nichts geschrieben", async () => {
    const alt = kopie(WERTE[VW]); alt.dokumentTypenPapierkorb = [{ id: "t-8", name: " g25 ", kategorie: "sonstiges" }];
    await start(VW, "verwaltung", true, alt);
    const vor = await zeile(VW);
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const e = await verwaltungRepository.dokumentTypWiederherstellen({ id: "t-8", grund: "Irrtum", akteur: "A", drole: "master" }).then(() => null, (f) => f);
    expect(nachweis(e)).toMatch(/Ein aktiver Dokumenttyp heißt schon „g25“/);
    expect(await zeile(VW)).toEqual(vor);
  });
});

describe("D5 · (b) Wächter-Zeile — die gemeinsame Zeile kollidiert benannt", () => {
  const faelle = [
    ["Urlaubskonto ma-1 (Buchung + Buchung)", VW, "verwaltung", ["urlaubKonto", "ma-1"],
      (v, n) => ({ ...v, urlaubKonto: { ...v.urlaubKonto, "ma-1": { ...v.urlaubKonto["ma-1"], genommen: v.urlaubKonto["ma-1"].genommen + n } } })],
    ["PSA-Bestand a-1 (Bestellung + Bestellung)", VW, "verwaltung", ["psaArtikel", "a-1"],
      (v, n) => ({ ...v, psaArtikel: v.psaArtikel.map((a) => (a.id === "a-1" ? { ...a, bestand: a.bestand - n } : a)) })],
  ];
  it.each(faelle)("%s", async (_n, key, d, [teil, id], geste) => {
    const { e, w } = await zweiGeraete(key, d, (v) => geste(v, 1), (v) => geste(v, 3));
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect(e.zeilenKonflikt).toEqual({ teil, id });
    expect(w).toEqual(geste(kopie(WERTE[key]), 1));
  });
});

describe("D5 · Typen-Standardpflege — zwei Geräte legen denselben Standard an", () => {
  // Seit KERN v2d ③ (Idempotenz) kollidiert die Versions-Zeile nicht mehr, wenn beide denselben Wert setzen ;
  // die Pflege legt dieselben NAMEN an → R-V1 (Server-Regel) hält.
  it("A und B : Version 1 + Typ « Standard G25 » mit verschiedenen ids → genau einer bleibt", async () => {
    const geste = (v, n) => ({ ...v, dokumentTypenStandardVersion: 1, dokumentTypen: [...v.dokumentTypen, { id: "std-" + n, name: "Standard G25", kategorie: "sonstiges" }] });
    const { e, w } = await zweiGeraete(VW, "verwaltung", (v) => geste(v, 1), (v) => geste(v, 3));
    expect(regel(e, "R-V1") || !!(e && e.kollision), nachweis(e)).toBe(true);
    expect(w.dokumentTypen.filter((t) => t.name === "Standard G25").map((t) => t.id)).toEqual(["std-1"]);
  });
});

// KERN v2d ③ : « steht ein Eintrag schon genau so da → ok ». Zwei VERSCHIEDENE Gesten mit demselben
// Ergebnis an einer Zähler-Zeile verlieren dann eine Buchung (vorher : Kollision). Erwartet ROT, bis der
// KERN die Idempotenz auf wirklich gleiche Gesten begrenzt (oder D5 `pruefen` nutzt) — gemeldet.
const KERN_ROT = Object.freeze({
  v2d_idempotenz_zaehler: "KERN v2d ③ : gleiches Ergebnis an der Wächter-Zeile gilt als erledigt — PSA-Bestand verliert eine Bestellung",
});
const kernIt = (name) => (KERN_ROT[name] ? it.fails : it);
describe("D5 · Wächter-Zeile mit GLEICHEM Ergebnis (KERN v2d Idempotenz)", () => {
  kernIt("v2d_idempotenz_zaehler")("PSA-Bestand a-1 : B und A bestellen je 1 (zwei Bestellungen) → eine benannte Kollision, kein verlorener Abgang", async () => {
    const geste = (v, n) => ({ ...v, psaArtikel: v.psaArtikel.map((a) => (a.id === "a-1" ? { ...a, bestand: a.bestand - 1 } : a)),
      psaBestellungen: [...v.psaBestellungen, { id: "b-" + n, artikelId: "a-1", menge: 1 }] });
    const { e, w } = await zweiGeraete(VW, "verwaltung", (v) => geste(v, "B"), (v) => geste(v, "A"));
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect(w.psaBestellungen.length + w.psaArtikel[0].bestand, "Bestand + Bestellungen = 10").toBe(10);
  });
});

describe("D5 · (a) BLOB — fuhrpark.zuordnungen", () => {
  it("B ordnet zu, A gleichzeitig eine überlappende Periode → Kollision des Schlüssels (wie heute), nichts überschrieben", async () => {
    const z = (id, ma) => ({ id, fahrzeugId: "f-1", mitarbeiterId: ma, von: "2026-11-01", bis: null });
    const { e, w } = await zweiGeraete(FP, "fuhrpark",
      (v) => ({ ...v, zuordnungen: [z("z-b", "ma-1")] }),
      (v) => ({ ...v, zuordnungen: [z("z-a", "ma-2")] }));
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect(e.zeilenKonflikt, "nicht über die Tür").toBeUndefined();
    expect(w.zuordnungen.map((x) => x.id)).toEqual(["z-b"]);
  });
});

describe("D5 · Schalter AUS — die Server-Regel schweigt", () => {
  it("doppeltes Kennzeichen über den heutigen Weg wird nicht vom Server abgelehnt (Verhalten unverändert)", async () => {
    await start(FP, "fuhrpark", false, WERTE[FP]);
    const rb = await bSchreibt(FP, { ...WERTE[FP], fahrzeuge: [...WERTE[FP].fahrzeuge, { id: "f-5", kennzeichen: "B-DF 1" }] });
    expect(rb).toHaveLength(1);
  });
});

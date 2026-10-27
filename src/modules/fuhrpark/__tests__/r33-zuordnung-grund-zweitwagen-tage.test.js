// ============================================================
//  R33 · FUHRPARK — VIER FEHLER DER ZUORDNUNG (Rolle Fuhrpark).
//
//  ① « Neue Periode » : `zuordnungPeriodeFehler` verlangt bei Überschneidung
//     « Grund angeben », das Formular hatte kein Grund-Feld — die Periode war
//     nie speicherbar. Der Grund wird jetzt erfragt (`periodeGrundKlaeren`)
//     und reicht bis zur Porte.
//  ② « Aktueller Fahrer (sofort) » setzte denselben Mitarbeiter ohne ein Wort
//     auf ein ZWEITES Fahrzeug (die Periode verweigert das ohne Grund).
//  ③ ✎ einer geschlossenen Periode, « Bis » geleert : zwei offene Perioden auf
//     demselben Fahrzeug, zwei « aktuelle » Fahrer.
//  ④ Effizienz : `von` ist ein ISO-Zeitstempel ; der Stringvergleich gegen den
//     Tag strich den ersten Tag jeder Zuordnung.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { zuordnungPeriodeFehler, mitarbeiterFuerFahrzeugAm } from "../logic.js";
import { einsatzTageImMonat } from "../effizienz.js";
import { periodeGrundKlaeren } from "../components/FuhrparkBereich.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const schein = (id) => fuhrparkRepository.fuehrerscheinSetzen(id,
  { nummer: "B-" + id, klassen: "B", gueltigBis: "2030-12-31" });

describe("① der verlangte Grund wird erfragt und gespeichert", () => {
  const anna = { id: "A", fahrzeugId: "fz1", mitarbeiterId: "anna", mitarbeiterName: "Anna",
    von: "2026-09-01T00:00:00.000Z", bis: null };

  it("ohne Überschneidung : kein Dialog", async () => {
    let gefragt = false;
    const r = await periodeGrundKlaeren({ fehler: null, frage: async () => { gefragt = true; } });
    expect(r).toEqual({ ok: true, grund: null });
    expect(gefragt).toBe(false);
  });

  it("Überschneidung : Dialog mit Pflichtfeld, Grund kommt zurück", async () => {
    const fehler = zuordnungPeriodeFehler({ mitarbeiterId: "max", von: "2026-10-20", bis: "2026-10-22",
      fahrzeugId: "fz1", zuordnungen: [anna] });
    expect(fehler).toMatch(/Grund angeben$/);
    let frageArg = null;
    const r = await periodeGrundKlaeren({ fehler, frage: async (a) => { frageArg = a; return { ok: true, text: "  Ersatz während Urlaub " }; } });
    expect(frageArg.eingabe.pflicht).toBe(true);
    expect(r).toEqual({ ok: true, grund: "Ersatz während Urlaub" });
    // und mit diesem Grund lässt die Regel die Periode durch
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "max", von: "2026-10-20", bis: "2026-10-22",
      fahrzeugId: "fz1", grund: r.grund, zuordnungen: [anna] })).toBe(null);
  });

  it("Abbrechen oder leerer Grund : nichts wird gespeichert", async () => {
    const fehler = "Fahrzeug ist in diesem Zeitraum bereits vergeben (Anna) — Grund angeben";
    expect((await periodeGrundKlaeren({ fehler, frage: async () => null })).ok).toBe(false);
    expect((await periodeGrundKlaeren({ fehler, frage: async () => ({ ok: true, text: "  " }) })).ok).toBe(false);
  });

  it("andere Fehler bleiben eine Meldung ohne Dialog", async () => {
    const r = await periodeGrundKlaeren({ fehler: "Bis muss nach Von liegen", frage: async () => { throw new Error("nie"); } });
    expect(r).toEqual({ ok: false, meldung: "Bis muss nach Von liegen" });
  });

  it("das Formular reicht den Grund an zuordnenPeriode weiter (Quelle)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const periodeSpeichern = async () => {");
    const block = src.slice(i, src.indexOf("const editStart", i));
    expect(block).toContain("await periodeGrundKlaeren({ fehler, frage })");
    expect(block).toMatch(/zuordnenPeriode\(\{[^}]*grund: k\.grund/);
  });

  it("die Porte speichert die überschneidende Periode MIT Grund", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-R 1", typ: "auto" });
    await schein("anna"); await schein("max");
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "anna", mitarbeiterName: "Anna" });
    const bis = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    const von = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "max",
      mitarbeiterName: "Max", von, bis })).rejects.toThrow(/Grund angeben/);
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "max",
      mitarbeiterName: "Max", von, bis, grund: "Ersatz" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.find((z) => z.mitarbeiterId === "max").grund).toBe("Ersatz");
  });
});

describe("② ein Mann, ein aktuelles Fahrzeug — auch « sofort »", () => {
  it("die zweite Sofort-Zuordnung wird verweigert und nennt das Fahrzeug", async () => {
    const a = await fuhrparkRepository.speichern({ kennzeichen: "GG-A 1", typ: "auto" });
    const b = await fuhrparkRepository.speichern({ kennzeichen: "GG-B 2", typ: "bus" });
    await schein("dorian");
    await fuhrparkRepository.zuordnen({ fahrzeugId: a.id, mitarbeiterId: "dorian", mitarbeiterName: "Dorian" });
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: b.id, mitarbeiterId: "dorian", mitarbeiterName: "Dorian" }))
      .rejects.toThrow(/Dorian fährt bereits GG-A 1/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.filter((x) => x.mitarbeiterId === "dorian")).toHaveLength(1);
  });

  it("nach dem Freigeben geht es", async () => {
    const a = await fuhrparkRepository.speichern({ kennzeichen: "GG-A 1", typ: "auto" });
    const b = await fuhrparkRepository.speichern({ kennzeichen: "GG-B 2", typ: "bus" });
    await schein("dorian");
    await fuhrparkRepository.zuordnen({ fahrzeugId: a.id, mitarbeiterId: "dorian", mitarbeiterName: "Dorian" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: a.id, mitarbeiterId: null });
    await fuhrparkRepository.zuordnen({ fahrzeugId: b.id, mitarbeiterId: "dorian", mitarbeiterName: "Dorian" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((x) => x.id === b.id).mitarbeiterId).toBe("dorian");
  });
});

describe("③ « Bis » leeren hinter einer offenen Periode", () => {
  const zu = [
    { id: "A", fahrzeugId: "fz1", mitarbeiterId: "anna", mitarbeiterName: "Anna", von: "2026-09-01T00:00:00.000Z", bis: null },
    { id: "B", fahrzeugId: "fz1", mitarbeiterId: "max", mitarbeiterName: "Max", von: "2026-09-10T00:00:00.000Z", bis: "2026-09-15T00:00:00.000Z" },
  ];
  it("die Regel verweigert die zweite offene Periode", () => {
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "max", von: zu[1].von, bis: null,
      fahrzeugId: "fz1", id: "B", zuordnungen: zu })).toMatch(/bereits eine offene Periode \(Anna\)/);
  });
  it("eine neue offene Periode (ohne id) bleibt die normale Ablösung", () => {
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "max", von: "2026-10-01", bis: null,
      fahrzeugId: "fz1", zuordnungen: zu })).toBe(null);
  });
  it("die Porte schreibt sie nicht", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-C 3", typ: "auto" });
    await schein("anna"); await schein("max");
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "max",
      mitarbeiterName: "Max", von: "2026-09-10", bis: "2026-09-15" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "anna",
      mitarbeiterName: "Anna", von: "2026-09-20", bis: null });
    const B = (await fuhrparkRepository.uebersicht()).zuordnungen.find((z) => z.mitarbeiterId === "max");
    await expect(fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: B.id, von: "2026-09-10", bis: "" }))
      .rejects.toThrow(/offene Periode/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.filter((z) => z.fahrzeugId === f.id && !z.bis)).toHaveLength(1);
    expect(mitarbeiterFuerFahrzeugAm(u.zuordnungen, f.id, "2026-10-01").mitarbeiterId).toBe("anna");
  });
});

describe("④ der erste Tag einer Zuordnung zählt", () => {
  it("15.–20.10. sind sechs Tage, auch mit ISO-Zeitstempel", () => {
    expect(einsatzTageImMonat([{ fahrzeugId: "f", von: "2026-10-15T00:00:00.000Z",
      bis: "2026-10-20T00:00:00.000Z" }], "f", "2026-10", 31)).toBe(6);
  });
  it("eine Zuordnung ab dem 31. um 08:00 zählt einen Tag", () => {
    expect(einsatzTageImMonat([{ fahrzeugId: "f", von: "2026-10-31T08:00:00.000Z", bis: null }],
      "f", "2026-10", 31)).toBe(1);
  });
});

describe("⑤ ein Fahrzeug in der Werkstatt ist nicht « unnötig »", async () => {
  const { unnoetigeFahrzeuge } = await import("../effizienz.js");
  const daten = { fz1: { periodeTage: 31, einsatzTage: 0, kostenMonat: 5360, km: 0, pannen: 1 } };
  it("Werkstatt : keine Abzieh-Empfehlung, keine Reparatur als Monatsersparnis", () => {
    const out = unnoetigeFahrzeuge([{ id: "fz1", kennzeichen: "GG-JS 152", status: "werkstatt" }], daten);
    expect(out.filter((x) => x.typ === "kaum_genutzt" || x.typ === "kosten_ohne_aktivitaet")).toEqual([]);
  });
  it("dasselbe Fahrzeug verfügbar und ungenutzt wird weiter gemeldet", () => {
    const out = unnoetigeFahrzeuge([{ id: "fz1", kennzeichen: "GG-JS 152", status: "verfuegbar" }], daten);
    expect(out.map((x) => x.typ)).toContain("kaum_genutzt");
  });
});

describe("⑥ auch die Schlüsselübergabe (Protokoll, QR) gibt keinen Zweitwagen", () => {
  const pv = (fahrzeugId, maId, maName) => ({ fahrzeugId, maId, maName, art: "uebernahme", km: 1000,
    tank: "voll", zustand: "gut", bedingungenOk: true, schaedenUebernahme: true,
    unterschriftId: "sig-" + fahrzeugId, wer: maName, selbstAbholung: true });
  it("wer GG-1 fährt, übernimmt GG-2 nicht per Protokoll", async () => {
    const a = await fuhrparkRepository.speichern({ kennzeichen: "GG-1", typ: "auto" });
    const b = await fuhrparkRepository.speichern({ kennzeichen: "GG-2", typ: "auto" });
    await schein("ma-a");
    await fuhrparkRepository.protokollAnlegen(pv(a.id, "ma-a", "A"));
    await expect(fuhrparkRepository.protokollAnlegen(pv(b.id, "ma-a", "A")))
      .rejects.toThrow(/A fährt bereits GG-1/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.filter((x) => x.mitarbeiterId === "ma-a").map((x) => x.kennzeichen)).toEqual(["GG-1"]);
  });
});

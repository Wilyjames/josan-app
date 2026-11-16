// ============================================================
//  27.10.2026 · DOKUMENTE & BEFÄHIGUNGEN — décision du Inhaber : le permis et
//  les Nachweise vivent en un seul lieu (state:verwaltung). Ce banc rejoue les
//  vraies portes, en monde de démo (mémoire) :
//   ① la sperre du Fuhrpark (Zuordnung) lit le permis AU LIEU : un permis
//     périmé là-bas refuse, même si l'ancienne fiche le disait valable ;
//   ② sans pièce au lieu, l'ancienne fiche reste le repli (rien de moins qu'hier) ;
//   ③ l'écran du Fuhrpark (uebersicht) montre la fiche du lieu ;
//   ④ la Verwaltung enregistre le permis avec ses champs propres ;
//   ⑤ un Nachweis déposé par l'homme se reprend d'un geste, sans doublon, et
//     la liste des alertes le lit désormais au lieu ;
//   ⑥ le Fuhrpark garde sa saisie du permis (correction du Inhaber, 27.10) ;
//     les Stammdaten ne saisissent plus de Nachweise ; le menu porte le nom du lieu ;
//   ⑦ la saisie du Fuhrpark écrit AU LIEU (même pièce, sans doublon), l'ancienne
//     fiche suit ; ce que la Verwaltung change au lieu, le Fuhrpark le lit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { nachweisUebernehmen } from "../../verwaltung/nachweisUebernahme.js";
import { FS_TYP, FS_TYP_ID, nachweisSicht, fuehrerscheinEinsetzen } from "../../../lib/befaehigungen.js";

const iso = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
const VERWALTUNG = (doks = []) => ({ dokumentTypen: [{ ...FS_TYP }], maDokumente: doks });
const fsDok = (maId, ablaufAm, extra = {}) => ({ id: "dok-fs-" + maId, mitarbeiterId: maId, typId: FS_TYP_ID, ablaufAm,
  fuehrerschein: { nummer: "B-" + maId, klasse: "B", privatAuto: false }, pruefung: { status: "geprueft", wer: "V", am: iso(-10) }, ...extra });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Dokumente & Befähigungen · le Fuhrpark lit le permis au lieu", () => {
  it("① périmé au lieu, valable dans l'ancienne fiche : la Zuordnung est refusée", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-BF1", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-bf1", { nummer: "ALT", klasse: "B", gueltigBis: "2030-12-31" });
    await sSet("state:verwaltung", VERWALTUNG([fsDok("ma-bf1", iso(-2))]));
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-bf1", mitarbeiterName: "Probe", akteur: "Banc" }))
      .rejects.toThrow(/abgelaufen/i);
  });

  it("② sans pièce au lieu : l'ancienne fiche décide, comme hier", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-BF2", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-bf2", { nummer: "ALT", klasse: "B", gueltigBis: "2030-12-31" });
    await sSet("state:verwaltung", VERWALTUNG([]));
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-bf2", mitarbeiterName: "Probe", akteur: "Banc" });
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBe("ma-bf2");
  });

  it("③ l'écran du Fuhrpark montre la fiche du lieu", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("ma-bf3", { nummer: "ALT", klasse: "B", gueltigBis: "2030-12-31" });
    await sSet("state:verwaltung", VERWALTUNG([fsDok("ma-bf3", "2031-05-01", { fuehrerschein: { nummer: "NEU", klasse: "BE", privatAuto: true } })]));
    expect((await fuhrparkRepository.uebersicht()).fuehrerscheine["ma-bf3"])
      .toMatchObject({ nummer: "NEU", klasse: "BE", gueltigBis: "2031-05-01", privatAuto: true, dokId: "dok-fs-ma-bf3" });
  });
});

describe("Dokumente & Befähigungen · la Verwaltung tient le lieu", () => {
  it("④ le permis s'enregistre avec ses champs propres, nettoyés", async () => {
    await sSet("state:verwaltung", VERWALTUNG([]));
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-bf4", typId: FS_TYP_ID, ablaufAm: "2029-01-01",
      fuehrerschein: { nummer: "  B-77 ", klasse: "C1", privatAuto: 1, fremd: "x" } });
    const d = (await sGet("state:verwaltung", null)).maDokumente[0];
    expect(d).toMatchObject({ mitarbeiterId: "ma-bf4", typId: FS_TYP_ID, ablaufAm: "2029-01-01",
      fuehrerschein: { nummer: "B-77", klasse: "C1", privatAuto: true } });
    expect(d.fuehrerschein.fremd).toBeUndefined();
  });

  it("⑤ un Nachweis déposé se reprend d'un geste, sans doublon, et l'alerte le lit au lieu", async () => {
    await sSet("state:verwaltung", VERWALTUNG([]));
    const q = { id: "q-bf5", maId: "ma-bf5", name: "Sehtest G25", ablauf: iso(10), fileId: "f-bf5", fname: "seh.pdf" };
    await nachweisUebernehmen(q);
    await nachweisUebernehmen({ ...q, ablauf: iso(20) });
    const V = await sGet("state:verwaltung", null);
    const typ = V.dokumentTypen.find((t) => t.name === "Sehtest G25");
    expect(typ).toMatchObject({ id: "typ-nachweis-sehtest-g25", kategorie: "sonstiges", pflicht: false, ausNachweis: true });
    expect(V.maDokumente).toHaveLength(1);
    expect(V.maDokumente[0]).toMatchObject({ id: "dok-q-q-bf5", mitarbeiterId: "ma-bf5", typId: typ.id, ablaufAm: iso(20),
      quelle: { art: "qualis", id: "q-bf5" } });
    expect((await sGet("state:personalakte", null)).dokumente["dok-q-q-bf5"]).toMatchObject({ dateiId: "f-bf5", fname: "seh.pdf" });
    const sicht = nachweisSicht([q], V);
    expect(sicht).toEqual([{ id: "q-bf5", maId: "ma-bf5", name: "Sehtest G25", ablauf: iso(20), ausDokument: "dok-q-q-bf5", ersetzt: "q-bf5" }]);
    await expect(nachweisUebernehmen({ id: "x", maId: "", name: "Y" })).rejects.toThrow(/unvollständig/);
  });
});

describe("Dokumente & Befähigungen · l'écran", () => {
  const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const FP = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
  const VB = readFileSync(new URL("../../verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
  it("⑥ le menu porte le nom du lieu ; le Fuhrpark saisit, les Stammdaten renvoient au lieu", () => {
    expect(APP).toContain('["dokumente","Dokumente & Befähigungen",I.doc]');
    expect(APP).not.toContain('"Dokumente & Scheine",I.doc');
    expect(FP).toMatch(/onClick=\{\(\) => setEdit\(\{ maId: m\.id/);
    expect(APP).toContain("werden jetzt unter Personal → Dokumente & Befähigungen erfasst");
    expect(VB).toContain("<FuehrerscheinFelder form={form} setForm={setForm} />");
    expect(VB).toContain("<EingereichteNachweise qualis={qualis} maId={maId}");
  });
});

describe("Dokumente & Befähigungen · le Fuhrpark pflegt le permis au lieu", () => {
  const ROLLE = { rolle: "fuhrpark" };
  it("⑦ la saisie du Fuhrpark entre au lieu, sans doublon ; l'ancienne fiche suit", async () => {
    await sSet("state:verwaltung", { dokumentTypen: [], maDokumente: [{ id: "d-x", mitarbeiterId: "ma-bf7", typId: "t-x", ablaufAm: "2027-01-01" }], schulungen: [1] });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-bf7", { ...ROLLE, nummer: "B-7", klasse: "BE", gueltigBis: "2030-01-01", geprueftVon: "FP" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-bf7", { ...ROLLE, nummer: "B-8", klasse: "BE", gueltigBis: "2031-01-01", geprueftVon: "FP" });
    const V = await sGet("state:verwaltung", null);
    expect(V.schulungen).toEqual([1]);
    expect(V.maDokumente[0]).toEqual({ id: "d-x", mitarbeiterId: "ma-bf7", typId: "t-x", ablaufAm: "2027-01-01" });
    expect(V.maDokumente.filter((d) => d.typId === FS_TYP_ID)).toEqual([expect.objectContaining({ id: "dok-fs-ma-bf7", ablaufAm: "2031-01-01",
      fuehrerschein: { nummer: "B-8", klasse: "BE", privatAuto: false }, pruefung: expect.objectContaining({ status: "geprueft", wer: "FP" }) })]);
    expect(V.dokumentTypen.map((t) => t.id)).toEqual([FS_TYP_ID]);
    expect((await sGet("state:fuhrpark", null)).fuehrerscheine["ma-bf7"]).toMatchObject({ nummer: "B-8", gueltigBis: "2031-01-01" });
    // la Verwaltung raccourcit l'échéance au lieu : le Fuhrpark le lit, et la sperre suit
    const W = await sGet("state:verwaltung", null);
    await sSet("state:verwaltung", { ...W, maDokumente: W.maDokumente.map((d) => (d.typId === FS_TYP_ID ? { ...d, ablaufAm: iso(-1) } : d)) });
    expect((await fuhrparkRepository.uebersicht()).fuehrerscheine["ma-bf7"].gueltigBis).toBe(iso(-1));
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-BF7", typ: "auto" });
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-bf7", mitarbeiterName: "Probe", akteur: "Banc" }))
      .rejects.toThrow(/abgelaufen/i);
  });

  it("⑧ la règle du lieu : le même permis reposé n'écrit rien ; une date illisible est refusée", () => {
    const V = fuehrerscheinEinsetzen({}, "m1", { nummer: "A", klasse: "B", gueltigBis: "2030-01-01" }, { heute: "2026-10-27", jetzt: "t" });
    expect(fuehrerscheinEinsetzen(V, "m1", { nummer: " A ", klasse: "B", gueltigBis: "2030-01-01" })).toBeNull();
    expect(() => fuehrerscheinEinsetzen(V, "m1", { gueltigBis: "1.1.2030" })).toThrow(/JJJJ-MM-TT/);
    expect(() => fuehrerscheinEinsetzen(V, " ", {})).toThrow(/Mitarbeiter wählen/);
  });
});

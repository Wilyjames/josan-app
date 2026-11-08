// ============================================================
//  R355 · 28.10.2026 — (4) DIE VERWAISTE KONDITION (OFFEN BEI MIR 6477901614 ;
//  Koordinator #25 6477917299) : bricht das Anlegen nach dem Grundlohn ab
//  (Netz zwischen Grundlohn und Soll), bleibt ein Grundlohn ohne Fiche. Er ist
//  wirkungslos (seit K3-FIX-BUERO (B), Fiche zuerst, nur noch aus älteren Läufen) ; beim NÄCHSTEN Anlegen mit demselben Namen (eindeutig ; seit
//  K3-FIX-BUERO (c) kein Rückfall aufs Ab-Datum) wird er erkannt und WIEDERVERWENDET
//  — dieselbe mitarbeiterId, keine zweite Version — und im Lohn-Protokoll
//  vermerkt. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository } from "../../modules/lohn/buero.js";

let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };
const K = { modus: "stunden", stundenlohn: "20", stundenTag: "8" };
const anlegen = (id, name, extra = {}) => BP.bueroPersonAnlegen({ sd, id, felder: { name, eintritt: "2026-10-05" }, k: K, mutiere, drole: "chefin", akteur: "Test", ...extra });
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); sd = { mitarbeiter: [] }; setVerlaufAkteur({ name: "Test", drole: "chefin" }); konditionenAnwenden([]); });
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("(4) verwaiste Kondition : erkannt und wiederverwendet", () => {
  it("eine Waise aus einem früheren Abbruch (vor K3-FIX-BUERO (B) möglich) → beim Anlegen dieselbe mitarbeiterId, EINE Grundlohn-Version, Vermerk im Lohn-Protokoll", async () => {
    // Seit (B) steht die Fiche vor dem Grundlohn ; eine Waise kann nur noch aus älteren Läufen stammen — sie liegt hier vor.
    MEM["state:lohnkonditionen"] = [{ id: "erst|grundlohn||2026-10-05", art: "grundlohn", mitarbeiterId: "erst", wert: 20, gueltigAb: "2026-10-05", notiz: BP.bueroWaiseNotiz("Olga Office") }];
    const r2 = await anlegen("zweit", "Olga Office");
    expect(r2, r2.fehler).toMatchObject({ ok: true });
    expect(r2.fiche.id).toBe("erst");
    expect(grundloehne().map((k) => [k.mitarbeiterId, k.wert])).toEqual([["erst", 20]]);
    expect((await bueroRepository.konfigListe()).erst).toMatchObject({ stundenTag: 8 });
    expect((await verlaufListe()).some((v) => v && v.aktion === BP.BUERO_KONDITION_WIEDERVERWENDET && v.ref === "erst")).toBe(true);
  });
  it("ein anderer Name, ein anderes Ab-Datum : nichts wiederverwendet", async () => {
    MEM["state:lohnkonditionen"] = [{ id: "erst|grundlohn||2026-10-05", art: "grundlohn", mitarbeiterId: "erst", wert: 20, gueltigAb: "2026-10-05", notiz: BP.bueroWaiseNotiz("Olga Office") }];
    const r2 = await anlegen("zweit", "Vera Verwaltung", { felder: { name: "Vera Verwaltung", eintritt: "2026-11-02" } });
    expect(r2.fiche.id).toBe("zweit");
  });
  it("eine Kondition MIT Fiche ist keine Waise", async () => {
    await anlegen("a1", "Olga Office");
    const r2 = await anlegen("a2", "Olga Zwei", { felder: { name: "Olga Zwei", eintritt: "2026-10-05" } });
    expect(r2.fiche.id).toBe("a2");
  });
});

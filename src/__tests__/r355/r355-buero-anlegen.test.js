// ============================================================
//  R355 · 28.10.2026 — BÜRO-ANLEGEN : DER STUNDENLOHN KOMMT AN, NICHTS HALB
//  (Staging-Retest 3.5.4 #19 6476888442 ; Koordinator #25 6477110335 ;
//  Inhaber-Regel « ein geschlossener Lohn bleibt geschlossen »).
//
//  Gemessen (lokal, ea48ef205 = 8b5fefa15, kein Regress) : Eintritt 01.01.2026,
//  20 €/h, Soll 8 h → die Fiche und das Soll standen, der Grundlohn mit
//  gueltigAb = Eintritt scheiterte am geschlossenen Monat : « Konditionen — ».
//  Jetzt : ① ab = der erste offene Lohnmonat ab dem Eintritt (nach dem letzten
//  geschlossenen — eine Version gilt bis zur nächsten, sie darf keinen
//  späteren geschlossenen Monat ändern) ; ② erst prüfen, dann schreiben —
//  scheitert es, ist nichts geschrieben ; ③ der Fehler als Toast, die Liste
//  frisch auch im Fehlerfall ; ⑤ « Gelöschte anzeigen » nur master/chefin.
//  Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { ROLLEN_DEF } from "../../lib/roles.js";
import { grundlohnAm } from "../../lib/lohn.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository, bueroLohnMonat } from "../../modules/lohn/buero.js";
import { lohnRepository } from "../../modules/lohn/repository.js";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ROLLEN16 = ["master", ...Object.keys(ROLLEN_DEF), "mitarbeiter"];
const ZU = (...m) => Object.fromEntries(m.map((x) => [x, { status: "geschlossen" }]));
const K = { modus: "stunden", stundenlohn: "20", stundenTag: "8" };
const FELDER = { name: "Olga Office", bueroFunktion: "Test", eintritt: "2026-01-01" };

let sd; let schreibungen;
const mutiere = async (mut) => { schreibungen++; sd = mut(sd); return true; };
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn" && k.mitarbeiterId === "o9");
const anlegen = (extra = {}) => BP.bueroPersonAnlegen({ sd, id: "o9", felder: FELDER, k: K, mutiere, drole: "chefin", akteur: "Test", ...extra });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  sd = { mitarbeiter: [{ id: "b1", name: "Bruno Bau" }], loehne: {} };
  schreibungen = 0;
  setVerlaufAkteur({ name: "Test", drole: "chefin" });
  konditionenAnwenden([]);
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("① ab = der erste offene Lohnmonat ab dem Eintritt", () => {
  it("Eintritt im geschlossenen Januar → 20 €/h ab 01.02., Januar bytegleich ; Fiche + Soll + Grundlohn stehen", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-01");
    const jan = [{ id: "e1", maId: "o9", datum: "2026-01-15", stunden: 8, geprueft: true }];
    const vorher = JSON.stringify(bueroLohnMonat(jan, { ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "o9", name: "Olga Office", einsatzbereich: "buero" }] }, "2026-01", {}));
    const r = await anlegen();
    expect(r, r.fehler).toMatchObject({ ok: true });
    expect(grundloehne().map((k) => [k.wert, k.gueltigAb])).toEqual([[20, "2026-02-01"]]);
    expect((await bueroRepository.konfigListe()).o9).toMatchObject({ modus: "stunden", stundenTag: 8 });
    expect(sd.mitarbeiter.find((m) => m.id === "o9")).toMatchObject({ name: "Olga Office", eintritt: "2026-01-01" });
    expect(grundlohnAm(sd, "o9", "2026-01-15")).toBe(0);
    expect(grundlohnAm(sd, "o9", "2026-02-02")).toBe(20);
    expect(JSON.stringify(bueroLohnMonat(jan, sd, "2026-01", {}))).toBe(vorher);
  });
  it("wie auf Staging : Januar und September geschlossen → ab 01.10. (kein späterer geschlossener Monat wird geändert)", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-01", "2026-09");
    const r = await anlegen();
    expect(r, r.fehler).toMatchObject({ ok: true });
    expect(grundloehne().map((k) => k.gueltigAb)).toEqual(["2026-10-01"]);
  });
  it("ein geschlossener Büro-Monat zählt ebenso (Büro-Abschluss)", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-01");
    MEM["state:bueroabschluss"] = { "2026-03": { status: "geschlossen" } };
    const r = await anlegen();
    expect(r, r.fehler).toMatchObject({ ok: true });
    expect(grundloehne().map((k) => k.gueltigAb)).toEqual(["2026-04-01"]);
  });
  it("Eintritt in einem offenen Monat : der Eintritt gilt", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-01", "2026-09");
    const r = await anlegen({ felder: { ...FELDER, eintritt: "2026-10-05" } });
    expect(r, r.fehler).toMatchObject({ ok: true });
    expect(grundloehne().map((k) => k.gueltigAb)).toEqual(["2026-10-05"]);
  });
});

describe("② kein stiller halber Schreibvorgang (K3-FIX-BUERO (B), Koordinator #20 6486966642 : Fiche zuerst)", () => {
  it("die Grundlohn-Tür wirft (erzwungen) → die Fiche steht, kein Soll, kein Grundlohn ; die Meldung « Fiche angelegt, Lohnsatz nicht gespeichert: … » nennt den Fehler", async () => {
    vi.spyOn(lohnRepository, "konditionenSetzen").mockRejectedValue(new Error("Netz weg"));
    const r = await anlegen({ felder: { ...FELDER, eintritt: "2026-10-05" } });
    expect(r.ok).toBe(true);
    expect(r.hinweis).toBe(`${BP.BUERO_LOHNSATZ_FEHLT} Netz weg`);
    expect(schreibungen).toBe(1);
    expect(sd.mitarbeiter.find((m) => m.id === "o9")).toMatchObject({ name: "Olga Office" });
    expect((await bueroRepository.konfigListe()).o9).toBeUndefined();
    expect(grundloehne()).toEqual([]);
  });
  it("die Vorprüfung sagt Nein (Grundlohn unzulässig) → nichts geschrieben", async () => {
    const r = await anlegen({ k: { ...K, stundenlohn: "abc" } });
    expect(r.ok).toBe(false);
    expect(schreibungen).toBe(0);
    expect((await bueroRepository.konfigListe()).o9).toBeUndefined();
  });
});

describe("③ der Fehler ist sichtbar, die Liste frisch ; ⑤ « Gelöschte anzeigen » nur master/chefin", () => {
  const JSX = src("../../modules/lohn/components/BueroPersonal.jsx");
  const speichern = JSX.slice(JSX.indexOf("const speichern = async"), JSX.indexOf("const austreten = async"));
  it("Speichern : jeder Fehler auch als Toast, invalidateQueries auch im Fehlerfall (finally)", () => {
    expect(speichern).toMatch(/catch \(e\) \{[^}]*toast/);
    expect(speichern).toMatch(/finally \{[^}]*invalidateQueries/);
    expect(speichern).toMatch(/if \(!r\.ok\) \{ setFehler\(r\.fehler\); toast/);
  });
  it("16 Rollen : nur master und chefin sehen « Gelöschte anzeigen »", () => {
    const tab = Object.fromEntries(ROLLEN16.map((r) => [r, BP.darfGeloeschteSehen(r)]));
    expect(tab).toEqual(Object.fromEntries(ROLLEN16.map((r) => [r, r === "master" || r === "chefin"])));
    expect(JSX).toMatch(/darfGeloeschteSehen\(drole\) && <label[^\n]*Gelöschte anzeigen/);
    expect(JSX).toMatch(/mitGeloeschten: geloeschte && darfGeloeschteSehen\(drole\)/);
  });
});

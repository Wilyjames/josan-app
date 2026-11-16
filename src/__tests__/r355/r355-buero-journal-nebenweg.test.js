// ============================================================
//  R355 · 29.10.2026 — K3-FIX-BUERO (d) : DAS JOURNAL HÄLT DAS FORMULAR NICHT
//  AUF (R7 Nachlauf 2, Staging : Anlegen 22–25 s, die Fiche stand nach ~4 s,
//  danach 4–5 Verlauf-Zyklen und die Glocke ; Koordinator #20 6487502757).
//  Journal (logEreignis) und Glocke (notifications.sende) laufen im Büro-Pfad
//  als NEBENWEG : abgeschickt, nicht abgewartet ; ein Fehler dort bricht
//  nichts ab. Die Daten (Fiche, Grundlohn, Soll) bleiben in ihrer Reihenfolge
//  und werden abgewartet. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const J = vi.hoisted(() => ({ modus: "langsam", aufrufe: [] }));
vi.mock("../../lib/verlauf.js", async (echt) => {
  const m = await echt();
  return { ...m, logEreignis: (e) => { J.aufrufe.push(e && e.aktion);
    return J.modus === "fehler" ? Promise.reject(new Error("Journal weg")) : new Promise((r) => setTimeout(r, 10000)); } };
});
vi.mock("../../modules/notifications/repository.js", async (echt) => {
  const m = await echt();
  return { ...m, notificationsRepository: { ...m.notificationsRepository, sende: () => (J.modus === "fehler" ? Promise.reject(new Error("Glocke weg")) : new Promise((r) => setTimeout(r, 10000))) } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { konditionenAnwenden } = await import("../../modules/lohn/konditionen.js");
const BP = await import("../../modules/lohn/bueroPersonal.js");
const { bueroRepository } = await import("../../modules/lohn/buero.js");

const K = { modus: "stunden", stundenlohn: "20", stundenTag: "8" };
let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn" && k.mitarbeiterId === "o9");
// Ist das Versprechen nach `ms` (Fake-Zeit) erledigt ?
const nach = async (p, ms) => { let fertig = false, wert, fehler; p.then((v) => { fertig = true; wert = v; }, (e) => { fertig = true; fehler = e; }); await vi.advanceTimersByTimeAsync(ms); return { fertig, wert, fehler }; };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  sd = { mitarbeiter: [] }; J.modus = "langsam"; J.aufrufe = [];
  setVerlaufAkteur({ name: "Test", drole: "master" }); konditionenAnwenden([]);
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("(d) das Journal braucht 10 s : Anlegen und Bearbeiten warten nicht darauf", () => {
  it("Anlegen mit Lohnsatz : fertig nach < 1 s Fake-Zeit, Fiche + Grundlohn + Soll stehen, das Journal ist abgeschickt", async () => {
    const r = await nach(BP.bueroPersonAnlegen({ sd, id: "o9", felder: { name: "Olga Office", eintritt: "2026-10-05" }, k: K, mutiere, drole: "master", akteur: "Test" }), 500);
    expect(r.fertig).toBe(true);
    expect(r.wert, r.wert && r.wert.fehler).toMatchObject({ ok: true, hinweis: "" });
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["o9"]);
    expect(grundloehne().map((k) => k.wert)).toEqual([20]);
    expect((await bueroRepository.konfigListe()).o9).toMatchObject({ stundenTag: 8 });
    expect(J.aufrufe).toEqual(expect.arrayContaining(["mitarbeiter_angelegt", "lohn_kondition_gesetzt", "buero_kondition"]));
  });
  it("Fiche ändern : fertig nach < 1 s, Journal abgeschickt", async () => {
    sd = { mitarbeiter: [{ id: "o9", name: "Olga Office", einsatzbereich: "buero", tel: "1" }] };
    const r = await nach(BP.bueroFicheAendern({ sd, maId: "o9", felder: { tel: "2" }, mutiere, drole: "master" }), 500);
    expect(r.fertig).toBe(true);
    expect(r.wert).toMatchObject({ ok: true });
    expect(J.aufrufe).toContain("mitarbeiter_geaendert");
  });
  it("Konditionen setzen (Grundlohn-Pfad mit Glocke) : fertig nach < 1 s", async () => {
    const r = await nach(BP.bueroKonditionenSetzen({ maId: "o9", k: K, ab: "2026-10-05", akteur: "Test", drole: "master" }), 500);
    expect(r.fertig).toBe(true);
    expect(r.fehler).toBeUndefined();
    expect(grundloehne().map((k) => [k.wert, k.gueltigAb])).toEqual([[20, "2026-10-05"]]);
  });
});

describe("(d) ein Journal- oder Glocken-Fehler bricht nichts ab", () => {
  it("Anlegen : ok, Fiche + Grundlohn + Soll stehen, kein Hinweis", async () => {
    J.modus = "fehler";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await nach(BP.bueroPersonAnlegen({ sd, id: "o9", felder: { name: "Olga Office", eintritt: "2026-10-05" }, k: K, mutiere, drole: "master", akteur: "Test" }), 500);
    expect(r.wert).toMatchObject({ ok: true, hinweis: "" });
    expect(grundloehne().map((k) => k.wert)).toEqual([20]);
    expect((await bueroRepository.konfigListe()).o9).toMatchObject({ stundenTag: 8 });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("(d) der Knopf sagt « Speichert … », solange es läuft", () => {
  const JSX = readFileSync(new URL("../../modules/lohn/components/BueroPersonal.jsx", import.meta.url), "utf8");
  it("Anlegen/Speichern-Knopf : laeuft → « Speichert … »", () => {
    expect(JSX).toMatch(/\{laeuft \? tt\("Speichert …"\) : offen === "neu" \? tt\("Anlegen"\) : tt\("Speichern"\)\}/);
  });
});

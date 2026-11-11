// MOD-KOORDINATION 11.11.2026 · 11 — eine Unteraufgabe abhaken (oder einen Anhang
// anfügen) schickte die GANZE Aufgabe zurück, so wie der Schirm sie hielt. Auf
// einem veralteten Schirm (zweite Sitzung, anderer Reiter) gingen Status, Frist
// und Priorität auf den alten Stand zurück. Erfundene Welt.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { aufgabeTeil } from "../schirmRegeln.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "S. Erfunden", rolle: "teamleiter" });
});
const holen = async (id) => (await sGet(KOORD_KEY, null)).todos.find((t) => t.id === id);

describe("mod-koordination 11 — die Teil-Änderung nennt nur ihr Feld", () => {
  it("veralteter Schirm hakt eine Unteraufgabe ab: Status, Frist, Priorität und Beschreibung bleiben auf dem NEUEN Stand", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Sprinter (erfunden)",
      beschreibung: "alt", prioritaet: "info", deadline: "2026-11-20T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "teamleiter",
      unteraufgaben: [{ titel: "Termin" }] });
    const veraltet = await holen(t.id);                       // was der zweite Schirm noch zeigt
    await koordinationRepository.todoSpeichern({ ...veraltet, prioritaet: "kritisch", deadline: "2026-11-15T00:00:00.000Z", beschreibung: "neu" });
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit" });
    const liste = veraltet.unteraufgaben.map((u) => ({ ...u, erledigt: true }));
    const patch = aufgabeTeil(veraltet, { unteraufgaben: liste });
    expect(Object.keys(patch).sort()).toEqual(["id", "unteraufgaben"]);   // rev-koordination 3 : ni titre ni porteur périmés
    await koordinationRepository.todoSpeichern(patch);
    const nach = await holen(t.id);
    expect(nach.unteraufgaben[0].erledigt).toBe(true);
    expect(nach.status, "der Status fiel auf den alten Stand zurück").toBe("in_arbeit");
    expect(nach.prioritaet).toBe("kritisch");
    expect(nach.deadline).toBe("2026-11-15T00:00:00.000Z");
    expect(nach.beschreibung).toBe("neu");
    expect(nach.quelle).toBe("zugewiesen");
  });
  it("Gegenprobe: die ganze veraltete Aufgabe zurückzuschicken setzt den Status zurück (der alte Aufruf)", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "x (erfunden)" });
    const veraltet = await holen(t.id);
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit" });
    await koordinationRepository.todoSpeichern({ ...veraltet, unteraufgaben: [] });
    expect((await holen(t.id)).status).toBe("offen");
  });
  it("eine Aufgabe an eine Person (ohne Abteilung) bleibt gültig", async () => {
    expect(aufgabeTeil({ id: "a", titel: "x", besitzerId: "m1" }, { dateien: [] })).toEqual({ id: "a", dateien: [] });
    const t = await koordinationRepository.todoSpeichern({ besitzerId: "m1", titel: "nur Person (erfunden)" });
    await koordinationRepository.todoSpeichern(aufgabeTeil(t, { dateien: [{ dateiId: "f1", name: "a.pdf" }] }));
    expect(await holen(t.id)).toMatchObject({ besitzerId: "m1", titel: "nur Person (erfunden)", dateien: [{ dateiId: "f1", name: "a.pdf" }] });
  });
  it("rev-koordination 3 — veralteter Schirm: Titel und Abteilung, inzwischen geändert, gehen NICHT zurück", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "alt (erfunden)", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    const veraltet = await holen(t.id);
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark", titel: "neu (erfunden)" });
    await koordinationRepository.todoSpeichern(aufgabeTeil(veraltet, { unteraufgaben: [{ titel: "Teil" }] }));
    expect(await holen(t.id)).toMatchObject({ besitzerRolle: "fuhrpark", titel: "neu (erfunden)" });
  });
  it("rev-koordination 3 — die Pforte bleibt streng: Titel ausdrücklich geleert, unbekannte Id ohne Titel", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "x (erfunden)" });
    await expect(koordinationRepository.todoSpeichern({ id: t.id, titel: "" })).rejects.toThrow(/Titel/);
    await expect(koordinationRepository.todoSpeichern({ id: "gibt-es-nicht", besitzerRolle: "lohn" })).rejects.toThrow(/Titel/);
    await expect(koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "unbekannt" })).rejects.toThrow(/Rolle/);
  });
});

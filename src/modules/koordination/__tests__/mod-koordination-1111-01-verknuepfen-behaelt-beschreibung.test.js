// MOD-KOORDINATION 11.11.2026 · 01 — « Verknüpfen » (Bericht ▸ an bestehende
// Aufgabe hängen) löschte die Beschreibung der Aufgabe.
// `berichtAufgabeVerweis` schickt bewusst nur { id, titel, besitzer…, refTabelle,
// refId } — sein Kopf verspricht: « Tout le reste (état, description, échéance,
// priorité) n'est pas nommé : la règle de conservation du module le garde
// intact ». `todoSpeichern` las aber `clean(t.beschreibung) || null`: was der
// Aufrufer NICHT nennt, wurde geleert. Erfundene Welt.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { berichtAufgabeVerweis } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "S. Erfunden", rolle: "teamleiter" });
});

const holen = async (id) => (await sGet(KOORD_KEY, null)).todos.find((t) => t.id === id);

describe("mod-koordination 01 — ein Verweis nimmt der Aufgabe nicht ihre Beschreibung", () => {
  it("Bericht an bestehende Aufgabe hängen: Beschreibung, Frist und Status bleiben", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "fuhrpark", titel: "Sprinter abholen (erfunden)",
      beschreibung: "Werkstatt Erfundenstadt, Schlüssel am Empfang.",
      deadline: "2026-11-20T00:00:00.000Z", prioritaet: "kritisch", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "fuhrpark", titel: "Lage Fuhrpark (erfunden)" });
    const verweis = berichtAufgabeVerweis(b, await holen(t.id));
    expect(verweis).not.toBe(null);
    expect("beschreibung" in verweis).toBe(false);
    await koordinationRepository.todoSpeichern(verweis);
    const nach = await holen(t.id);
    expect(nach.refTabelle).toBe("berichte");
    expect(nach.refId).toBe(b.id);
    expect(nach.beschreibung, "die Beschreibung wurde gelöscht").toBe("Werkstatt Erfundenstadt, Schlüssel am Empfang.");
    expect(nach.deadline).toBe("2026-11-20T00:00:00.000Z");
    expect(nach.prioritaet).toBe("kritisch");
  });

  it("ausdrücklich geleert (null oder \"\") wird weiterhin geleert; genannt wird weiterhin geschrieben", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "x (erfunden)", beschreibung: "alt" });
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "x (erfunden)", beschreibung: "neu" });
    expect((await holen(t.id)).beschreibung).toBe("neu");
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "x (erfunden)", beschreibung: "" });
    expect((await holen(t.id)).beschreibung).toBe(null);
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "x (erfunden)", beschreibung: "wieder" });
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "x (erfunden)", beschreibung: null });
    expect((await holen(t.id)).beschreibung).toBe(null);
  });
});

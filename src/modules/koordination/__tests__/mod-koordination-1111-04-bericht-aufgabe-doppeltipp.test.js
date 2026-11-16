// MOD-KOORDINATION 11.11.2026 · 04 — « Als Aufgabe übernehmen » im BerichtLeser:
// ein Doppeltipp legte ZWEI Aufgaben an und klingelte zweimal bei der Abteilung.
// Die Vorlage trug keinen `clientRequestId` (der Hausschlüssel gegen den
// Doppelversand, `todoSpeichern`), und der Knopf hat keine Sperre.
// Gleiche Form wie R3.3 (`vorgangsSchluessel`, sichten.js): derselbe Stand der
// Liste ergibt denselben Schlüssel; eine weitere Aufgabe NACH der ersten bleibt
// möglich.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { berichtAufgabeVorlage } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "C. Erfunden", rolle: "chefin" });
});
const todos = async () => (await sGet(KOORD_KEY, null)).todos;

describe("mod-koordination 04 — ein Doppeltipp ist eine Aufgabe", () => {
  it("zweimal dieselbe Vorlage (gleiche Liste) ergibt EINE Aufgabe und EINE Glocke", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "kraftstoff", titel: "Lage (erfunden)" });
    const liste = await todos();
    const a1 = await koordinationRepository.todoSpeichern({ ...berichtAufgabeVorlage(b, liste), zugewiesenVon: "chefin" });
    const a2 = await koordinationRepository.todoSpeichern({ ...berichtAufgabeVorlage(b, liste), zugewiesenVon: "chefin" });
    expect(a2.id).toBe(a1.id);
    expect((await todos()).filter((t) => t.refId === b.id)).toHaveLength(1);
    const glocken = (await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" }))
      .filter((n) => n.typ === "aufgabe_zugewiesen");
    expect(glocken).toHaveLength(1);
  });

  it("nach der ersten Aufgabe bleibt eine zweite, gewollte möglich — auch wenn die erste gelöscht wurde", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "kraftstoff", titel: "Lage (erfunden)" });
    const a1 = await koordinationRepository.todoSpeichern(berichtAufgabeVorlage(b, await todos()));
    const a2 = await koordinationRepository.todoSpeichern(berichtAufgabeVorlage(b, await todos()));
    expect(a2.id).not.toBe(a1.id);
    await koordinationRepository.todoLoeschen(a1.id, "erfundener Grund");
    const a3 = await koordinationRepository.todoSpeichern(berichtAufgabeVorlage(b, await todos()));
    expect(a3.id).not.toBe(a2.id);
    expect((await todos()).filter((t) => t.refId === b.id)).toHaveLength(2);
  });

  it("ohne Liste bleibt die Vorlage Wort für Wort die von gestern", () => {
    const v = berichtAufgabeVorlage({ id: "B1", abteilung: "lohn", titel: "x" });
    expect("clientRequestId" in v).toBe(false);
    expect(berichtAufgabeVorlage({ id: "B1", abteilung: "lohn", titel: "x" }, null)).toEqual(v);
    expect(berichtAufgabeVorlage({}, [])).toBe(null);
  });
});

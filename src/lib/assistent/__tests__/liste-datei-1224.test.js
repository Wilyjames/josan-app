// A5 (24.12.2026) — « als PDF » : die Frage hinter der Liste, das Blatt und sein Knopf. Namen erfunden.
import { it, expect } from "vitest";
import { ohneDatei } from "../listeDatei1224.js"; import { antwortBlatt, mitDatei } from "../../../modules/assistent/antwortDatei1224.js"; import * as D from "../../export/dokument.js"; import { pdfBytes } from "../../export/pdf.js";
it.each([
  ["mach mir ne belegungsliste januar als pdf für den vermieter", "Wer wohnt in welcher Unterkunft im januar?"], ["druck mir die fahrliste für montag aus, oder pdf, was halt geht", "Welche Fahrten gibt es am montag?"], ["Druck die Fahrliste aus und PDF", "Welche Fahrten gibt es heute?"],
  ["Exportier mir die Mitarbeiterliste mit Telefonnummern.", "Alle Mitarbeiter?"], ["Druck mir die offenen Rechnungen aus.", "die offenen Rechnungen"], ["offene Rechnungen als Excel", "offene Rechnungen"], ["Wo kann ich den Plan drucken?", null], ["Wie mache ich ein PDF?", null], ["Wer arbeitet morgen?", null], ["als pdf", null],
])("%s", (s, soll) => expect(ohneDatei(s)).toBe(soll));
it("das Blatt trägt den Satz, jede Zeile, die Quelle und die Grenze ; es ist ein echtes PDF", async () => {
  const f = { art: "antwort", saetze: [{ text: "2 Personen wohnen dort.", kopf: true, quelleText: "Unterkünfte, gelesen 24.12.2026" }, { text: "Pension Linde: Max Muster", block: true }, { text: "Haus Rose: Erika Beispiel", block: true }, { text: "Ohne Betten nicht gezählt." }], gesten: [{ id: "x" }] };
  const b = antwortBlatt(f, "wer wohnt wo?", D); expect(b.titel).toBe("Wer wohnt wo"); expect(b.dateiname).toBe("Wily_Wer_wohnt_wo.pdf"); expect(b.bloecke[1].zeilen).toEqual([["Pension Linde", "Max Muster"], ["Haus Rose", "Erika Beispiel"]]); expect(b.bloecke).toHaveLength(3); expect(b.meta).toEqual([["Quelle", "Unterkünfte, gelesen 24.12.2026"]]);
  expect(new TextDecoder().decode((await pdfBytes(b)).slice(0, 4))).toBe("%PDF"); expect(mitDatei(f, { alsDatei: true }, "x").gesten.map((g) => g.id)).toEqual(["als-pdf", "x"]); expect(mitDatei(f, {}, "x")).toBe(f); expect(mitDatei({ ...f, art: "refus" }, { alsDatei: true }, "x").gesten).toHaveLength(1);
});

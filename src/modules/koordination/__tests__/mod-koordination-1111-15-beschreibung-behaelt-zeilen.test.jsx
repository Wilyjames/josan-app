// MOD-KOORDINATION 11.11.2026 · 15 — die Beschreibung einer Aufgabe / eines Ziels
// wird in einem mehrzeiligen Feld getippt; Formular und Tür quetschten sie mit
// `clean` in EINE Zeile (derselbe Fehler, den D3 am 29.09. am Bericht-Text behob).
import { createElement } from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { AufgabeZeile } from "../components/TeamleiterBereich.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "S. Erfunden", rolle: "teamleiter" });
});
const TEXT = "1. Werkstatt anrufen\n2. Termin   eintragen\n\n\n\nSchlüssel am Empfang  ";

describe("mod-koordination 15 — die Beschreibung behält ihre Zeilen", () => {
  it("Aufgabe: Zeilen bleiben, Leerraum je Zeile wird geputzt, höchstens eine Leerzeile", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "x (erfunden)", beschreibung: TEXT });
    expect(t.beschreibung).toBe("1. Werkstatt anrufen\n2. Termin eintragen\n\nSchlüssel am Empfang");
    const leer = await koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "y (erfunden)", beschreibung: "  \n " });
    expect(leer.beschreibung).toBe(null);
  });
  it("Ziel: dieselbe Regel", async () => {
    const z = await koordinationRepository.zielSpeichern({ titel: "Ziel (erfunden)", periode: "tag", datum: "2026-11-10", beschreibung: "a\nb" });
    expect(z.beschreibung).toBe("a\nb");
  });
  it("und der Schirm zeigt sie zeilenweise (Klasse td-detail-text = white-space:pre-wrap, schon im Haus)", () => {
    const html = renderToStaticMarkup(createElement(AufgabeZeile, { ko: {}, toast: () => {}, akteur: "teamleiter",
      t: { id: "t", titel: "x", status: "offen", quelle: "selbst", besitzerRolle: "lohn", beschreibung: "a\nb" } }));
    expect(html).toMatch(/class="kf-item-g td-detail-text">a\nb</);
  });
});

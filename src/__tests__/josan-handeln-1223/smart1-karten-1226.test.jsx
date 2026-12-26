// ZWILLING-SMART-1, 26.12.2026 — was MA-TELEFON, CSS-BUERO und COORD an den Karten gesehen haben. Alles erfunden.
import { it, expect, beforeAll, afterAll } from "vitest"; import React from "react"; import { renderToStaticMarkup } from "react-dom/server"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import AuftragKarte from "../../modules/assistent/components/AuftragKarte.jsx"; import { GLEICH_WAHL } from "../../modules/assistent/handelnBueroHilfe.js"; import { blattBauen } from "../../modules/assistent/voll1224/rechnen.js"; import { gliedern } from "../../lib/assistent/lesart.js";
beforeAll(() => _readFromFuerBank({ "josan:zwilling_eins_1223": "an" })); afterAll(() => _readFromFuerBank(null));
const b = (mehr = {}) => ({ titel: "In den Chat senden", fehlt: [], wartetAufJa: true, pruefungen: [], entwurf: { art: "buero", zeilen: [["Chat", "Ganzes Team"], ["Foto", GLEICH_WAHL]] }, buero: { id: "chat_datei", satz: "x" }, auftrag: { id: "g:chat_datei", titel: "In den Chat senden", schritte: [{ porte: "x", text: "Das Foto senden" }], vorschau: ["Das Foto senden"] }, ...mehr }), html = (p) => renderToStaticMarkup(<AuftragKarte onJa={() => {}} onNein={() => {}} {...p} />);
it("nach dem Ja nennt die Karte das Foto, das hinausging", () => {
  expect(html({ befehl: b() })).toContain(GLEICH_WAHL); const h = html({ befehl: b(), stand: "lauf", lauf: { ok: true, bericht: [{ text: "Das Foto senden", stand: "durch", ergebnis: { ok: true, zeilen: { Foto: "tor-3.jpg" } } }] } }); expect(h).toContain("tor-3.jpg"); expect(h).not.toContain(GLEICH_WAHL);
  expect(html({ befehl: b(), stand: "lauf", lauf: { ok: false, bericht: [{ text: "Das Foto senden", stand: "gescheitert", ergebnis: null }] } })).not.toContain(GLEICH_WAHL);
});
it("geht es nicht, gibt es kein « Nein » ; fehlt eine Angabe, bleibt es", () => {
  const halt = (text) => b({ blockiert: true, pruefungen: [{ art: "halt", stand: "verweigert", text }] });
  expect(html({ befehl: halt("Du bist in keiner Gruppe.") })).not.toContain("befehl.nein"); expect(html({ befehl: halt("Welche Gruppe?") })).toContain("befehl.nein"); expect(html({ befehl: b() })).toContain("befehl.nein");
});
it("ein Schreiben ist ein Blatt : das Datum oben, was fehlt darunter getrennt", () => {
  const g = gliedern(blattBauen("Schreiben für Max Muster, zum Kopieren", ["26.12.2026", "Guten Tag Max Muster,", "Mit freundlichen Grüßen"], ["In den Stammdaten fehlt: der Eintritt", "Wily hat nichts verschickt"]));
  expect(g.bloecke).toHaveLength(1); expect(g.bloecke[0].titel).toBe(""); expect(g.bloecke[0].saetze[0].text).toBe("26.12.2026\n\nGuten Tag Max Muster,\n\nMit freundlichen Grüßen"); expect(g.hinweise.map((x) => x.text)).toEqual(["In den Stammdaten fehlt: der Eintritt.", "Wily hat nichts verschickt."]);
});

// Z2, 25.12.2026 — der Grund auf der Karte ist der gesagte Grund, nie ein Rest des Befehls, nie das Gegenteil ; und das Umhängen geht in die gesagte Richtung.
import { it, expect } from "vitest"; import { geldSatz, ganzerGeldSatz } from "../../modules/assistent/voll1224/mundGeld1225.js"; import { WELT, JETZT } from "./_banc.js";
const s = (q) => (geldSatz(q, { welt: WELT, kontext: { drole: "chefin" }, jetzt: JETZT }) || {}).satz || "";
it.each([
  ["LN Musterstadt Gbf vom 22.12. nicht annehmen, Stunden fehlen", ": Stunden fehlen"], ["LN Musterstadt Gbf vom 22.12. ist unvollständig, zurückgeben", ": Unvollständig"], ["Vorschlag UE-1 ist nicht richtig", ": Nicht richtig"],
  ["Mach den LN Musterstadt Gbf vom 22.12. als erstes, Kunde wartet", ": Kunde wartet"], ["LN Musterstadt Gbf vom 22.12. vom Projekt abhängen, falsch zugeordnet", ": Falsch zugeordnet"], ["Entferne den Scan beim LN Musterstadt Gbf vom 22.12., falscher Tag", ": Falscher Tag"],
  ["Heb den Leistungszeitraum Testdorf BÜ auf, weil die Tage nicht stimmen", ": Weil die Tage nicht stimmen"], ["Den LN Musterstadt Gbf brauchen wir nicht mehr, ins Archiv damit", ": Nicht mehr gebraucht"], ["Nimm UE-1 von Musterstadt Gbf runter, falsche Baustelle", ": Falsche Baustelle"],
])("%s", (q, ende) => expect(s(q).endsWith(ende), s(q)).toBe(true));
it.each(["LN Musterstadt Gbf vom 22.12. hängt am falschen Projekt, lös ihn", "Keine Aufträge mehr von Kunde Eins annehmen", "Für Testdorf BÜ KW 51 bitte Leistung als erbracht setzen"])("ohne echten Grund steht keiner da : %s", (q) => expect(s(q)).not.toMatch(/: /));
it.each(["der LN Musterstadt Gbf vom 22.12. ist eigentlich von Testdorf BÜ", "der LN Musterstadt Gbf vom 22.12. gehört eigentlich zu Testdorf BÜ", "LN vom 22.12. ist nicht von Musterstadt Gbf, sondern von Testdorf BÜ", "LN Musterstadt Gbf vom 22.12. gehört nicht zu Musterstadt Gbf, sondern zu Testdorf BÜ"])("Richtung : %s", (q) => expect(s(q)).toMatch(/von Musterstadt Gbf vom 22\.12\.2026 auf Testdorf BÜ um/));
it.each(["Leg das Foto vom Gbf-Nachweis ab und stell ihn auf unterschrieben.", "Leg das Foto vom Nachweis Musterstadt Gbf ab und stell ihn auf unterschrieben"])("zwei Aufträge in einem Satz, beide stehen als Knopf da : %s", (q) => {
  const g = geldSatz(q, { welt: WELT, kontext: { drole: "chefin" }, jetzt: JETZT }); expect(g.id).toBe("zwei"); expect(g.f.chips.map((c) => c.text)).toEqual(["Foto ablegen", "Stand setzen"]);
});
it("ein ganzer neuer Auftrag wird nicht zum Grund der offenen Karte, ein Grund bleibt ein Grund", () => {
  for (const q of ["Da ist ein falscher Scan beim Leistungsnachweis, der muss weg", "Nimm den LN Testdorf BÜ an und leg ihn ins Archiv"]) expect(ganzerGeldSatz(q, { welt: WELT }), q).toBe(true);
  for (const q of ["Falscher Scan, der muss weg", "Stunden fehlen", "Falsche Datei", "Die Unterschrift vom Kunden fehlt noch", "Der Leistungsnachweis ist nicht lesbar"]) expect(ganzerGeldSatz(q, { welt: WELT }), q).toBe(false);
});

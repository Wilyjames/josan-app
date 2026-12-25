// Z2, 25.12.2026 — fehlt eine Angabe, stehen Knöpfe da : Grund, Woche, Auswahl. Und ein ganzer neuer Satz hängt nicht an der Frage davor.
import { describe, expect, it } from "vitest";
import { fehlArt, kandidaten, istAngabe } from "../../modules/assistent/fehltKnopf1225.js";
import { grundWahl, GRUND } from "../../modules/assistent/voll1224/grundWahl1225.js";
import { ganzerGeldSatz, geldSatz } from "../../modules/assistent/voll1224/mundGeld1225.js";
const karte = (h) => ({ titel: "Karte", blockiert: true, buero: { id: "ln_nein" }, entwurf: { zeilen: h.zeilen }, pruefungen: [{ art: "halt", text: h.halt }] });
describe("der fehlende Grund steht als Knopf da", () => {
  for (const [k, l] of Object.entries(GRUND)) it(k, () => {
    const h = grundWahl("Was stimmt daran nicht?", [["Rechnung", "UE-1"], ["Beispielhausen Bf", "17.12.2026, von Linus Tannreich"]], "Zum Beispiel: …", l); expect(fehlArt(h.halt)).toBe("liste");
    expect(kandidaten("liste", "Gib den Leistungsnachweis zurück", karte(h)).map(([t]) => t)).toEqual(l);
  });
});
it("ein ganzer Auftrag ist keine Angabe zur offenen Karte, eine kurze Antwort schon", () => {
  const x = { stand: "offen", befehl: karte(grundWahl("Was stimmt daran nicht?", [], "", GRUND.LN)) };
  for (const s of ["die Rechnung UE-1 ist bezahlt", "nachtrag n-002 ist genehmigt"]) { expect(ganzerGeldSatz(s), s).toBe(true); expect(istAngabe(s, x), s).toBe(false); }
  for (const s of ["Ohne Unterschrift", "die Unterschrift vom Kunden fehlt", "am 17.12."]) expect(istAngabe(s, x), s).toBe(true);
});
it("« Bahnhof Muster » und « Absperrung » sperren keinen Kunden", () => {
  const welt = { data: { weeks: [{ blocks: [{ titles: ["Bahnhof Muster"], days: [{ kunde: "Muster GmbH" }] }] }] } }; expect(geldSatz("schreib auf: absperrung kaputt am bahnhof muster", { welt, kontext: { drole: "qm" } })).toBeNull();
});

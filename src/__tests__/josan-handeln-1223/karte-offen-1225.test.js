// A6, 25.12.2026 — in der App gesehen : die Karte « Zeitkonto von Cleo » wartete auf einen Grund, und der nächste ganze Auftrag (die Pfändung von Joris) wurde dieser Grund.
import { expect, it } from "vitest"; import { istAngabe } from "../../modules/assistent/fehltKnopf1225.js"; import { mitRest } from "../../modules/assistent/restGesagt1225.js"; import { grundNach } from "../../modules/assistent/voll1224/grundNach1225.js"; import { eineBitte } from "../../modules/assistent/voll1224/lohnMehr1225.js"; import { notfallStufe } from "../../modules/assistent/notfall1225.js"; import { unfallGemeldet } from "../../modules/assistent/unterwegsUnfall.js";
const welt = { ma: { stamm: [] }, data: { weeks: [], stammdaten: { mitarbeiter: [{ name: "Joris Fernbach", maId: "a" }, { name: "Cleo Musterfeld", maId: "b" }] } } };
const x = (halt, zeilen, id = "azk-korrektur") => ({ stand: "offen", befehl: { titel: "Karte", blockiert: true, buero: { id }, entwurf: { zeilen }, pruefungen: [{ art: "halt", text: halt }] } });
const GRUND = x("Dafür braucht es einen Grund. Zum Beispiel: Nachtrag", [["Person", "Cleo Musterfeld"], ["Änderung", "+3 Stunden"]]);
it("ein ganzer neuer Auftrag wird nie der Grund auf der Karte einer anderen Person", () => {
  for (const s of ["du, für den Joris ist Post vom Amtsgericht Musterstadt gekommen, Pfändung, hundertzwanzig im Monat, trag die ein", "du, beim Joris am Montag stimmt die Arbeitszeit nicht, der hat von acht bis siebzehn Uhr gearbeitet, änder das", "du, schreib beim Joris zur Arbeitszeit von gestern dazu, dass er ne halbe Stunde länger war", "stell den Joris bitte morgen in Testdorf auf die Nachtschicht um"]) expect(istAngabe(s, GRUND, { welt }), s).toBe(false);
});
it("auch der nachgereichte Grund ist nie ein ganzer Auftrag", () => {
  const f = { ...GRUND, befehl: { ...GRUND.befehl, buero: { id: "klaerung-verwerfen", satz: "Verwirf die Klärung von Joris Fernbach" } } };
  expect(grundNach("du, die Klärung an den Joris, die ist zu früh raus, hol die nochmal zurück", { faden: [f], welt })).toBeNull(); expect(grundNach("war ein Fehlalarm", { faden: [f], welt })).toBe("Verwirf die Klärung von Joris Fernbach: war ein Fehlalarm");
});
it("eine Antwort bleibt eine Antwort", () => {
  for (const s of ["Nachtrag vom Oktober", "die Stunden wurden im Oktober vergessen", "weil Joris die Liste zu spät gebracht hat", "doppelt gezählt"]) expect(istAngabe(s, GRUND, { welt }), s).toBe(true);
  expect(istAngabe("nimm da bitte den Joris Fernbach dafür", x("Wer soll es machen? Zum Beispiel: Max", [["Tag", "24.12.2026"]], "ersatz"), { welt })).toBe(true);
});
it("« schreib das rein » ist kein Rest, « schick es dem Lager » schon", () => {
  const k = { entwurf: { zeilen: [["Person", "Cleo Musterfeld"]] }, titel: "Büro-Stunden eintragen" };
  for (const s of ["die Cleo war am Dienstag im Büro, von acht bis vier, schreib das rein", "die Arbeitszeit vom Joris am Dienstag passt, gib die frei", "die Cleo kriegt ihren Vorschuss, sag ja dazu"]) expect(mitRest(k, s), s).toBe(k);
});
it("ein Nachsatz ist keine zweite Bitte", () => { expect(eineBitte("der Joris kriegt keinen Vorschuss, lehn den ab, der hat noch einen laufen", "lohn")).toBe(true); expect(eineBitte("ich hab dem Joris den Lohn zu früh freigegeben, nimm die Freigabe zurück", "lohn")).toBe(true); expect(eineBitte("gib dem Joris den Lohn frei und schreib der Cleo eine Nachricht", "lohn")).toBe(false); });
it("ins Minus gerutscht ist kein Sturz ; ein Verletzter bleibt einer", () => {
  expect(notfallStufe("der Joris ist im November ins Minus gerutscht")).toBe(0); expect(unfallGemeldet("der Joris stand gestern im Vollstau wegen einem Unfall, mach einen Sonderfall draus")).toBeNull();
  for (const s of ["Joris ist im Gleis ausgerutscht und liegt am Boden", "Kollege verletzt, Stau wegen Unfall", "Joris ist im Stau verletzt worden, mach einen Sonderfall draus"]) expect(unfallGemeldet(s), s).not.toBeNull();
});

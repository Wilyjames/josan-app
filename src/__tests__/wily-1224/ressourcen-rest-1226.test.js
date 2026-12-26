// Z1 (26.12.2026) : die restlichen Sätze von Fuhrpark, Kraftstoff und Material — jede Zeile sagt, was der Mensch sieht : die richtige Karte, eine Rückfrage, oder zwei Karten.
import { it, describe, expect, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import * as L from "./_lies1225.js"; import { fordertAn } from "../../modules/assistent/voll1224/sachenFrage1226.js"; import { sachenTreu } from "../../modules/assistent/voll1224/sachenTreu1226.js";
beforeAll(async () => { const K = { ...L.KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); await L.laden(); L.firmaSetzen(); }, 60000);
const F = "fuhrpark", K = "kraftstoff", E = "einsatzleiter";
describe("die Karte trägt, was gesagt wurde", () => { it.each([
  // « statt dem X den Y » war umgekehrt
  [F, "Gib Arvid statt dem Kastenwagen 2 den Kombi 3", "fz_statt", "Gib Arvid Brachfeld statt dem Kastenwagen 2 den Kombi 3"],
  [F, "Gib Arvid den Kombi 3 statt dem Kastenwagen 2", "fz_statt", "Gib Arvid Brachfeld statt dem Kastenwagen 2 den Kombi 3"],
  [F, "Arvid fährt statt des Kastenwagens 2 den Kombi 3", "fz_statt", "Gib Arvid Brachfeld statt dem Kastenwagen 2 den Kombi 3"],
  ["chefin", "Gib Arvid statt vom Kastenwagen 2 den Kombi 3", "fz_statt", "Gib Arvid Brachfeld statt dem Kastenwagen 2 den Kombi 3"],
  [F, "enno kleinwagen 8 stat kombi 4", "fz_statt", "Gib Enno Sandmark statt dem Kombi 4 den Kleinwagen 8"],
  // Fahrzeug, Tag, Betrag
  [F, "Unfall Bus 5: Versicherung informieren", "vs_meldung", "Bereite die Meldung an die Versicherung für XX-UE 104 vor"],
  [F, "busgeld kombi 4 45 euro am 18.12", "fz_bussgeld", "Trag ein Bußgeld ein: Kombi 4, 45 Euro, am 18.12.2026"],
  [F, "Bußgeld für Kleinwagen 8 achtundzwanzig fünfzig", "fz_bussgeld", "28,50 Euro"], [F, "Knöllchen für Kombi 3, 28 Euro 50", "fz_bussgeld", "28,50 Euro"], [F, "Knöllchen für Kombi 3, 35 Euro", "fz_bussgeld", "35 Euro"],
  [K, "Darios Tankung vom 22. geht so durch zur Erstattung", "kb_entscheiden", "Gib den Beleg von Dario Beispiel vom 22.12.2026 frei"],
  [K, "Mach em Sverre sein Beleg wieder uf, do stimmt 's Datum net", "kb_wieder", "Öffne den Beleg von Sverre Morgental wieder: Datum falsch"],
  [K, "Mach dem Sverre seinen Beleg wieder auf, da stimmt der Betrag nicht", "kb_wieder", "Öffne den Beleg von Sverre Morgental wieder: Betrag falsch"],
  [K, "Woche 50 Begründung neue Baustelle", "kg_woche", "Begründe die Woche KW 50: Neue Baustelle"], [K, "Begründe die Woche KW 50: Umleitung wegen Sperrung", "kg_woche", "Umleitung wegen Sperrung"],
  [K, "Äh, Joris will tanken, ja, genehmigt.", "tank_entscheiden", "Gib die Tankanfrage von Joris Fernbach frei"],
  [K, "Was Linus da eingereicht hat vom Tanken, übernehmen wir nicht, das war eine Privatfahrt", "kb_entscheiden", "Lehn den Beleg von Linus Tannreich ab"],
  [F, "Kannst du für den Kleinwagen 8 die Reparatur anmelden, die muss noch wer genehmigen", "fz_repvor", "Leg die Reparatur von Kleinwagen 8 zur Freigabe vor"],
  ...[E, "chefin", "fahrgemeinschaft"].map((d) => [d, "Gib der Fahrt nach Modellingen den Bus 6", "fz_fahrt", "ein anderes Fahrzeug, den Bus 6"]),
  // bleibt, wie es war
  [F, "Bring den Kleinwagen 8 in die Werkstatt", "fz_werkstatt", "Bring den Kleinwagen 8 in die Werkstatt"], [F, "Kleinwagen 8 am 29.12. in die Werkstatt", "termin", "29.12.2026"], [E, "Cleo bekam zwei Helme", "ausgabe", "2 Helm für Cleo Musterfeld"],
])("%s · %s", (d, q, id, s) => { const r = L.lies(q, d); expect(r.ziel).toBe(`g:${id}`); expect(r.satz).toContain(s); }); });
describe("Wily fragt, statt zu raten", () => { it.each([
  [F, "Kleinwagen 8 nächste Woche in die Werkstatt", "An welchem Tag nächste Woche soll Kleinwagen 8 in die Werkstatt?", "Lege einen Werkstatt-Termin für Kleinwagen 8 am 28.12.2026 an"], [F, "Kombi 3 übernächste Woche in die Werkstatt, Ölwechsel", "An welchem Tag übernächste Woche", "am 04.01.2027 an: Ölwechsel"],
  [F, "Äh, beim Joris hab ich gestern in den Führerschein geguckt, trag das ein.", "Soll ich ihn als heute geprüft eintragen?", ""], [E, "Fordere vier Helme an", "Für welche Baustelle?", "Trag Bedarf ein: 4 Helm für Probeheim Strecke"], [E, "Mietklo Testdorf verlängern", "Bis wann bleibt Klo?", "Verlängere die Miete vom Mietmaterial Klo bis"],
  [E, "Arvid hat's jetzt, erledigt", "Was hat Arvid Brachfeld jetzt?", "Schließ die Meldung zum Material von Arvid Brachfeld: doch bekommen"],
])("%s · %s", (d, q, frage, knopf) => { const r = L.lies(q, d); expect(r.ziel).toBe("unterwegs"); expect(r.text).toContain(frage); expect((r.knoepfe || []).join(" | ")).toContain(knopf); }); });
describe("zwei Aufträge in einem Satz : zwei Karten", () => { const zwei = (q, d) => L.lies(q, d).text.split(" ‖ ").map((t) => L.lies(t, d)); it.each([
  [K, "KW 49 ins Archiv, und KW 50 gleich hinterher", ["rr_archiv", "KW 49"], ["rr_archiv", "KW 50"]], [K, "Brunos Tankkarte sperren, und die vom Kleinwagen 7 gleich dazu", ["kb_karte", "Bruno Probst-Probe"], ["kb_karte", "Kleinwagen 7"]], [K, "Verwirf den Beleg von Sverre vom 22.12. und auch den vom 23.12.", ["rr_beleg_weg", "22.12.2026"], ["rr_beleg_weg", "23.12.2026"]],
  [K, "Sverres Beleg auf Testdorf, den von Bruno auf Musterstadt", ["tankbeleg-setzen", "Sverre Morgental auf Testdorf"], ["tankbeleg-setzen", "Bruno Probst-Probe auf Musterstadt"]], [K, "Bruno hat heute 62 getankt und gestern auch schon 20", ["ke_eigen", "62 Euro, heute"], ["ke_eigen", "20 Euro, am 23.12.2026"]],
  [F, "Sperr den Kombi 4 und gib Cleo dafür den Kleinwagen 8.", ["fz_sperren", "Kombi 4"], ["fahrzeug", "Cleo Musterfeld den Kleinwagen 8"]], [F, "Bußgeld Bus 6 über 20 Euro erfassen, und beim Kombi 3 auch eins mit 15", ["fz_bussgeld", "20 Euro für Bus 6"], ["fz_bussgeld", "15 Euro für Kombi 3"]], [F, "Kombi 4 ist repariert, und der Kleinwagen 7 auch", ["fz_ganz", "Kombi 4"], ["fz_ganz", "Kleinwagen 7"]],
  [F, "Trag den TÜV vom Kombi 4 bis 28.02.2029 ein und häng den Kilometerstand 90500 an", ["fz_tuev", "28.02.2029"], ["ke_km", "90500"]], [E, "Neu anlegen: Plane, 12 Stück, und Spanngummi, 100 Stück", ["mm_neu", "Plane, 12"], ["mm_neu", "Spanngummi, 100"]],
])("%s · %s", (d, q, a, b) => { const l = zwei(q, d); expect(l.map((r) => r.ziel)).toEqual([`g:${a[0]}`, `g:${b[0]}`]); expect(l[0].satz).toContain(a[1]); expect(l[1].satz).toContain(b[1]); });
  it("TÜV und Erinnerung : der Tag ist ausgerechnet", () => expect(L.lies("Trag den TÜV vom Bus 5 bis 16.04.2028 ein und erinnere mich vier Wochen vorher.", F).text).toContain("Erinnere mich am 19.03.2028 an: TÜV Bus 5"));
  it("heute und nächste Woche : das zweite Auto steht nicht schon heute in der Werkstatt", () => { const [a, b] = zwei("Kastenwagen 2 ab in die Werkstatt, und nächste Woche auch den Kleinwagen 8", F); expect(a.satz).toBe("Bring den Kastenwagen 2 in die Werkstatt"); expect(b.text).toContain("An welchem Tag nächste Woche soll Kleinwagen 8"); }); });
describe("ein Satz, eine Karte : hier wird nichts geteilt", () => { it.each([[K, "Gib den Beleg von Elif und Bruno frei"], [E, "Lege den Bedarf für Probeheim an: 12 Lampen und 3 Helme bis 08.01."], [F, "Sperr den Kombi 4, die Bremse ist kaputt und quietscht"], [F, "Trag den TÜV vom Bus 5 bis 16.04.2028 ein"]])("%s · %s", (d, q) => expect(L.lies(q, d).ziel).not.toBe("zwei")); });
describe("sachenTreu : nie ein Wert weniger, nie eine andere Karte", () => { const o = () => ({ welt: L.weltJetzt(), jetzt: L.jetzt }), t = (satz, neu, karte = () => "fz_bussgeld") => sachenTreu("roh", satz, o(), { lesen: () => ({ satz: neu }), karte });
  it("der vollere Satz gilt", () => expect(t("Trag ein Bußgeld ein: Kombi 4", "Trag ein Bußgeld ein: Kombi 4, 45 Euro")).toContain("45 Euro"));
  it("ein leererer nicht", () => expect(t("Trag ein Bußgeld ein: Kombi 4, 45 Euro", "Trag ein Bußgeld ein: Kombi 4")).toContain("45 Euro"));
  it("ein anderer Betrag nicht", () => expect(t("Trag ein Bußgeld ein: Kombi 4, 45 Euro", "Trag ein Bußgeld ein: Kombi 4, 46 Euro, am 18.12.2026")).not.toContain("46"));
  it("eine andere Karte nicht", () => expect(t("A Kombi 4", "B Kombi 4, 45 Euro", (s) => (s[0] === "A" ? "fz_bussgeld" : "fz_schaden"))).toBe("A Kombi 4")); });
describe("etwas anfordern, das nicht in der Materialliste steht : Bedarf, keine Erinnerung an niemanden", () => { const f = (q, drole = E) => fordertAn(q, { welt: L.weltJetzt(), kontext: { drole } });
  it.each([[E, "Fordere sechs Klappspaten an"], ["material", "Fordere sechs Klappspaten an"], ["chefin", "Bitte fordere 6 neue Klappspaten an"]])("%s · %s", (d, q) => { const r = L.lies(q, d); expect(r.ziel).toBe("unterwegs"); expect(r.text).toContain("Für welche Baustelle?"); expect(r.knoepfe).toContain("Lege den Bedarf für Probeheim Strecke an: 6 Klappspaten"); });
  it("mit Baustelle : gleich der Bedarf", () => expect(f("Fordere sechs Klappspaten für Probeheim an").satz).toBe("Lege den Bedarf für Probeheim Strecke an: 6 Klappspaten"));
  it("eine unbekannte Baustelle wird nicht geraten", () => expect(f("Fordere sechs Klappspaten für Nirgendwo an")).toBeNull());
  it.each(["Fordere zwei Belege an", "Fordere eine Unterschrift an", "Fordere drei Helfer an", "Fordere eine Vertretung an", "Fordere 50 Euro an", "Fordere das Protokoll von Elif an"])("nicht : %s", (q) => expect(f(q)).toBeNull());
  it("wer kein Material führt, bekommt das nicht", () => expect(f("Fordere sechs Klappspaten an", "lohn")).toBeNull()); });

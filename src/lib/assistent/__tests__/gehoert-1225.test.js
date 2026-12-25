// Z0, 25.12.2026 : ce que le micro a mal entendu redevient la phrase voulue, et une phrase propre ou en dialecte ne bouge pas.
import { describe, it, expect } from "vitest";
import { gehoertRichten } from "../gehoert1225.js";

const GUT = [
  ["Am morgen arbeite", "wer morgen arbeitet"], ["wer ist eute kran", "wer ist heute krank"], ["wie viel tank belege fehle", "wie viel Tankbelege fehlen"], ["wieviel tanke belege felen noch", "wieviel Tankbelege fehlen noch"],
  ["uhr laub von alba genehmigen", "Urlaub von alba genehmigen"], ["isch will ur laub von vier bis acht januar", "ich will Urlaub vom 4. januar bis 8. januar"], ["welche rechnen sind hoffen", "welche Rechnungen sind offen"], ["welsche rechnen ist hoffen", "welche Rechnungen sind offen"],
  ["wer macht nacht schickt heute", "wer macht Nachtschicht heute"], ["am hat keine schickt nächste woche", "wer hat keine Schicht nächste woche"], ["am eute krank", "wer heute krank"], ["wär arbeit am montag", "wer arbeitet am montag"], ["er ist frei am samstag", "wer ist frei am samstag"], ["wohl schläft dario", "wo schläft dario"],
  ["um satz letzte monat wie fiel", "Umsatz letzten monat wie viel"], ["wie och sind die kosten im november", "wie hoch sind die kosten im november"], ["welsche leistung nach weis fehle noch", "welche Leistungsnachweise fehlen noch"], ["wer ist sicherung auf sischt in übungs tal", "wer ist Sicherungsaufsicht in übungs tal"],
  ["gib kleine wagen sieben an cleo", "gib Kleinwagen 7 an cleo"], ["wer fährt kasten wagen ein", "wer fährt Kastenwagen 1"], ["bestell zwanzig and lampen", "bestell zwanzig Handlampen"], ["wer at keine g fünf und zwanzig", "wer hat keine G25"], ["gib pit vor schuss zwei undert euro", "gib pit Vorschuss 200 euro"], ["isch bin kran eute", "ich bin krank heute"], ["will urlaub von acht februar bis neunzehn februar zu familie", "will urlaub vom 8. februar bis 19. februar zu familie"], ["schuhe größe swei und vierzig", "schuhe größe 42"], ["was kostet tanken diese monat", "was kostet tanken diesen monat"],
];
/** Rien n'est prouvé : la phrase reste au caractère près. */
const BLEIBT = [
  "Wer arbeitet morgen?", "Am Montag arbeitet Alba in Musterstadt", "am wochenende frei?", "Am Morgen arbeite ich immer in Musterstadt", "Der Kran in Musterstadt ist frei", "Bestell einen Kran für Montag", "ist der kran krank geschrieben", "Wer schickt mir den Plan?", "schick Linus den Plan", "Ich komme um 8, wir hoffen das passt",
  "wann isch dr joris wieder gsund gschrieba", "adress vom piet, der isch doch umzoga", "oi handlampe isch he, schreib se ab", "wo isch denn der übungs-bagger grad", "ich hab getankt, 60 euro", "kunde eins hat schon bezahlt für unser arbeit?", "sverre fragt nach arbeit", "wohl kaum", "Kannst du das rechnen?", "ein Bus für fünf Leute",
  "mach rechnung für kunde drei, november, alle ln wo fertig", "umsatz kunde drei november", "what time do i start at", "who do i work with", "am nevoie de avans", "yarın çalışıyor muyum", "mach bei der übung zwei mal hundert stunden mehr rein", "wieviel geld bekommt piet pro stunde mehr als ich", "",
];
describe("gehoertRichten", () => {
  it.each(GUT)("%s → %s", (von, zu) => expect(gehoertRichten(von)).toBe(zu));
  it.each(BLEIBT)("bleibt : %s", (s) => expect(gehoertRichten(s)).toBe(s));
  it("« er » bleibt « er », wenn das Gespräch schon eine Person hat", () => expect(gehoertRichten("er ist frei am samstag", { bezug: true })).toBe("er ist frei am samstag"));
  it("der Text einer Nachricht wird nie geändert", () => { expect(gehoertRichten("schreib arvid: isch komme eute")).toBe("schreib arvid: isch komme eute"); expect(gehoertRichten("sag alba eute „uhr laub ist ok“")).toBe("sag alba heute „uhr laub ist ok“"); });
  it("zweimal gelesen ist einmal gelesen", () => { for (const [v] of GUT) { const a = gehoertRichten(v); expect(gehoertRichten(a)).toBe(a); } });
});

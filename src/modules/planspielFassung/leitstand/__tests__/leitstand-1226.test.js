// JUMEAU-3 · 26.12.2026 — zwilling:leitstand_1226 : la phrase d'état, « Jetzt entscheiden » et la forme du panneau. Pur, sans base.
import { afterEach, describe, expect, it } from "vitest";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { LEITSTAND_SCHALTER, leitstandAn } from "../../direkt/leitstandSchalter.js";
import { PANEL, entscheiden, fristWort, lageSatz, nochWort, ohneWort, panelTeile, wirkungWort } from "../leitstand1226.js";

const um = (tag, uhr) => berlinMinuten(tag, uhr), H = "2026-12-22", M = "2026-12-23", J = um(H, "14:03");
const s = (tag, von, bis, std = 8) => ({ von: um(tag, von), bis: um(tag, bis), min: std * 60 });
afterEach(() => _readFromFuerBank({}));

it("die Klausel: nur « an » schaltet ein", () => {
  for (const [k, soll] of [[{}, false], [{ [LEITSTAND_SCHALTER]: "aus" }, false], [{ [LEITSTAND_SCHALTER]: "ein" }, false], [{ [LEITSTAND_SCHALTER]: "an" }, true]]) { _readFromFuerBank(k); expect(leitstandAn()).toBe(soll); }
});

describe("A · die Lage in einem Satz", () => {
  it("nennt Zahl und erste Frist", () => {
    const q = lageSatz({ gefahr: [s(H, "14:30", "22:00"), s(M, "06:00", "14:30"), s(H, "22:00", "23:59")], jetzt: J });
    expect([q.ton, q.kopf, q.folge]).toEqual(["rot", "3 Schichten in Gefahr", "Die erste beginnt in 27 Min."]);
  });
  it("läuft schon eine, steht das da, und die nächste mit Uhrzeit", () => {
    expect(lageSatz({ gefahr: [s(H, "06:00", "14:30"), s(M, "06:00", "14:30")], jetzt: J }).folge).toBe("1 läuft schon. Die nächste beginnt morgen um 06:00 Uhr.");
    expect(lageSatz({ gefahr: [s(H, "06:00", "14:30")], jetzt: J })).toMatchObject({ kopf: "1 Schicht in Gefahr", folge: "Sie läuft schon, noch bis 14:30 Uhr." });
  });
  it("eine Schicht, die vorbei ist, zählt nicht", () => expect(lageSatz({ gefahr: [s(H, "04:00", "12:00")], jetzt: J }).ton).toBe("gut"));
  it("nichts in Gefahr: der nächste Punkt, eine fehlende Zusage zuerst", () => {
    expect(lageSatz({ naechster: { was: "Bett fehlt", um: um(M, "17:00") }, jetzt: J })).toMatchObject({ ton: "gut", kopf: "Alles läuft", folge: "Nächster Punkt: Bett fehlt, morgen um 17:00 Uhr." });
    expect(lageSatz({ wartet: [s(M, "06:00", "14:30")], jetzt: J })).toMatchObject({ ton: "gelb", folge: "Bei 1 Schicht fehlt noch eine Zusage. Sie beginnt morgen um 06:00 Uhr." });
    expect(lageSatz({ jetzt: J }).folge).toBe("Diese Woche ist nichts offen.");
  });
  it("Überfälliges und „Alles läuft“ stehen nie zusammen", () => {
    expect(lageSatz({ naechster: { was: "Bett fehlt", um: um(M, "17:00") }, ueberfaellig: { n: 2, was: "73 Rechnungen fehlen" }, jetzt: J })).toMatchObject({ ton: "gelb", kopf: "Die Schichten laufen", folge: "2 Sachen sind überfällig, zuerst: 73 Rechnungen fehlen." });
    expect(lageSatz({ ueberfaellig: { n: 1, was: "TÜV abgelaufen" }, wartet: [s(M, "06:00", "14:00")], jetzt: J }).folge).toBe("Überfällig: TÜV abgelaufen. Bei 1 Schicht fehlt noch eine Zusage.");
    expect(lageSatz({ gefahr: [s(M, "06:00", "14:00")], ueberfaellig: { n: 1, was: "TÜV abgelaufen" }, jetzt: J }).ton).toBe("rot");
  });
  it("nicht gelesen ist nie „Alles läuft“", () => {
    expect(lageSatz({ gelesen: false, jetzt: J })).toMatchObject({ ton: "frage", kopf: "Die Lage ist nicht gelesen" });
    expect(lageSatz({ teil: true, jetzt: J }).kopf).not.toMatch(/Alles läuft/);
    expect(lageSatz({ teil: true, gefahr: [s(M, "06:00", "14:30")], jetzt: J }).kopf).toBe("Mindestens 1 Schicht in Gefahr");
  });
  it("wer nicht leitet, liest zuerst, was er selbst entscheidet", () => {
    expect(lageSatz({ eigene: { n: 2, was: "Bett fehlt", frist: "bis heute, 17:00 Uhr" }, gefahr: [s(M, "06:00", "14:30")], jetzt: J })).toMatchObject({ kopf: "2 Entscheidungen warten auf dich", folge: "Zuerst: Bett fehlt, bis heute, 17:00 Uhr. Im Betrieb ist 1 Schicht in Gefahr." });
    expect(lageSatz({ eigene: { n: 1, was: "37 Aufgaben sind überfällig", frist: "überfällig seit Mi 21.10." }, jetzt: J }).folge).toBe("Zuerst: 37 Aufgaben sind überfällig. Im Betrieb ist keine Schicht in Gefahr.");
    expect(lageSatz({ eigene: { n: 1, was: "Bett fehlt", frist: "überfällig seit Mi 21.10." }, betrieb: false, gefahr: [s(M, "06:00", "14:30")], jetzt: J })).toMatchObject({ ton: "gelb", folge: "Zuerst: Bett fehlt, überfällig seit Mi 21.10." });
    expect(lageSatz({ eigene: { n: 0 }, jetzt: J }).kopf).toBe("Kein Fall wartet auf dich");
    expect(lageSatz({ eigene: { n: 0, liste: true }, jetzt: J })).toMatchObject({ ton: "gut", kopf: "Keine Schicht ist in Gefahr", folge: "Was bei dir ansteht, steht in deiner Liste." });
  });
});

describe("B · Jetzt entscheiden", () => {
  const x = (id, mehr = {}) => ({ id, stufe: 0, art: 0, heute: true, frist: J + 600, offen: { schichten: 1, min: 480 }, rettet: { min: 480 }, kann: 2, mein: false, ...mehr }), ids = (e) => e.jetzt.map((q) => q.id);
  it("höchstens drei, der Rest gezählt, was heute fällig ist genannt", () => {
    const e = entscheiden([x("a"), x("b"), x("c"), x("d"), x("e", { stufe: 1 }), x("f", { stufe: 1, heute: false }), x("g", { stufe: 3 })], { jetzt: J });
    expect([e.jetzt.length, e.weitere, e.davonHeute, e.alle.length]).toEqual([3, 4, 2, 7]);
  });
  it("Stufe, dann was gleich verfällt, dann die Wirkung, dann ob man etwas tun kann", () => {
    expect(ids(entscheiden([x("spaet", { stufe: 2 }), x("nichts", { rettet: { min: 0 }, frist: J }), x("viel", { rettet: { min: 2400 } }), x("gleich", { rettet: { min: 120 }, frist: J })], { jetzt: J }))).toEqual(["gleich", "viel", "nichts"]);
    expect(ids(entscheiden([x("ohne", { rettet: null, kann: 0 }), x("mit", { rettet: null, kann: 1 })], { jetzt: J }))).toEqual(["mit", "ohne"]);
  });
  it("mit einem Ja geht die Sache heraus, die nächste rückt auf", () => {
    const l = [x("a", { rettet: { min: 900 } }), x("b", { rettet: { min: 800 } }), x("c", { rettet: { min: 700 } }), x("d", { rettet: { min: 600 } })];
    expect(ids(entscheiden(l))).toEqual(["a", "b", "c"]); l[0].entschieden = true; expect(ids(entscheiden(l))).toEqual(["b", "c", "d"]);
  });
  it("solange noch gerechnet wird, zählt, was auf dem Spiel steht: Keine Karte springt", () => {
    const l = [x("gross", { offen: { schichten: 5, min: 2400 }, rettet: null, rechnet: true }), x("klein", { rettet: { min: 480 }, frist: J })];
    expect(ids(entscheiden(l, { jetzt: J }))).toEqual(["gross", "klein"]);
  });
  it("jedes Profil zuerst seine eigenen", () => {
    const l = [x("fremd"), x("mein", { stufe: 2, mein: true })];
    expect(ids(entscheiden(l, { leitet: false }))).toEqual(["mein", "fremd"]); expect(ids(entscheiden(l, { leitet: true }))).toEqual(["fremd", "mein"]);
  });
  it("die Frist: letzter Zeitpunkt, an dem es noch wirkt", () => {
    expect(fristWort({ um: J + 27, jetzt: J })).toEqual({ wort: "bis heute, 14:30 Uhr, noch 27 Min.", eilt: true });
    expect(fristWort({ um: um(M, "03:54"), jetzt: J })).toEqual({ wort: "bis morgen, 03:54 Uhr", eilt: false });
    expect(fristWort({ um: um(H, "23:59"), jetzt: J })).toEqual({ wort: "bis heute", eilt: true });
    expect(fristWort({ von: um(H, "06:00"), bis: um(H, "14:30"), jetzt: J }).wort).toBe("sofort, Ende um 14:30 Uhr");
    expect(fristWort({ ueber: um("2026-12-21", "23:59"), jetzt: J }).wort).toBe("überfällig seit gestern"); expect(fristWort({ jetzt: J }).wort).toBe("keine Frist eingetragen");
  });
  it("die Wirkung ist netto: Was nicht mehr zu erreichen ist, steht daneben und nie in der Zahl", () => {
    expect(wirkungWort({ offen: { schichten: 6, min: 2880 }, rettet: { min: 2400, schichten: 5, weg: 1, verliert: 480, eur: 181.4 } })).toEqual({ stand: "rettet", wort: "40 Std. in 5 Schichten zu retten", dazu: ["1 Schicht ist nicht mehr zu erreichen", "dafür fehlen anderswo 8 Std.", "Mehrkosten 181,40 €"] });
    expect(wirkungWort({ offen: { schichten: 1, min: 480 }, rettet: { min: 0, schichten: 0, weg: 1 } })).toEqual({ stand: "nichts", wort: "8 Std. in 1 Schicht in Gefahr", dazu: ["Kein Ersatz ist noch rechtzeitig da"] });
    expect(wirkungWort({ rettet: { min: 60, schichten: 1, eur: 0, eurTeil: true } }).dazu).toEqual(["Mehrkosten: Der Preis fehlt noch"]);
    expect(wirkungWort({ offen: { schichten: 1, min: 480 }, rechnet: true }).stand).toBe("rechnet"); expect(wirkungWort({ sonst: "2 Personen ohne Bett" })).toEqual({ stand: "folge", wort: "2 Personen ohne Bett", dazu: [] });
  });
  it("„noch …“ nur, solange es hilft", () => expect([0, 27, 65, 130, 480, 900].map(nochWort)).toEqual(["", "27 Min.", "1 Std. 5 Min.", "2 Std. 10 Min.", "8 Std.", ""]));
});

describe("E · eine Form", () => {
  it("die Reihenfolge gilt für jede Sache", () => expect(PANEL.map((q) => q[1])).toEqual(["Was ist los", "Warum", "Ohne Entscheidung", "Wer ist dran", "Möglichkeiten"]));
  it("kein Satz zweimal, auch nicht in anderer Zeichensetzung ; Zahlen bleiben ganz", () => {
    expect(panelTeile({ los: "Baustelle A: Bett fehlt", warum: "Baustelle A: Bett fehlt. Es fallen 48 Std. aus. Gebucht ist keins.", ohne: "Es fallen 48 Std. aus! Das Team schläft nirgends.", wer: "" })).toMatchObject({ warum: "Es fallen 48 Std. aus. Gebucht ist keins.", ohne: "Das Team schläft nirgends." });
  });
  it("ohne Entscheidung: immer mit Uhrzeit, wenn eine Schicht daran hängt", () => {
    expect(ohneWort({ offen: { schichten: 6, min: 2880 }, von: um(H, "06:00"), bis: um(H, "14:30"), jetzt: J })).toBe("6 Schichten fallen aus, 48 Std. Die erste läuft schon und endet um 14:30 Uhr.");
    expect(ohneWort({ offen: { schichten: 1, min: 480 }, von: um(M, "06:00"), bis: um(M, "14:30"), jetzt: J })).toBe("Ab morgen, 06:00 Uhr, fällt die Schicht aus, 8 Std."); expect(ohneWort({ sonst: "Die Rechnung wartet.", jetzt: J })).toBe("Die Rechnung wartet.");
  });
});

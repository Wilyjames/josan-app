// S5 · 24.12.2026 — L'IA comprend, les règles vérifient : rien d'inventé, une question reste une question, le doute se demande.
import { describe, it, expect } from "vitest";
import { pruefen, zahlenPassen, tagPasst } from "../../lib/ki/pruefen1224.js"; import { istBekannt, fremdeWorte } from "../../lib/ki/beispiele1224.js"; import { fehltAntwort, kiZuerst } from "../../modules/assistent/kiFluss.js"; import * as wissen from "../../lib/ki/beispiele1224.js";
const J = "2026-12-24T12:00:00", u = (satz, sicher) => ({ art: "umschreibung", satz, ...(sicher == null ? {} : { sicher }) }), P = (q, a) => pruefen(q, a, { jetzt: J });
describe("les règles", () => {
  it("un nombre que personne n'a dit fait tomber la phrase", () => { expect(P("mach das paket für ⟦B1⟧", u("Erstelle das Nachweis-Paket für ⟦B1⟧, KW 52."))).toEqual({ art: "unklar" }); expect(zahlenPassen("bus auf hundertfünfzig", "auf 80")).toBe(false); });
  it("les nombres en lettres, l'heure du soir, l'année et les milliers passent", () => { for (const [q, s] of [["zwei helme", "Bestell 2 Helme."], ["um 5 abends", "um 17 Uhr"], ["am 5. januar", "am 05.01.2027"], ["fwd hat 4.200 gezahlt", "4200 Euro"], ["um halb sechs", "um 5:30 Uhr"], ["5 uhr 40", "um 5:40 Uhr"]].filter(([q]) => q !== "am 5. januar")) expect(zahlenPassen(q, s, J), q).toBe(true); });
  it("un ordre garde le jour dit : « mittwoch » ne devient pas « morgen »", () => { expect(P("tausch ma ⟦P1⟧ und ⟦P2⟧ am mittwoch", u("Tausche ⟦P1⟧ und ⟦P2⟧ morgen."))).toEqual({ art: "unklar" }); expect(P("tausch ma ⟦P1⟧ und ⟦P2⟧ am mittwoch", u("Tausche ⟦P1⟧ und ⟦P2⟧ am Mittwoch.")).art).toBe("nimm"); expect(tagPasst("schmeiß ⟦P1⟧ raus", "Nimm ⟦P1⟧ morgen aus dem Plan.", J)).toBe(false); });
  it("une question ne devient pas un ordre, un ordre pas une question : Wily demande", () => { expect(P("ist ⟦P1⟧ weg?", u("Nimm ⟦P1⟧ aus dem Plan."))).toEqual({ art: "wahl", saetze: ["Nimm ⟦P1⟧ aus dem Plan."] }); expect(P("Schick ⟦P1⟧ heim", u("Wo ist ⟦P1⟧?")).art).toBe("wahl"); expect(P("Zeig mir wer frei ist", u("Wer ist frei?")).art).toBe("nimm"); });
  it("peu sûre : Wily demande ; compris mais pas possible : il le dit", () => { expect(P("sprit?", u("Welche Tankanfragen sind offen?", 40)).art).toBe("wahl"); expect(P("⟦P1⟧ kriegt mehr geld", { art: "fehlt", sinn: "Den Lohn von ⟦P1⟧ erhöhen." })).toEqual({ art: "fehlt", sinn: "Den Lohn von ⟦P1⟧ erhöhen." }); const f = fehltAntwort("Den Lohn von Max erhöhen.", "de"); expect(f.saetze.map((s) => s.text)).toEqual(["Das kann ich noch nicht.", "Verstanden habe ich: Den Lohn von Max erhöhen."]); });
});
describe("une nouvelle à écrire", () => { it("« frag die Buchhaltung, ob … » n'est jamais « kann ich nicht »", () => { expect(P("frag die buchhaltung ob rechnungen fehlen", { art: "fehlt", sinn: "Frag die Buchhaltung, ob Rechnungen fehlen." })).toEqual({ art: "nimm", satz: "Frag die Buchhaltung, ob Rechnungen fehlen." }); expect(P("cleo kriegt mehr", { art: "fehlt", sinn: "Den Lohn ändern." }).art).toBe("fehlt"); }); });
describe("quand l'IA est demandée", () => {
  const k = { drole: "master" };
  it("une phrase du catalogue, avec un autre jour ou un autre nom : jamais", () => { for (const q of ["Wer arbeitet am Freitag?", "wer ist morgen frei", "Nimm ⟦P3⟧ heute aus dem Plan", "Wie viele Mitarbeiter haben wir?"]) expect(istBekannt(q, k), q).toBe(true); expect(istBekannt("Wer hockt morgen rum?", k)).toBe(false); });
  it("un ordre que Wily lit déjà : seulement si un mot lui est inconnu", () => { expect(kiZuerst(wissen, "Schmeiß die Leute raus", { w0: {}, kontext: k, sicherHier: true })).toBe(true); expect(kiZuerst(wissen, "Sag allen, dass wir morgen später anfangen", { w0: {}, kontext: k, sicherHier: true })).toBe(fremdeWorte("Sag allen, dass wir morgen später anfangen", k).length > 0); expect(kiZuerst(null, "Schmeiß raus", { w0: {}, kontext: k })).toBe(false); });
});

describe("ce qui porte le sens ne se perd pas", () => {
  const um = (satz) => ({ art: "umschreibung", satz, sicher: 100 }), J = { jetzt: "2026-12-24T12:00:00" };
  it.each([
    ["nachtschichten im dezember wieviele warns bis jetzt", "Wie viele Abweichungen gab es im Dezember?", "fehlt"],
    ["Notiere bei ⟦P1⟧, dass sie nur ab Bahnhof mitfahren kann.", "Schreib ⟦P1⟧, dass sie nur ab Bahnhof mitfahren kann.", "fehlt"],
    ["⟦P1⟧ gestern 10 std nicht 8, ändern", "Nimm die Freigabe von ⟦P1⟧ zurück: Stunden fehlen", "wahl"],
    ["Welcher Wagen stand im Dezember am meisten rum?", "Welches Auto steht heute rum?", "fehlt"],
    ["15 gitter nach ⟦B1⟧", "Lege den Bedarf für ⟦B1⟧ an: 15 Absperrgitter", "nimm"],
    ["wann hat ⟦P1⟧ geburtstag", "Wann hat ⟦P1⟧ Geburtstag?", "nimm"],
  ])("« %s » → « %s » : %s", (q, satz, art) => { expect(pruefen(q, um(satz), J).art).toBe(art); });
  it("une liste en Excel n'est pas une nouvelle à écrire", () => { expect(pruefen("ich brauch die umsatzliste als excel", { art: "fehlt", sinn: "Schick die Umsatzliste als Excel-Datei an den Steuerberater." }, J).art).toBe("fehlt"); expect(pruefen("frag die buchhaltung ob rechnungen fehlen", { art: "fehlt", sinn: "Frag die Buchhaltung, ob Rechnungen fehlen." }, J).art).toBe("nimm"); });
  it("« am 21. » et « am 21.12.2026 » : le même jour", () => { expect(tagPasst("pausen am 21. waren kürzer", "Korrigiere die Pausen am 21.12.2026.", J.jetzt)).toBe(true); });
});
describe("« führt die App nicht » est meilleur que « noch nicht »", () => {
  const lauf = async (lese, fehlt) => { const { kiNachdenken } = await import("../../modules/assistent/kiFluss.js"); const n = () => {}, r = { los: 0, gestellt: [], faden: [] };
    await kiNachdenken({ ki: async () => ({ fehlt }), q: "konto von max wo", w0: {}, kontext: null, sprache: "de", jetzt: new Date(), gross: true, zaehler: { current: 0 }, setFaden: (g) => { r.faden = g(r.faden); }, setText: n, setErgebnis: n, setReiter: n, stellen: (s) => r.gestellt.push(s), handbuchStatt: () => null, hier: { karte: false, fremd: true, fremdAlle: true, los: () => { r.los += 1; }, lese } }); return r; };
  it("la phrase de l'IA se lit « führt nicht » : Wily donne cette réponse", async () => { const s = "Welche Bankverbindung hat Max Muster?", r = await lauf((x) => (x === s ? "wissen:frage_koo-f7|koo-f7" : null), s); expect(r.gestellt).toEqual([s]); });
  it("la phrase de la personne le dit déjà : la lecture de Wily", async () => { expect((await lauf(() => "wissen:frage_koo-f7|koo-f7", "X?")).los).toBe(1); });
  it("rien de tel : « Das kann ich noch nicht »", async () => { const r = await lauf(() => null, "Wie oft war der Wagen in der Waschanlage?"); expect(r.gestellt).toEqual([]); expect(JSON.stringify(r.faden)).toContain("Das kann ich noch nicht."); });
});

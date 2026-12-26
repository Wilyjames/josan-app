// Z0 26.12.2026 (Auftrag von COORD) : der sehr sichere Leser spricht vor der Regel (Schlüssel josan:wily_leser_vorn_1226). Alle Namen und Orte erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { gefaehrlich, mager, magerWeg, spricht, taglos, verfehlt, vorrang, VORRANG } from "../../modules/assistent/vorrang1226.js"; import { lies, laden, firmaSetzen, KARTE } from "../wily-1224/_lies1225.js";
const L = (id, sicher, art = "auftrag", mehr = {}) => ({ id, sicher, art, ruf: `⇢${id} x`, satz: id, passt: "ja", ...mehr });
describe("vorrang", () => {
  it("spricht erst ab der Schwelle, und nur gegen eine Lesart der Regel", () => {
    expect(vorrang(L("plan-f5", 0.91, "frage"), "plan-f1")).toEqual({ satz: "⇢plan-f5 x" }); expect(vorrang(L("plan-f5", 0.7, "frage"), "plan-f1")).toEqual({ satz: "⇢plan-f5 x" }); expect(vorrang(L("plan-f5", 0.69, "frage"), "plan-f1")).toBeNull(); expect(vorrang(L("g:fz_notiz", 0.89), "plan-f1")).toBeNull(); expect(vorrang(L("g:fz_notiz", 0.9), "plan-f1")).toEqual({ satz: "⇢g:fz_notiz x" });
    for (const h of [null, "offen"]) expect(vorrang(L("plan-f5", 0.99, "frage"), h)).toBeNull(); expect(vorrang(L("plan-f5", 0.99, "frage", { passt: "knopf" }), "plan-f1")).toBeNull(); expect(VORRANG.ab).toBe(0.9);
  });
  it("eine Frage spricht ab 0,70 mit Abstand zur zweiten Lesart, eine Karte erst ab 0,90", () => {
    expect([spricht("plan-f5", 0.7, 0.2), spricht("plan-f5", 0.7, 0.19), spricht("plan-f5", 0.69, 0.5), spricht("plan-f5", 0.9, 0)]).toEqual([true, false, false, true]);
    for (const id of ["g:fz_notiz", "ma_kollege", "st:person", "auftrag"]) expect([spricht(id, 0.89, 0.8), spricht(id, 0.9, 0.8)], id).toEqual([false, true]);
  });
  it("zwei verschiedene Karten : der Mensch wählt", () => expect(vorrang(L("g:fg_dazu", 0.99), "g:fg_wagen", { karteDa: true, regel: L("g:fg_wagen", 0.05) })).toEqual({ auswahl: ["⇢g:fg_dazu x", "⇢g:fg_wagen x"] }));
  it("eine gefährliche Karte öffnet nie gegen die Regel, eine Frage öffnet keine Karte", () => {
    expect(vorrang(L("g:konto_sperren", 1), "plan-f1")).toEqual({ auswahl: ["⇢g:konto_sperren x"] }); expect(vorrang(L("g:uk_problem", 1), "unt-f8", { fragt: true })).toBeNull(); expect(vorrang(L("g:uk_problem", 1), "auftrag")).toBeNull();
    for (const id of ["g:person_entfernen", "g:po_storno", "g:krank_eintragen", "g:vorschuss-ja", "g:konto_rolle", "g:datev-datei", "ma_unfall", "ma_krank", "ma_absage", "ma_vorschuss"]) expect(gefaehrlich(id), id).toBe(true);
    for (const id of ["g:fz_notiz", "g:uk_problem", "ma_kollege", "plan-f1"]) expect(gefaehrlich(id), id).toBe(false); expect([taglos("ma-f7"), taglos("ma-f1")]).toEqual([true, false]);
  });
});
it("« Montag zum Gbf » setzt ein, versetzt nicht ; ein Zimmer, das es nicht gibt, ist kein Schaden", () => {
  for (const s of ["Enno Montag zum Gbf", "Kira am Dienstag nach Modellingen"]) expect(verfehlt("g:pl_versetze", s, true), s).toBe(true); for (const s of ["Enno Montag vom Gbf zum Hbf", "Schieb Enno Montag zum Gbf", "Enno Montag doch zum Gbf"]) expect(verfehlt("g:pl_versetze", s, true), s).toBe(false); expect(verfehlt("g:pl_versetze", "Enno Montag zum Gbf", false)).toBe(false);
  expect(verfehlt("g:motiv_eintragen", "Wetter Dienstag Testdorf")).toBe(true); expect(verfehlt("g:motiv_eintragen", "schlechtwetter am dienstag in testdorf")).toBe(false); expect(verfehlt("plan-f8", "sag mir jeden tag wer urlab hat")).toBe(true); expect(verfehlt("plan-f8", "sag mir wer jeden tag da ist")).toBe(false); expect(verfehlt("ln-f11", "Wie vui LN san fia de Woch vom 7. Dezember nausganga?")).toBe(true); expect(verfehlt("ln-f11", "zeig alle LN vom Dezember")).toBe(false);
  expect(verfehlt("ma_unterkunft", "hotel sagt keine buchung")).toBe(true); expect(verfehlt("ma_unterkunft", "im hotel geht die heizung nicht")).toBe(false);
});
describe.each([["aus", false], ["an", true]])("die ganze Antwort, Schlüssel %s", (_, an) => {
  const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an", ...(an ? { "josan:wily_leser_vorn_1226": "an" } : {}) }; beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
  it("Kündigungen seit Oktober", () => { const r = lies("Hat bei uns seit Oktober jemand von sich aus gekündigt?", "chefin"); if (an) expect(r.ziel).toBe("pers-f21"); else expect(r.ziel).not.toBe("pers-f21"); });
  it("« aus der Fahrt » trägt niemanden ein : die Karte nimmt heraus", () => expect(lies("schmeiß den linus aus der fahrt morgen, der kommt mitm rad", "fahrgemeinschaft").ziel).toBe("g:fg_weg"));
  it("die zwei Sätze von COORD", () => { expect(lies("Enno Montag zum Gbf", "einsatzleiter").ziel).not.toBe("g:pl_versetze"); expect(lies("hotel sagt keine buchung", "mitarbeiter").ziel).not.toBe("g:ma_unterkunft"); });
  it("App der Mitarbeiter : ein Kollege, die Unterkunft, ein Unfall", () => { if (!an) return; expect(lies("kannste dem bruno schreiben der zaun in modellingen steht offen", "mitarbeiter").ziel).toBe("g:ma_kollege"); expect(lies("wo schlof i denn heit Nacht", "mitarbeiter").ziel).toBe("ma-f7"); expect(lies("Mir ist was passiert beim Arbeiten", "mitarbeiter").knoepfe).toEqual([expect.stringMatching(/^⇢g:ma_unfall/u)]); });
});
it("eine Antwort ohne Inhalt nimmt der Regel nie das Wort", () => {
  const a = (kopf) => ({ antwort: { kopf } }); for (const k of ["Manches führt die App nicht, zum Beispiel Bankverbindungen oder Pfändungen.", "Nur für Elif Übungsberg kann ich das nicht sagen. Für alle: Es gibt 15 Rollen."]) expect(mager(a(k)), k).toBe(true);
  for (const k of ["Deine Kündigungsfrist führt die App nicht.", "Nur für Montag ist jemand frei.", ""]) expect(mager(a(k)), k).toBe(false); expect(mager(null)).toBe(false); expect(magerWeg({ tuer: "ja" }, "plan-f1").tuer).toBe("ja"); expect(magerWeg({ tuer: "mager" }, null).tuer).toBe("ja");
  const K = { ...KARTE, "josan:wily_leser_vorn_1226": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); expect([magerWeg({ tuer: "mager" }, "plan-f1").tuer, magerWeg({ tuer: "mager" }, "offen").tuer]).toEqual([null, "ja"]); schalterLeserSetzen(null); _readFromFuerBank({});
});
describe("in der gebauten App gesehen, Schlüssel an", () => {
  const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an", "josan:wily_leser_vorn_1226": "an" }; beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
  it.each([["Wie hoch darf ein Vorschuss bei uns höchstens sein?", "mitarbeiter"], ["ab wieviel uhr zählt nacht", "mitarbeiter"], ["welche rechte hat die elif im moment", "master"]])("%s", (s, d) => { const r = lies(s, d); expect(`${r.ziel} ${r.text} ${r.voll || ""}`).not.toMatch(/Manches führt|kann ich das nicht sagen/u); });
  it("die Kündigungsfrist bleibt beantwortet", () => { const r = lies("was passiert eigentlich wenn i kündig, wie lang muss i dann no kemma", "mitarbeiter"); expect(`${r.text} ${r.voll || ""}`).toMatch(/Kündigungsfrist führt die App nicht/u); });
});
it("App der Mitarbeiter : die Lesart trifft die Bitte nicht", () => {
  for (const [id, s] of [["ma-f5", "wieviel plus stunden kann ich abfeiern bevor die weg sind"], ["ma-f5", "Bis wann muss ich meine Überstunden nehmen, sonst verfallen die?"], ["ma-f28", "meld mi für den ersthelferkurs im märz o"], ["g:ma_daten", "mei krankenkass hot gwechselt"], ["ma_daten", "meine bank hat sich geändert"]]) expect(verfehlt(id, s), s).toBe(true);
  for (const [id, s] of [["ma-f5", "wie viele überstunden hab ich"], ["ma-f28", "wann ist meine nächste schulung"], ["ma-f28", "bin ich für märz zum kurs angemeldet"], ["ma_daten", "ich hab ne neue handynummer"], ["ma_daten", "ich bin umgezogen"]]) expect(verfehlt(id, s), s).toBe(false);
});

// A1 26.12.2026 : eine Aufgabe weitergeben, mit Ja und Rückweg. Erfundene Namen.
import { beforeEach, describe, expect, it, vi } from "vitest";
const MEM = vi.hoisted(() => ({ todos: [], ruf: [] }));
vi.mock("../../modules/koordination/repository.js", () => ({ koordinationRepository: { uebersicht: async () => ({ todos: MEM.todos }), todoSpeichern: async (a) => { MEM.ruf.push(a); MEM.todos = MEM.todos.map((t) => (t.id === a.id ? { ...t, ...a, besitzerName: a.besitzerName || null } : t)); return MEM.todos.find((t) => t.id === a.id); } } }));
const { weiterSatz, WEITER_FORM, AUFGABEWEITER_GESTEN, aufgabeWeiterTueren } = await import("../../modules/assistent/voll1224/aufgabeWeiter1226.js"), jetzt = new Date("2026-12-26T08:00:00Z");
const lesen = (satz, drole = "verwaltung") => AUFGABEWEITER_GESTEN[0].lesen({ satz, jetzt, kontext: { drole }, welt: { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] } } }, lesen: { todos: async () => MEM.todos, kollegen: async () => [{ name: "Eva Probe", drole: "lohn", kontoId: "k1" }, { name: "Ada Test", drole: "verwaltung", kontoId: "k2" }] } });
beforeEach(() => { MEM.ruf = []; MEM.todos = [{ id: "t1", titel: "Vertrag prüfen", besitzerRolle: "verwaltung", besitzerName: "Ada Test", besitzerId: "k2", quelle: "zugewiesen", zugewiesenVon: "chefin", status: "in_arbeit", deadline: "2026-12-30" }, { id: "t2", titel: "Schlüssel zählen", besitzerRolle: "verwaltung", quelle: "selbst", status: "offen", deadline: null }, { id: "t3", titel: "Alte Sache", besitzerRolle: "verwaltung", status: "erledigt" }]; });
describe("der freie Satz", () => {
  it.each([["häng die Aufgabe Vertrag prüfen um auf Eva", "Übertrag die Aufgabe Vertrag prüfen an Eva"], ["gib die aufgabe Vertrag prüfen an die Verwaltung weiter", "Übertrag die Aufgabe Vertrag prüfen an Verwaltung"], ["leite die Aufgabe mit dem Schlüssel an Eva Probe weiter", "Übertrag die Aufgabe Schlüssel an Eva Probe"]])("%s", (q, z) => { expect(weiterSatz(q)).toBe(z); expect(WEITER_FORM.test(z)).toBe(true); });
  it.each(["Gib der Verwaltung eine Aufgabe: Vertrag prüfen", "Verschieb die Aufgabe Vertrag prüfen auf Freitag", "schieb die Aufgabe Vertrag prüfen auf morgen", "Gib die Aufgabe an Eva: Vertrag prüfen", "kann ich die Aufgabe Vertrag prüfen an Eva geben?"])("nicht : %s", (q) => expect(weiterSatz(q)).toBe(null));
});
describe("die Karte", () => {
  it("an eine Person, Ja, dann zurück", async () => {
    const r = await lesen("Übertrag die Aufgabe Vertrag prüfen an Eva"), t = aufgabeWeiterTueren(); expect(r.halt).toBeUndefined(); expect(r.zeilen).toContainEqual(["Aufgabe", "Vertrag prüfen"]); expect(MEM.ruf).toEqual([]);
    expect((await t.aufgabeWeiter1226(r.schritt.args)).ok).toBe(true); expect(MEM.todos[0]).toMatchObject({ besitzerRolle: "lohn", besitzerId: "k1", besitzerName: "Eva Probe", zugewiesenVon: "chefin", status: "zugewiesen" });
    expect((await t.aufgabeWeiter1226Zurueck(r.schritt.args)).ok).toBe(true); expect(MEM.todos[0]).toMatchObject({ besitzerRolle: "verwaltung", besitzerId: "k2", besitzerName: "Ada Test", status: "in_arbeit" });
  });
  it("an eine Abteilung", async () => { const r = await lesen("Übertrag die Aufgabe Vertrag prüfen an Material"); expect(r.schritt.args.neu).toEqual({ besitzerRolle: "material", besitzerId: null, besitzerName: "" }); });
  it("wer nicht im Büro ist, hat keine Liste ; unbekannt : Rückfrage ; schon dort ; erledigt", async () => {
    for (const [q, w] of [["Vertrag prüfen an Max Muster", "keine Aufgabenliste"], ["Vertrag prüfen an Zora", "Wen meinst du"], ["Vertrag prüfen an Ada", "schon dort"], ["Alte Sache an Eva", "Aufgabe"]]) { const r = await lesen(`Übertrag die Aufgabe ${q}`); expect(r.halt, q).toContain(w); expect(r.schritt).toBeUndefined(); }
  });
  it("inzwischen geändert, oder kein Recht : nichts", async () => {
    const r = await lesen("Übertrag die Aufgabe Vertrag prüfen an Eva"), t = aufgabeWeiterTueren(); MEM.todos[0].besitzerName = "Jemand Anderes"; expect((await t.aufgabeWeiter1226(r.schritt.args)).ok).toBeFalsy(); expect((await t.aufgabeWeiter1226({ ...r.schritt.args, profil: "qm" })).ok).toBeFalsy(); expect(MEM.ruf).toEqual([]);
  });
});

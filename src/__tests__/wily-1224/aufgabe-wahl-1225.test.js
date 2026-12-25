// A5, 25.12.2026 : was fehlt, steht als Knopf da ; und die Antwort des Mitarbeiters gehört zur offenen Karte. Erfundene Titel.
import { expect, it, vi } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const K = { "josan:zwilling_eins_1223": "an" }; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" })); schalterLeserSetzen(() => K);
const { aufgabeWahl, aufgabeTag, maAngabe, eigeneMeldung } = await import("../../modules/assistent/voll1224/aufgabeWahl1225.js"), { istWert } = await import("../../modules/assistent/fehltKnopf1225.js"), { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js"), JETZT = new Date("2026-12-25T09:00:00Z");
const TODOS = [{ id: "t1", titel: "Vertrag prüfen", besitzerRolle: "einsatzleiter", status: "offen", deadline: "2026-12-28T11:00:00Z" }, { id: "t2", titel: "Posten finden", besitzerRolle: "einsatzleiter", zugewiesenVon: "chefin", status: "offen" }], welt = { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } };
const lies = async (s, T = TODOS) => { schalterLeserSetzen(() => K); const o = { welt, kontext: { drole: "einsatzleiter" }, jetzt: JETZT }, b = bueroBefehl(s, o); return bueroLesen(b, { ...o, lesen: { todos: async () => T } }); };
it("welche Aufgabe, dann welcher Tag", async () => {
  const a = await lies("Verschieb eine Aufgabe"); expect(a.antwort.vorschlaege).toEqual([{ text: "Vertrag prüfen", frage: "Verschieb die Aufgabe „Vertrag prüfen“" }]);
  const t = await lies(a.antwort.vorschlaege[0].frage); expect(t.antwort.saetze[0].text).toBe("Auf welchen Tag?"); expect(t.antwort.vorschlaege.map((x) => x.frage.slice(-10))).toEqual(["29.12.2026", "30.12.2026", "31.12.2026", "01.01.2027"]);
  const z = await lies(t.antwort.vorschlaege[0].frage); expect(z.blockiert).toBeFalsy(); expect(z.entwurf.zeilen).toContainEqual(["Neu", "29.12.2026"]);
});
it("ablehnen : nur was jemand gegeben hat, dann der Grund", async () => { const a = await lies("Lehn eine Aufgabe ab"); expect(a.antwort.vorschlaege).toEqual([{ text: "Posten finden", frage: "Lehn die Aufgabe „Posten finden“ ab" }]); const g = await lies(a.antwort.vorschlaege[0].frage); expect(g.pruefungen.map((p) => p.text).join(" ")).toContain("Es fehlt der Grund"); });
it("die Frist hat jemand anderes gesetzt : Wily sagt es", async () => expect((await lies("Verschieb eine Aufgabe", [TODOS[1]])).antwort.saetze[0].text).toContain("keine Aufgabe, deren Frist du selbst setzt"));
it("ohne Aufgabe kein leerer Knopf", () => { expect(aufgabeWahl([], "ablehnen")).toBe(null); expect(aufgabeTag("X", null, JETZT).vorschlaege).toHaveLength(4); });
it("der Mitarbeiter : tauschen, und was genau fehlt", () => {
  expect(maAngabe("ich möchte tauschen", null).satz).toBe("Ich möchte meine Schicht tauschen"); expect(maAngabe("ich will tauschen mit bruno", null).satz).toBe("Ich möchte meine Schicht tauschen mit bruno"); expect(maAngabe("ich möchte das Zimmer tauschen", null)).toBe(null);
  const x = { stand: "offen", befehl: { titel: "Problem melden", entwurf: { zeilen: [["Problem", "Material fehlt"]] } } }; expect(maAngabe("zwei lampen", x)).toEqual({ satz: "Problem auf der Baustelle: Material fehlt, zwei lampen", statt: x });
  expect([eigeneMeldung("material fehlt", { befehl: { titel: "Schicht tauschen" } }), eigeneMeldung("material fehlt", x), eigeneMeldung("bruno", null)]).toEqual([true, false, false]); expect([istWert("material fehlt"), istWert("Bruno Probst")]).toEqual([false, true]);
  for (const q of ["ja", "nein", "wann komme ich heim", "das auto ist kaputt", "ich bin krank"]) expect(maAngabe(q, x), q).toBe(null); expect(maAngabe("zwei lampen", { ...x, stand: "nein" })).toBe(null);
});

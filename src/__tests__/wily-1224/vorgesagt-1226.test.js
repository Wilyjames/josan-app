// A1 26.12.2026 : was Wily selbst vorsagt (« Sag es zum Beispiel so : … »), öffnet nachgesprochen genau diese Karte. Freie Sätze zu heiklen Karten fragen weiter nach (COORD 26.12). Erfundene Namen.
import { afterAll, beforeAll, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, fragenFirmaSetzen, KARTE } from "./_lies1225.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" };
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); fragenFirmaSetzen(); await laden(); }, 120000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });
it.each([["Die Rückgabe durch Elif Übungsberg war falsch: Falsch gebucht", "g:mk_rueck"], ["Berichtige die Buchung von 14 Leitbake auf 4: Vertippt", "g:mk_menge"]])("%s", (q, ziel) => { const r = lies(q, "material"); expect(r.art).toBe("karte"); expect(r.ziel).toBe(ziel); });
it("Handy geklaut : der Zugang wird gesperrt, ohne die Frage nach einem Vorfall ; ein Umsatz ist kein Preis", () => {
  const r = lies("schmeiß den joris überall raus, handy geklaut", "master"); expect([r.art, r.ziel]).toEqual(["karte", "g:konto_sperren"]);
  for (const q of ["top drei baustellen nach umsatz ditte quartal", "top drei baustellen nach umsatz dieses quartal"]) { const u = lies(q, "statistiker"); expect([u.art, u.ziel]).toEqual(["antwort", "wi-f35"]); }
});

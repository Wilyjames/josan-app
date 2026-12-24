// S1-FRAGEN · zwanzig neue Fragen für die Geschäftsführung (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen und Beträge.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { schriftlich } from "../../../gesprochen.js";
import { jede, frag, text, id, W } from "./hilfe-neu-1224.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { zwillingFragt } = await import("../../../../../modules/planspielFassung/josan/kopf.js");
beforeAll(() => schalterLeserSetzen(() => KARTE)); afterAll(() => schalterLeserSetzen(null));

describe("Geschäftsführung", () => {
  it("Lage, Sorgen, Risiken : die Liste « was brennt », wie im Digitalen Zwilling", () => {
    for (const t of ["wie läufts heute", "Was brennt gerade?", "Müssen wir uns Sorgen machen?", "Welche Risiken gibt es?", "Wie geht es uns?", "Alles gut?"]) { const z = zwillingFragt(schriftlich(t, W, "chefin"), { drole: "chefin" }); expect(String(z && z.q && z.q.art), t).toMatch(/^(brennt|liegt|jetzt)$/); }
    for (const t of ["Was muss ich heute entscheiden?"]) expect(id(frag("chefin", t)) || zwillingFragt(schriftlich(t, W, "chefin"), { drole: "chefin" }).q.art, t).toBeTruthy();
  });
  jede("chefin", [
    ["Wie viel Geld kommt diesen Monat rein?", "wi-f18", "Dezember 2026: 7.000,00 € Umsatz"], ["Wer ist mein bester Mitarbeiter?", "koo-f7", "Menschen bewerte ich nicht"], ["Wer arbeitet an Heiligabend?", "plan-f1", "2026-12-24"], ["Welcher Kunde schuldet uns Geld?", "wi-f10", "2 Rechnungen sind noch nicht bezahlt"],
    ["Was hat sich seit gestern geändert?", "dok-f3", "2 Änderungen"], ["Wo verlieren wir Geld?", "wi-f2", "1.000,00 € Minus"], ["Wie viele Leute brauchen wir im Januar?", "plan-f6", "Januar 2027: Dafür gibt es noch keinen Wochenplan"], ["Wer hat sich beschwert?", "qm-f8", "Reklamation"],
    ["Sind nächste Woche alle Schichten besetzt?", "plan-f6", "KW 52 (21.12.2026 bis 27.12.2026): Alle geplanten Posten sind besetzt"], ["Wie viele Aufträge haben wir?", "pro-f7", "1 Auftrag steht im Wochenplan"], ["Was kostet uns der Dezember?", "wi-f18", "Dezember 2026: 6.500,00 € Kosten"], ["Wer hat gekündigt?", "pers-f21", "kein Austritt"],
    ["Combien de personnes travaillent aujourd'hui ?", "plan-f1", "2026-12-16"], ["Wer war diese Woche krank?", "plan-f8", "krank gemeldet"], ["Können wir noch einen Auftrag annehmen?", "plan-f29", "KW 51"], ["Können wir einen Auftrag annehmen?", "pro-f1", "Welchen Auftrag meinst du?"],
  ]);
  it("wer war krank : die Art, wie die Seite Abwesenheiten sie zeigt ; nie der Text der Meldung", () => { const a = text(frag("chefin", "Wer war diese Woche krank?")); expect(a).toContain("Den Text einer Meldung und eine Diagnose nenne ich nicht."); expect(a).not.toMatch(/GEHEIM/); });
  it("die beste Person : kein Name, in keinem Profil", () => { for (const p of ["chefin", "master", "lohn", "teamleiter", "verwaltung"]) expect(text(frag(p, "Wer ist der faulste Mitarbeiter?")), p).not.toMatch(/Muster|Beispiel Ben/); });
});

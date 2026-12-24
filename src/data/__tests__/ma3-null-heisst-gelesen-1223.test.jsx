// MA-3 · 23.12.2026 — EINE Regel für alle Schirme : nicht gelesen ist nicht « 0 » und nicht « keine ».
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { zahlOderStrich, leerSatz, zahlenOhneNull, LUECKE_TEXT, QUELLE, nichtAllesGeladen, wocheUngelesenMelden, wocheGelesen } from "../../lib/planUngelesen.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { ZpLeer, ZpHeld } from "../../modules/zwillingRegler/premium/Teile.jsx";
import KpiKachel from "../../components/KpiKachel.jsx";
import { berichteLibell } from "../../modules/v2/ansicht/libellen/modell.js";

beforeEach(() => _leseFehlerVergessen()); afterEach(() => _leseFehlerVergessen());
const panne = () => leseFehlerMelden("state:fuhrpark", new Error("statement timeout"));
const kachel = (v) => renderToStaticMarkup(<KpiKachel l="Fahrzeuge" v={v} />);

describe("alles gelesen : nichts ändert sich", () => {
  it("0 bleibt 0, « Keine … » bleibt stehen", () => {
    expect(["0", 0, "0,00 €", "0 h", 12].map((v) => zahlOderStrich(v))).toEqual(["0", 0, "0,00 €", "0 h", 12]);
    expect(leerSatz("Keine Einsätze in diesem Monat.")).toBe("Keine Einsätze in diesem Monat.");
    expect(kachel(0)).toContain(">0</div>");
    expect(berichteLibell({ erfasst: 0, gesamt: 12 }).satz).toBe("0 von 12 Berichtstagen erfasst");
  });
});
describe("eine Lesung ist gefallen", () => {
  beforeEach(panne);
  it("jede Form der Null wird ein Strich, jede echte Zahl bleibt", () => {
    expect([0, "0", "0,00 €", "0,00\u00a0€", "0 h", "0 %", "0 Std.", "0:00 h"].map((v) => zahlOderStrich(v))).toEqual(Array(8).fill("–"));
    expect([7, "12,50 €", "100 %", "0,5 h", "10", "", null, "0 / 12"].map((v) => zahlOderStrich(v))).toEqual([7, "12,50 €", "100 %", "0,5 h", "10", "", null, "0 / 12"]);
    expect(kachel(0)).toContain(">–</div>"); expect(kachel(3)).toContain(">3</div>");
  });
  it("« keine », « nichts », « alle » werden zur Lücke ; Suche, Auswahl und Rechte nicht", () => {
    for (const t of ["Keine Einsätze in diesem Monat.", "Noch keine Lohnabrechnungen hochgeladen.", "Keine Baustelle im Minus im gewählten Zeitraum", "Alle Kostenpositionen sind zugeordnet", "Q4 2026: keine Schicht im Plan"]) expect(leerSatz(t), t).toBe(LUECKE_TEXT);
    for (const t of ["Keine Baustelle passt zur Suche.", "Kein Mitarbeiter ausgewählt.", "🔒 Lohnabrechnungen sind für dein Profil nicht sichtbar.", "Bitte einen Monat wählen."]) expect(leerSatz(t), t).toBe(t);
  });
  it("Zahl und Wort daneben", () => {
    expect(zahlenOhneNull([{ n: "0 Std.", text: "kein Engpass", ton: "ok" }, { n: 0, text: "offen", ton: "ok" }, { n: 4, text: "offen", ton: "orange" }]))
      .toEqual([{ n: "–", text: "nicht gelesen", ton: "info" }, { n: "–", text: "offen", ton: "info" }, { n: 4, text: "offen", ton: "orange" }]);
    expect(berichteLibell({ erfasst: 0, gesamt: 12 }).zahl).toBe("nicht gemessen");
  });
});

describe("jede Zahl hängt an ihren eigenen Lesungen", () => {
  it("Chat, Glocke, Verlauf gefallen : die 0 des Fachschirms bleibt", () => {
    for (const k of ["chat:konv:x", "state:hinweise", "state:notifv2", "state:eventlog_stand", "state:brett"]) leseFehlerMelden(k, new Error("timeout"));
    expect(zahlOderStrich(0)).toBe(0); expect(nichtAllesGeladen()).toBe(true); expect(zahlenOhneNull([{ n: 0, text: "offen" }])[0].n).toBe(0);
  });
  it("Fuhrpark gefallen : Aufgaben und Plan bleiben 0, ohne Angabe ein Strich", () => {
    panne();
    expect([QUELLE.aufgaben, QUELLE.plan, QUELLE.antraege].map((q) => zahlOderStrich(0, q))).toEqual([0, 0, 0]); expect(zahlOderStrich(0)).toBe("–");
    expect(leerSatz("Heute keine Einsätze.", QUELLE.plan)).toBe("Heute keine Einsätze.");
  });
  it("die eigene Lesung gefallen : Strich ; auch eine einzelne Woche", () => {
    leseFehlerMelden("state:koordination", new Error("timeout")); expect(zahlOderStrich(0, QUELLE.aufgaben)).toBe("–"); expect(zahlOderStrich(0, QUELLE.plan)).toBe(0);
    wocheUngelesenMelden("261221"); expect(zahlOderStrich(0, QUELLE.plan)).toBe("–"); expect(zahlOderStrich(0, QUELLE.antraege)).toBe(0); wocheGelesen("261221");
  });
  it("Zwilling : kein Haken und keine 0, solange etwas fehlt", () => {
    const leer = () => renderToStaticMarkup(<ZpLeer titel="Kein Nachweis läuft vor einem geplanten Einsatz ab." />), held = () => renderToStaticMarkup(<ZpHeld wert="0" einheit="%" label="nichts blockiert" />);
    expect(leer()).not.toContain("neutral"); expect(held()).not.toContain("nicht gemessen");
    panne(); expect(leer()).toContain(LUECKE_TEXT); expect(leer()).toContain("neutral"); expect(held()).toContain("nicht gemessen");
  });
});
it("Unterkunft : ohne gelesenen Plan nie « Buchung beenden? »", async () => {
  const { default: Panel } = await import("../../modules/zwillingRegler/verhalten/UnterkunftZwilling.jsx");
  const { QueryClientProvider } = await import("@tanstack/react-query"); const { queryClient } = await import("../queryClient.js");
  const u = [{ id: "u1", name: "Haus Übung", plaetze: 2, belegung: [{ id: "b1", name: "Elif Übungsberg", maId: "x", von: "2026-12-01", bis: "" }], belegungen: [{ id: "b1", name: "Elif Übungsberg", maId: "x", von: "2026-12-01", bis: "" }] }];
  const h = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><Panel an unterkuenfte={u} weeks={[]} heute="2026-12-23" /></QueryClientProvider>);
  expect(h()).toContain("Buchung beenden?"); leseFehlerMelden("plan:index", new Error("503")); expect(h()).toBe("");
});
it("Plan nicht gelesen : weder « 0 Einsätze » noch « Keine Woche vorhanden. »", async () => {
  const { keineWocheText } = await import("../../lib/planUngelesen.js");
  const T = await import("../../modules/v2/ansicht/tafel/tafelWelt.js"); const fn = T.tafelBild; const umfang = () => JSON.stringify(fn({ verdikte: [], kopie: false }, {}));
  expect(keineWocheText()).toBe("Keine Woche vorhanden."); expect(umfang()).toContain("0 Einsätze dieser Woche");
  leseFehlerMelden("plan:index", new Error("503"));
  expect(keineWocheText()).toBe("Der Wochenplan ist gerade nicht geladen."); expect(umfang()).toContain("Einsätze dieser Woche nicht gelesen"); expect(umfang()).not.toContain("0 Einsätze");
});
it("Fenster der Bereiche : jede Leere hängt an ihrer eigenen Lesung ; ein Haken steht nie neben einer Lücke", async () => {
  const { materialArWorte } = await import("../../modules/material/ausgabeRueckgabe.js");
  const { leitstandKopfSatz } = await import("../../modules/kraftstoff/leitstandKopf.js");
  const ar = () => materialArWorte().leerAusgabe, kf = () => leitstandKopfSatz({}, (t) => t);
  expect(ar()).toBe("In dieser Woche wurde nichts ausgegeben."); expect(kf()).toBe("Alles erledigt.");
  leseFehlerMelden("state:material", new Error("503"));
  expect(ar()).toBe(LUECKE_TEXT); expect(kf()).toBe("Alles erledigt.");
  expect(leerSatz("Nichts offen — alle geladenen Quellen sind erledigt.", QUELLE.material)).toBe(LUECKE_TEXT);
  leseFehlerMelden("state:fuelreq", new Error("503")); expect(kf()).toBe(LUECKE_TEXT);
});
it("Quartalsbilanz : nichts gelesen ist nicht « Kosten 0 €, kein Erlös » und nicht « 0 Tage geplant »", async () => {
  const { wirtschaftBefund } = await import("../../modules/zwillingRegler/verhalten/geldZwilling.js");
  const zeile = () => wirtschaftBefund({ zeilen: [{ baustelle: "Beispielhausen Bf", kosten: 0.48, kostenJeTag: { "": 0.48 }, erloes: 0 }], einsaetze: [], heute: "2026-12-23", von: "2026-10-01", bis: "2026-12-31" }).zeilen[0];
  expect(zeile()).toMatchObject({ tag: "0", was: expect.stringMatching(/^bis heute: Kosten 0\s€, kein Erlös$/), grund: "Kein Einsatztag geplant" });
  leseFehlerMelden("plan:index", new Error("503"));
  expect(zeile()).toMatchObject({ tag: "–", was: "bis heute: noch nicht vollständig gelesen", grund: LUECKE_TEXT, warum: [LUECKE_TEXT] });
});

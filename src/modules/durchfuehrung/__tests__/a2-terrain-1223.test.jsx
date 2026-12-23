// A2-TERRAIN · 23.12.2026 — ce que la Durchführung, la Zeiterfassung et la QM-Übersicht disent : seulement ce qui est vrai.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const DF = { wert: null };
vi.mock("../hooks.js", () => ({ useDurchfuehrung: () => DF.wert }));
vi.mock("../components/PraesenzKontrolle.jsx", () => ({ default: () => null }));
import DurchfuehrungBoard from "../components/DurchfuehrungBoard.jsx";
import QmUebersicht from "../../audit/components/QmUebersicht.jsx";
import { bilanz, DURCH_KEY } from "../logic.js"; import { nochOhneLohn, abwesendeNamen, MASSE_ABWESEND_SCHALTER } from "../bestaetigenPruefung.js";
import { leseFehlerMelden, leseFehlerFrei } from "../../../lib/leseFehler.js";
import { zeilenAus, zaehler, gruppieren } from "../../zeitbefund/zeiterfassung.js";
import { zeitbefundAbgleich } from "../../zwillingRegler/verhalten/planIstAbgleich.js";

const pers = (...namen) => namen.map((n) => ({ perDay: [{ gemeldet: n, abgerechnet: "" }] }));
const WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [
  { days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }], pers: pers("Alba Testmann", "Bruno Probe") },
  { days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }], pers: pers("Cleo Muster") },
  { days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }], pers: pers("Dario Probe") }] };
const zeile = (block, pi, name, status, x = {}) => ({ id: `w_${block}_0_${pi}`, block, tag: 0, pi, name, status, schichtKey: `b${block}:t0:p${pi}`,
  von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: `Baustelle ${block} (erfunden)`, datum: new Date(2026, 11, 14), grundId: "", notiz: "", ...x });
const stelle = (liste, x = {}) => { DF.wert = { laedt: false, state: { da: 1 }, liste, bilanz: bilanz(liste), badge: 0, busy: false, abgesagt: [], ...x }; };
const schirm = (antraege) => renderToStaticMarkup(h(QueryClientProvider, { client: (() => { const c = new QueryClient(); if (antraege) c.setQueryData(["antraege", "durchfuehrung"], antraege); return c; })() }, h(DurchfuehrungBoard, { week: WOCHE, data: { stammdaten: {} }, drole: "einsatzleiter" })));

describe("Durchführungs-Board", () => {
  beforeEach(() => leseFehlerFrei(DURCH_KEY));
  it("der Grund steht in Worten, nie als Kennung", () => {
    stelle([zeile(0, 0, "Alba Testmann", "nicht_durchgefuehrt", { grundId: "nicht_erschienen" }), zeile(0, 1, "Bruno Probe", "durchgefuehrt")]);
    expect(schirm()).toContain("Alba Testmann war nicht dabei (Nicht erschienen (ohne Abmeldung))");
    expect(schirm()).not.toContain("nicht_erschienen)");
  });
  it("eine Schicht mit einer noch offenen Person lief nicht « genau wie geplant »", () => {
    stelle([zeile(0, 0, "Alba Testmann", "durchgefuehrt"), zeile(0, 1, "Bruno Probe", "offen"), zeile(1, 0, "Cleo Muster", "durchgefuehrt")]);
    const t = schirm();
    expect(t).toContain("1 Schicht(en) genau wie geplant");
    expect(t).toContain("1 Schicht ist noch nicht fertig festgestellt.");
    expect(t).not.toContain("Alles lief wie geplant");
  });
  it("ganze Prozent", () => {
    stelle([zeile(0, 0, "Alba Testmann", "durchgefuehrt"), zeile(0, 1, "Bruno Probe", "offen"), zeile(1, 0, "Cleo Muster", "durchgefuehrt"), zeile(2, 0, "Dario Probe", "nicht_durchgefuehrt", { grundId: "ersetzt" })]);
    expect(schirm()).toMatch(/ABSCHLUSS — \d+ %/);
  });
  it("jede Zahl trägt ihre Einheit : Schichten oben, Einsätze je Person unten", () => {
    stelle([zeile(0, 0, "Alba Testmann", "durchgefuehrt"), zeile(0, 1, "Bruno Probe", "durchgefuehrt"), zeile(1, 0, "Cleo Muster", "offen")]);
    const t = schirm();
    expect(t).toContain("1 Schicht nicht abschließbar"); expect(t).toContain("Einsätze dieser Woche, je Person gezählt");
  });
  it("das Ja für alle nennt, wer ohne Lohn bleibt", () => {
    const tag = () => " Di 22.12. ";
    expect(nochOhneLohn([{ name: "Alba Testmann" }], "W", tag)).toBe("");
    expect(nochOhneLohn([{ name: "Alba Testmann" }, { name: "Bruno Probe", unbestaetigt: true }], "W", tag)).toBe("\n\n⚠ W: Bruno Probe (Di 22.12.)");
  });
  it("wer laut genehmigtem Antrag fehlt, steht da ; das Sammel-Ja lässt ihn erst mit dem Schalter offen", async () => {
    const krank = [{ id: "a1", typ: "krank", status: "genehmigt", name: "Alba Testmann", von: "2026-12-14", bis: "2026-12-15" }];
    stelle([zeile(0, 0, "Alba Testmann", "offen"), zeile(1, 0, "Cleo Muster", "offen")]);
    expect(schirm()).not.toContain("df-abwesend");
    expect(schirm(krank).split("df-abwesend").length).toBe(2);
    expect(schirm(krank)).toContain("als durchgeführt bestätigen (2)");
    const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
    _readFromFuerBank({ [MASSE_ABWESEND_SCHALTER]: "an" });
    expect(schirm(krank)).toContain("als durchgeführt bestätigen (1)"); expect(schirm(krank)).toContain("df-abwesend");
    _readFromFuerBank({});
    expect(abwesendeNamen([{ name: "Alba Testmann" }, { name: "Cleo Muster" }], (e) => e.name === "Alba Testmann", "W", () => "Mo")).toBe("\n\n⚠ W: Alba Testmann (Mo)");
  });
  it("noch am Lesen : keine Zahl, kein Sammelknopf", () => {
    stelle([zeile(0, 0, "Alba Testmann", "offen")], { laedt: true, state: {} });
    const t = schirm();
    expect(t).toContain("Lädt …"); expect(t).not.toContain("df.alle-bestaetigen"); expect(t).not.toContain("df.durchgefuehrt");
  });
  it("Lesung gefallen : gesagt, nichts zu bestätigen ; mit einer Kopie geht die Arbeit weiter", () => {
    leseFehlerMelden(DURCH_KEY, { status: 503 });
    stelle([zeile(0, 0, "Alba Testmann", "offen")], { state: {} });
    expect(schirm()).toContain("Die Feststellungen konnten nicht gelesen werden"); expect(schirm()).not.toContain("df.alle-bestaetigen");
    stelle([zeile(0, 0, "Alba Testmann", "offen")]);
    expect(schirm()).toContain("df.alle-bestaetigen");
    leseFehlerFrei(DURCH_KEY);
  });
});

describe("Zeiterfassung : was noch kommt, fehlt nicht", () => {
  const zb = (tag, d) => ({ id: "z" + d, tag, person: { name: "Alba Testmann" }, ort: { weekTag: "w", bi: 0, d, pi: 0 }, plan: { baustelle: "Baustelle 0 (erfunden)", von: "07:00", bis: "15:00" },
    praesenz: { status: "offen" }, durchfuehrung: { status: "offen" }, abwesenheit: { art: "Urlaub" } });
  const z = zeilenAus({ zeitbefunde: [zb("2026-12-22", 1), zb("2026-12-23", 2), zb("2026-12-24", 3)], klaerungen: [], heute: "2026-12-23" });
  it("Zähler und Gruppe zählen bis heute", () => {
    expect(zaehler(z).vor_abschluss).toBe(2); expect(gruppieren(z)[0].offen).toBe(2); expect(z.map((x) => x.zukunft)).toEqual([false, false, true]);
  });
  it("der Abgleich Plan/Ist nennt keinen Tag, der noch kommt", () => {
    expect(zeitbefundAbgleich({ zeilen: z }).abweichungen.map((x) => x.z.tag)).toEqual(["2026-12-22", "2026-12-23"]);
  });
});

describe("QM-Übersicht", () => {
  it("leer ist leer, nicht gelesen ist nicht gelesen", () => {
    const t = () => renderToStaticMarkup(h(QmUebersicht, { welt: null, profil: "qm", anfragen: [], antraege: [] }));
    expect(t()).toContain("Keine offene Tankanfrage."); expect(t()).toContain("Kein offener Urlaubsantrag.");
    leseFehlerMelden("state:antraege", { status: 503 }); expect(t()).toContain("Die Urlaubsanträge konnten nicht gelesen werden."); leseFehlerFrei("state:antraege");
  });
});

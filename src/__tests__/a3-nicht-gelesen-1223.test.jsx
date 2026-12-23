// 23.12.2026 · C2-NICHT-GELESEN (A3) — eine gefallene Lesung ist nie « 0 » oder « keine » : Titel, Plansperre, LN, Brett, Assistent, Gewicht.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { leseFehlerMelden, _leseFehlerVergessen } from "../lib/leseFehler.js";
import { titelOhneNull } from "../lib/planUngelesen.js";
import PlansperreHaupt from "../modules/verwaltung/components/PlansperreHaupt.jsx";
import { LnZwillingPanel, LnPostfachPanel } from "../modules/zwillingRegler/verhalten/LnZwilling.jsx";
import { chatZeilen } from "../modules/dispoteam/komm/kommAnsicht.js";
import KompassPremium from "../modules/zwillingRegler/premium/KompassPremium.jsx";
import { uebersichtLage } from "../modules/tagesbericht/digzwLage.js";
import { setBestaetigungsTor } from "../lib/woche.js";
import { v2BestaetigungLaden } from "../lib/v2Zufuhr.js";
import { tagesAntwort } from "../lib/assistent/faktenraum.js";

const faellt = (k) => leseFehlerMelden(k, { status: 503, message: "Störung (Test)" });
const text = (x) => renderToStaticMarkup(x).replace(/<style[^>]*>[^<]*<\/style>/g, "").replace(/<[^>]+>/g, " ").trim();
afterEach(() => _leseFehlerVergessen());

describe("Überschrift mit Zahl", () => {
  it("alles gelesen: die Null bleibt", () => { expect(titelOhneNull("OFFEN (0)")).toBe("OFFEN (0)"); });
  it("gefallen: « – », echte Zahlen bleiben", () => {
    faellt("state:antraege");
    expect(titelOhneNull("OFFEN (0)")).toBe("OFFEN (–)");
    expect(titelOhneNull("Mitarbeiter (0) — Stunden")).toBe("Mitarbeiter (–) — Stunden");
    expect(titelOhneNull("Schichten geplant · 0 bestätigt")).toBe("Schichten geplant · – bestätigt");
    expect(titelOhneNull("Netto geplant · 0:00 bestätigt")).toBe("Netto geplant · – bestätigt");
    expect(titelOhneNull("OFFEN (10)")).toBe("OFFEN (10)");
    expect(titelOhneNull("geplant · 10 bestätigt")).toBe("geplant · 10 bestätigt");
  });
});

describe("Plansperre", () => {
  it("gelesen: der Satz mit der Zahl", () => { expect(text(<PlansperreHaupt />)).toMatch(/0 Personen/); });
  it.each(["state:personalakte", "app:stammdaten"])("%s gefallen: keine Zahl", (k) => {
    faellt(k); const t = text(<PlansperreHaupt />);
    expect(t).toMatch(/gerade nicht geladen/); expect(t).not.toMatch(/0 Personen/);
  });
});

describe("Leistungsnachweise", () => {
  const e = { key: "a", dd: new Date("2026-12-01T12:00:00Z"), title: "Probe" };
  it("nicht gelesen: keine erfundene Mahnliste", () => {
    faellt("state:ln");
    expect(text(<LnZwillingPanel an heute="2026-12-23" mgmt={{ liste: [e], alleWochenListe: [e] }} />)).toBe("");
    expect(text(<LnPostfachPanel an heute="2026-12-23" data={{ weeks: [] }} lnState={{}} />)).toBe("");
  });
  it("gelesen: das Feld steht", () => { expect(text(<LnZwillingPanel an heute="2026-12-23" mgmt={{ liste: [e], alleWochenListe: [e] }} />)).not.toBe(""); });
});

describe("Schwarzes Brett", () => {
  const pv = () => chatZeilen({ brett: [] }).find((z) => z.titel === "Schwarzes Brett").pv;
  it("leer und gelesen, leer und gefallen", () => { expect(pv()).toBe("Keine Aushänge"); faellt("state:anschlaege"); expect(pv()).toBe("gerade nicht lesbar"); });
});

describe("Assistent: Abwesende des Tages", () => {
  const welt = { data: { weeks: [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21), blocks: [] }] }, antraege: [] };
  const tag = () => tagesAntwort({ datum: "2026-12-23" }, welt, "verwaltung");
  it("gelesen: leer ; gefallen: nicht gelesen (null)", () => {
    expect(tag().abwesend).toEqual([]); faellt("state:antraege"); expect(tag().abwesend).toBeNull();
  });
});

describe("Kompass, Tagesberichte", () => {
  const leer = { gelesen: true, aufgaben: [] };
  it("Kompass: « nichts offen » nur, wenn alles gelesen ist", () => {
    expect(text(<KompassPremium kompass={leer} />)).toMatch(/steht nichts offen/);
    faellt("state:todos"); const t = text(<KompassPremium kompass={leer} />);
    expect(t).not.toMatch(/steht nichts offen|wurde gelesen/); expect(t).not.toMatch(/(^|\s)0(\s|$)/);
  });
  it("Tagesberichte: gefallen ≠ « kein Bericht fällig »", () => {
    expect(uebersichtLage({ heute: [] }).titel).toBe("Heute ist noch kein Bericht fällig");
    expect(uebersichtLage({ heute: [], fehlerHeute: "503" }).titel).toBe("Berichte von heute: nicht gelesen");
  });
});

describe("Antworten der Mitarbeiter", () => {
  it("Karte leer, weil ihre Lesung fiel: die Porte gilt nicht als geladen", async () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    expect(await v2BestaetigungLaden("21.12-27.12.26")).toBe(true);
    faellt("state:conf2"); expect(await v2BestaetigungLaden("21.12-27.12.26")).toBe(false);
  });
  it("früher gelesene Antworten bleiben gültig", async () => {
    setBestaetigungsTor({ conf: {}, conf2: { "21.12-27.12.26_Probe": { x: 1 } } });
    faellt("state:conf2"); expect(await v2BestaetigungLaden("21.12-27.12.26")).toBe(true);
    setBestaetigungsTor({ conf: {}, conf2: {} });
  });
});

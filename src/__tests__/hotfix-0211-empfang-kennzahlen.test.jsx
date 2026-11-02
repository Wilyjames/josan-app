// ============================================================
//  HOTFIX 02.11.2026 — DER EMPFANG : IMPOSANT, WAHRE ZAHLEN JE PROFIL,
//  AKTUALISIERT. Inhaber, 02.11. : « ça doit être plus imposant… et les
//  chiffres doivent être vrais et s'actualiser » ; « des chiffres importants
//  qui renseignent sur quelque chose de très wichtig selon le profil ».
//  ① Kennzahlen = offene Kompass-Aufgaben NUR der Schwerpunkt-Regeln des
//    Profils, in deren Reihenfolge ; nichts erfunden, keine « 0 » für Fehlendes.
//  ② Keine Doppel : was oben steht, steht nicht nochmal in den Kacheln.
//  ③ Die Leiste sagt, was sie zählt (« Fällig bis heute », nicht « Heute »).
//  ④ « Aktualisiert HH:MM » auf beiden Empfängen ; der MA rechnet jede Minute
//    und beim Zurückkehren neu (App.jsx, gleiche Zeile, Zeilen neutral).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../modules/smart/components/Lage.jsx";
import LageMitarbeiter from "../modules/smart/components/LageMitarbeiter.jsx";
import { lageFuer } from "../lib/smart/lage.js";
import { lageMitarbeiter } from "../lib/smart/lageMitarbeiter.js";
import { KOMPASS_SCHWERPUNKT } from "../lib/kompass.js";
import { startKennzahlen, startKachelnOhne, startStand, startMaKennzahlen } from "../lib/smart/startseite.js";

const SRC = path.resolve(process.cwd(), "src");
const rendu = (C, p) => renderToStaticMarkup(createElement(C, p));
const JETZT = "2026-09-21T07:30:00";
const sch = (i, ort) => ({ sid: "s" + i, baustelle: ort + " (erfunden)", titel: "AC" + i, tag: "2026-09-2" + (2 + (i % 5)),
  beginn: "2026-09-22T06:00:00.000Z", person: "M. Muster" + i + " (erfunden)", autor: "Dispo (erfunden)", zeit: "2026-09-20T17:30:00.000Z" });
const WELT = {
  jetzt: JETZT, problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [sch(1, "Nord"), sch(2, "Süd"), sch(3, "West")], kontrolleOffen: [], abwesenheitOffen: [],
  materialNichtBereit: [sch(4, "Ost"), sch(5, "Mitte")], unterkunftFehlt: [sch(6, "Hafen")], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const ERLAUBT = ["lage", "projekte", "plan", "dokumente", "assistent", "abwesenheiten", "qmcockpit",
  "entscheidungen", "postfach", "unterkunft", "material", "einweisung", "baustellen"];
const lage = (p) => lageFuer(p, WELT, { jetzt: JETZT, erlaubt: ERLAUBT });

describe("① Kennzahlen : der Schwerpunkt des Profils, wahr gezählt", () => {
  it("Einsatzleiter : Einweisung, dann Material, dann Unterkunft — in der Reihenfolge seines Schwerpunkts", () => {
    const k = lage("einsatzleiter").kompass;
    const z = startKennzahlen(k, "einsatzleiter");
    expect(z.map((x) => x.regel)).toEqual(["einweisung_fehlt", "material_nicht_bereit", "unterkunft_fehlt"]);
    for (const x of z) expect(x.zahl).toBe(k.aufgaben.filter((a) => a.regel === x.regel).length);
    const ord = KOMPASS_SCHWERPUNKT.einsatzleiter;
    expect([...z].sort((a, b) => ord.indexOf(a.regel) - ord.indexOf(b.regel))).toEqual(z);
  });
  it("jedes Profil sieht NUR seine Schwerpunkt-Regeln ; ohne offenen Punkt keine erfundene Zahl", () => {
    expect(startKennzahlen(lage("material").kompass, "material").map((x) => x.regel)).toEqual(["material_nicht_bereit"]);
    expect(startKennzahlen(lage("unterkunft").kompass, "unterkunft").map((x) => x.regel)).toEqual(["unterkunft_fehlt"]);
    expect(startKennzahlen(lage("master").kompass, "master")).toEqual([]);
    expect(startKennzahlen(lage("statistiker").kompass, "statistiker")).toEqual([]);
    expect(startKennzahlen({ gelesen: false, aufgaben: [] }, "einsatzleiter")).toEqual([]);
  });
});

describe("② keine Doppel, ③ die Leiste sagt, was sie zählt", () => {
  it("Einsatzleiter : oben die Kennzahlen, die Kacheln ohne sie ; Leiste « Offen gesamt / Fällig bis heute / Fällig in 6 Tagen »", () => {
    const l = lage("einsatzleiter");
    const z = startKennzahlen(l.kompass, "einsatzleiter");
    expect(startKachelnOhne(l.kompass, z).some((k) => z.some((x) => x.regel === k.regel))).toBe(false);
    const html = rendu(Lage, { lage: l, drole: "einsatzleiter", name: "Wim Muster", jetzt: JETZT, onGehZu: () => {} });
    const kopf = html.slice(html.indexOf('data-anker="lage.kopf"'), html.indexOf("</header>"));
    expect(kopf).toContain('data-anker="start.kennzahlen"');
    expect((kopf.match(/data-anker="start\.kennzahl"/g) || []).length).toBe(3);
    expect(kopf).toContain('<button type="button" class="start-kennzahl');
    for (const w of ["Offen gesamt", "Fällig bis heute", "Fällig in 6 Tagen"]) expect(kopf).toContain(w);
    expect(kopf).not.toContain(">Diese Woche<");
    expect(html).not.toContain('data-anker="start.kachel" data-regel="einweisung_fehlt"');
  });
  it("ohne Kennzahl wird die Leiste selbst groß (start-zahlen-gross)", () => {
    const html = rendu(Lage, { lage: lage("master"), drole: "master", jetzt: JETZT });
    expect(html).not.toContain('data-anker="start.kennzahlen"');
    expect(html).toContain("start-zahlen start-zahlen-gross");
  });
});

describe("④ aktualisiert : Uhrzeit sichtbar, MA rechnet neu", () => {
  it("startStand gibt HH:MM ; beide Empfänge zeigen « Aktualisiert »", () => {
    expect(startStand(new Date("2026-11-02T10:42:00"))).toBe("10:42");
    expect(startStand("kaputt")).toBe("");
    const html = rendu(Lage, { lage: lage("einsatzleiter"), drole: "einsatzleiter", jetzt: JETZT });
    expect(html).toContain('data-anker="start.stand"');
    expect(html).toContain("Aktualisiert 07:30");
    const ma = rendu(LageMitarbeiter, { lage: lageMitarbeiter({ data: null, person: { name: "Erika Muster", maId: "" }, jetzt: new Date(JETZT) }),
      dimensionen: [], name: "Erika Muster", jetzt: new Date(JETZT) });
    expect(ma).toContain('data-anker="start.ma.stand"');
  });
  it("MA-Kennzahlen : nur Gelesenes ; ablaufende Nachweise nur, wenn es welche gibt", () => {
    expect(startMaKennzahlen(null)).toEqual([]);
    const l = { horizonte: [{ id: "heute", stand: "offen", offen: 2 }, { id: "woche", stand: "offen", schichten: 3 },
      { id: "monat", stand: "offen", nachweise: { gelesen: true, liste: [{}, {}] } }] };
    expect(startMaKennzahlen(l).map((z) => [z.id, z.zahl])).toEqual([["woche", 3], ["nachweise", 2]]);
    l.horizonte[2].nachweise.liste = [];
    expect(startMaKennzahlen(l).map((z) => z.id)).toEqual(["woche"]);
    expect(startMaKennzahlen({ horizonte: [{ id: "woche", stand: "nicht_gelesen" }] })).toEqual([]);
  });
  it("App.jsx : der MA-Takt (60 s + visibilitychange) sitzt auf der Zeile des Start-Reiters, Zeilen neutral", () => {
    const app = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");
    const zeile = app.split("\n").find((z) => z.includes("useState(MA_START_TAB)"));
    expect(zeile).toContain("setInterval(()=>setMaUhr(x=>x+1),60000)");
    expect(zeile).toContain('addEventListener("visibilitychange",sicht)');
    expect(zeile).toContain("clearInterval(t)");
    expect(app.split("\n").length - 1).toBe(22520);
  });
});

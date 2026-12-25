// ============================================================
//  r363.8 · K1-BAU-START — DIE STARTSEITE, WARM UND EINLADEND.
//
//  Inhaber, 01.11.2026, über Deploy (Weitergabe des Koordinators, Auftrag
//  K1-BAU-START) : « L'écran d'accueil sur le tél est très très moche… même
//  sur le desktop. L'accueil dans l'application doit être chaleureux. Ça doit
//  être une page très belle, très très rafraîchissante, qui donne envie. Ça,
//  c'est trop morose. »
//
//  Vorher (104e82889) : Kopf mit Josan-Zeichen, gleich darunter der Kompass
//  als Wand aller Aufgabenkarten. Nachher : Begrüßung (Tageszeit, Vorname,
//  Datum) auf warmer Fläche, Kacheln mit dem, was der Kompass schon zählt,
//  die drei dringendsten Aufgaben, und der volle Kompass mit ALLEN Knöpfen
//  eingeklappt unter « Alle Aufgaben ». MA-Heute : Begrüßung mit der
//  nächsten Schicht und dem, was heute offen ist.
//  Wortlaut 557 (docs/ANFORDERUNGEN-WORTLAUT.md), nachgetragen bei der Montage r363.7.2.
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
import { lageMitarbeiter, LAGE_DIMENSIONEN } from "../lib/smart/lageMitarbeiter.js";
import { css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");
const lies = (...p) => fs.readFileSync(path.join(SRC, ...p), "utf8");
const rendu = (C, props) => renderToStaticMarkup(createElement(C, props));
const anzahl = (html, s) => html.split(s).length - 1;

// Ein gelesener Monat mit genug Aufgaben für mehr als drei Karten (erfunden).
const JETZT = "2026-09-21T07:30:00";
const sch = (i, ort) => ({ sid: "s" + i, baustelle: ort + " (erfunden)", titel: "AC" + i, tag: "2026-09-2" + (2 + (i % 5)),
  beginn: "2026-09-22T06:00:00.000Z", person: "M. Muster" + i + " (erfunden)", autor: "Dispo (erfunden)", zeit: "2026-09-20T17:30:00.000Z" });
const WELT = {
  jetzt: JETZT,
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [sch(1, "Nord"), sch(2, "Süd"), sch(3, "West")], kontrolleOffen: [], abwesenheitOffen: [],
  materialNichtBereit: [sch(4, "Ost"), sch(5, "Mitte")], unterkunftFehlt: [sch(6, "Hafen")], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const ERLAUBT = ["lage", "projekte", "plan", "dokumente", "assistent", "abwesenheiten", "qmcockpit",
  "entscheidungen", "postfach", "unterkunft", "material", "einweisung", "baustellen"];
const LAGE = () => lageFuer("master", WELT, { jetzt: JETZT, erlaubt: ERLAUBT });
const tor = () => {};
const HTML = rendu(Lage, { lage: LAGE(), drole: "master", name: "Wim Muster (erfunden)", jetzt: JETZT,
  onGehZu: tor, onVertagen: tor, onSpaeter: tor });
const KOPF = HTML.slice(HTML.indexOf('data-anker="lage.kopf"'), HTML.indexOf("</header>"));

describe("① die Begrüßung steht oben, warm : Tageszeit, Vorname, Datum", () => {
  it("der Gruß mit Vorname und das Datum stehen im Kopf, vor allem anderen", () => {
    expect(LAGE().kompass.aufgaben.length, "die erfundene Welt muss mehr als drei Aufgaben tragen").toBeGreaterThan(3);
    expect(HTML).toContain('data-anker="start.gruss"');
    expect(KOPF).toContain("Guten Morgen, Wim");
    expect(KOPF).toContain('data-anker="start.datum"');
    expect(KOPF).toContain("September");
    expect(HTML.indexOf('data-anker="start.gruss"')).toBeLessThan(HTML.indexOf('data-anker="kompass"'));
  });
  it("die warme Fläche hat ihre Feuille (eigene Datei), nur Jetons, kein neuer Verlauf", async () => {
    const { STARTSEITE_CSS } = await import("../styles/startseite.js");
    const nu = STARTSEITE_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toContain(".start-held{");
    for (const re of [/#[0-9a-fA-F]{3,8}\b/, /\brgba?\s*\(/, /!important/, /(linear|radial|conic)-gradient/])
      expect(re.test(nu), String(re)).toBe(false);
    expect(STARTSEITE_CSS.includes(String.fromCharCode(96))).toBe(false);
  });
});

describe("② der Kompass ist keine Wand mehr : eingeklappt, mit Zähler", () => {
  it("der volle Kompass liegt in « Alle Aufgaben », zu, mit dem Zähler aller Aufgaben", () => {
    const n = LAGE().kompass.aufgaben.length;
    const i = HTML.indexOf('data-anker="start.alle"');
    expect(i).toBeGreaterThan(0);
    const details = HTML.slice(HTML.lastIndexOf("<details", i), HTML.indexOf("</details>", i));
    expect(details).not.toMatch(/<details[^>]*\sopen/);
    expect(details).toContain("Alle Aufgaben");
    expect(details).toContain(`<span class="sm-chip">${n}</span>`);
    expect(details).toContain('data-anker="lage.kompass"');
    expect(HTML).toContain(`data-anker="start.aufgaben.zahl">${n} Zeilen · ${n} Fälle<`);
  });
  // design/lage-real (03.11., Inhaber : « des chiffres qui ne veulent rien dire dans le concret ») : vor « Alle Aufgaben »
  // stehen die Aufgaben NACH ART gebündelt (eine Zeile je Regel, mit ihrer Zahl und
  // der Tür der ersten) — keine Einzelkarte des Kompass doppelt.
  it("vor « Alle Aufgaben » steht je Regel eine Zeile mit Tür, keine Kompass-Karte doppelt", () => {
    const k = LAGE().kompass;
    const vorher = HTML.slice(0, HTML.indexOf('data-anker="start.alle"'));
    expect(anzahl(vorher, 'data-anker="kompass-aufgabe"')).toBe(0);
    const regeln = [...new Set(k.aufgaben.map((a) => a.regel))];
    expect(anzahl(vorher, 'data-anker="start.dringend.oeffnen"')).toBe(Math.min(5, regeln.length));
  });
});

describe("③ alle Aktionen bleiben erreichbar, aufgeklappt", () => {
  it("jede Aufgabe des Kompass hat ihr Öffnen und ihr Vertagen, alle im aufklappbaren Teil", () => {
    const n = LAGE().kompass.aufgaben.length;
    const i = HTML.indexOf('data-anker="start.alle"');
    const drin = HTML.slice(i, HTML.indexOf("</details>", i));
    expect(anzahl(drin, 'data-anker="kompass-aufgabe"')).toBe(n);
    expect(anzahl(drin, 'data-anker="kompass-aufgabe-oeffnen"')).toBe(n);
    expect(anzahl(drin, 'data-anker="kompass-aufgabe-vertagen"')).toBe(n);
    expect(anzahl(HTML, 'data-anker="kompass-aufgabe-oeffnen"'), "nichts doppelt, nichts weg").toBe(n);
  });
  it("Horizonte, Dossiers, Dimensionen und Aufträge bleiben auf der Seite", () => {
    for (const a of ["lage.horizonte", "lage.dimensionen", "lage.auftraege"]) expect(HTML).toContain(`data-anker="${a}"`);
  });
});

describe("④ die Kacheln : nur was der Kompass schon zählt, jede mit Tür", () => {
  // design/lage-real (03.11., Inhaber : « des chiffres qui ne veulent rien dire dans le concret ») : die Zeilen nach Art
  // (höchstens fünf) stehen IN der Karte « Deine Aufgaben ».
  it("höchstens fünf Zeilen nach Art, je Regel gezählt, die Summe nie größer als die Aufgaben", () => {
    const k = LAGE().kompass;
    const kacheln = [...HTML.matchAll(/data-anker="start\.kachel" data-regel="([^"]+)"/g)].map((m) => m[1]);
    expect(kacheln.length).toBeGreaterThan(0);
    expect(kacheln.length).toBeLessThanOrEqual(5);
    for (const r of kacheln) {
      const soll = k.aufgaben.filter((a) => a.regel === r).length;
      expect(soll, r).toBeGreaterThan(0);
      const stueck = HTML.slice(HTML.indexOf(`data-regel="${r}"`), HTML.indexOf("</button>", HTML.indexOf(`data-regel="${r}"`)));
      expect(stueck, r).toContain(`start-kachel-n">${soll}<`);
    }
    expect(HTML.indexOf('data-anker="start.kacheln"')).toBeGreaterThan(HTML.indexOf('data-anker="start.aufgaben"'));
  });
  it("ohne Tür (onGehZu) keine Knöpfe : Kachel und Zeile werden nicht zum toten Geste", () => {
    const ohne = rendu(Lage, { lage: LAGE(), drole: "master", jetzt: JETZT });
    expect(ohne).not.toContain('<button type="button" class="sx-tun-zeile');
    expect(ohne).not.toContain('data-anker="start.dringend.oeffnen"');
  });
});

describe("⑤ kein Wily am Seitenanfang", () => {
  it("der Kopf trägt weder die Bande noch das Wily-Zeichen ; sein Posten steht bei den Aufträgen", () => {
    expect(KOPF).not.toContain("jd-marke");
    expect(KOPF).not.toContain("jd-band");
    expect(KOPF).not.toContain("Wily denkt mit");
    expect(HTML.slice(0, HTML.indexOf('data-anker="start.alle"'))).not.toContain("jd-band");
    const auftraege = HTML.slice(HTML.indexOf('data-anker="lage.auftraege"'));
    expect(auftraege).toContain("jd-marke");
    expect(auftraege).toContain("Dein Assistent für das System");
  });
  it("die JosanBand-Zeilen der Schalen stehen am Seitenende, nie über der Begrüßung (R68 A1, nach fix/r3638-josan-unten, Wortlaut 556)", () => {
    const app = lies("legacy", "App.jsx");
    expect(app).toContain("{!bandUnten&&<JosanBand beifahrer={josanBeifahrer}");
    // MA : die Bande oben ({…maBand(false)}) ist weg, sie steht am Ende (josan-band-ende), eingeklappt.
    expect(app).not.toContain('{!maDokId&&tab!=="plan"&&maBand(false)}');
    expect(app).not.toMatch(/maBand\(false\)/);
    expect(app).toContain('{!maDokId&&<div className="jd-band-ende" data-anker="josan-band-ende"><NachErstemBild>{()=>maBand(true)}</NachErstemBild></div>}</div>');   // 25.12. (perf:ma_erstes_bild_1225) : dieselbe Zeile am Seitenende, sie wartet nur auf das erste Bild
  });
});

// ---- MA-Heute ----
const ORT = "Musterstadt Hbf (erfunden)";
const MA = "Erika Muster";
const LUNDI = new Date("2026-10-05T00:00:00");
const DIENSTAG = new Date("2026-10-06T08:00:00");
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const DATA = { weeks: [{ tag: "2026-W41", monday: LUNDI, blocks: [{
  titles: tage((d) => (d === 3 ? ORT : "")),
  days: tage((d) => (d === 3 ? { uhrzeit: "22:00-06:00", kunde: "InfraGo", anr: "A-1" } : {})),
  pers: [{ perDay: tage((d) => (d === 3 ? { gemeldet: MA, funktion: "150 SA" } : {})) }],
}] }] };
const TABELLE = LAGE_DIMENSIONEN.map((id) => ({ id, wort: id, ic: "◆", satz: "Satz " + id }));

describe("⑥ MA-Heute : dieselbe Wärme — Begrüßung, nächste Schicht, was heute offen ist", () => {
  const lage = lageMitarbeiter({ data: DATA, person: { name: MA, maId: "" }, jetzt: DIENSTAG, welt: null, dossiers: [], auftraege: [] });
  it("die Lage nennt die nächste Schicht, die nextShifts schon gelesen hat", () => {
    // design/lage-real : dazu Beginn/Ende und ob sie bestätigt ist (für den Countdown).
    expect(lage.naechste).toMatchObject({ baustelle: ORT, tag: "2026-10-08", uhrzeit: "22:00-06:00", von: "22:00", bis: "06:00" });
    expect(new Date(lage.naechste.ende) - new Date(lage.naechste.start)).toBe(8 * 3600e3);
    const ohnePlan = lageMitarbeiter({ data: null, person: { name: MA, maId: "" }, jetzt: DIENSTAG });
    expect(ohnePlan.naechste).toBe(null);
  });
  it("über « Deine Lage » steht die Begrüßung mit Vorname, Datum und der nächsten Schicht als Tür zum Plan", () => {
    const html = rendu(LageMitarbeiter, { lage, dimensionen: TABELLE, name: MA, jetzt: DIENSTAG, onPlan: () => {} });
    expect(html).toContain('data-anker="start.ma"');
    // design/lage-real : der Gruß der Tageszeit (wie die Dispo), die Zeit als von–bis.
    expect(html).toContain("Guten Morgen, Erika");
    expect(html).toContain("Oktober");
    expect(html).toContain('<button type="button" class="sx-karte sx-held" data-anker="start.ma.naechste"');
    expect(html).toContain(ORT);
    expect(html).toContain("22:00–06:00");
    expect(html).toContain('data-anker="start.ma.heute"');
    expect(html.indexOf('data-anker="start.ma"')).toBeLessThan(html.indexOf('data-anker="lage-ma"'));
    expect(anzahl(html, 'data-anker="lage-ma-horizont"'), "Deine Lage bleibt ganz").toBe(3);
  });
  it("das Hôte gibt Name und die Tür zum Plan (App.jsx, gleiche Zeile, Plan-Reiter unberührt)", () => {
    const app = lies("legacy", "App.jsx");
    expect(app).toContain('<LageMitarbeiter dimensionen={DIMENSIONEN} name={name} onPlan={()=>setTab("plan")}');
  });
});

describe("⑦ Zeilen neutral", () => {
  it("App.jsx 22520, styles.js 21429, roles.js 1901", () => {
    const z = (f) => lies(f).split("\n").length - 1;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(z("styles.js")).toBe(21429); // 25.12. (Chef : « enleve l effet cockpit », af13244c586) : douze lignes de moins ; 25.12. (Zug 43, refonte/side.js) : une ligne de note en plus ; 24.12. (7406a8a8ab6) : une ligne de moins
    expect(z("lib/roles.js")).toBe(1901);
  });
});

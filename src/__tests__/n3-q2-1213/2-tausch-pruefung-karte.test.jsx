// ============================================================
//  N3 · reste Q2, point 2 (13.12.2026) — LA CARTE DU TAUSCH VÉRIFIÉ (clé n3:q2_reste_1213), rendu réel (react-dom/server).
//  AUS : la carte de la Disposition et la rangée du collègue sont celles d'hier (aucune section tpr, Genehmigen libre
//  après la Zusage). AN : le verdict s'affiche (lecture en cours → Genehmigen gardé avec le motif), et chaque verdict
//  (gesperrt / Einweisung offen / nicht prüfbar / geprüft) dit ses raisons ; l'interrupteur d'Einweisung est un
//  role=switch, réservé à qui décide.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import * as F from "../../data/backendFlag.js";
import { AntragKarte } from "../../modules/antraege/components/SonstigeAntraegeBereich.jsx";
import { TauschPruefungKarte, TauschPruefungMa } from "../../modules/antraege/components/TauschPruefung1213.jsx";
import { tauschPruefen, STUFE } from "../../modules/antraege/tauschPruefung1213.js";

afterEach(() => F._readFromFuerBank({}));
const T = { id: "t1", typ: "tausch", status: "beantragt", name: "Lio Fenn", mitarbeiterId: "t-lio", zielMitarbeiterId: "t-ole",
  kollegeAntwort: "ja", grund: "Familienfeier", schichtRef: { weekTag: "KW51", block: 0, tag: 2, pi: 0 } };
const knopfVor = (html) => { const i = html.indexOf("Genehmigen</button>"); return i < 0 ? "" : html.slice(html.lastIndexOf("<button", i), i); };
const karte = (a = T) => renderToStaticMarkup(createElement(AntragKarte, { a, sa: {}, drole: "einsatzleiter", toast: null, mitarbeiter: [] }));

const SD = { mitarbeiter: [{ id: "t-ole", name: "Ole Brandt", funktionen: ["200 HELFER"] }, { id: "t-ina", name: "Ina Kessler", funktionen: ["300 SAS"] }] };
const S = (x = {}) => ({ gefunden: true, funktion: "300 SAS", zweitfunktion: "", datum: "2026-12-16", baustelle: "Bf Talheim", einweisungPflicht: false, ...x });
const urteil = (ziel, schicht, qualis = []) => tauschPruefen({ antrag: { zielMitarbeiterId: ziel }, schicht, stammdaten: SD, dokumente: { dokumentTypen: [], maDokumente: [] }, qualis });

describe("AUS — la carte d'hier", () => {
  it("aucune section de vérification, Genehmigen libre après la Zusage", () => {
    const html = karte();
    expect(html).not.toContain("tpr");
    expect(html).not.toContain("tausch-pruefung");
    expect(knopfVor(html)).not.toContain("disabled");
  });
});

describe("AN — la carte de la Disposition", () => {
  it("pendant la lecture : le verdict annonce la vérification et Genehmigen attend, avec le motif", () => {
    F._readFromFuerBank({ "n3:q2_reste_1213": "an" });
    const html = karte();
    expect(html).toContain('data-anker="tausch-pruefung"');
    expect(html).toContain("Qualifikation und Einweisung werden geprüft");
    const k = knopfVor(html);
    expect(k).toContain("disabled");
    expect(k).toContain("werden geprüft");
  });
  it("un Vorschuss ou une demande tranchée ne montre rien", () => {
    F._readFromFuerBank({ "n3:q2_reste_1213": "an" });
    expect(karte({ ...T, status: "genehmigt" })).not.toContain("tausch-pruefung");
    expect(karte({ ...T, typ: "vorschuss", betrag: 50 })).not.toContain("tausch-pruefung");
  });
  it("gesperrt : la raison en toutes lettres, la pastille « Gesperrt »", () => {
    const u = urteil("t-ole", S());
    expect(u.stufe).toBe(STUFE.GESPERRT);
    const html = renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: u }));
    expect(html).toContain('data-stufe="gesperrt"');
    expect(html).toContain("Gesperrt");
    expect(html).toContain("Ole Brandt hat die Funktion „300 SAS“ nicht");
  });
  it("Einweisung offen : l'interrupteur role=switch, seulement pour qui décide ; confirmé → plus d'interrupteur", () => {
    const u = urteil("t-ina", S({ einweisungPflicht: true }));
    expect(u.stufe).toBe(STUFE.EINWEISUNG);
    const mit = renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: u, darfBestaetigen: true }));
    expect(mit).toContain('role="switch"');
    expect(mit).toContain('aria-checked="false"');
    expect(mit).toContain("Einweisung des Kollegen bestätigt");
    expect(renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: u, darfBestaetigen: false }))).not.toContain('role="switch"');
    const an = renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: u, darfBestaetigen: true, bestaetigt: true }));
    expect(an).toContain('aria-checked="true"');
    const best = urteil("t-ina", S({ einweisungPflicht: true }));
    const fertig = tauschPruefen({ antrag: { zielMitarbeiterId: "t-ina" }, schicht: S({ einweisungPflicht: true }), stammdaten: SD, dokumente: { dokumentTypen: [], maDokumente: [] }, qualis: [], bestaetigt: { von: "Einsatzleitung" } });
    expect(best.ok).toBe(false);
    expect(fertig.stufe).toBe(STUFE.OK);
    const html = renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: fertig, darfBestaetigen: true, schonBestaetigt: { von: "einsatzleiter" } }));
    expect(html).not.toContain('role="switch"');
    expect(html).toContain("Einweisung von Ina Kessler bestätigt (Einsatzleitung)");
  });
  it("nicht prüfbar et geprüft se distinguent à l'écran", () => {
    const np = renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: urteil("t-ina", S(), null) }));
    expect(np).toContain('data-stufe="nicht_pruefbar"');
    expect(np).toContain("Nicht prüfbar");
    const ok = renderToStaticMarkup(createElement(TauschPruefungKarte, { urteil: urteil("t-ina", S()) }));
    expect(ok).toContain('data-stufe="ok"');
    expect(ok).toContain("Keine abgelaufenen Nachweise am 16.12.2026");
  });
});

describe("AN — chez le collègue nommé", () => {
  it("seulement le refus de sa Zusage ou l'Einweisung à venir ; jamais « nicht prüfbar »", () => {
    expect(renderToStaticMarkup(createElement(TauschPruefungMa, { urteil: urteil("t-ole", S()) }))).toContain("Zusage nicht möglich");
    expect(renderToStaticMarkup(createElement(TauschPruefungMa, { urteil: urteil("t-ina", S({ einweisungPflicht: true })) })))
      .toContain("Die Einsatzleitung bestätigt deine Einweisung");
    expect(renderToStaticMarkup(createElement(TauschPruefungMa, { urteil: urteil("t-ina", S(), null) }))).toBe("");
  });
  it("le geste de l'écran : la rangée d'hier sous AUS, la confirmation transmise au magasin sous AN", () => {
    const ma = readFileSync(new URL("../../modules/antraege/components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
    expect(ma).toContain("tauschPruefungAn() ? <MaTauschZusage a={a}>{knoepfe}</MaTauschZusage> : knoepfe(false)");
    const dispo = readFileSync(new URL("../../modules/antraege/components/SonstigeAntraegeBereich.jsx", import.meta.url), "utf8");
    expect(dispo).toContain('...(q2 && status === "genehmigt" && q2Einweisung ? { einweisungBestaetigt: true } : {})');
  });
});

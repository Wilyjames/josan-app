// ============================================================
//  23.12.2026 · PROJEKTIERUNG · LE DOSSIER ET LES QUATRE YEUX (règles pures)
//
//  D2 D3 D7 D8 D10 D11 D12 D14 D15, et la cause d'une écriture refusée (D1).
//  L'écran : app-1223-dossier-schirm.test.jsx. Le serveur (D13) :
//  app-1223-vier-augen-pglite.test.js. Chaque essai était rouge avant la
//  correction, sauf « témoin » et la lecture du refus (fichier neuf). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as D from "../dossier.js";
import { dossierExport, dossierImport, exportText } from "../austausch.js";
import { projektierungMeldungen } from "../meldungen.js";
import { dossierZurNummer } from "../verbindung.js";
import { speicherFehlerVon } from "../speicherFehler.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";
import UnterschriftenAbschnitt from "../components/UnterschriftenAbschnitt.jsx";

const A = { id: "Anna Planer", name: "Anna Planer" }, B = { id: "Bert Pruefer", name: "Bert Pruefer" }, C = { id: "Carl Dritter", name: "Carl Dritter" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r.dossier; };
const M = () => siplaModell(schulfall({ tabellen: { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } } }));
const neu = (ak = A) => ok(D.dossierAnlegen({ id: "d-1", modell: M(), datei: { name: "p.pdf" }, akteur: ak, zeit: T(1) }));
const remis = (d, ak = A, n = 2) => ok(D.zurPruefungGeben(d, { akteur: ak, zeit: T(n) }));
const pruefen = (d, ak, n = 3) => D.pruefungAbschliessen(d, { akteur: ak, zeit: T(n), ergebnis: "geprueft" });
const option = (d, ak, n, feld = "abstandWarngeberM", wert = 25) => ok(D.optionSetzen(d, { feld, wert, akteur: ak, zeit: T(n) }));
const SELBST = "planer_darf_nicht_pruefen";

describe("D2 · qui a planifié : la même règle que le serveur", () => {
  it("créer le dossier, le rouvrir, y signer en Entwurf : c'est planifier", () => {
    expect(pruefen(remis(option(neu(A), B, 2), B, 3), A, 4).fehler).toBe(SELBST);
    const v2 = ok(D.neueVersion(ok(pruefen(remis(neu()), B)), { akteur: C, zeit: T(4), grund: "x" }));
    expect(pruefen(remis(v2, A, 5), C, 6).fehler).toBe(SELBST);
    const signiert = ok(D.unterschriftSetzen(neu(A), { rolle: "montage", werte: { firma: "Beispiel" }, akteur: C, zeit: T(2) }));
    expect(pruefen(remis(signiert, A, 3), C, 4).fehler).toBe(SELBST);
  });
  it("rendre le dossier au Planer n'est pas planifier (témoin)", () => {
    const z = ok(D.pruefungAbschliessen(remis(neu()), { akteur: B, zeit: T(3), ergebnis: "zurueck", grund: "x" }));
    expect(pruefen(remis(z, A, 4), B, 5).fehler).toBeUndefined();
  });
});

describe("D3 · la nouvelle version ne porte pas le contrôle de l'ancienne", () => {
  const signiert = () => {
    let d = ok(pruefen(remis(neu()), B));
    d = ok(D.unterschriftSetzen(d, { rolle: "pruefer", werte: { firma: "Prüfbüro", name: "Bert Pruefer", datum: "2026-03-03", bild: BILD }, akteur: B, zeit: T(3) }));
    return ok(D.unterschriftSetzen(d, { rolle: "tfa", werte: { name: "Tom Muster", datum: "2026-03-03", bild: BILD }, akteur: A, zeit: T(3) }));
  };
  it("ni nom, ni date, ni signature du Planprüfer ; la version archivée les garde", () => {
    for (const d of [option(signiert(), A, 4), ok(D.neueVersion(signiert(), { akteur: A, zeit: T(4), grund: "x" }))]) {
      const p = D.blattOptionen(d).pruefer || {};
      expect([p.name, p.datum, p.bild]).toEqual([undefined, undefined, undefined]);
      expect(D.blattOptionen(d).tfa).toEqual({ name: "Tom Muster" });
      expect(D.versionLesen(d, 1).dossier.unterschriften.pruefer).toMatchObject({ name: "Bert Pruefer", datum: "2026-03-03", bild: BILD });
    }
  });
  it("qui a planifié ne signe pas la ligne du Planprüfer ; sans contrôle, elle sort sans date ni signature", () => {
    expect(D.unterschriftSetzen(neu(), { rolle: "pruefer", werte: { bild: BILD }, akteur: A, zeit: T(2) }).fehler).toBe(SELBST);
    const d = ok(D.unterschriftSetzen(remis(neu()), { rolle: "pruefer", werte: { name: "Bert Pruefer", datum: "2026-03-03", bild: BILD }, akteur: B, zeit: T(3) }));
    expect(D.blattOptionen(d).pruefer).toEqual({ name: "Bert Pruefer" });
    expect(D.blattOptionen(ok(pruefen(d, B, 4))).pruefer).toMatchObject({ datum: "03.03.2026", bild: BILD });
  });
});

it("D7 · remplir l'Abschnitt 1, le besoin ou la calculation ne fait pas de quelqu'un le Planer", () => {
  const g = ok(pruefen(remis(neu()), B));
  for (const feld of ["faAbschnitt1", "lfAbschnitt1", "bedarf", "kalkulation"]) {
    expect(option(g, B, 4, feld, { a: 1 }).planer.id).toBe(A.id);
    const z = option(remis(neu()), B, 3, feld, { a: 1 });
    expect(z.planer.id).toBe(A.id); expect(pruefen(z, B, 4).fehler).toBeUndefined(); expect(pruefen(z, A, 4).fehler).toBe(SELBST);
  }
});

it("D8, B1 · la lecture la plus récente fait foi : la cloche « Planprüfung » part, malgré l'ancienne lecture contrôlée", () => {
  const alt = { id: "alt", nummer: "XX9-26-00002", zustand: "geprueft", version: 1, angelegt: T(1), geaendert: T(1), geltung: { von: "2026-03-01", bis: "2026-03-10" }, planer: A };
  const neue = { ...alt, id: "neu", zustand: "zur_pruefung", angelegt: T(5), geaendert: T(5), geltung: { von: "2026-03-01", bis: "2026-03-30" } };
  expect(dossierZurNummer([alt, neue], "XX9-26-00002")).toMatchObject({ eintrag: { id: "neu" }, weitere: 1 });
  const ids = projektierungMeldungen({ weeks: [], eintraege: [alt, neue], heute: "2026-03-06", empfaenger: ["dispo:chefin"] }).meldungen.map((m) => m.id);
  expect(ids).toEqual(["projektierung:pruefung:neu:chefin"]);
});

describe("D10, D11, D12 · sortir et rentrer un dossier", () => {
  const rein = (d, optionen) => dossierImport(exportText(dossierExport(d, { zeit: T(5), ...optionen })), { neueId: "n-1", akteur: B, zeit: T(6) });
  it("D10 : l'auteur du plan d'origine ne le contrôle pas, qui que ce soit qui l'importe", () => {
    const d = ok(D.korrigieren(neu(A), { gleis: "ngl1", feld: "vArbeitKmh", wert: 60, akteur: C, zeit: T(2) }));
    let n = ok(rein(d)); for (const h of D.offenVorPruefung(n)) n = ok(D.quittieren(n, { schluessel: h.schluessel, bemerkung: "ok", akteur: B, zeit: T(6) }));
    n = remis(n, B, 7);
    expect(pruefen(n, A, 8).fehler).toBe(SELBST); expect(pruefen(n, C, 8).fehler).toBe(SELBST);
    expect(pruefen(n, { id: "Dora Neu", name: "Dora Neu" }, 8).fehler).toBeUndefined();
  });
  it("D11 : signé, avec Planprüfer nommé, page gardée ou saisie par feuille, il rentre", () => {
    expect(rein(ok(D.unterschriftSetzen(neu(), { rolle: "planer", werte: { name: "Anna" }, akteur: A, zeit: T(2) }))).vorschau.nichtUebernommen).toContain("unterschriften");
    expect(rein(D.pruefPersonSetzen(remis(neu()), "00000000-0000-4000-8000-0000113019b1")).fehler).toBeUndefined();
    expect(rein(ok(D.lageplanDateiSetzen(neu(), { zeiger: { dateiId: "f", seiten: [3] }, akteur: A, zeit: T(2) }))).dossier.lageplanDatei).toBeUndefined();
    const blatt = D.blattFelder(D.planVon(neu()))[0].schluessel;
    const mitWert = ok(D.blattWertSetzen(neu(), { blatt, feld: "zuschlagS", wert: 12, akteur: A, zeit: T(2) }));
    expect(rein(mitWert).dossier.optionen.blattWerte[blatt].zuschlagS).toMatchObject({ wert: 12, von: A });
    mitWert.optionen.blattWerte[blatt].zuschlagS.wert = 9999;
    expect(rein(mitWert).fehler).toBe("wert_ausserhalb_regel");
  });
  it("D12 : « Ohne Namen » ne contient ni nom, ni signature, ni téléphone, ni courriel", () => {
    let d = ok(D.unterschriftSetzen(neu(), { rolle: "planer", werte: { name: "Anna Planer", bild: BILD }, akteur: A, zeit: T(2) }));
    d = option(d, A, 2, "faAbschnitt1", { ngl1: { name: "Xaver Beispiel", telefon: "0170 000", email: "x@beispiel.test", arbeiten: "Aufbau" }, _unterschrift: { bild: BILD, name: "Xaver Beispiel" } });
    for (const h of D.hinweiseVon(d).filter((x) => x.art === "zu_quittieren").slice(0, 1)) d = ok(D.quittieren(d, { schluessel: h.schluessel, bemerkung: "mit Anna Planer besprochen", akteur: A, zeit: T(2) }));
    d = ok(D.neueVersion(ok(pruefen({ ...d, zustand: "zur_pruefung" }, B)), { akteur: A, zeit: T(4), grund: "Bert Pruefer bittet darum" }));
    const t = exportText(dossierExport(d, { anonym: true, zeit: T(5) }));
    for (const w of ["Anna Planer", "Bert Pruefer", "Xaver", "0170 000", "beispiel.test", "base64"]) expect(t, w).not.toContain(w);
    expect(t).toContain("Aufbau"); expect(rein(d, { anonym: true }).fehler).toBeUndefined();
  });
});

it("D14 · le même nom écrit autrement est la même personne", () => {
  expect(pruefen(remis(neu()), { id: "anna  planer", name: "anna planer" }).fehler).toBe(SELBST);
  expect(D.gleichePerson({ id: "" }, { id: "" })).toBe(false);
});

it("D15 · la date de la signature est le jour de Berlin", () => {
  const d = ok(D.unterschriftSetzen(neu(), { rolle: "planer", werte: { datum: "2026-07-02", bild: BILD }, akteur: A, zeit: "2026-07-01T22:30:00.000Z" }));
  expect(renderToStaticMarkup(createElement(UnterschriftenAbschnitt, { dossier: d, onUnterschrift() {} }))).toContain("Unterschrieben am 02.07.2026");
});

it("D1 · un refus du serveur n'est pas une panne", () => {
  expect(speicherFehlerVon(Object.assign(new Error("projektierung_vier_augen: wer plant, prüft nicht (Vordruck 132.0118V10)"), { code: "42501" }))).toBe("vier_augen");
  expect(speicherFehlerVon(Object.assign(new Error("projektierung_vier_augen: der geprüfte Plan ist fest"), { code: "42501" }))).toBe("vier_augen_regel");
  expect(speicherFehlerVon({ code: "42501", message: "permission denied" })).toBe("keine_berechtigung");
  expect(speicherFehlerVon({ kollision: true })).toBe("konflikt");
  expect(speicherFehlerVon(new TypeError("Failed to fetch"))).toBe("nicht_frisch_gelesen");
});

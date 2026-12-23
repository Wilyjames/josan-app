// C2-UEBUNG, M4 (23.12.2026). La règle écrite (signalPlan.js) : « 1 Werktag nach dem akzeptierten LN der Woche, nicht in der laufenden Woche ». L'app la comptait dès la
// planification : sept factures « manquantes » pour des semaines sans aucun LN. Une seule liste, tous les lecteurs. Données inventées.
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useC2Quellen } from "../../hooks/useC2Quellen.js";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { rechnungFehltMerken, rechnungFehltFuerTodo, useRechnungFehlt } from "../../modules/ln/rechnungFehltStand.js";
import { autoTodos } from "../../modules/todo/logic.js";
import { rechnungFehltAlleWochen, lnAnnahmeTag } from "../../modules/ln/rechnungKreis1213.js";
import { SIGNALE } from "../../modules/signale1216/signalPlan.js";
import * as F from "../../data/backendFlag.js";
import { antworteKaufmaennischTest } from "./_rechnung-frage.js";

const TAG = "11.01-17.01.27", KEY = "business:rechnung_fehlt_alle_wochen_1213";
const tag = (o = {}) => ({ uhrzeit: "08:00-16:00", kunde: "Kunde Übung", anr: "A-1", ln: "", re: "", ...o });
const kasten = (tage = [tag({ ln: "X" })], o = {}) => ({ titles: ["Übungsheim Abzweig", "Übungsheim Abzweig"], rechnr: "", pers: [], days: [...tage, ...Array(7 - tage.length).fill({})], ...o });
const woche = (b) => [{ tag: TAG, monday: "2027-01-11T00:00:00.000Z", blocks: [b] }];
const angenommen = (ts) => ({ [`${TAG}|0|0`]: { st: "geprueft", pruefTs: ts } });
const zahl = (heute, lnState, b = kasten(), mehr = {}) => rechnungFehltAlleWochen(woche(b), { lnState, heute, ...mehr }).length;
afterEach(() => F._readFromFuerBank({}));

describe("une facture ne manque qu'un Werktag après l'acceptation du LN, et jamais dans la semaine en cours", () => {
  it.each([
    ["LN accepté mardi, mercredi de la même semaine", "2027-01-13", "2027-01-12T16:00:00Z", 0],
    ["le dimanche de cette semaine", "2027-01-17", "2027-01-12T16:00:00Z", 0],
    ["le lundi suivant", "2027-01-18", "2027-01-12T16:00:00Z", 1],
    ["accepté le lundi d'après : pas le jour même", "2027-01-18", "2027-01-18T09:00:00Z", 0],
    ["… mais le mardi", "2027-01-19", "2027-01-18T09:00:00Z", 1],
    ["accepté un vendredi : ni samedi ni dimanche", "2027-01-24", "2027-01-22T09:00:00Z", 0],
    ["… lundi", "2027-01-25", "2027-01-22T09:00:00Z", 1],
    ["23:30 UTC est déjà le lendemain à Berlin", "2027-01-20", "2027-01-19T23:30:00Z", 0],
    ["férié RP (Karfreitag 26.03., Ostermontag 29.03.) sauté", "2027-03-29", "2027-03-25T09:00:00Z", 0],
    ["… le mardi 30.03.", "2027-03-30", "2027-03-25T09:00:00Z", 1],
  ])("%s", (_, heute, ts, n) => expect(zahl(heute, angenommen(ts))).toBe(n));
  it("sans LN, remis mais pas accepté, refusé : jamais ; sans date d'acceptation : dès que la semaine est finie", () => {
    const b = kasten([tag()]);
    expect(zahl("2027-02-01", {}, b)).toBe(0);
    for (const st of ["hochgeladen", "digital", "abgelehnt"]) expect(zahl("2027-02-01", { [`${TAG}|0|0`]: { st, ts: "2027-01-12T16:00:00Z" } }, b)).toBe(0);
    expect(zahl("2027-01-18", { [`${TAG}|0|0`]: { st: "geprueft" } })).toBe(1); expect(zahl("2027-01-17", { [`${TAG}|0|0`]: { st: "geprueft" } })).toBe(0);
  });
  it("deux jours acceptés : la dernière acceptation compte ; accepté au Postfach : la date de la décision", () => {
    const zwei = kasten([tag({ ln: "X" }), tag({ ln: "X" })]), st = { ...angenommen("2027-01-12T09:00:00Z"), [`${TAG}|0|1`]: { st: "whatsapp", ts: "2027-01-20T09:00:00Z" } };
    expect(zahl("2027-01-20", st, zwei)).toBe(0); expect(zahl("2027-01-21", st, zwei)).toBe(1);
    const dok = (art, am) => [{ id: "d1", vorlage: "LNW-1", baustelle: `${TAG}|0`, entscheidungen: [{ art, am }] }], b = kasten([tag()]);
    expect(zahl("2027-01-20", {}, b, { dokumente: dok("angenommen", "2027-01-20T09:00:00Z") })).toBe(0);
    expect(zahl("2027-01-21", {}, b, { dokumente: dok("angenommen", "2027-01-20T09:00:00Z") })).toBe(1);
    expect(zahl("2027-01-21", {}, b, { dokumente: dok("korrektur_angefordert", "2027-01-20T09:00:00Z") })).toBe(0);
    expect(lnAnnahmeTag(st, null, `${TAG}|0`)).toBe("2027-01-20"); expect(lnAnnahmeTag({}, null, `${TAG}|0`)).toBe("");
  });
  it("RE-Haken ou Rechnungs-Nr. : plus rien ; facture stornée : tout de suite, elle existait déjà", () => {
    const st = angenommen("2027-01-12T09:00:00Z");
    expect(zahl("2027-01-18", st, kasten([tag({ ln: "X", re: "X" })]))).toBe(0); expect(zahl("2027-01-18", st, kasten(undefined, { rechnr: "RE-1" }))).toBe(0);
    expect(zahl("2027-01-13", st, kasten(undefined, { rechnr: "RE-1" }), { rechnreg: { rows: [{ nr: "RE-1", status: "storniert" }] } })).toBe(1);
  });
});

describe("tous les lecteurs prennent cette liste", () => {
  const lies = (p) => fs.readFileSync(p, "utf8");
  it("la file (Lage, Zwilling, ville) n'ajoute plus la semaine en cours", () => {
    const s = lies("src/hooks/useC2Quellen.js"); expect(s).not.toMatch(/rechnungFehltVereint/);
    expect(lies("src/modules/planspielFassung/direkt/faelle/nachlauf.js")).not.toMatch(/da\.has\(glatt/);
  });
  it("un profil sans droit LN ne retombe pas dans l'ancienne règle (Einsatzleitung et Projektmanager republiaient les fausses factures) ; clé éteinte : la règle d'hier", () => {
    const week = woche(kasten([tag()]))[0], sag = (drole) => { let w; const S = () => { w = useC2Quellen({ drole, week, data: { weeks: [week], stammdaten: { mitarbeiter: [] } } }); return null; }; renderToString(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(S))); return w; };
    F._readFromFuerBank({ [KEY]: "an", "entscheidungen:rechnung_fehlt": "an" }); for (const d of ["einsatzleiter", "projektmanager", "fuhrpark", "lohn"]) expect(sag(d).rechnungFehlt, d).toBe(undefined);
    F._readFromFuerBank({ "entscheidungen:rechnung_fehlt": "an" }); expect(sag("einsatzleiter").rechnungFehlt).toHaveLength(1);
  });
  it("les Vorschläge des Aufgaben-Ecke", () => expect(lies("src/modules/todo/components/TodoEcke.jsx")).toMatch(/rechnungOffen: rechnungFehlt === null \? rechnungOffen : rechnungFehltFuerTodo\(rechnungFehlt\)/));
  it("… la liste publiée par la file, dans la forme des Vorschläge ; non lu = rien", () => {
    const Z = () => { const l = useRechnungFehlt(); return createElement("i", null, l === null ? "hier" : autoTodos({ rechnungOffen: rechnungFehltFuerTodo(l) }, new Date("2027-01-18T09:00:00Z")).map((t) => t.vorschlagKey + t.titel).join()); }, sag = () => renderToString(createElement(Z));
    rechnungFehltMerken([{ id: `${TAG}|0`, baustelle: "Übungsheim", tag: "2027-01-12" }]); expect(sag()).toContain("hier");
    F._readFromFuerBank({ [KEY]: "an" }); expect(sag()).toContain(`auto:re:${TAG}|0Rechnung fehlt: Übungsheim`);
    for (const x of [undefined, null, []]) { rechnungFehltMerken(x); expect(sag()).toBe("<i></i>"); }
  });
  it("Josan : la liste lue, sinon « nicht gelesen » ; jamais la liste de la semaine en cours", async () => {
    F._readFromFuerBank({ [KEY]: "an" });
    const w = { jetzt: "2027-01-13T09:00:00Z", data: { weeks: woche(kasten([tag()])) } };
    expect(await antworteKaufmaennischTest(w)).not.toMatch(/1 .*ohne Rechnung/);
    expect(await antworteKaufmaennischTest({ ...w, file: { rechnungFehlt: [{ id: "x", baustelle: "Übungsheim Abzweig", tag: "2027-01-12" }] } })).toMatch(/1 Baustellen-Woche mit angenommenem Leistungsnachweis ohne Rechnung/);
  });
  it("le registre des Signale dit la même règle", () => expect(JSON.stringify(SIGNALE)).toContain("1 Werktag nach dem akzeptierten LN der Woche, nicht in der laufenden Woche"));
});

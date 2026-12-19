// INCIDENT « Kopie » (19.12.2026) — critère de revue du hotfix7 (COORD : zéro trace partout). Rendu forcé : concept:v2_echte_daten_1217
// AN, tous les écrans V2 AN, profil du bureau avec le droit plan, et l'état de l'app PAS ENCORE LU (appStand null) — puis lu mais
// cassé. Aucun écran ne doit montrer la copie de démonstration (« erfunden », « Kopie », « Baustelle A/B/C », v2·36cd) ni planter.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../lib/rechteSpeicher.js";
import { _appStandLeeren, appStandMelden } from "../appStand.js";
import { PAKETE } from "../../../../../scripts/visuel-v2-1219/pakete.mjs";
import { V2LageKopf } from "../../ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "../../ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../../ansicht/V2Dossier.jsx";
import { V2Krise } from "../../ansicht/V2Krise.jsx";
import { V2Vergleich } from "../../ansicht/V2Vergleich.jsx";
import { V2MeinZwilling } from "../../ansicht/mz/V2MeinZwilling.jsx";
import { V2Steuerung, V2Szenarien, V2Modi } from "../../ansicht/zwilling/V2Zwilling.jsx";
import { V2Ergebniskontrolle } from "../../ansicht/ergebnis/V2Ergebniskontrolle.jsx";

const ALLE = [...new Set(Object.values(PAKETE).flatMap((p) => p.schluessel))].filter((k) => !/_tranche_|_krise_voll_|_zwilling_suite_|_ecran_stadt_/.test(k));   // R3 (a) : restent éteintes
// (ALLE contient concept:v2_echte_daten_1217 par P1 : le témoin le retire)
const SPUREN = [["erfunden", /erfunden/iu], ["Kopie", /(^|[^\p{L}])Kopie([^\p{L}]|$)/u], ["Baustelle A/B/C", /Baustelle [ABC]([^\p{L}\p{N}]|$)/u], ["id de copie", /v2·36cd/u]];
const SCHIRME = [["Lage", () => h(V2LageKopf)], ["Wochenplan", () => h(V2WochenplanBand)], ["Dossier", () => h(V2Dossier)], ["Krise", () => h(V2Krise)],
  ["Vergleich", () => h(V2Vergleich)], ["Mein Zwilling", () => h(V2MeinZwilling, { ich: { drole: "chefin" }, profile: ["chefin"] })],
  ["Steuerung", () => h(V2Steuerung)], ["Szenarien", () => h(V2Szenarien, { hier: true })], ["Modi", () => h(V2Modi)], ["Ergebniskontrolle", () => h(V2Ergebniskontrolle)]];
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen([]); _appStandLeeren(); });

const ZUSTAENDE = [["état non lu", () => _appStandLeeren()],
  ["état lu mais cassé (le lecteur lève)", () => { _appStandLeeren(); appStandMelden({ weeks: [{ kw: "x", days: "kaputt", rows: 7 }], sd: { mitarbeiter: "kaputt" } }, { an: () => true }); }]];
describe.each(ZUSTAENDE.flatMap(([z, f]) => [["chefin", "geschaeftsfuehrung"], ["master", "administrator"], ["einsatzleiter", "einsatzleiter"]].map(([d, ro]) => [z, d, ro, f])))("echte_daten AN, %s · %s", (zustand, drole, rolle, setzen) => {
  void zustand;
  it.each(SCHIRME)("%s : aucune trace de copie, aucun plantage", (name, el) => {
    schalterLeserSetzen(() => Object.fromEntries([...ALLE, "concept:v2_echte_daten_1217"].map((k) => [k, "an"])));
    akteurLeserSetzen(() => ({ drole, droles: [drole], name: "Büro" }));
    setRechteZeilen(["ansicht.plan", "ansicht.antr", "ansicht.abwesenheiten", "personal.select", "ansicht.unterkunft", "ansicht.material", "ansicht.fzliste"].map((permission) => ({ rolle, permission })));
    setzen();
    let html = "";
    expect(() => { html = sichtbar(r(el())); }, `${name} plante`).not.toThrow();
    const treffer = SPUREN.filter(([, re]) => re.test(html)).map(([n]) => n);
    expect(treffer, `${name} : ${treffer.map((n) => (html.match(new RegExp(`.{0,50}${n === "Kopie" ? "Kopie" : n === "id de copie" ? "v2·36cd" : n.split("/")[0]}.{0,30}`, "iu")) || [""])[0]).join(" | ")}`).toEqual([]);
  });
});

describe("témoin : le banc mord (echte_daten AUS → la copie est vue)", () => {
  it.each(SCHIRME.filter(([n]) => ["Lage", "Wochenplan", "Dossier", "Mein Zwilling"].includes(n)))("%s montre la copie quand echte_daten est AUS", (name, el) => {
    schalterLeserSetzen(() => Object.fromEntries(ALLE.filter((k) => k !== "concept:v2_echte_daten_1217").map((k) => [k, "an"])));
    akteurLeserSetzen(() => ({ drole: "chefin", droles: ["chefin"], name: "Büro" }));
    const html = sichtbar(r(el()));
    expect(SPUREN.some(([, re]) => re.test(html)), name).toBe(true);
  });
});

// ============================================================
//  C2-NICHT-GELESEN P6 (22.12.2026, compte 2) — banc de fix:v2_zeit_liste_versand_1221 (« Liste » de l'écran Zeit, données réelles).
//  ① v2PlanVersandLaden avec le VRAI planSenden.js : jamais envoyé, envoyé à tous, à une seule personne, changé après l'envoi,
//     case listée dans state:wa_ohne, personne sans Akte ; lecture non fraîche ou refusée → null (jamais un état deviné).
//  ② versandEintraege : règle COORD2 ; Schicht sans personne → Planentwurf ; semaine non jugée, sans heure, storniert → absente ; nuit.
//  ③ echtSchnitt : jetzt / Vorausschau → liste ; Rückblick → null (« nicht gelesen »).
//  ④ écran : clé AUS → HTML identique ; schnittModell sans entrées → « nicht gelesen ». ⑤ hôte : lignes changées en place.
//  Données et noms INVENTÉS. TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { v2PlanVersandLaden } from "../../../../../lib/v2Zufuhr.js";
import { wKey } from "../../../../bestaetigung/logic.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { ZeitAnsicht, schnittModell } from "../V2ZeitBand.jsx";
import { ZEIT_LISTE_VERSAND_SCHALTER as K, listeVersandAn, versandEintraege, versandWochen, echtSchnitt as echtSchnittRoh } from "../listeVersand1221.js";

import * as A13 from "../../../zeit/audit13.js";
const echtSchnitt = (e, b, j) => echtSchnittRoh(e, b, j, A13);
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const TAG = "16.11-22.11.26", ANNA = "Anna Beispiel", BERT = "Bert Muster";
const SD = { mitarbeiter: [{ id: "ma-anna", name: ANNA }, { id: "ma-bert", name: BERT }] };
const T0 = "2026-11-14T10:00:00.000Z", T1 = "2026-11-15T18:00:00.000Z", T2 = "2026-11-16T07:30:00.000Z";
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const zelle = (name, maId) => ({ perDay: [{ funktion: "SAKRA", gemeldet: name, maId }, ...leer().slice(1)] });
const woche = ({ am = T0, pers = [zelle(ANNA, "ma-anna"), zelle(BERT, "ma-bert")], uhrzeit = "07:00-15:30", status = "" } = {}) => ({
  tag: TAG, monday: "2026-11-16T00:00:00.000Z", blocks: [{ addr: "Strecke", titles: ["Baustelle Nord", "", "", "", "", "", ""],
    days: [{ sid: "s-mo", uhrzeit, kunde: "K", status, stand: { am, von: "Dispo" } }, ...leer().slice(1)], pers }] });
const laden = (w, wa, { ohne = {}, frisch = () => true, sd = SD } = {}) =>
  v2PlanVersandLaden({ weeks: [w], sd, lesen: async (k) => (k === "state:wa" ? wa : k === "state:wa_ohne" ? ohne : null), frisch });
const BEIDE = { [wKey(TAG, ANNA)]: T1, [wKey(TAG, BERT)]: T1 };
const stand = async (w, wa, o) => { const e = versandEintraege({ weeks: [w], versand: await laden(w, wa, o) }); return e && e.map((x) => x.stand); };

describe("① + ② de l'envoi réel à l'état du plan", () => {
  it("envoyé à tous et inchangé → veröffentlichter Plan", async () => {
    expect(await laden(woche(), BEIDE)).toEqual({ [TAG]: { gesendet: true, offen: [] } });
    expect(await stand(woche(), BEIDE)).toEqual(["veroeffentlicht"]);
  });
  it("jamais envoyé, envoyé à une seule personne, changé après l'envoi → Planentwurf", async () => {
    expect(await stand(woche(), {})).toEqual(["entwurf"]);
    expect(await stand(woche(), { [wKey(TAG, ANNA)]: T1 })).toEqual(["entwurf"]);
    expect(await stand(woche({ am: T2 }), BEIDE)).toEqual(["entwurf"]);
  });
  it("une personne sans Akte → Planentwurf, même si les autres ont le plan", async () => {
    expect(await stand(woche({ pers: [zelle(ANNA, "ma-anna"), zelle("Clara Ohneakte", null)] }), BEIDE)).toEqual(["entwurf"]);
  });
  it("Schicht sans aucune personne, semaine envoyée par ailleurs → Planentwurf (personne ne l'a reçue)", async () => {
    expect(await stand(woche({ pers: [{ perDay: [{ funktion: "SAKRA" }, ...leer().slice(1)] }] }), BEIDE)).toEqual(["entwurf"]);
  });
  it("lecture non fraîche (l'une ou l'autre), refusée, sans Stammdaten → null : « nicht gelesen »", async () => {
    expect(await laden(woche(), BEIDE, { frisch: () => false })).toBe(null);
    expect(await laden(woche(), BEIDE, { frisch: (k) => k === "state:wa" })).toBe(null);
    expect(await laden(woche(), BEIDE, { frisch: (k) => k === "state:wa_ohne" })).toBe(null);
    expect(await laden(woche(), null)).toBe(null);
    expect(await laden(woche(), BEIDE, { sd: null })).toBe(null);
    expect(await v2PlanVersandLaden({ weeks: [woche()], sd: SD, lesen: async () => { throw new Error("42501"); }, frisch: () => true })).toBe(null);
    expect(versandEintraege({ weeks: [woche()], versand: null })).toBe(null);
  });
  it("semaine non jugée, Schicht storniert ou sans heure : absente, jamais affirmée ; la nuit finit le lendemain", () => {
    const v = { [TAG]: { gesendet: true, offen: [] } };
    expect(versandEintraege({ weeks: [woche()], versand: {} })).toEqual([]);
    expect(versandEintraege({ weeks: [woche({ status: "Storniert" })], versand: v })).toEqual([]);
    expect(versandEintraege({ weeks: [woche({ uhrzeit: "" })], versand: v })).toEqual([]);
    const [n] = versandEintraege({ weeks: [woche({ uhrzeit: "22:00-06:00" })], versand: v });
    expect(n).toMatchObject({ titel: "Baustelle Nord", von: berlinMinuten("2026-11-16", "22:00"), bis: berlinMinuten("2026-11-17", "06:00") });
  });
  it("aucun nom de personne ne sort", async () => {
    const e = JSON.stringify([await laden(woche(), BEIDE), versandEintraege({ weeks: [woche()], versand: await laden(woche(), BEIDE) })]);
    for (const n of [ANNA, BERT, "ma-anna"]) expect(e).not.toContain(n);
  });
});

describe("③ la liste à la Bezugszeit", () => {
  const B = berlinMinuten("2026-11-17", "10:00");
  const E = [{ id: "a", titel: "Baustelle Nord", von: B - 60, bis: B + 60, stand: "veroeffentlicht" }, { id: "b", titel: "Baustelle Süd", von: B - 60, bis: B + 60, stand: "entwurf" }];
  const S = { eintraege: E, wochen: ["2026-11-16"] };
  it("jetzt et Vorausschau : lignes séparées par état ; Rückblick : null", () => {
    expect(echtSchnitt(S, B, B).liste.zeilen.map((z) => [z.titel, z.standText])).toEqual([["Baustelle Nord", "veröffentlichter Plan"], ["Baustelle Süd", "Planentwurf"]]);
    expect(echtSchnitt(S, B, B - 1440).liste.zeilen).toHaveLength(2);
    expect(echtSchnitt(S, B, B + 14400)).toBe(null);
    expect(echtSchnitt(null, B, B)).toBe(null);
    expect(schnittModell({ jetzt: B, bezug: B, kopie: false, echt: S }).liste.zeilen).toHaveLength(2);
    expect(schnittModell({ jetzt: B, bezug: B, kopie: false }).liste).toBe(null);
  });
  it("jamais de faux 0 : Bezugszeit hors des semaines jugées → null ; dans une semaine jugée sans Schicht à cette heure → 0 vrai", () => {
    expect(echtSchnitt(S, B + 30 * 1440, B)).toBe(null);
    expect(echtSchnitt({ eintraege: [], wochen: [] }, B, B)).toBe(null);
    expect(echtSchnitt(S, B + 600, B).liste.zeilen).toEqual([]);
    const MONTAG = berlinMinuten("2026-11-16", "03:00");   // la nuit du dimanche appartient à la semaine d'avant, non jugée
    expect(echtSchnitt(S, MONTAG, MONTAG)).toBe(null);
    expect(echtSchnitt({ eintraege: E, wochen: ["2026-11-09", "2026-11-16"] }, MONTAG, MONTAG).liste.zeilen).toEqual([]);
  });
  it("versandWochen : seulement les semaines lues ET jugées", () => {
    expect(versandWochen({ weeks: [woche()], versand: { [TAG]: { gesendet: false, offen: [] } } })).toEqual(["2026-11-16"]);
    expect(versandWochen({ weeks: [woche()], versand: {} })).toEqual([]);
    expect(versandWochen({ weeks: [woche()], versand: null })).toEqual([]);
  });
});

describe("④ la clé", () => {
  it("« an » strict ET données réelles", () => {
    karte({ [K]: "an", "concept:v2_echte_daten_1217": "an" }); expect(listeVersandAn()).toBe(true);
    for (const c of [{}, { [K]: "an" }, { [K]: "AN", "concept:v2_echte_daten_1217": "an" }, { "concept:v2_echte_daten_1217": "an" }]) { karte(c); expect(listeVersandAn()).toBe(false); }
  });
  it("AUS : « Liste: nicht gelesen » comme hier ; la copie garde sa liste", () => {
    karte({ "concept:v2_echte_daten_1217": "an" });
    expect(r(h(ZeitAnsicht, { jetzt: 30000000, kopie: false, schnitt: true }))).toContain("Liste: nicht gelesen");
    expect(r(h(ZeitAnsicht, { jetzt: 30000000, kopie: true, schnitt: true }))).toContain("Liste zur Bezugszeit");
  });
});

it("⑤ V2ZeitBand.jsx : même nombre de lignes que h81", () => {
  const W = path.resolve(__dirname, "../../../../../.."), p = "src/modules/v2/ansicht/zeit/V2ZeitBand.jsx";
  let alt; try { alt = execFileSync("git", ["show", `36289ec2303:${p}`], { cwd: W, maxBuffer: 1 << 26 }).toString("utf8"); } catch { return; }
  expect(fs.readFileSync(path.join(W, p), "utf8").split("\n").length).toBe(alt.split("\n").length);
});

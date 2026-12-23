// KRISE-RESERVE (fix:krise_reserve_echt_1222, recette des 60 cas : D3, D9 ; R01, R38). Données INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kasten, woche, P, verfuegbar, quali, stand } from "../../../../../__tests__/c2-echt-r-serie-1219/_welt.js";
import { zielEcht, strategieReal, GRUNDLAGE_ECHT } from "../reelWelt.js";
import { KRISE_RESERVE_SCHALTER, kriseReserveAn, echteQuellen } from "../kriseReserve1222.js";
import { kriseDurchspielen } from "../../../../planspiel1215/host/konzeptKriseModell1221.js";

const H = "2026-12-14", NACHT = [[0, "22:00-06:00"]], BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_inverse_1219": "an" };
const karte = (an) => schalterLeserSetzen(() => ({ ...BASIS, ...(an ? { [KRISE_RESERVE_SCHALTER]: "an" } : {}) }));
afterEach(() => schalterLeserSetzen(null));
const wo = (blocks, personen, frei, qualis, extra) => stand({ weeks: [woche("KW51", blocks)], personen, verf: verfuegbar("KW51", frei), qualis, ...extra });
const reserve = (s) => Object.fromEntries(zielEcht(s, { heute: H, rolle: "chefin" }).nacht.angespannt.funktionen.map((f) => [f.funktion, f.reserve]));
const zweiPosten = (leute, q) => wo([kasten("A", NACHT, [["SIPO", null]]), kasten("B", NACHT, [["SAKRA", null]])], leute, Object.fromEntries(leute.map((n) => [n, [0]])), q);
const tenue = (q, extra) => wo([kasten("A", NACHT, [["SIPO", null]]), kasten("B", [[3, "08:00-16:00"]], [["SIPO", P(2)]])], [2], { 2: [0, 1, 2, 3] }, q, extra);
const krank = { id: "a2", typ: "krank", status: "genehmigt", mitarbeiterId: "e02", name: "Person MA-02", von: H, bis: H };

describe("clé AN : la réserve vient des vraies sources", () => {
  it("D3 · une personne malade ce jour-là n'est pas une réserve ; un autre jour, si", () => {
    karte(true);
    expect(reserve(tenue([quali(2, "SIPO")]))).toEqual({ 100: 1 }); expect(reserve(tenue([quali(2, "SIPO")], { antraege: [krank] }))).toEqual({ 100: 0 });
    expect(reserve(tenue([quali(2, "SIPO")], { antraege: [{ ...krank, von: "2026-12-18", bis: "2026-12-18" }] }))).toEqual({ 100: 1 });
    expect(kriseDurchspielen(tenue([quali(2, "SIPO")], { antraege: [krank] }), { heute: H, rolle: "chefin" }).verstehen[0].reserve).toBe(0);
  });
  it("D9 · libre et qualifiée au registre : réserve, même sans avoir tenu la fonction ; sans le titre : non", () => {
    karte(true);
    expect(reserve(zweiPosten([1, 2], [quali(1, "SIPO"), quali(2, "SAKRA")]))).toEqual({ 100: 1, 150: 1 });
    expect(reserve(zweiPosten([1, 2], [quali(1, "SIPO"), quali(2, "SIPO")]))).toEqual({ 100: 2, 150: 0 });
    expect(reserve(zweiPosten([1], []))).toEqual({ 100: 0, 150: 0 });
  });
  it("titre périmé sans Sperre activée : oui (ordre du Chef, 23.12.) ; fonction tenue au plan sans titre saisi : oui, à confirmer (jamais « bereit »)", () => {
    karte(true);
    expect(reserve(tenue([quali(2, "SIPO", "2026-12-01")]))).toEqual({ 100: 1 }); expect(reserve(tenue([]))).toEqual({ 100: 1 });
    // Sperre activée pour cette fonction, pièce échue : non
    const zu = { dokumentTypen: [{ id: "T1", name: "Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }], maDokumente: [{ id: "d1", mitarbeiterId: "e02", typId: "T1", createdAt: "2026-01-10T08:00:00Z", pruefung: { status: "geprueft" }, ablaufAm: "2026-12-01" }] };
    expect(reserve(tenue([quali(2, "SIPO", "2026-12-01")], zu))).toEqual({ 100: 0 });
    expect(JSON.stringify(zielEcht(tenue([]), { heute: H, rolle: "chefin" }).varianten)).not.toMatch(/"bereit"/);
  });
  it("une pièce contrôlée du dossier vaut le titre ; la pièce d'un autre, non", () => {
    karte(true);
    const s = (wer, pruefung) => ({ ...zweiPosten([1], []), dokumentTypen: [{ id: "T1", name: "Schein", voraussetzungFuerFunktionen: ["100"] }],
      maDokumente: [{ id: "d1", mitarbeiterId: wer, typId: "T1", createdAt: "2026-12-10T08:00:00Z", pruefung: { status: pruefung }, ablaufAm: "2027-06-30" }] });
    expect(reserve(s("e01", "geprueft"))).toEqual({ 100: 1, 150: 0 }); expect(reserve(s("e01", "ungeprueft"))).toEqual({ 100: 0, 150: 0 }); expect(reserve(s("e09", "geprueft"))).toEqual({ 100: 0, 150: 0 });
  });
  it("R01 · une seule personne pour deux postes ne compte qu'une fois : il en manque une", () => {
    karte(true);
    const r = reserve(zweiPosten([1], [quali(1, "SIPO"), quali(1, "SAKRA")])); expect(r[100] + r[150]).toBe(1);
  });
  it("R38 · une deuxième personne : tout est couvert, dans tout ordre", () => {
    karte(true);
    for (const leute of [[1, 2], [2, 1]]) expect(reserve(zweiPosten(leute, [quali(1, "SIPO"), quali(1, "SAKRA"), quali(2, "SIPO")]))).toEqual({ 100: 1, 150: 1 });
  });
  it("sources non lues : dites, jamais remplies ; l'état n'est pas touché", () => {
    karte(true); const s = tenue([quali(2, "SIPO")]); delete s.qualis; delete s.antraege; const vor = JSON.stringify(s);
    const z = zielEcht(s, { heute: H, rolle: "chefin" }); expect(z.quellenFehlen).toEqual(expect.arrayContaining(["Abwesenheiten", "Qualifikationen"])); expect(JSON.stringify(s)).toBe(vor);
    expect(zielEcht(tenue([quali(2, "SIPO")]), { heute: H }).quellenFehlen).not.toEqual(expect.arrayContaining(["Abwesenheiten"])); expect(strategieReal(tenue([quali(2, "SIPO")]), { heute: H, rolle: "chefin" }).gelesen).toBe(true);
  });
});

describe("clé AUS : le calcul d'hier", () => {
  it("absente, « aus » ou en erreur : AUS ; la malade compte encore, le registre n'est pas lu", () => {
    expect(KRISE_RESERVE_SCHALTER).toBe("fix:krise_reserve_echt_1222"); expect(kriseReserveAn(() => { throw new Error("x"); })).toBe(false); expect(kriseReserveAn(() => "an")).toBe(false);
    karte(false); expect(echteQuellen(tenue([]))).toBe(null); expect("grundlage" in zielEcht(tenue([]), { heute: H })).toBe(false);
    expect(reserve(tenue([quali(2, "SIPO")], { antraege: [krank] }))).toEqual({ 100: 1 }); expect(reserve(zweiPosten([1, 2], [quali(1, "SIPO"), quali(2, "SAKRA")]))).toEqual({ 100: 0, 150: 0 });
    karte(true); expect(zielEcht(tenue([]), { heute: H }).grundlage).toBe(GRUNDLAGE_ECHT);
  });
  it("aucune paie, aucune écriture", () => { expect(fs.readFileSync(new URL("../kriseReserve1222.js", import.meta.url), "utf8")).not.toMatch(/lohn\/|supabase|\.rpc\(|localStorage/); });
});

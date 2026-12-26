// ============================================================
//  Z1 · Q2 6.K2 (13.12.2026) — Chat : « un message reste lié à sa Schicht ; un problème déclaré devient un événement de
//  la boucle » (clé zwilling:q2_konzept_1213).
//  ① la source pure : le message « Problem melden » non lu (la définition du Cockpit), lié à la Schicht UNIQUE que le plan
//     donne à la personne ce jour-là ; aucune ou plusieurs → « ohne Schicht » ; jamais le texte libre ;
//  ② la règle `problem_gemeldet` : dans la file sous la clé seulement, sans pastille de menu ;
//  ③ le hook (useC2Quellen) : AUS = le même objet gelé vide, aucune requête ; AN = la source, et seulement pour un profil
//     qui lit le thème « problem ». Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as F from "../../../data/backendFlag.js";
import { useC2Quellen, C2_LEER } from "../../../hooks/useC2Quellen.js";
import { entscheidungenFuer, Q2_REGELN, zaehlerFuerMenue } from "../../../lib/entscheidungen.js";
import { themenVon } from "../../../lib/roles.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { problemGemeldetQuelle, offenesProblem } from "../q2/chatProblem.js";

afterEach(() => { F._readFromFuerBank({}); vi.restoreAllMocks(); });

const leer = (u) => ({ uhrzeit: u, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const block = (titel, tage, namen, uhr = "06:00-14:30 P30") => ({ titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? titel : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer(tage.includes(d) ? uhr : "")),
  pers: namen.map((n) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: n, funktion: "100" }])) })) });
// KW 50 (07.12–13.12.2026) : A sur « Nord » lundi–mercredi ; B sur « Nord » ET « Süd » le jeudi (deux Schichten).
const DATA = { weeks: [{ tag: "KW50-q2", monday: "2026-12-07", blocks: [
  block("Baustelle Nord · Gleis 3", [0, 1, 2, 3], ["Person A (erfunden)", "Person B (erfunden)"]),
  block("Baustelle Süd · Weiche 12", [3], ["Person B (erfunden)"], "15:00-23:00 P30")] }] };
const ts = (iso) => new Date(iso).getTime();
const MSGS = [
  { id: "p1", maId: "m1", name: "Person A (erfunden)", from: "ma", topic: "problem", text: "⚠ PROBLEM · Rückenschmerzen, kann nicht heben", ts: ts("2026-12-08T09:30:00Z"), rd: false },
  { id: "p2", maId: "m2", name: "Person B (erfunden)", from: "ma", topic: "problem", text: "zwei Schichten", ts: ts("2026-12-10T09:30:00Z"), rd: false },
  { id: "p3", maId: "m1", name: "Person A (erfunden)", from: "ma", topic: "problem", text: "Sonntag", ts: ts("2026-12-13T09:30:00Z"), rd: false },
  { id: "p4", maId: "m1", name: "Person A (erfunden)", from: "ma", topic: "problem", text: "gelesen", ts: ts("2026-12-08T10:00:00Z"), rd: true },
  { id: "p5", maId: "m1", name: "Person A (erfunden)", from: "ma", topic: "lohn", text: "Lohnfrage", ts: ts("2026-12-08T10:00:00Z"), rd: false },
  { id: "p6", maId: "m1", name: "Büro", from: "dispo", topic: "problem", text: "Antwort", ts: ts("2026-12-08T11:00:00Z"), rd: false },
];

describe("① la source : le problème déclaré, lié à sa Schicht", () => {
  it("seuls les problèmes non lus du Mitarbeiter ; Schicht unique liée ; aucune ou plusieurs → ohne Schicht", () => {
    const q = problemGemeldetQuelle(MSGS, DATA);
    expect(q.map((x) => x.id)).toEqual(["p1", "p2", "p3"]);
    const [a, b, c] = q;
    expect(a).toMatchObject({ person: "Person A (erfunden)", tag: "2026-12-08", baustelle: "Baustelle Nord · Gleis 3" });
    expect(a.schicht).toMatchObject({ weekTag: "KW50-q2", block: 0, tag: 1 });
    expect(a.schicht.konvId).toMatch(/^s_/);
    expect(a.grund).toBe("Problem gemeldet · Schicht Di 08.12. · Baustelle Nord · Gleis 3");
    expect(b.schicht).toBe(null);
    expect(b.grund).toBe("Problem gemeldet · ohne Schicht");
    expect(c.schicht).toBe(null);
    expect(JSON.stringify(q)).not.toMatch(/Rücken|heben|zwei Schichten|Sonntag/);
  });
  it("pas lu → undefined (la règle se tait) ; illisible → null ; sans plan → aucune Schicht liée", () => {
    expect(problemGemeldetQuelle(undefined, DATA)).toBe(undefined);
    expect(problemGemeldetQuelle(null, DATA)).toBe(null);
    expect(problemGemeldetQuelle("x", DATA)).toBe(null);
    expect(problemGemeldetQuelle(MSGS, null).every((x) => x.schicht === null)).toBe(true);
    expect(offenesProblem(MSGS[0])).toBe(true);
    expect(offenesProblem(MSGS[3])).toBe(false);
  });
});

describe("② la règle problem_gemeldet", () => {
  const welt = (extra = {}) => ({ jetzt: "2026-12-13T10:00:00.000Z", problemGemeldet: problemGemeldetQuelle(MSGS, DATA), ...extra });
  it("AUS (absente, « aus », « AN ») : aucune entrée ; AN : un fait par problème, chez l'Einsatzleitung", () => {
    for (const k of [{}, { [Q2_SCHALTER]: "aus" }, { [Q2_SCHALTER]: "AN" }]) {
      F._readFromFuerBank(k);
      expect(entscheidungenFuer("einsatzleiter", welt()).filter((e) => e.regel === "problem_gemeldet")).toEqual([]);
    }
    F._readFromFuerBank({ [Q2_SCHALTER]: "an" });
    const f = entscheidungenFuer("einsatzleiter", welt()).filter((e) => e.regel === "problem_gemeldet");
    expect(f.length).toBe(3);
    expect(JSON.stringify(f)).toContain("Problem gemeldet");
    expect(JSON.stringify(f)).toContain("Baustelle Nord · Gleis 3");
    expect(JSON.stringify(f)).not.toMatch(/Rücken|heben/);
  });
  it("la règle porte sa clé, ne compte pas au menu, et se tait sans source", () => {
    expect(Q2_REGELN.map((r) => [r.regel, r.schalter, r.pastille, r.nurWennGefragt])).toEqual([["problem_gemeldet", Q2_SCHALTER, false, true], ["nk_massnahme_fehlt", "qm:nk_massnahme_fehlt_1226", undefined, true]]);   // 26.12. RADAR : die zweite Regel, eigener Schalter
    F._readFromFuerBank({ [Q2_SCHALTER]: "an" });
    expect(entscheidungenFuer("einsatzleiter", { jetzt: "2026-12-13T10:00:00.000Z" }).filter((e) => e.regel === "problem_gemeldet")).toEqual([]);
    const mit = zaehlerFuerMenue("einsatzleiter", welt());
    F._readFromFuerBank({});
    expect(zaehlerFuerMenue("einsatzleiter", welt())).toEqual(mit);
  });
});

describe("③ le hook useC2Quellen", () => {
  function lauf(props, msgs) {
    const qc = new QueryClient();
    if (msgs !== undefined) qc.setQueryData(["q2", "msgs"], msgs);
    const raus = [];
    function Sonde() { raus.push(useC2Quellen(props)); return null; }
    renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /><Sonde /></QueryClientProvider>);
    return { raus, qc };
  }
  it("AUS : le même objet gelé vide, aucune requête montée", () => {
    for (const k of [{}, { [Q2_SCHALTER]: "aus" }]) {
      F._readFromFuerBank(k);
      const { raus, qc } = lauf({ drole: "einsatzleiter", data: DATA });
      expect(raus[0]).toBe(C2_LEER);
      expect(qc.getQueryCache().getAll().length).toBe(0);
    }
  });
  it("AN : la source pour un profil qui lit le thème « problem » ; rien pour un autre profil", () => {
    F._readFromFuerBank({ [Q2_SCHALTER]: "an" });
    expect(themenVon("einsatzleiter")).toContain("problem");
    const w = lauf({ drole: "einsatzleiter", data: DATA }, MSGS).raus[0];
    expect(w.problemGemeldet.map((x) => x.id)).toEqual(["p1", "p2", "p3"]);
    const ohne = ["lohn", "kraftstoff", "fuhrpark", "material", "verwaltung"].find((d) => !themenVon(d).includes("problem"));
    if (ohne) expect(lauf({ drole: ohne, data: DATA }, MSGS).raus[0]).toBe(C2_LEER);
    expect(lauf({ drole: "einsatzleiter", data: DATA }).raus[0]).toEqual({ wirdGelesen: ["problemGemeldet"] });   // pas encore lu : la règle se tait (aucun problemGemeldet), la bande dit « wird geladen »
  });
});

// ============================================================
//  PROFIL-DEV (06.12) — LOT 1 « DESTINATAIRES PAR PROFIL COCKPIT », CÔTÉ CLIENT (clé netz:profil_empfang_1206).
//  Données inventées (ids « u-… »), aucun nom réel, aucune donnée de paie. Pas de DOM : react-dom/server, miniHooks.
//   ① clé AUS = la prod 8de12a0ec2 À L'OCTET : la batterie _profil-hier-batterie.jsx (formes, filtres, refus, deux rendus)
//      rend les md5 relevés sur l'arbre de la prod (UTC et Europe/Berlin : identiques)
//   ② clé AN, logique pure : `profil` gardé (liste fermée), tâche du profil (sans personne), Meine Schritte des membres,
//      relais par un membre, profil vide → Leitung, lecture tombée → refus (rien d'écrit)
//   ③ clé AN, gestes : « Erledigt und weitergeben » vers une étape à profil (membres / profil vide → Leitung, visible dans
//      les Meine Schritte de la Leitung — exigence M3 (c)) ; un membre relaie une tâche du profil ; le moteur de chaînes pose
//      l'étape 1 au profil ; « Vom Profil erledigt » (sans nom)
//   ④ clé AN, écrans : « Für das Profil », « Vom Profil erledigt », le choix « Profil (Cockpit) » de l'éditeur (AUS : absent)
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const TODO = vi.hoisted(() => ({ liste: [], gespeichert: [] }));
vi.mock("../../todo/repository.js", () => ({ todoRepository: {
  uebersicht: async () => ({ todos: TODO.liste }),
  todoSpeichern: async (t) => { TODO.gespeichert.push(t); TODO.liste.push(t); return t; },
} }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { hierBatterie, md5, KETTE, MODELL_P, F, T_PERSON, T_PROFIL, T_PROFIL_FERTIG } from "./_profil-hier-batterie.jsx";
import {
  ablaufPruefen, ablaufNutzlast, ablaufKopie, folgeAufgabeEntwurf, folgeAufgabeId, meineFolgeAufgaben, weitergabePruefen,
  imProfilErledigt, profilEmpfaengerAus, schrittMitProfil,
} from "../ablauf.js";
import { ablaufGesten, _bancToreSetzen, _bancClientSetzen } from "../ablaufRepository.js";
import { folgeAusfuehren, _bancEmpfaengerSetzen, _bancProfilSetzen } from "../ablaufKette.js";
import { PROFIL_SCHALTER, ABLAUF_PROFILE } from "../profilEmpfang.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";

/** Relevés sur l'arbre de la prod 8de12a0ec2 (même batterie, UTC et Europe/Berlin). */
const HIER = Object.freeze({ kopie: "3cbf8861e31fb25a35871f825e6e834e", nutzlast: "70f560bce7d58c67fabf6ecf44cd7221",
  formular: "b0b5c192e63a572491752a830fb8697f", pruefen: "f5bf586edd91ad8184075ab301c2e4f4", pruefen_ohne: "82380d1e263b6093f3c7535690fcdd75",
  entwurf: "23f895680e993d5543e3b03fe21db62c", meine_el: "29a34dc77d4da25effb1ad0467cd6791", meine_tl: "d751713988987e9331980363e24189ce",
  pruefen_tl: "ce04253e91c6b9546e30d0b4d36df129", pruefen_el: "e85b488045696470a7150ae3571f8419", lage: "1295d0639d1d47321f06cc0b02324f23",
  meine_html: "ddedb1d88319b4761343dbfd7481cb4c", verwaltung_html: "5fa3a66d127b9cb31fddd311d4e31200", gesamt: "4ba71450d619dc514d4796c80e9066e7" });

const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
const AN = { ...BASIS, [PROFIL_SCHALTER]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const kopieAN = () => ({ ...KETTE, kontext: { ...KETTE.kontext, folge: ablaufKopie(MODELL_P, F) } });

beforeEach(() => { karte(BASIS); TODO.liste = []; TODO.gespeichert = []; _bancToreSetzen(null); _bancClientSetzen(null); _bancEmpfaengerSetzen(null); _bancProfilSetzen(null); });

describe("① clé AUS = la prod d'hier, à l'octet", () => {
  it("la batterie rend les md5 de 8de12a0ec2", () => {
    const r = hierBatterie();
    const ist = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, md5(v)]));
    expect({ ...ist, gesamt: md5(r) }).toEqual(HIER);
    console.log(`[P1] md5 client AUS = ${md5(r)} (prod 8de12a0ec2 : ${HIER.gesamt}) · TZ=${process.env.TZ || "?"}`);
  });
  it("« autre valeur » que an = AUS", () => {
    karte({ ...BASIS, [PROFIL_SCHALTER]: "aus" });
    expect(md5(hierBatterie())).toBe(HIER.gesamt);
    karte({ ...BASIS, [PROFIL_SCHALTER]: "AN" });
    expect(md5(hierBatterie())).toBe(HIER.gesamt);
  });
});

describe("② clé AN : la logique pure", () => {
  beforeEach(() => karte(AN));
  it("`profil` gardé dans la charge, le formulaire et la copie figée ; liste fermée", () => {
    expect(ablaufPruefen(MODELL_P, { funktionen: F })).toEqual({ ok: true });
    expect(ablaufNutzlast(MODELL_P).schritte.map((s) => s.profil || null)).toEqual(["teamleiter", null, "lohn"]);
    expect(ablaufKopie(MODELL_P, F).schritte.map((s) => s.profil || null)).toEqual(["teamleiter", null, "lohn"]);
    for (const p of ["chefin", "gf", "mitarbeiter", 3]) {
      const m = { ...MODELL_P, schritte: [{ ...MODELL_P.schritte[0], profil: p }] };
      expect(ablaufPruefen(m, { funktionen: F }).refus, String(p)).toMatchObject({ code: "profil", nr: 1 });
    }
    expect(ABLAUF_PROFILE).not.toContain("chefin");
    expect(ABLAUF_PROFILE).toHaveLength(14);
  });
  it("la tâche du profil n'a pas de personne ; sans rolle, la tâche d'hier", () => {
    const k = kopieAN();
    const t = folgeAufgabeEntwurf({ kette: k, nr: 1, empfaengerId: null, heute: "2026-12-07", rolle: "teamleiter" });
    expect(t).toMatchObject({ besitzerId: null, besitzerRolle: "teamleiter", status: "zugewiesen", id: folgeAufgabeId(k.id, 1) });
    const p = folgeAufgabeEntwurf({ kette: k, nr: 2, empfaengerId: "u-el", heute: "2026-12-07" });
    expect(p).toMatchObject({ besitzerId: "u-el", besitzerRolle: null });
  });
  it("Meine Schritte : chaque membre voit la tâche du profil ; un autre profil non ; relais par un membre", () => {
    const todos = [T_PERSON, T_PROFIL, T_PROFIL_FERTIG];
    expect(meineFolgeAufgaben(todos, "u-tl", ["teamleiter"]).map((t) => t.id)).toEqual([T_PROFIL.id]);
    expect(meineFolgeAufgaben(todos, "u-tl2", ["teamleiter"]).map((t) => t.id)).toEqual([T_PROFIL.id]);
    expect(meineFolgeAufgaben(todos, "u-ks", ["kraftstoff"])).toEqual([]);
    expect(meineFolgeAufgaben(todos, "u-el", ["einsatzleiter"]).map((t) => t.id)).toEqual([T_PERSON.id]);
    const k = kopieAN();
    expect(weitergabePruefen({ kette: k, aufgabe: T_PROFIL, kontoId: "u-tl2", rollen: ["teamleiter"] })).toMatchObject({ nr: 1, naechster: { nr: 2 } });
    expect(weitergabePruefen({ kette: k, aufgabe: T_PROFIL, kontoId: "u-ks", rollen: ["kraftstoff"] }).refus.code).toBe("nicht_dein_schritt");
    expect(imProfilErledigt(todos, ["lohn"], "2026-11-30").map((t) => t.id)).toEqual([T_PROFIL_FERTIG.id]);
    expect(imProfilErledigt(todos, ["lohn"], "2026-12-08")).toEqual([]);
    expect(imProfilErledigt(todos, ["teamleiter"], null)).toEqual([]);
  });
  it("le profil a des membres → le profil ; aucun → la Leitung ; lecture tombée → refus", () => {
    expect(profilEmpfaengerAus({ profil: "lohn", anzahl: 2, besetzt: true }, "lohn")).toEqual({ rolle: "lohn" });
    expect(profilEmpfaengerAus({ profil: "lohn", anzahl: 0, besetzt: false }, "lohn")).toEqual({ rolle: "chefin", ohneMitglied: true });
    expect(profilEmpfaengerAus({ fehler: "x", code: "55000" }, "lohn").refus.code).toBe("empfaenger_ungelesen");
    expect(profilEmpfaengerAus({ profil: "qm", anzahl: 1 }, "lohn").refus.code).toBe("empfaenger_ungelesen");
    expect(schrittMitProfil({ profil: "teamleiter" })).toBe(true);
    karte(BASIS);
    expect(schrittMitProfil({ profil: "teamleiter" })).toBe(false);
  });
});

describe("③ clé AN : les gestes", () => {
  beforeEach(() => karte(AN));
  const tore = (k, todos) => {
    const status = [];
    const t = { ketten: { holen: async () => k }, todos: {
      uebersicht: async () => ({ todos }),
      todoStatus: async (a) => { status.push(a); const x = todos.find((y) => y.id === a.id); if (x) { x.status = a.status; x.erledigtAm = "2026-12-07T10:00:00.000Z"; } return x; },
      todoSpeichern: async (a) => { todos.push(a); return a; } } };
    _bancToreSetzen(t);
    _bancClientSetzen({ rpc: async () => ({ data: { eingetragen: 3 }, error: null }) });
    return status;
  };
  it("étape suivante à profil : la tâche du profil ; profil vide : la Leitung, dans SES Meine Schritte (M3 c)", async () => {
    for (const [anzahl, rolle] of [[1, "lohn"], [0, "chefin"]]) {
      const k = kopieAN();
      const todos = [{ ...T_PERSON }];
      tore(k, todos);
      const gelesen = [];
      _bancProfilSetzen(async (p) => { gelesen.push(p); return { profil: p, anzahl, besetzt: anzahl > 0 }; });
      _bancEmpfaengerSetzen(async () => { throw new Error("le porteur d'une étape à profil ne se lit pas"); });
      const r = await ablaufGesten.weitergeben({ aufgabeId: T_PERSON.id, ich: { kontoId: "u-el", name: "Person EL", drole: "einsatzleiter" }, heute: "2026-12-07" });
      expect(r, String(anzahl)).toMatchObject({ erledigt: T_PERSON.id, weitergegeben: folgeAufgabeId(k.id, 3) });
      expect(gelesen).toEqual(["lohn"]);
      const neu = todos.find((t) => t.id === folgeAufgabeId(k.id, 3));
      expect(neu).toMatchObject({ besitzerId: null, besitzerRolle: rolle, abhaengigVon: T_PERSON.id });
      const m = await ablaufGesten.meine({ kontoId: rolle === "chefin" ? "u-gf" : "u-lb", rollen: [rolle], heute: "2026-12-07" });
      expect(m.schritte.map((z) => z.aufgabe.id)).toEqual([neu.id]);
      expect(m.schritte[0].schritt.profil).toBe("lohn");
    }
  });
  it("un membre relaie la tâche du profil ; l'autre membre la voit faite (« Vom Profil erledigt »), plus ouverte", async () => {
    const k = kopieAN();
    const todos = [{ ...T_PROFIL }];
    const status = tore(k, todos);
    _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: ["u-el"] }));
    const r = await ablaufGesten.weitergeben({ aufgabeId: T_PROFIL.id, ich: { kontoId: "u-tl", name: "Person TL", drole: "teamleiter" }, heute: "2026-12-07" });
    expect(r).toMatchObject({ erledigt: T_PROFIL.id, weitergegeben: folgeAufgabeId(k.id, 2) });
    expect(status).toEqual([expect.objectContaining({ id: T_PROFIL.id, status: "erledigt", rolle: "teamleiter", konto: "u-tl" })]);
    expect(todos.find((t) => t.id === folgeAufgabeId(k.id, 2))).toMatchObject({ besitzerId: "u-el", besitzerRolle: null });
    const andere = await ablaufGesten.meine({ kontoId: "u-tl2", rollen: ["teamleiter"], heute: "2026-12-07" });
    expect(andere.schritte).toEqual([]);
    expect(andere.imProfilErledigt.map((z) => [z.aufgabe.id, z.nr])).toEqual([[T_PROFIL.id, 1]]);
    expect(JSON.stringify(andere)).not.toMatch(/Person TL/);
    // un compte d'un autre profil ne relaie pas
    const fremd = await ablaufGesten.weitergeben({ aufgabeId: folgeAufgabeId(k.id, 2), ich: { kontoId: "u-ks", drole: "kraftstoff" }, heute: "2026-12-07" });
    expect(fremd.refus.code).toBe("nicht_dein_schritt");
  });
  it("le moteur de chaînes pose l'étape 1 au profil (sans lire de porteur)", async () => {
    const k = kopieAN();
    _bancProfilSetzen(async (p) => ({ profil: p, anzahl: 2, besetzt: true }));
    _bancEmpfaengerSetzen(async () => { throw new Error("pas de porteur pour une étape à profil"); });
    const r = await folgeAusfuehren(k, "folge_1", { person: "Person GF", drole: "chefin", heute: "2026-12-07" });
    expect(r.ok).toBe(true);
    expect(TODO.gespeichert).toEqual([expect.objectContaining({ id: folgeAufgabeId(k.id, 1), besitzerId: null, besitzerRolle: "teamleiter" })]);
  });
  it("lecture du profil tombée : rien n'est écrit", async () => {
    const k = kopieAN();
    const todos = [{ ...T_PERSON }];
    const status = tore(k, todos);
    _bancProfilSetzen(async () => ({ fehler: "x", code: null }));
    const r = await ablaufGesten.weitergeben({ aufgabeId: T_PERSON.id, ich: { kontoId: "u-el", drole: "einsatzleiter" }, heute: "2026-12-07" });
    expect(r.refus.code).toBe("empfaenger_ungelesen");
    expect(status).toEqual([]);
    expect(todos).toHaveLength(1);
  });
});

describe("④ clé AN : les écrans", async () => {
  it("« Für das Profil » sur la tâche du profil ; AUS : absent", () => {
    const start = [{ aufgabe: T_PROFIL, nr: 1, anzahl: 3, name: "Urlaub (Banc)", schritt: kopieAN().kontext.folge.schritte[0], naechster: null }];
    const html = () => renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-tl", drole: "teamleiter" }, gesten: { meine: async () => ({ schritte: [] }) }, start }));
    expect(html()).not.toContain("Für das Profil");
    karte(AN);
    expect(html()).toContain('data-profil="teamleiter"');
    expect(html()).toContain("Teamleiter");
  });

  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const sk = await import("../../../lib/schalterKarte.js");
  const { default: Meine } = await import("../components/MeineAblaufSchritte.jsx");
  const { default: Verwaltung } = await import("../components/AblaufVerwaltung.jsx");
  beforeEach(() => { zuruecksetzen(); });

  it("Meine Schritte AN : lit avec mes rôles ; « Vom Profil erledigt » sans nom ; AUS : l'appel d'hier", async () => {
    sk.schalterLeserSetzen(() => AN);
    const fertig = { aufgabe: T_PROFIL_FERTIG, nr: 3, anzahl: 3, name: "Urlaub (Banc)", schritt: { nr: 3, titel: "Für die Lohnabrechnung vermerken" } };
    const gesten = { meine: vi.fn(async () => ({ schritte: [], imProfilErledigt: [fertig] })), weitergeben: vi.fn() };
    const ich = { kontoId: "u-lb", name: "Person LB", drole: "lohn" };
    const b = await rendern(<Meine heute="2026-12-07" ich={ich} gesten={gesten} />, R);
    expect(gesten.meine).toHaveBeenCalledWith({ kontoId: "u-lb", rollen: ["lohn"], heute: "2026-12-07" });
    expect(text(b)).toContain("Vom Profil erledigt");
    expect(text(b)).toContain("Für die Lohnabrechnung vermerken");
    expect(finden(b, "data-geste", "erledigt")).toHaveLength(0);
    zuruecksetzen();
    sk.schalterLeserSetzen(() => BASIS);
    const g2 = { meine: vi.fn(async () => ({ schritte: [], imProfilErledigt: [fertig] })) };
    const b2 = await rendern(<Meine heute="2026-12-07" ich={ich} gesten={g2} />, R);
    expect(g2.meine).toHaveBeenCalledWith({ kontoId: "u-lb" });
    expect(text(b2)).not.toContain("Vom Profil erledigt");
  });

  it("l'éditeur : « Profil (Cockpit) » par étape sous la clé AN, et il part au serveur ; AUS : absent", async () => {
    for (const an of [false, true]) {
      zuruecksetzen();
      sk.schalterLeserSetzen(() => (an ? AN : BASIS));
      const repo = { lesen: vi.fn(async () => []), schreiben: vi.fn(async (m) => ({ ...m, version: 1 })) };
      const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
      const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
      const e = <Verwaltung heute="2026-12-07" ich={{ kontoId: "u-gf", name: "Person GF", drole: "chefin" }} repo={repo} stamm={stamm} gesten={gesten} netz={false} leitstand={false} qe={false} />;
      let b = await rendern(e, R);
      finden(b, "type", "button").find((k) => text(k) === "Neuer Ablauf").props.onClick();
      b = await rendern(e, R);
      const profilWahl = finden(b, "name", "profil-1");
      expect(profilWahl, String(an)).toHaveLength(an ? 1 : 0);
      if (!an) continue;
      // JosanWahl (jamais <select>) : ouvrir, puis choisir la ligne
      const wahl = async (name, wert) => {
        globalThis.document = { addEventListener() {}, removeEventListener() {} };   // pas de DOM : la liste ouverte écoute « ailleurs »
        finden(b, "name", name)[0].props.onClick();
        b = await rendern(e, R);
        finden(b, "data-wert", wert)[0].props.onClick();
        b = await rendern(e, R);
        delete globalThis.document;
      };
      finden(b, "name", "name")[0].props.onChange({ target: { value: "Urlaub Banc" } });
      finden(b, "name", "titel-1")[0].props.onChange({ target: { value: "Antrag prüfen" } });
      b = await rendern(e, R);
      await wahl("funktion-1", "verwaltung");
      await wahl("profil-1", "teamleiter");
      expect(text(finden(b, "name", "profil-1")[0])).toContain("Teamleiter");
      await finden(b, "data-geste", "speichern")[0].props.onClick();
      expect(repo.schreiben).toHaveBeenCalledTimes(1);
      expect(repo.schreiben.mock.calls[0][0].schritte[0]).toMatchObject({ funktion_id: "verwaltung", profil: "teamleiter" });
    }
  });
});

// ============================================================
//  LOT DP (M3, 08.12) — DOSSIERS FIGÉS AVANT LES PROFILS, CÔTÉ CLIENT (clé netz:dossier_profil_aktuell_1208).
//  Données inventées (ids « u-… »), aucun nom réel, aucune donnée de paie. Pas de DOM.
//   ① clé AUS : la lecture du modèle n'est JAMAIS appelée ; le geste rend ce qu'il rendait (tâche chez le porteur)
//   ② clé AN : l'étape figée sans profil prend celui du modèle → tâche du PROFIL ; parties → une tâche par partie ;
//      étape non complétée par le serveur (non reconnue, garde Lohn) → la règle d'avant ; lecture tombée → la règle d'avant
//   ③ clé AN : « Meine Ablauf-Schritte » voit la tâche d'une partie ; l'étape d'avant à parties est jugée sur ses parties ;
//      la liste des dossiers montre les parties ; une étape qui porte déjà un profil n'est jamais touchée
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const TODO = vi.hoisted(() => ({ liste: [], gespeichert: [] }));
vi.mock("../../todo/repository.js", () => ({ todoRepository: {
  uebersicht: async () => ({ todos: TODO.liste }),
  todoSpeichern: async (t) => { TODO.gespeichert.push(t); TODO.liste.push(t); return t; },
} }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { folgeAufgabeId, teilAufgabeId } from "../ablauf.js";
import { ablaufGesten, _bancToreSetzen, _bancClientSetzen } from "../ablaufRepository.js";
import { folgeAusfuehren, folgeVorgaengerLesen, _bancEmpfaengerSetzen, _bancProfilSetzen, _bancDossierSetzen } from "../ablaufKette.js";
import { ketteMitModell, DOSSIER_PROFIL_SCHALTER } from "../dossierProfil.js";
import { PROFIL_SCHALTER, TEILE_SCHALTER } from "../profilEmpfang.js";

const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", [PROFIL_SCHALTER]: "an", [TEILE_SCHALTER]: "an" };
const AN = { ...BASIS, [DOSSIER_PROFIL_SCHALTER]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const TEILE = [{ profil: "teamleiter", titel: "Teil TL", frist_werktage: 1 }, { profil: "kraftstoff", titel: "Teil KS", frist_werktage: 2 }];

const S = (nr, funktion_id, titel, extra = {}) => Object.freeze({ nr, funktion_id, funktion_name: funktion_id, titel, frist_werktage: 1, ...extra });
/** Un dossier ouvert le 02.12 : copie FIGÉE sans profil ni parties. */
const kette = (id = "funktion_folge:dp:anlass_1", schritte = [S(1, "verwaltung", "Prüfen"), S(2, "verwaltung", "Bearbeiten"), S(3, "einsatzleitung", "Teilen")]) =>
  Object.freeze({ id, kette: "funktion_folge", kontext: Object.freeze({ folge: Object.freeze({ modell: { id: "dp", version: 1, name: "DP" }, schritte: Object.freeze(schritte) }), anlass: "Anlass 1" }),
    schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }, { code: "folge_3", stand: "offen" }] });
const ANTWORT = (id = "funktion_folge:dp:anlass_1") => ({ ketten: [{ kette_id: id, schritte: [{ nr: 2, profil: "teamleiter" }, { nr: 3, teile: TEILE }] }] });

let leser;
beforeEach(() => {
  karte(BASIS); TODO.liste = []; TODO.gespeichert = [];
  _bancToreSetzen(null); _bancClientSetzen(null); _bancEmpfaengerSetzen(null); _bancProfilSetzen(null);
  leser = vi.fn(async (id) => ANTWORT(id === null ? undefined : id));
  _bancDossierSetzen(leser);
});

const tore = (k, todos) => {
  const rpc = [];
  _bancToreSetzen({ ketten: { holen: async () => k, liste: async () => [k] }, todos: {
    uebersicht: async () => ({ todos }),
    todoStatus: async (a) => { const x = todos.find((y) => y.id === a.id); if (x) x.status = a.status; return x; },
    todoSpeichern: async (a) => { todos.push(a); return a; } } });
  _bancClientSetzen({ rpc: async (n, p) => { rpc.push([n, p]); return { data: { eingetragen: p.p_nr + 1 }, error: null }; } });
  return rpc;
};
const ich = { kontoId: "u-vw", name: "Person VW", drole: "verwaltung" };
const t1 = (k) => ({ id: folgeAufgabeId(k.id, 1), status: "zugewiesen", refTabelle: "ketten", refId: k.id, besitzerId: "u-vw" });

describe("① clé AUS : l'app d'avant", () => {
  it("le geste pose la tâche chez le porteur de la fonction ; la lecture du modèle n'est jamais appelée", async () => {
    const k = kette(); const todos = [t1(k)];
    tore(k, todos);
    _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: ["u-vw2"] }));
    const r = await ablaufGesten.weitergeben({ aufgabeId: t1(k).id, ich, heute: "2026-12-08" });
    expect(r).toMatchObject({ erledigt: folgeAufgabeId(k.id, 1), weitergegeben: folgeAufgabeId(k.id, 2), eingetragen: true });
    expect(todos[1]).toMatchObject({ id: folgeAufgabeId(k.id, 2), besitzerId: "u-vw2" });
    expect(todos[1].besitzerRolle == null).toBe(true);
    expect(ketteMitModell(k, ANTWORT())).toBe(k);
    await ablaufGesten.meine({ kontoId: "u-vw" }); await ablaufGesten.liste();
    expect(leser).not.toHaveBeenCalled();
  });
});

describe("② clé AN : la remise", () => {
  beforeEach(() => karte(AN));

  it("l'étape figée sans profil prend le profil du modèle → la tâche du PROFIL (pas la personne)", async () => {
    const k = kette(); const todos = [t1(k)];
    const rpc = tore(k, todos);
    _bancProfilSetzen(async (p) => ({ profil: p, anzahl: 2, besetzt: true }));
    _bancEmpfaengerSetzen(async () => { throw new Error("pas de porteur : l'étape va au profil"); });
    const r = await ablaufGesten.weitergeben({ aufgabeId: t1(k).id, ich, heute: "2026-12-08" });
    expect(r).toMatchObject({ weitergegeben: folgeAufgabeId(k.id, 2), eingetragen: true });
    expect(todos[1]).toMatchObject({ id: folgeAufgabeId(k.id, 2), besitzerId: null, besitzerRolle: "teamleiter" });
    expect(rpc).toEqual([["tagesbericht_ablauf_weitergabe_eintragen", { p_kette_id: k.id, p_nr: 1 }]]);
    expect(leser).toHaveBeenCalledWith(k.id);
  });

  it("vers une étape à PARTIES du modèle : une tâche par partie", async () => {
    const k = kette();
    const t2 = { id: folgeAufgabeId(k.id, 2), status: "zugewiesen", refTabelle: "ketten", refId: k.id, besitzerRolle: "teamleiter" };
    const todos = [{ ...t1(k), status: "erledigt" }, t2];
    tore(k, todos);
    _bancProfilSetzen(async (p) => ({ profil: p, anzahl: 1, besetzt: true }));
    const r = await ablaufGesten.weitergeben({ aufgabeId: t2.id, ich: { kontoId: "u-tl", name: "Person TL", drole: "teamleiter" }, heute: "2026-12-08" });
    expect(r).toMatchObject({ weitergegeben: teilAufgabeId(k.id, 3, 1) });
    expect(todos.slice(2).map((t) => [t.id, t.besitzerRolle])).toEqual([[teilAufgabeId(k.id, 3, 1), "teamleiter"], [teilAufgabeId(k.id, 3, 2), "kraftstoff"]]);
  });

  it("rien de complété (non reconnue, garde Lohn) ou lecture tombée : la règle d'avant", async () => {
    for (const antwort of [{ ketten: [] }, { fehler: "x" }, null]) {
      _bancDossierSetzen(async () => { if (antwort === null) throw new Error("réseau"); return antwort; });
      const k = kette(); const todos = [t1(k)];
      tore(k, todos);
      _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: ["u-vw2"] }));
      await ablaufGesten.weitergeben({ aufgabeId: t1(k).id, ich, heute: "2026-12-08" });
      expect(todos[1]).toMatchObject({ besitzerId: "u-vw2" });
    }
  });
});

describe("③ clé AN : les lectures", () => {
  beforeEach(() => karte(AN));

  it("« Meine » voit la tâche d'une partie ; l'étape d'avant à parties ; la liste montre les parties ; le moteur de chaînes pose les parties", async () => {
    const k = kette();
    const tt = { id: teilAufgabeId(k.id, 3, 2), status: "zugewiesen", refTabelle: "ketten", refId: k.id, besitzerRolle: "kraftstoff" };
    tore(k, [tt]);
    const m = await ablaufGesten.meine({ kontoId: "u-ks", rollen: ["kraftstoff"] });
    expect(m.schritte).toHaveLength(1);
    expect(m.schritte[0]).toMatchObject({ nr: 3, teil: { k: 2, anzahl: 2, profil: "kraftstoff" } });
    expect(leser).toHaveBeenCalledTimes(1);
    expect(leser).toHaveBeenCalledWith(null);
    const l = await ablaufGesten.liste();
    expect(l.ketten[0].lage[2].teile.map((x) => x.profil)).toEqual(["teamleiter", "kraftstoff"]);
    // folge_4 n'existe pas : l'étape d'avant de 3 est 2 (profil) ; celle d'une étape après 3 serait jugée sur ses parties
    const k4 = kette("funktion_folge:dp:anlass_4", [S(1, "verwaltung", "Prüfen"), S(2, "verwaltung", "Bearbeiten"), S(3, "einsatzleitung", "Teilen"), S(4, "verwaltung", "Ende")]);
    _bancDossierSetzen(async () => ANTWORT(k4.id));
    const todos4 = [{ id: teilAufgabeId(k4.id, 3, 1), status: "erledigt" }, { id: teilAufgabeId(k4.id, 3, 2), status: "zugewiesen" }];
    expect(await folgeVorgaengerLesen(k4, { nr: 4 }, { todos: todos4 })).toBe(false);
    todos4[1].status = "erledigt";
    expect(await folgeVorgaengerLesen(k4, { nr: 4 }, { todos: todos4 })).toBe(true);
    _bancProfilSetzen(async (p) => ({ profil: p, anzahl: 1, besetzt: true }));
    const r = await folgeAusfuehren(k4, "folge_3", { person: "Person GF", drole: "chefin", heute: "2026-12-08" });
    expect(r).toMatchObject({ ok: true, ergebnis: { aufgabe: teilAufgabeId(k4.id, 3, 1) } });
    expect(TODO.gespeichert.map((t) => t.besitzerRolle)).toEqual(["teamleiter", "kraftstoff"]);
  });

  it("une étape qui porte déjà un profil ou des parties n'est jamais touchée ; une réponse invalide est ignorée", () => {
    const k = kette("funktion_folge:dp:anlass_1", [S(1, "verwaltung", "Prüfen"), S(2, "verwaltung", "Bearbeiten", { profil: "lnb" }), S(3, "einsatzleitung", "Teilen")]);
    const neu = ketteMitModell(k, ANTWORT());
    expect(neu.kontext.folge.schritte[1].profil).toBe("lnb");
    expect(neu.kontext.folge.schritte[2].teile).toEqual(TEILE);
    expect(ketteMitModell(k, { ketten: [{ kette_id: k.id, schritte: [{ nr: 3, teile: [TEILE[0]] }, { nr: 1, profil: "chefin" }] }] })).toBe(k);
    karte({ ...AN, [TEILE_SCHALTER]: "aus" });
    expect(ketteMitModell(k, ANTWORT())).toBe(k);
  });
});

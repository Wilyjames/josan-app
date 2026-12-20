// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante du graphe (concept 10.3, l. 781 « filtre par
//  période ou service ») : B-G1 — le filtre Tag / Dienst ne filtrait que les Schichten ; le nœud du lieu gardait l'état, la
//  « Nächste Folge » et les personnes de TOUTE la semaine (Di 15.12. choisi → « Nächste Folge: Mo 14.12. », et une personne
//  d'un autre jour montrée). Corrigé dans graph.js (clé concept:v2_zwilling_graphe_1219) ; la liste (clé AUS) est inchangée.
//  Semaine INVENTÉE (anschluss/__tests__/_echtWelt.js).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { karteEcht, karteFiltern } from "../reel.js";
import { graphDaten } from "../graph.js";
import { echtStand, echtWoche, PERSONEN } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { _laufLeeren } from "../../../anschluss/echt.js";

const ALLE = { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true };
const L = Object.freeze({ profil: "chefin", gelesen: true, darf: Object.freeze({ ...ALLE }) });

/** Nord : Mo 14.12. nuit (MA-01 + MA-02), Di 15.12. nuit (MA-01 + MA-06 à la place de MA-02) ; Mo rendu impossible (MA-02 nein). */
function welt() {
  const s = echtStand();
  const w = echtWoche();
  const nord = w.blocks[0];
  nord.pers[1].perDay[1] = { gemeldet: PERSONEN[5][0], maId: PERSONEN[5][1], funktion: "SAKRA" };
  s.weeks = [w]; s.week = w;
  return s;
}
const ort = (g, id) => g.knoten.find((n) => n.id === `ort:${id}`);
const ma = (g) => g.knoten.filter((n) => n.art === "person").map((n) => n.name).sort();

beforeEach(() => { _laufLeeren(); rechteLeeren(); alsProfil("chefin"); });

describe("B-G1 · concept 10.3 · le filtre par jour vaut pour tout le nœud du lieu", () => {
  it("constat : la semaine entière a deux Schichten à Nord, personnes MA-01, MA-02, MA-06", () => {
    const k = karteEcht(welt(), { heute: "2026-12-15", leser: L });
    const nord = k.orte.find((o) => o.id === "Nord");
    expect(nord.schichten.map((s) => s.tag)).toEqual(["2026-12-14", "2026-12-15"]);
    expect([...nord.personen].sort()).toEqual(["MA-01", "MA-02", "MA-06"]);
  });
  it("Di 15.12. choisi : la « Nächste Folge » du lieu est celle du 15.12., jamais celle du 14.12. filtré", () => {
    const k = karteEcht(welt(), { heute: "2026-12-15", leser: L });
    const g = graphDaten(karteFiltern(k, { tag: "2026-12-15" }));
    expect(ort(g, "Nord").folge).not.toMatch(/14\.12\./);
    expect(ort(g, "Nord").folge).toMatch(/15\.12\./);
  });
  it("Di 15.12. choisi : seules les personnes de ce jour (MA-02 travaille le 14.12. seulement)", () => {
    const k = karteEcht(welt(), { heute: "2026-12-15", leser: L });
    expect(ma(graphDaten(karteFiltern(k, { tag: "2026-12-15" })))).toEqual(["MA-01", "MA-06"]);
    expect(ma(graphDaten(karteFiltern(k, { tag: "2026-12-14" })))).toEqual(["MA-01", "MA-02", "MA-03"]);
  });
  it("sans filtre : le graphe est celui d'avant (mêmes nœuds, mêmes états, mêmes conséquences)", () => {
    const k = karteEcht(welt(), { heute: "2026-12-15", leser: L });
    const g = graphDaten(k);
    expect(ort(g, "Nord").folge).toBe(k.orte.find((o) => o.id === "Nord").folge);
    expect(ort(g, "Nord").zustand).toBe(k.orte.find((o) => o.id === "Nord").zustand);
    expect(ma(g)).toEqual([...new Set(k.orte.flatMap((o) => o.personen))].sort());
  });
});

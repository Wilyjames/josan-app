// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » (M10-A4, 04.12, lot T16 ; clé client zwilling:verteilung_1204, serveur 20261204200500).
//  Mini-rendu sans DOM (mod-1111). DONNÉES : la proposition de l'analyse (fixtures/verteilung-vorschlag-1204.json : ids de
//  fonctions et d'Abläufe, titres) ; aucun nom de personne, aucune donnée de paie.
//   ① la clé : seul « an » (avec tagesbericht:netz) allume ; Leitung + Steuerung seulement
//   ② la simulation est PURE : EL 38 → 27 sur les 18 étapes ; aucun Lohn touché ; un élément non « anwendbar » ne compte jamais
//   ③ (retiré par R214, 13.12.2026, clé zwilling:alt_rueckbau_1213 : la carte « Verteilung übernehmen » n'existe plus ;
//      ses bancs de rendu partent avec elle ; ①, ② et ④ gardent la logique et le dépôt qui restent)
//   ④ le dépôt : 55000 « durchspielen » / « ausgeschaltet » reconnus ; démo : aucun appel
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { zuruecksetzen, abbauen } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { VERTEILUNG_SCHALTER, VERTEILUNG_TEXT as T, verteilungAn, verteilungHier, verteilungSimulation, verteilungAnwendbar,
  verteilungGrundText } from "../zwillingVerteilung.js";
import { verteilungRepository, _bancVerteilungClientSetzen } from "../verteilungDienst.js";

const FX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json"), "utf8"));
const MODELLE = Object.entries(FX.modelle).map(([id, ss]) => ({ id, name: `Ablauf ${id}`, version: 1,
  schritte: ss.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage })) }));
const FUNKTIONEN = [...new Set(MODELLE.flatMap((m) => m.schritte.map((s) => s.funktion_id)))].map((id) => ({ id, name: id === "einsatzleitung" ? "Einsatzleitung" : `F ${id}` }));
const STAND = "a".repeat(32);
const SPERRE = { "vertretung:einsatzleitung": "vier_augen", "vertretung:buchhaltung": "vier_augen", "vertretung:personal_lohn": "lohn", "vertretung:verwaltung": "lohn" };
const lesung = (o = {}) => ({ an: true, heute: "2026-12-04", stand: o.stand || STAND,
  liste: Object.fromEntries(["schritte", "aufgaben", "vertretungen", "abteilungen"].map((t) => [t, FX.liste[t].map((e) => ({ ...e,
    ...(t === "schritte" ? { klasse: FX.modelle[e.ablauf_id].find((x) => x.nr === e.nr).klasse, ablauf_name: `Ablauf ${e.ablauf_id}` } : {}),
    ...(SPERRE[e.id] ? { zustand: "gesperrt", grund: SPERRE[e.id] } : { zustand: "anwendbar", grund: null }) }))])),
  versionen: o.versionen || [] });
const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };


beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); _bancVerteilungClientSetzen(null); });

describe("① la clé", () => {
  it("seul « an » allume, avec tagesbericht:netz ; Leitung + Steuerung seulement", () => {
    expect(VERTEILUNG_SCHALTER).toBe("zwilling:verteilung_1204");
    for (const w of [undefined, "aus", "AN", "true", "", "1"]) {
      schalterLeserSetzen(() => (w === undefined ? KARTE : { ...KARTE, [VERTEILUNG_SCHALTER]: w }));
      expect(verteilungAn(), String(w)).toBe(false);
      expect(verteilungHier({ steuerung: true }, "chefin"), String(w)).toBe(false);
    }
    schalterLeserSetzen(() => ({ ...KARTE, "tagesbericht:netz": "aus", [VERTEILUNG_SCHALTER]: "an" }));
    expect(verteilungAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("Lecteur en panne"); });
    expect(verteilungAn()).toBe(false);
    schalterLeserSetzen(() => ({ ...KARTE, [VERTEILUNG_SCHALTER]: "an" }));
    expect(verteilungAn()).toBe(true);
    expect(verteilungHier({ steuerung: true }, "chefin")).toBe(true);
    expect(verteilungHier({ steuerung: false }, "chefin")).toBe(false);
    expect(verteilungHier(null, "chefin")).toBe(false);
    for (const d of ["einsatzleiter", "statistiker", "lohn", "fuhrpark", "ma", undefined]) expect(verteilungHier({ steuerung: true }, d), String(d)).toBe(false);
  });
});

describe("② la simulation (pure)", () => {
  it("les 18 étapes : EL 38 → 27 ; aucun Lohn touché ; le résumé porte stand et nombre ; un élément gesperrt ne compte jamais", () => {
    const l = lesung();
    const alle = verteilungAnwendbar(l);
    expect(alle).toHaveLength(18 + 9 + 13 + 2);
    for (const id of Object.keys(SPERRE)) expect(alle).not.toContain(id);
    const vorher = JSON.stringify(MODELLE);
    const s = verteilungSimulation({ lesung: l, auswahl: [...alle, ...Object.keys(SPERRE), "schritt:erfunden#1"], modelle: MODELLE, funktionen: FUNKTIONEN });
    expect(JSON.stringify(MODELLE)).toBe(vorher);   // rien n'est modifié en mémoire
    expect(s.anzahl).toBe(alle.length);
    expect(s.je).toEqual({ schritte: 18, aufgaben: 9, vertretungen: 13, abteilungen: 2 });
    expect(s.el).toMatchObject({ vorher: FX.zaehler.einsatzleitung.vorher.schritte, nachher: 27 });
    expect(s.ergebnis).toMatchObject({ art: "verteilung", stand: STAND, anzahl: alle.length, el_vorher: 38, el_nachher: 27, schritte: 18 });
    expect(JSON.stringify(s.ergebnis).length).toBeLessThan(4000);
    expect(s.frei.sort()).toEqual(["schritt:materialbestellung#1", "schritt:mietmaterial#1", "schritt:sicherungsplan#4", "schritt:wochenplan_bestaetigung#4"]);
    expect(s.bleibt.filter((b) => b.grund === "lohn")).toHaveLength(2);
    expect(s.satz).toContain("Einsatzleitung: 38 → 27 Schritte.");
    expect(s.satz).toContain("Kein Lohn-Schritt wird berührt (2 bleiben gesperrt).");
    // la fonction Lohn ne bouge jamais
    expect(s.funktionen.map((f) => f.id)).not.toContain("personal_lohn");
    expect(s.funktionen.find((f) => f.id === "einsatzleitung")).toMatchObject({ vorher: 38, nachher: 27 });
    // le réseau (repris de a611b3562d, mêmes nombres que l'analyse et que l'ancien conteneur) : 72 signaux, 839 étapes planifiées
    expect(s.netz.vorher).toMatchObject({ signale: 72, geplant: 839, el_last: 141, el_ausfall_blockiert: 63, el_2wochen_wartend: 58 });
    expect(s.netz.nachher).toMatchObject({ signale: 72, geplant: 839, el_last: 84, el_ausfall_blockiert: 44, el_2wochen_wartend: 37 });
    expect(s.ergebnis).toMatchObject({ el_last: [141, 84], el_ausfall_blockiert: [63, 44], el_2wochen_wartend: [58, 37] });
    // rien choisi / modèles absents
    expect(verteilungSimulation({ lesung: l, auswahl: [], modelle: MODELLE }).satz).toBe(T.nichts);
    const ohne = verteilungSimulation({ lesung: l, auswahl: alle, modelle: [] });
    expect(ohne).toMatchObject({ gelesen: false, el: null });
    expect(verteilungGrundText({ zustand: "gesperrt", grund: "lohn" })).toContain("Was zum Lohn geht, bleibt beim Lohn");
    expect(verteilungGrundText({ zustand: "seltsam" })).toBe("Nicht anwendbar.");
    expect(verteilungGrundText(null)).toBe(T.nicht_gelesen);
  });
});


describe("④ le dépôt", () => {
  it("les trois RPC et leurs paramètres ; 55000 reconnus ; jamais d'autre RPC", async () => {
    const rufe2 = [];
    let antwort = { data: { an: true }, error: null };
    _bancVerteilungClientSetzen({ rpc: async (n, a) => { rufe2.push([n, a]); return antwort; } });
    expect(await verteilungRepository.lesen()).toEqual({ an: true });
    await verteilungRepository.uebernehmen({ auswahl: ["schritt:fahrzeug#3"], grund: "g", stand: STAND, ergebnis: { art: "verteilung" }, freiBestaetigt: "ja" });
    await verteilungRepository.zurueck({ version: 3, grund: "g" });
    expect(rufe2).toEqual([
      ["netz_verteilung_lesen", {}],
      ["netz_verteilung_uebernehmen", { p_auswahl: ["schritt:fahrzeug#3"], p_grund: "g", p_stand: STAND, p_ergebnis: { art: "verteilung" }, p_frei_bestaetigt: false }],
      ["netz_verteilung_zurueck", { p_version: 3, p_grund: "g" }],
    ]);
    antwort = { data: null, error: { code: "55000", message: "Erst durchspielen — ohne Simulation wird nichts übernommen" } };
    expect(await verteilungRepository.uebernehmen({})).toMatchObject({ fehler: T.erst, simulation: true });
    antwort = { data: null, error: { code: "55000", message: "Die Verteilung ist ausgeschaltet (netz:verteilung_1204)" } };
    expect(await verteilungRepository.lesen()).toMatchObject({ fehler: T.server_aus, serverAus: true });
  });
});

// ============================================================
//  ZWILLING · T12 — LA CARTE « Ablauf und Kette: eine Zeile » (M10, 04.12 ; clé client zwilling:kette_fusion_1204).
//  Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES (ids d'Abläufe et codes de chaîne du catalogue, aucun nom de personne).
//   ① la garde : réseau, clé du lot (seul « an »), droit de la Steuerung du Cockpit, rôle Leitung
//   ② repliée : aucun calcul, aucune lecture ; « Zeilen zeigen » : UNE lecture du magasin des chaînes, 0 écriture
//   ③ les 8 lignes avec chaîne (deux faces, un départ, la cloche de la chaîne), 19 flux, 2 lignes de paie nommées seulement
//   ④ ce qui tourne : « la chaîne a exécuté, l'Ablauf attend », deux cloches, double départ, sans chaîne ; rien ne tourne
//   ⑤ magasin illisible ou dossiers non lus : « nicht gelesen », jamais « en ordre » ; ni id de chaîne ni Anlass à l'écran
//   ⑥ les seuls boutons : « Zeilen zeigen » et « Schließen »
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import KetteFusionKarte from "../components/KetteFusionKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { FUSION_SCHALTER, FUSION_TEXT as FT } from "../../../lib/zwilling/katalogFusion.js";
import { ketteFusionHier } from "../zwillingKetteFusion.js";
import { KARTE_NETZ } from "./_netz-cockpit-daten.js";

const NETZ = KARTE_NETZ;
const AN = { ...NETZ, [FUSION_SCHALTER]: "an" };
const MODELLE = [{ id: "neue_baustelle", name: "Neue Baustelle" }, { id: "neueinstellung", name: "Neueinstellung" }, { id: "monatsabschluss_lohn", name: "Monatsabschluss" }];
const KETTE = { id: "neuer_auftrag:A-2026-17", kette: "neuer_auftrag", abgebrochen: null,
  schritte: [{ code: "machbarkeit_entscheiden", stand: "erledigt" }, { code: "unterkunft_pruefen", stand: "offen" }] };
const dossier = (anlass, s1, s4) => ({ kette: { id: `funktion_folge:neue_baustelle:${anlass}`, abgebrochen: false },
  lage: [{ nr: 1, stand: s1 }, { nr: 2, stand: "spaeter" }, { nr: 3, stand: "spaeter" }, { nr: 4, stand: s4 }, { nr: 5, stand: "spaeter" }, { nr: 6, stand: "spaeter" }] });
const knopf = (r, w) => r.finde((k) => k.tag === "button" && k.props["data-fusion-geste"] === w)[0];
const mit = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));

beforeEach(() => { zuruecksetzen(); schalterLeserSetzen(() => AN); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });

describe("zwilling:kette_fusion_1204 — la carte du Cockpit", () => {
  it("① la garde : réseau + clé « an » + droit de la Steuerung + rôle Leitung ; tout le reste : rien", () => {
    const st = { steuerung: true };
    expect(ketteFusionHier(st, "chefin")).toBe(true);
    expect(ketteFusionHier({ steuerung: false }, "chefin")).toBe(false);
    expect(ketteFusionHier(null, "chefin")).toBe(false);
    for (const drole of ["einsatzleiter", "fuhrpark", "statistiker", "", null, undefined]) expect(ketteFusionHier(st, drole), String(drole)).toBe(false);
    for (const karte of [NETZ, { ...NETZ, [FUSION_SCHALTER]: "aus" }, { ...NETZ, [FUSION_SCHALTER]: "AN" }, { ...NETZ, [FUSION_SCHALTER]: "true" },
      { ...AN, "tagesbericht:netz": "aus" }, { [FUSION_SCHALTER]: "an" }]) {
      schalterLeserSetzen(() => karte);
      expect(ketteFusionHier(st, "chefin"), JSON.stringify(karte)).toBe(false);
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(ketteFusionHier(st, "chefin")).toBe(false);
  });

  it("② repliée : 0 lecture, 0 calcul ; au clic UNE lecture du magasin ; « Schließen » replie", async () => {
    const kettenLesen = vi.fn(async () => [KETTE]);
    const el = createElement(KetteFusionKarte, { modelle: MODELLE, laufend: [dossier("a_2026_17", "offen", "spaeter")], kettenLesen });
    zeichnen(el); await ruhe(); let r = zeichnen(el);
    expect(mit(r, "data-cockpit", "kette-fusion")).toHaveLength(1);
    expect(mit(r, "data-fusion", "ergebnis")).toHaveLength(0);
    expect(kettenLesen).toHaveBeenCalledTimes(0);
    expect(r.allesText()).toContain(FT.titel);
    await knopf(r, "zeigen").props.onClick(); r = zeichnen(el);
    expect(kettenLesen).toHaveBeenCalledTimes(1);
    expect(mit(r, "data-fusion", "ergebnis")).toHaveLength(1);
    expect(mit(r, "data-fusion", "ergebnis")[0].props["data-fusion-ok"]).toBe("ja");
    knopf(r, "zu").props.onClick(); r = zeichnen(el);
    expect(mit(r, "data-fusion", "ergebnis")).toHaveLength(0);
    expect(kettenLesen).toHaveBeenCalledTimes(1);
  });

  it("③ 8 lignes avec chaîne : deux faces, un départ, la cloche de la chaîne ; 19 flux ; la paie nommée seulement", async () => {
    const el = createElement(KetteFusionKarte, { modelle: MODELLE, laufend: [], kettenLesen: async () => [] });
    let r = zeichnen(el);
    await knopf(r, "zeigen").props.onClick(); r = zeichnen(el);
    const zeilen = mit(r, "data-fusion-zeile");
    expect(zeilen.map((z) => z.props["data-fusion-zeile"])).toEqual(["abwesenheit_ersatz", "audit_probe", "baustellenende", "fahrzeug", "fuehrerschein_kontrolle", "nachweis_ablauf", "neue_baustelle", "neueinstellung"]);
    const nb = r.text(zeilen[6]);
    expect(nb).toContain("Neue Baustelle");
    expect(nb).toContain(FT.beschreibt); expect(nb).toContain(FT.fuehrtAus); expect(nb).toContain("Neue Baustelle aus dem Auftrag");   // M40-V16 (décision 95) : titre existant de la chaîne (hier : code translittéré « Neuer Auftrag »)
    expect(nb).toContain(FT.start_kette); expect(nb).toContain(FT.doppelstart);
    expect(nb).toContain(`${FT.schritt} 1, 4`); expect(nb).toContain(FT.doppelglocke);
    const ne = r.text(zeilen[7]);
    expect(ne).toContain("Aufnahme"); expect(ne).toContain(FT.start_kette); expect(ne).not.toContain(FT.doppelstart);
    expect(mit(r, "data-fusion-doppelstart", "ja")).toHaveLength(6);
    expect(mit(r, "data-fusion-doppelstart", "nein")).toHaveLength(2);
    expect(r.text(mit(r, "data-fusion", "fluss")[0])).toContain(`${FT.fluss}: 19`);
    const lohn = r.text(mit(r, "data-fusion", "lohn")[0]);
    expect(lohn).toContain(FT.blackbox); expect(lohn).toContain("Monatsabschluss"); expect(lohn).toContain("Urlaub Antrag");
    expect(mit(r, "data-fusion-zeile", "monatsabschluss_lohn")).toHaveLength(0);
    expect(r.text(mit(r, "data-fusion-befund", "ruhig")[0])).toBe(FT.nichts_laeuft);
  });

  it("④ ce qui tourne : la chaîne a exécuté / deux cloches / double départ / sans chaîne", async () => {
    const zeigen = async (laufend, ketten) => {
      zuruecksetzen();
      const el = createElement(KetteFusionKarte, { modelle: MODELLE, laufend, kettenLesen: async () => ketten });
      let r = zeichnen(el);
      await knopf(r, "zeigen").props.onClick(); r = zeichnen(el);
      return r;
    };
    let r = await zeigen([dossier("a_2026_17", "offen", "spaeter")], [KETTE]);
    expect(mit(r, "data-fusion", "laufend")[0].props["data-fusion-paare"]).toBe(1);
    expect(mit(r, "data-fusion-befund").map((k) => [k.props["data-fusion-befund"], r.text(k)])).toEqual([["kette_fertig", `Neue Baustelle · ${FT.schritt} 1: ${FT.kette_fertig}`]]);
    r = await zeigen([dossier("a_2026_17", "erledigt", "offen")], [{ ...KETTE, schritte: [{ code: "machbarkeit_entscheiden", stand: "offen" }, { code: "unterkunft_pruefen", stand: "offen" }] }]);
    expect(mit(r, "data-fusion-befund").map((k) => k.props["data-fusion-befund"])).toEqual(["modell_voraus", "beide_offen"]);
    r = await zeigen([dossier("a_2026_17", "erledigt", "erledigt"), dossier("machbarkeit_angenommen_a_2026_17", "erledigt", "erledigt"), dossier("a_2026_99", "offen", "spaeter")],
      [{ ...KETTE, schritte: KETTE.schritte.map((s) => ({ ...s, stand: "erledigt" })) }]);
    expect(mit(r, "data-fusion-befund").map((k) => [k.props["data-fusion-befund"], r.text(k)])).toEqual([
      ["doppelstart", `Neue Baustelle: ${FT.doppelstart_laeuft}`], ["ohne_kette", `Neue Baustelle: ${FT.ohne_kette}`]]);
    r = await zeigen([dossier("a_2026_17", "erledigt", "erledigt")], [{ ...KETTE, schritte: KETTE.schritte.map((s) => ({ ...s, stand: "erledigt" })) }]);
    expect(r.text(mit(r, "data-fusion-befund", "ruhig")[0])).toBe(FT.alles_gleich);
  });

  it("⑤ magasin illisible / dossiers non lus : « nicht gelesen » ; ni id de chaîne ni Anlass à l'écran", async () => {
    for (const [laufend, kettenLesen] of [[[dossier("a_2026_17", "offen", "spaeter")], async () => { throw new Error("réseau"); }],
      [[dossier("a_2026_17", "offen", "spaeter")], async () => ({ fehler: "x" })], [null, async () => [KETTE]]]) {
      zuruecksetzen();
      const el = createElement(KetteFusionKarte, { modelle: MODELLE, laufend, kettenLesen });
      let r = zeichnen(el);
      await knopf(r, "zeigen").props.onClick(); r = zeichnen(el);
      expect(mit(r, "data-fusion-nicht-gelesen")).toHaveLength(1);
      expect(r.text(mit(r, "data-fusion-nicht-gelesen")[0])).toBe(`${FT.laufend}: ${FT.nicht_gelesen}`);
      expect(mit(r, "data-fusion", "laufend")).toHaveLength(0);
      expect(mit(r, "data-fusion-befund")).toHaveLength(0);
      expect(mit(r, "data-fusion-zeile")).toHaveLength(8);   // le catalogue, lui, est dit
    }
    zuruecksetzen();
    const el = createElement(KetteFusionKarte, { modelle: MODELLE, laufend: [dossier("a_2026_17", "offen", "offen")], kettenLesen: async () => [KETTE] });
    let r = zeichnen(el);
    await knopf(r, "zeigen").props.onClick(); r = zeichnen(el);
    const alles = r.allesText();
    for (const wort of ["A-2026-17", "a_2026_17", "funktion_folge:"]) expect(alles).not.toContain(wort);
    // règle du Cockpit : aucun identifiant technique à l'écran (code de chaîne, id d'Ablauf, id de lien, source « kette: », « Stufe »)
    expect(alles).not.toMatch(/[a-z]_[a-z]|kette:|glocke:|\bS\d{2}\b|Stufe|undefined|\[object/);
  });

  it("⑥ les seuls boutons : « Zeilen zeigen », puis « Schließen » — aucun geste d'écriture", async () => {
    const el = createElement(KetteFusionKarte, { modelle: MODELLE, laufend: [dossier("a_2026_17", "offen", "spaeter")], kettenLesen: async () => [KETTE] });
    let r = zeichnen(el);
    expect(r.finde((k) => k.tag === "button").map((k) => k.props["data-fusion-geste"])).toEqual(["zeigen"]);
    await knopf(r, "zeigen").props.onClick(); r = zeichnen(el);
    expect(r.finde((k) => k.tag === "button").map((k) => k.props["data-fusion-geste"])).toEqual(["zu"]);
    expect(r.finde((k) => ["a", "input", "select", "textarea", "form"].includes(k.tag))).toHaveLength(0);
  });
});

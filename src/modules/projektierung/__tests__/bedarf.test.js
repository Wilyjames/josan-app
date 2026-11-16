// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU BESOIN DE MATÉRIEL (bedarf.js)
//
//  ① un plan avec ATWS, Feste Absperrung et Sh 2 : une liste, par famille ;
//  ② un plan sans Warnsystem : pas de famille Warnsystem, rien d'inventé ;
//  ③ la réserve : 0 par défaut, bornée, jamais sur une mesure ;
//  ④ ce que le plan ne calcule pas : « Angabe fehlt », puis la saisie ;
//  ⑤ par Schicht : le matériel reste-t-il posé ? ;
//  ⑥ les listes reçues d'autres calculs, et le contrat commun.
//  Plans inventés (siplaFixture.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";
import { BEDARF_PARAMETER, bedarf, bedarfJeSchicht, bedarfListeText, bedarfOption, bedarfVon, bedarfWertFehler, reserveVon } from "../bedarf.js";
import { BEDARF_HINWEIS_ART, BEDARF_TEXT } from "../hinweisTextBedarf.js";

const VZUL = { agl1: 120, ngl1: 110, ngl2: 80 };
const fall = (mehr = {}) => siplaModell(schulfall({ ...mehr, tabellen: { vzul: VZUL, ...mehr.tabellen } }));
/** ATWS (mesure 4) sur la voie voisine 1, Feste Absperrung (mesure 2) sur la 2, Arbeitsgleis fermé (Sh 2). */
const GEMISCHT = { ngl1: { massnahme: 4 }, ngl2: { massnahme: 2 }, tabellen: { vzul: VZUL, v: { agl1: 0, ngl1: 110, ngl2: 80 }, fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden", ngl2: "Ja, aus beiden" } } };
const rechne = (mehr, optionen = {}, rest = {}) => { const modell = fall(mehr); const plan = planen(modell, { haus: {}, ...optionen }); return { modell, plan, liste: bedarfVon(plan, { optionen, modell, ...rest }) }; };
const pos = (liste, k) => liste.positionen.find((p) => p.schluessel === k);

describe("① ATWS + Feste Absperrung + Sh 2", () => {
  const { liste, plan } = rechne(GEMISCHT);
  it("rassemble les trois familles, chaque position avec unité, origine et source", () => {
    expect(liste.familien.map((f) => f.familie)).toEqual(["warnsystem", "feste_absperrung", "signalisierung"]);
    const s = plan.blaetter[0].stueckliste;
    expect(pos(liste, "zentrale")).toMatchObject({ menge: 1, einheit: "Stück", familie: "warnsystem" });
    expect(pos(liste, "warngeber_funk").menge).toBe(s.warngeber.funk);
    expect(pos(liste, "sender").menge).toBe(s.sender);
    expect(pos(liste, "fa_meter")).toMatchObject({ menge: 600, einheit: "Meter" });
    expect(pos(liste, "sh2")).toMatchObject({ menge: 2, einheit: "Stück" });
    expect(pos(liste, "sh2").herkunft[0]).toMatchObject({ gleis: "agl1", menge: 2 });
    for (const p of liste.positionen) { expect(p.quelle, p.schluessel).toBeTruthy(); expect(p.herkunft.length, p.schluessel).toBeGreaterThan(0); }
  });
  it("n'invente rien : détecteur non choisi, éléments de FA sans longueur d'élément → Angabe fehlt", () => {
    expect(pos(liste, "detektor|")).toMatchObject({ menge: null, fehlt: "bedarf_detektor_nicht_gewaehlt", mengeMitReserve: null });
    expect(pos(liste, "fa_element")).toMatchObject({ menge: null, fehlt: "fa_element_fehlt" });
    expect(liste.hinweise.filter((h) => h.code === "bedarf_angabe_fehlt").map((h) => h.name)).toEqual(expect.arrayContaining(["detektor|", "fa_element", "fa_pfosten"]));
    for (const art of ["warngeber_optisch", "stromversorgung", "warngeber_halterung"]) expect(pos(liste, art)).toMatchObject({ menge: null, offen: true });
    expect(liste.summe.offen).toBe(liste.positionen.filter((p) => p.menge == null).length);
  });
  it("la longueur avertie est une mesure, en mètres, pour l'article ATWS que le Lager compte au mètre", () => {
    expect(pos(liste, "atws_strecke")).toMatchObject({ menge: 60, einheit: "Meter", mass: true, reserve: 0 });
  });
  it("chaque code a sa phrase et son espèce", () => {
    for (const h of liste.hinweise) { expect(BEDARF_TEXT[h.code], h.code).toBeTruthy(); expect(BEDARF_HINWEIS_ART[h.code], h.code).toBeTruthy(); }
    expect(bedarfListeText(liste)).toContain("Sh 2 Wärterhaltscheibe: 2 Stück");
  });
  it("avec la longueur d'élément saisie au jeu de règles, les éléments sortent du plan", () => {
    const r = rechne(GEMISCHT, { faElementLaengeM: 3 });
    expect(pos(r.liste, "fa_element").menge).toBe(200);
    expect(pos(r.liste, "fa_pfosten").menge).toBe(201);
  });
});

describe("② sans Warnsystem", () => {
  it("toutes les voies fermées : pas de famille Warnsystem, seulement les Sh 2", () => {
    const { liste, plan } = rechne({ ngl1: { massnahme: 1 }, tabellen: { vzul: VZUL, v: { agl1: 0, ngl1: 0, ngl2: 0 }, fahrten: { agl1: "Nein", ngl1: "Nein", ngl2: "Nein" } } });
    expect(plan.blaetter.filter((b) => b.blattArt === "warnsystem")).toEqual([]);
    expect(liste.familien.map((f) => f.familie)).toEqual(["signalisierung"]);
    expect(pos(liste, "sh2").menge).toBe(plan.weitere.sperrsignale.reduce((a, x) => a + x.anzahl, 0));
    expect(pos(liste, "zentrale")).toBeUndefined();
  });
  it("un plan vide ne casse rien", () => {
    expect(bedarfVon({ blaetter: [], festeAbsperrungen: [] }).positionen).toEqual([]);
    expect(bedarfVon(null).summe.positionen).toBe(0);
  });
});

describe("③ la réserve", () => {
  it("vaut 0 par défaut", () => {
    expect(BEDARF_PARAMETER.reserveProzent.wert).toBe(0);
    expect(BEDARF_PARAMETER.reserveStueck.wert).toBe(0);
    const { liste } = rechne(GEMISCHT);
    expect(liste.summe.reserve).toBe(0);
    expect(pos(liste, "warngeber_funk").mengeMitReserve).toBe(2); // wandernd, 60 m → punktuelle Warnung : 1 + 1
  });
  it("+10 % arrondi vers le haut, +1 pièce pour ce qui se compte à la pièce", () => {
    expect(reserveVon(2, "Stück", { reserveProzent: 10, reserveStueck: 1 })).toBe(2);
    expect(reserveVon(600, "Meter", { reserveProzent: 10, reserveStueck: 1 })).toBe(60);
    const { liste } = rechne(GEMISCHT, { bedarf: { reserveProzent: 10, reserveStueck: 1 } });
    // 2 Warngeber (wandernd, 60 m → punktuelle Warnung 1 + 1) : ⌈2 × 1,1⌉ − 2 = ⌈2,2⌉ − 2 = 1, + 1 pièce = 2 → 4
    expect(pos(liste, "warngeber_funk")).toMatchObject({ menge: 2, reserve: 2, mengeMitReserve: 4 });
    expect(pos(liste, "fa_meter")).toMatchObject({ menge: 600, reserve: 60, mengeMitReserve: 660 });
    expect(pos(liste, "atws_strecke").reserve).toBe(0);
  });
  it("hors bornes : pas appliquée, et dite", () => {
    expect(bedarfWertFehler("reserveProzent", 51)).toBe(true);
    expect(bedarfWertFehler("reserveStueck", 1.5)).toBe(true);
    expect(bedarfWertFehler("reserveProzent", undefined)).toBe(false);
    const { liste } = rechne(GEMISCHT, { bedarf: { reserveProzent: 80 } });
    expect(liste.summe.reserve).toBe(0);
    expect(liste.hinweise).toContainEqual({ code: "bedarf_reserve_ausserhalb", name: "reserveProzent" });
  });
});

describe("④ la saisie du planificateur", () => {
  it("remplit ce que le plan ne calcule pas, jamais ce qu'il calcule", () => {
    const { liste } = rechne(GEMISCHT, { bedarf: { mengen: { stromversorgung: 4, zentrale: 9 } } });
    expect(pos(liste, "stromversorgung")).toMatchObject({ menge: 4, eingabe: true, fehlt: null, quelle: "Eingabe des Planers" });
    expect(pos(liste, "zentrale")).toMatchObject({ menge: 1, eingabe: false });
  });
  it("l'équipement des postes : postes du plan × pièces par poste, sans défaut", () => {
    const ohne = rechne({}).liste;                      // mesure 5 : deux postes à Handschalter
    expect(pos(ohne, "handschalter").menge).toBe(2);
    expect(pos(ohne, "signalhorn")).toMatchObject({ menge: null, fehlt: "bedarf_posten_ausruestung_fehlt" });
    const mit = rechne({}, { bedarf: { jePosten: { signalhorn: 1, fahne: 0 } } }).liste;
    expect(pos(mit, "signalhorn").menge).toBe(2);
    expect(pos(mit, "fahne")).toBeUndefined();
    expect(pos(mit, "lampe").menge).toBeNull();
  });
  it("bedarfOption écrit le champ entier et le vide proprement", () => {
    const a = bedarfOption({}, ["zuordnung", "sh2"], "a-1");
    expect(a).toEqual({ zuordnung: { sh2: "a-1" } });
    expect(bedarfOption({ bedarf: a }, ["reserveProzent"], 10)).toEqual({ zuordnung: { sh2: "a-1" }, reserveProzent: 10 });
    expect(bedarfOption({ bedarf: a }, ["zuordnung", "sh2"], undefined)).toBeUndefined();
  });
});

describe("⑤ par Schicht", () => {
  const S = [{ wi: 0, bi: 0, tag: 0, datum: "2026-03-09", baustelle: "B" }, { wi: 0, bi: 0, tag: 2, datum: "2026-03-11", baustelle: "B" }];
  it("reste posé : une sortie, tous les jours liés ; sinon une sortie par Schicht", () => {
    const ja = bedarfJeSchicht(S, true);
    expect(ja.zeilen.map((z) => z.ausgabe)).toEqual([true, false]);
    expect(ja.fenster.tage).toEqual(["2026-03-09", "2026-03-10", "2026-03-11"]);
    const nein = bedarfJeSchicht({ schichten: S }, false);
    expect(nein.ausgaben).toBe(2);
    expect(nein.fenster.tage).toEqual(["2026-03-09", "2026-03-11"]);
  });
  it("pas dit : alerte, et seuls les jours de Schicht comptent", () => {
    const { liste } = rechne(GEMISCHT, {}, { schichten: S });
    expect(liste.schichten.zeilen.map((z) => z.ausgabe)).toEqual([true, null]);
    expect(liste.hinweise.map((h) => h.code)).toContain("bedarf_verbleib_angabe_fehlt");
    expect(rechne(GEMISCHT, {}, { schichten: [] }).liste.hinweise.map((h) => h.code)).toContain("bedarf_schichten_fehlen");
    expect(rechne(GEMISCHT).liste.schichten).toBeNull();
  });
});

describe("⑥ listes reçues et contrat commun", () => {
  it("weitereListen : [{ artikel, menge, einheit }], par nom de liste", () => {
    const { liste } = rechne(GEMISCHT, {}, { weitereListen: { lfMaterial: [{ artikel: "Lf 2 Anfangscheibe", menge: 2, einheit: "Stück" }], sonderMaterial: [{ artikel: "Absperrband", menge: 50, einheit: "m" }, { artikel: "Schild", menge: null }] } });
    expect(pos(liste, "w|lfMaterial|Lf 2 Anfangscheibe")).toMatchObject({ familie: "signalisierung", menge: 2, einheit: "Stück" });
    expect(pos(liste, "w|sonderMaterial|Absperrband")).toMatchObject({ familie: "weitere", menge: 50, einheit: "Meter" });
    expect(pos(liste, "w|sonderMaterial|Schild")).toMatchObject({ menge: null, fehlt: "bedarf_angabe_fehlt" });
  });
  it("bedarf(modell, plan, optionen.bedarf, { haus }) rend la même liste", () => {
    const { modell, plan, liste } = rechne(GEMISCHT, { bedarf: { reserveStueck: 1 } });
    const r = bedarf(modell, plan, { reserveStueck: 1 }, { haus: {} });
    expect(r.positionen).toEqual(liste.positionen);
    expect(Array.isArray(r.hinweise)).toBe(true);
  });
  it("une vitesse abaissée sans plan Lf : l'alerte renvoie à la Lf-Signalisierung", () => {
    const { liste } = rechne({ ...GEMISCHT, tabellen: { ...GEMISCHT.tabellen, vzul: { agl1: 120, ngl1: 160, ngl2: 80 } } });
    expect(liste.hinweise.map((h) => h.code)).toContain("bedarf_lf_nicht_im_dossier");
  });
});

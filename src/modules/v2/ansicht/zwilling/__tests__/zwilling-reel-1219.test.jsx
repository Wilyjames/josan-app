// ============================================================
//  F28 C2-ZWILLING-REEL (compte 2, 19.12.2026) — concept 10.3 (l. 779 « Unternehmen », l. 781 « Karte und Abhängigkeiten »)
//  sur la lecture réelle, clé concept:v2_zwilling_reel_1219 (audit docs/plan-1217/audit/AUDIT-09-10.md, lot P-E) :
//   ① clé AUS (absente, « aus », « AN », « true », « », « ein ») : le Digitaler Zwilling rend la même chose, à l'octet ;
//      les modèles fictifs d'hier (unternehmenBild, karteListe) : même sortie qu'avant ;
//   ② concept 10.3 Unternehmen : les services des 24 prochaines Std. du plan réel, les points uniques de rupture (chacun
//      prouvé par un calcul direct de gesamtPruefen), les échéances à 48 Std. (zwilling_buero_offen_lesen), « nicht gelesen »
//      quand le plan ou la lecture manque, jamais 0 ;
//   ③ concept 10.3 Karte : les adresses de chantier, les Unterkünfte comme points de départ, la distance seulement si elle
//      est enregistrée, « nicht berechenbar » sinon, filtre jour / service, dépendances dépliables ; kein GPS ;
//   ④ jamais une ville ni une adresse de Mitarbeiter ; droits : sans plan rien, Fahrzeug / Unterkunft « nicht freigegeben ».
//  Semaine réelle INVENTÉE (anschluss/__tests__/_echtWelt.js, aucune personne réelle).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING, V2_ZWILLING_REEL, v2ZwillingReelAn } from "../schalter.js";
import { V2Modi, V2Steuerung, V2Szenarien } from "../V2Zwilling.jsx";
import { UnternehmenEcht, KarteEcht } from "../ReelModi.jsx";
import { unternehmenBild, karteListe } from "../modell.js";
import { unternehmenEcht, fristenEcht, fristenZusammen, karteEcht, karteFiltern, DIENSTE_STUNDEN, FRIST_BALD_STUNDEN, NICHT_GELADEN } from "../reel.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { lauf, _laufLeeren } from "../../../anschluss/echt.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { gesamtPruefen, variante } from "../../../szenario/gesamt.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const MODI = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ZWILLING_ECHT]: "an", [V2_AUDIT_ZWILLING]: "an" };
const ALLE = { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true };
const L = Object.freeze({ profil: "chefin", gelesen: true, darf: Object.freeze({ ...ALLE }) });
const ohne = (...weg) => Object.freeze({ profil: "disponent", gelesen: true, darf: Object.freeze(Object.fromEntries(Object.entries(ALLE).map(([k, v]) => [k, weg.includes(k) ? false : v]))) });
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const GEHEIM = "Geheimstadt";

/** La semaine inventée, avec : Disponibilität MA-03 / MA-06 « nein » les 15. et 16.12., une adresse de chantier (Nord),
 *  une Unterkunft avec distance (Ost), une sans (West), et des fiches personnes qui portent une ville (jamais lue). */
function stand(extra = {}) {
  const s = echtStand();
  for (const id of ["e03", "e06"]) s.verf[id] = { ...s.verf[id], "2026-12-15": "nein", "2026-12-16": "nein" };
  s.sd = { ...s.sd, mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, start: `${GEHEIM}, Ringweg 3`, adresse: `Ringweg 3, 99999 ${GEHEIM}`, wohnort: GEHEIM, ort: GEHEIM, plz: "99999" })),
    baustellenAdr: { Nord: "Hauptstr. 1, 12345 Nordstadt" } };
  s.unterkuenfte = [
    { id: "H1", name: "Haus Ost", baustelle: "Ost", adresse: "Am Hang 2, 12345 Nordstadt", entfernungKm: 12.5, status: "Aktiv", belegungen: [] },
    { id: "H2", name: "Haus West", baustelle: "West", adresse: "", status: "Aktiv", belegungen: [] },
    { id: "H3", name: "Haus Alt", baustelle: "Nord", status: "beendet", belegungen: [] },
  ];
  return Object.assign(s, extra);
}

beforeEach(() => { _laufLeeren(); });
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); });

describe("① concept 10.3 · clé AUS : le Digitaler Zwilling à l'identique", () => {
  const html = () => [r(h(V2Modi)), r(h(V2Szenarien)), r(h(V2Steuerung, { tabs: [["ziele", "Ziele"]] }))].join("\n");
  it.each([["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente, à l'octet", (v) => {
    schalterLeserSetzen(() => MODI);
    const vorher = html();
    expect(vorher).toContain("data-v2-erfunden");
    schalterLeserSetzen(() => ({ ...MODI, [V2_ZWILLING_REEL]: v }));
    expect(v2ZwillingReelAn()).toBe(false);
    expect(html()).toBe(vorher);
  });
  it("même avec le plan réel déposé : clé AUS = l'exercice fictif, aucune lecture réelle", () => {
    schalterLeserSetzen(() => ({ ...MODI, [V2_ECHTE_DATEN]: "an" }));
    const vorher = r(h(V2Modi));
    appStandMelden(stand());
    expect(r(h(V2Modi))).toBe(vorher);
    expect(vorher).not.toContain("data-echt");
  });
  it("les modèles fictifs : même sortie qu'avant (unternehmenBild, karteListe)", () => {
    const u = unternehmenBild();
    expect(u.uebung).toBe(true);
    expect(u.dienste.map((d) => [d.id, d.zustand])).toEqual(Object.entries(u.abdruck));
    expect(karteListe().every((x) => x.trasse === "nicht berechenbar: keine Ortsdaten")).toBe(true);
  });
});

describe("② concept 10.3 · Unternehmen sur le plan réel", () => {
  it("valeurs par défaut posées : 24 Std. de services, 48 Std. pour les échéances", () => {
    expect([DIENSTE_STUNDEN, FRIST_BALD_STUNDEN]).toEqual([24, 48]);
  });
  it("plan non chargé → « nicht gelesen », rien calculé ; profil sans plan → refus sans un lieu", () => {
    expect(unternehmenEcht(null, { jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: L })).toEqual({ gelesen: false, grund: NICHT_GELADEN });
    expect(unternehmenEcht({ weeks: [] }, { jetzt: 1, heute: "2026-12-15", leser: L }).gelesen).toBe(false);
    const v = unternehmenEcht(stand(), { jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: ohne("plan") });
    expect(v.verweigert).toBe(true);
    expect(JSON.stringify(v)).not.toMatch(/Nord|Ost|MA-0/);
  });
  it("mardi 19:00 Berlin : les deux services des 24 Std. (Nord mardi nuit, Ost mercredi matin), jamais « bereit » sans les sources", () => {
    const u = unternehmenEcht(stand(), { jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: L });
    expect(u.dienste.map((d) => [d.baustelle, d.zeit])).toEqual([["Nord", "Di 15.12., 22–6 Uhr"], ["Ost", "Mi 16.12., 6–14 Uhr"]]);
    expect(u.dienste.some((d) => d.zustand === "bereit")).toBe(false);
    expect(u.nichtGelesen).toBeNull();
    expect(u.abdruck).toEqual(Object.fromEntries(u.dienste.map((d) => [d.id, d.zustand])));
  });
  it("points uniques : chacun est prouvé par un calcul direct (retirer CETTE personne seule rend un service pire)", () => {
    const s = stand();
    const u = unternehmenEcht(s, { jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: L });
    const l = lauf({ ...s, week: null }, { heute: "2026-12-15" });
    const rang = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
    const ids = new Set(u.dienste.map((d) => d.id));
    const basis = new Map(l.g.jeEngagement.map((x) => [x.engagementId, x.zustand]));
    const personen = [...new Set(l.a.eingabe.zuteilungen.filter((z) => ids.has(z.engagementId) && !z.zweitfunktion).map((z) => z.ressourceId))];
    const erwartet = personen.filter((id) => gesamtPruefen(variante(l.welt, { ohneRessourcen: [id] })).jeEngagement
      .some((e) => ids.has(e.engagementId) && rang[e.zustand] > rang[basis.get(e.engagementId)])).sort();
    expect(u.einzelpunkte.map((p) => p.id)).toEqual(erwartet);
    expect(erwartet.length).toBeGreaterThan(0);
    for (const p of u.einzelpunkte) { expect(p.art).toBe("Person"); expect(p.name).toMatch(/^MA-0\d$/); expect(p.faellt.length).toBeGreaterThan(0); }
  });
  it("dimanche soir : le lundi suivant n'est pas chargé → « nicht gelesen: Mo 21.12. »", () => {
    const u = unternehmenEcht(stand(), { jetzt: min("2026-12-20T20:00:00Z"), heute: "2026-12-20", leser: L });
    expect(u.nichtGelesen).toBe("Nicht gelesen: Mo 21.12. (Woche nicht geladen).");
  });
  it("échéances : 48 Std. comptées en jours (date), les échues à part, aucune échéance → liste vide (pas 0 inventé)", () => {
    const antwort = { gelesen_am: "2026-12-15T18:00:00Z", offen: [
      { id: 1, titel: "Angebot Hotel bestätigen", frist: "2026-12-17", schwere: "warnung" },
      { id: 2, titel: "Verstärkung zusagen", frist: "2026-12-15" },
      { id: 3, titel: "Später", frist: "2026-12-18" },
      { id: 4, titel: "Verpasst", frist: "2026-12-14" },
      { id: 5, titel: "Ohne Frist", frist: null },
    ] };
    const f = fristenEcht(antwort, { heute: "2026-12-15" });
    expect(f.bald.map((x) => [x.id, x.frist])).toEqual([[2, "2026-12-15"], [1, "2026-12-17"]]);
    expect(f.abgelaufen.map((x) => x.id)).toEqual([4]);
    expect(f.ohneFrist).toBe(1);
    const gleich = [{ id: "a", titel: "LN fehlt (ln_fehlt)", frist: "2026-12-10" }, { id: "b", titel: "LN fehlt (ln_fehlt)", frist: "2026-12-09" }, { id: "c", titel: "TÜV (Fahrzeug)", frist: "2026-12-09" }];
    expect(fristenZusammen(gleich).map((x) => [x.titel, x.zahl, x.frist])).toEqual([["LN fehlt", 2, "2026-12-09"], ["TÜV (Fahrzeug)", 1, "2026-12-09"]]);
    expect(fristenZusammen(gleich, { jeTag: true })).toHaveLength(3);
    expect(fristenEcht(null, { heute: "2026-12-15" })).toEqual({ gelesen: false, text: "Nicht gelesen." });
    expect(fristenEcht({ fehler: true, code: "55000" }, { heute: "2026-12-15", fehlerText: (x) => `code ${x.code}` })).toEqual({ gelesen: false, text: "code 55000" });
  });
  it("écran : bandeau « echter Plan », plus le bandeau « erfunden » ; échéances « nicht gelesen » tant que rien n'est lu", () => {
    const html = r(h(UnternehmenEcht, { profil: "chefin", stand: stand(), jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: L, porten: { lesen: () => new Promise(() => {}) } }));
    expect(html).toContain("data-v2-echt");
    expect(html).not.toContain("data-v2-erfunden");
    expect(html).toContain("Dienste in den nächsten 24 Std.");
    expect(html).toContain('data-fristen="nicht-gelesen"');
    expect(html).not.toMatch(/>0</);
  });
});

describe("③ concept 10.3 · Karte und Abhängigkeiten sur le plan réel", () => {
  it("lieux de la semaine, adresse de chantier lue, manquante dite ; Unterkunft comme point de départ, km seulement enregistrés", () => {
    const k = karteEcht(stand(), { heute: "2026-12-15", leser: L });
    expect(k.orte.map((o) => [o.ort, o.adresseStatus])).toEqual([["Nord", "vollstaendig"], ["Ost", "fehlt"], ["Süd", "fehlt"], ["West", "fehlt"]]);
    expect(k.ohneAdresse).toEqual(["Ost", "Süd", "West"]);
    const ost = k.orte.find((o) => o.ort === "Ost");
    expect(ost.startpunkte).toEqual([{ name: "Haus Ost", id: "H1", adresse: "Am Hang 2, 12345 Nordstadt", fahrt: "nicht berechenbar: Adresse der Baustelle fehlt" }]);   // I175 C2-GRAPH-UK-ID (D-2) : + l'id de la maison
    expect(k.orte.find((o) => o.ort === "Nord").startpunkte).toEqual([]);   // Haus Alt : beendet
    expect(k.gps).toBe(false);
  });
  it("distance enregistrée → « 12,5 km laut Unterkunft » ; Unterkunft sans distance → « nicht berechenbar »", () => {
    const s = stand();
    s.sd.baustellenAdr = { ...s.sd.baustellenAdr, Ost: "Feldweg 9, 12345 Oststadt", West: "Westring 1, 12345 Weststadt" };
    const k = karteEcht(s, { heute: "2026-12-15", leser: L });
    expect(k.orte.find((o) => o.ort === "Ost").startpunkte[0].fahrt).toBe("12,5 km laut Unterkunft");
    expect(k.orte.find((o) => o.ort === "West").startpunkte[0].fahrt).toBe("nicht berechenbar: keine Entfernung bei der Unterkunft erfasst");
  });
  it("sources non lues : Fahrzeuge et Unterkünfte « nicht gelesen », jamais une liste vide inventée", () => {
    const s = stand();
    delete s.unterkuenfte;
    const k = karteEcht(s, { heute: "2026-12-15", leser: L });
    for (const o of k.orte) { expect(o.fahrzeuge).toBeNull(); expect(o.fahrzeugeText).toBe("Fahrzeuge nicht gelesen"); expect(o.startpunkte).toBeNull(); expect(o.startText).toBe("Unterkünfte nicht gelesen"); }
  });
  it("droits : sans Fuhrpark / Unterkunft → « nicht freigegeben » ; sans plan → refus", () => {
    const k = karteEcht(stand(), { heute: "2026-12-15", leser: ohne("fuhrpark", "unterkunft") });
    expect(k.orte.every((o) => o.fahrzeugeText === "Fahrzeug: nicht freigegeben" && o.startText === "Unterkunft: nicht freigegeben" && o.startpunkte === null)).toBe(true);
    expect(JSON.stringify(k)).not.toContain("Haus Ost");
    expect(karteEcht(stand(), { heute: "2026-12-15", leser: ohne("plan") }).verweigert).toBe(true);
  });
  it("dépendances et prochaine conséquence ; filtre par jour et par service", () => {
    const k = karteEcht(stand(), { heute: "2026-12-15", leser: L });
    const nord = k.orte.find((o) => o.ort === "Nord");
    expect(nord.schichten.map((s) => s.zeit)).toEqual(["Mo 14.12., 22–6 Uhr", "Di 15.12., 22–6 Uhr"]);
    expect(nord.personen).toEqual(["MA-01", "MA-02"]);
    expect(nord.folge).toBe("Mo 14.12., 22–6 Uhr: zu bestätigen");
    expect(karteFiltern(k, { tag: "2026-12-16" }).orte.map((o) => o.ort)).toEqual(["Ost"]);
    expect(karteFiltern(k, { funktion: "nichts" }).orte).toEqual([]);
    expect(karteFiltern(k, {})).toBe(k);
  });
  it("écran : liste accessible d'abord, bouton « Abhängigkeiten zeigen » (aria-expanded), « Fahrzeiten: nicht gemessen »", () => {
    const html = r(h(KarteEcht, { stand: stand(), heute: "2026-12-15", leser: L }));
    expect((html.match(/data-ort=/g) || []).length).toBe(4);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("nicht gemessen");
    expect(html).toContain("Hauptstr. 1, 12345 Nordstadt");
    expect(r(h(KarteEcht, { stand: null, heute: "2026-12-15", leser: L }))).toContain('data-echt="nicht-gelesen"');
  });
});

describe("④ jamais une ville de Mitarbeiter, jamais de paie ; clé AN montée dans le Digitaler Zwilling", () => {
  it("les fiches personnes portent une ville : elle ne sort nulle part (modèles et écrans)", () => {
    const s = stand();
    const tout = [
      JSON.stringify(unternehmenEcht(s, { jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: L })),
      JSON.stringify(karteEcht(s, { heute: "2026-12-15", leser: L })),
      r(h(UnternehmenEcht, { profil: "chefin", stand: s, jetzt: min("2026-12-15T18:00:00Z"), heute: "2026-12-15", leser: L, porten: { lesen: () => new Promise(() => {}) } })),
      r(h(KarteEcht, { stand: s, heute: "2026-12-15", leser: L })),
    ].join("\n");
    expect(tout).not.toContain(GEHEIM);
    expect(tout).not.toContain("99999");
    expect(tout).not.toContain("Ringweg");
    expect(tout).not.toMatch(/€|lohn|gehalt/i);
  });
  it("source : reel.js ne lit aucune adresse de personne, aucun module de paie, aucun réseau", () => {
    const src = lies("src/modules/v2/ansicht/zwilling/reel.js").split("\n").filter((x) => !/^\s*\/\//.test(x)).join("\n");
    expect(src).not.toMatch(/mitarbeiter|\.start\b|wohnort|supabase|lohn|woche\.js|vertretungQuelle|fetch\(/i);
    const ui = lies("src/modules/v2/ansicht/zwilling/ReelModi.jsx");
    expect(ui).not.toMatch(/<select|\d+px|lohn/i);
    expect(ui).toContain('name !== "zwilling_buero_offen_lesen"');
  });
  it("clé AN + plan déposé : Unternehmen et Karte réels dans V2Modi, plus le bandeau « erfunden » pour ces modes", () => {
    alsProfil("chefin");
    schalterLeserSetzen(() => ({ ...MODI, [V2_ECHTE_DATEN]: "an", [V2_ZWILLING_REEL]: "an" }));
    appStandMelden(stand());
    const html = r(h(V2Modi));
    expect(html).toContain('data-modus="unternehmen" data-echt');
    expect(html).not.toContain("data-v2-erfunden");
    expect(html).toContain("data-v2-echt");
  });
  it("clé AN sans plan déposé : « nicht gelesen », jamais l'exercice présenté comme réel", () => {
    alsProfil("chefin");
    schalterLeserSetzen(() => ({ ...MODI, [V2_ZWILLING_REEL]: "an" }));
    const html = r(h(V2Modi));
    expect(html).toContain('data-echt="nicht-gelesen"');
    expect(html).not.toContain("Baustelle A");
  });
});

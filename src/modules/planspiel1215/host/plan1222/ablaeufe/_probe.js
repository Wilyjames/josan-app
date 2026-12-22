// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — DONNÉE D'ESSAI INVENTÉE (aucun vrai projet, aucune personne, aucun montant). Bancs et captures ;
//  jamais importée par l'app. Les dossiers passent par folgeLage (tagesbericht/ablauf.js) : l'état d'une étape est jugé par l'app, pas ici.
// ============================================================
import { folgeLage } from "../../../../tagesbericht/ablauf.js";

export const PROBE_HEUTE = "2026-12-22";
const F = "2026-12-";
/** [id, modell, name, anlass, [[funktion, titel, frist, profil?]…], [[status, createdAt, deadline, erledigtAm?]…]] */
const ROH = [
  ["v1", "abwesenheit_ersatz", "Krankmeldung: Ersatz und Folgen", "Musterprojekt Nord, Frühschicht", [["verwaltung", "Krankmeldung erfassen", 1], ["verwaltung", "Nachweise des Ersatzes prüfen", 1], ["einsatzleitung", "Kunden informieren", 1], ["personal_lohn", "Abwesenheit vermerken", 3]],
    [["erledigt", "21", "22", "21"], ["zugewiesen", "21", "21"]]],
  ["v2", "wochenplan_bestaetigung", "Wochenplan bestätigen", "Musterprojekt Süd", [["einsatzleitung", "Plan senden", 1], ["einsatzleitung", "Bestätigungen einholen", 1], ["einsatzleitung", "Offene Schichten klären", 1]], [["erledigt", "18", "21", "18"], ["zugewiesen", "18", "23"]]],
  ["v3", "ln_anforderung", "Leistungsnachweis anfordern", "Musterprojekt West", [["tank_ln", "LN beim Kunden anfordern", 1], ["tank_ln", "Unterschrift einholen", 3], ["ln_ausgang", "LN prüfen", 2]], [["erledigt", "14", "15", "16"]]],
  ["v4", "fahrzeug", "Fahrzeug: TÜV und Wartung", "Musterprojekt Nord", [["lager_fuhrpark", "Termin vereinbaren", 5], ["lager_fuhrpark", "Fahrzeug bringen", 5]], [["blockiert", "17", "28"]]],
  ["v5", "materialbestellung", "Material bestellen", "Lager allgemein", [["material_logistik", "Bestand prüfen", 2], ["material_logistik", "Bestellung auslösen", 2]], [["zugewiesen", "21", "23"]]],
  ["v6", "arbeitsunfall", "Arbeitsunfall", "Musterprojekt Süd", [["einsatzleitung", "Unfall aufnehmen, Baustelle sichern", 0], ["verwaltung", "Unfallanzeige vorbereiten", 1]], [["zugewiesen", "22", "22"]]],
  ["v7", "d1_app_woche_anlegen", "Woche anlegen", "Musterprojekt West", [["profil:einsatzleiter", "Woche anlegen", 1, "einsatzleiter"], ["profil:einsatzleiter", "Dokumente nachführen", 1, "einsatzleiter"]], [["zugewiesen", "22", "23"]]],
  ["v8", "unterkunft_einzug", "Einzug in die Unterkunft", "Musterprojekt Süd", [["rechnung_unterkunft", "Bett zuweisen", 1], ["rechnung_unterkunft", "Übergabe", 1], ["verwaltung", "Kaution prüfen", 2]], [["erledigt", "17", "18", "18"], ["storniert", "18", "21"], ["zugewiesen", "21", "23"]]],
  ["v9", "nachtrag", "Nachtrag", "Musterprojekt Nord", [["rechnungswesen", "Mehrleistung erfassen", 2]], [["erledigt", "14", "16", "15"]]],
];
export function probeDossiers(heute = {}) {
  return { ketten: ROH.map(([id, modell, name, anlass, schritte, taten]) => {
    const kette = { id, kette: "funktion_folge", schritte: [], kontext: { anlass, folge: { modell: { id: modell, name, version: 1 },
      schritte: schritte.map(([funktion_id, titel, frist_werktage, profil], i) => ({ nr: i + 1, funktion_id, titel, frist_werktage, ...(profil ? { profil } : {}) })) } } };
    const todos = (heute[id] || taten).map(([status, c, d, e], i) => ({ id: `kette:${id}:folge_${i + 1}`, status, createdAt: `${F}${c}T07:00:00.000Z`, deadline: `${F}${d}`, erledigtAm: e ? `${F}${e}T09:00:00.000Z` : null }));
    return { kette, lage: folgeLage(kette, todos) };
  }) };
}
const FUNKTIONEN = ["buchhaltung", "ln_ausgang", "einsatzleitung", "personal_lohn", "verwaltung", "steuer", "lager_fuhrpark", "rechnung_unterkunft", "qm", "rechnungswesen", "sicherung", "tank_ln", "bilanz_eingang", "material_logistik", "fuhrpark_uebergabe", "projekt_altlasten_steuer", "ausschreibung_qm"];
export function probeVerlauf() {
  return { stichtag: PROBE_HEUTE, tage: 28, stufen: [{ art: "ablauf", element: "nachweis_ablauf", aktion: "weitergeben", stufe: 3 }],
    funktionen: FUNKTIONEN.map((id) => ({ id, ohne_traeger: id === "material_logistik" ? [`${F}21`, `${F}22`] : [], ohne_vertretung: ["material_logistik", "qm"].includes(id) ? [`${F}22`] : [] })),
    aktionen: [
      { id: "a1", aktion: "erinnern", ablauf_id: "abwesenheit_ersatz", nr: 2, zustand: "ausgefuehrt", durch_motor: true, simuliert: false, erledigt_am: `${F}22T04:43:00.000Z` },
      { id: "a2", aktion: "weitergeben", ablauf_id: "wochenplan_bestaetigung", nr: 3, zustand: "wartet", simuliert: false, faellig_ab: `${F}22T10:00:00.000Z` },
      { id: "a3", aktion: "starten", ablauf_id: "ln_anforderung", nr: 1, zustand: "ausgefuehrt", durch_motor: true, simuliert: true, erledigt_am: `${F}22T04:50:00.000Z` },
      { id: "a4", aktion: "starten", ablauf_id: "nachweis_ablauf", nr: 1, zustand: "vorgeschlagen", simuliert: false },
      { id: "a5", aktion: "schliessen", ablauf_id: "nachtrag", nr: 1, zustand: "ausgefuehrt", durch_motor: false, simuliert: false, erledigt_am: `${F}22T05:00:00.000Z` },
      { id: "a6", aktion: "erinnern", ablauf_id: "nachtrag", nr: 1, zustand: "ausgefuehrt", durch_motor: true, simuliert: false, erledigt_am: `${F}21T05:00:00.000Z` },
    ] };
}
export const probeMessung = () => ({ tage: 30, gesamt: { n: 12, median_wt: 2, mit_frist: 10, im_soll: 7 },
  schritte: [{ ablauf_id: "abwesenheit_ersatz", nr: 2, funktion_id: "verwaltung", n: 6, median_wt: 3, mittel_wt: 3.1, mit_frist: 6, im_soll: 3 }, { ablauf_id: "nachtrag", nr: 1, funktion_id: "rechnungswesen", n: 6, median_wt: 1, mittel_wt: 1.2, mit_frist: 4, im_soll: 4 }],
  funktionen: [{ funktion_id: "verwaltung", n: 6, median_wt: 3, offen: 2, ueberfaellig: 1 }] });
export const probeKetten = () => [
  { id: "k1", kette: "abwesenheit", kontext: { baustelle: "Musterbaustelle 1" }, schritte: [{ code: "plan_ersetzen", stand: "erledigt", am: `${F}22T05:41:00.000Z` }, { code: "bestaetigung_anfordern", stand: "zu_genehmigen" }] },
  { id: "k2", kette: "erneuerung_tuev", kontext: {}, schritte: [{ code: "tuev_erneuern", stand: "blockiert" }] },
  { id: "k3", kette: "aufnahme", kontext: {}, abgebrochen: { am: `${F}20T08:00:00.000Z` }, schritte: [] },
];
/** Un état commun réduit à ce que les Abläufe en lisent (forme de stunde/_vertrag.js). */
export function probeStandKlein() {
  const s = (id, projekt, name, baustelle, stunden, stufen, bed = {}) => ({ id, projekt, baustelle, datum: PROBE_HEUTE, stunden, stufen: { 1: "ja", 2: "ja", 3: "ja", 4: "ja", 5: "ja", 6: "ja", 7: "ja", ...stufen }, bedingungen: { fahrzeug: "frei", material: "frei", unterkunft: "frei", person_regel: "frei", ...bed } });
  const schichten = [s("s1", "p1", 0, "Musterbaustelle 1", 8, { 2: "offen" }, { fahrzeug: "blockiert" }), s("s2", "p1", 0, "Musterbaustelle 1", 7.75, { 2: "nein" }), s("s3", "p1", 0, "Musterbaustelle 1", 8, {}), s("s4", "p2", 0, "Musterbaustelle 2", 8, { 3: "offen", 4: "offen" }, { unterkunft: "blockiert" }), s("s5", "p2", 0, "Musterbaustelle 2", 8, { 4: "offen" }), s("s6", "p3", 0, "Musterbaustelle 3", 6, { 5: "offen", 2: "offen" })];
  const m = (abstandStunden) => ({ abstandStunden });
  return { schichten, projekte: [{ id: "p1", name: "Musterprojekt Nord" }, { id: "p2", name: "Musterprojekt Süd" }, { id: "p3", name: "Musterprojekt West" }],
    glieder: [0, 7.75, 0, 0, 0, 0, null].map((v, i) => ({ nr: i + 1, verlustStunden: v, messung: m(v) })), bedingungen: ["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system"].map((key) => ({ key, messung: m(key === "fahrzeug" || key === "unterkunft" ? 8 : key === "kraftstoff" || key === "system" ? null : 0) })) };
}

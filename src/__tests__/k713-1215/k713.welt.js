// ============================================================
//  REPRISE k713 (15.12.2026) — LE MONDE FACTICE FIXE DES CORRECTIONS 7 (R39) ET 13 (R51). DONNÉES INVENTÉES, aucun nom
//  réel, aucun montant, aucune donnée de paie.
//  R51 (Lage, KW 51, jours clos jusqu'au lundi 14.12. inclus ; heute = mardi 15.12.2026, 01:40 à Berlin) :
//    lundi 14.12. : A 12 × 8 Std. + B 9 × 8 Std. + C 9 × 7,5 Std. + D 6 × 7,5 Std. = 168 + 112,5 = 280,5 Std. geplant ;
//    non confirmées : B 3 × 8 Std. + D 6 × 7,5 Std. = 24 + 45 = 69 Std. → 211,5 Std. bestätigt ; 211,5 / 280,5 = 75,4 % ;
//    Durchführung : aucun constat (wahr vide) → estimée par l'historique (passage 3 → 4 à 0 % sur 4 semaines) = 0 Std. ;
//    Nachgewiesen, Freigegeben (et Bilanz) : sans mesure.
//  R39 (Vorausblick › Machbarkeit je KW, KW 51) : mercredi 16.12., 06:00-14:00, une seule personne SI disponible ;
//    présentation ① un Kasten avec 3 postes SI ouverts, ② trois Kästen simultanés avec 1 poste SI ouvert chacun.
// ============================================================
import { namensSchluessel } from "../../lib/format.js";
import { emptyBlock } from "../../lib/woche.js";

export const HEUTE = "2026-12-15";
export const JETZT = "2026-12-15T00:40:00.000Z";   // 01:40 à Berlin, l'heure du relevé de la revue
export const KW51 = "KW51-erfunden";

/** Les clés « an » de la carte de prod (CARTE-PROD-1215-0145Z, familles zwilling/hotfix/fix/concept/n3/smart) + kette_kopf (02:20Z). */
export const PROD = Object.fromEntries(`concept:band_premium_reste_1214 concept:dispo_nach_stunden_1214 concept:faden_premium_1214 concept:impakt_vor_speichern_1214 concept:kette_im_leitstand_1214 concept:konto_ohne_akte_1214 concept:leitstand_kette_reste_1214 concept:lv_waechter_1214 concept:plan_unterkunft_1214 concept:verhalten_rest_1214 concept:zeitbefund_ln_1214 concept:ziel_hebel_klick_1214 fix:abschluss_ln_dokumente_1213 fix:glocke_prioritaet_zusage_au_1213 fix:kein_falscher_null_1213 fix:ks_glocken_badge_1213 fix:netz_lesen_ohne_stamm_1213 fix:nur_hauptprofil_1213 fix:rechnung_bezahlt_eine_quelle_1213 fix:stundenkette_wahrheit_1213 hotfix:abdeckung_1214 hotfix:anzeige_1214 hotfix:leitstand_schnell_1214 hotfix:lexoffice_vorschau_1214 hotfix:neue_baustelle_paar_1215 hotfix:projekte_lv_zuordnung_1214 hotfix:stunden_einmal_1215 hotfix:tank_ma_premium_1214 hotfix:texte_1214 hotfix:wirkung_datum_1215 n3:q2_reste_1213 smart.kette_kompass smart.vorschau_kette smart.zwilling_woche zwilling:ablaeufe_neu_1214 zwilling:ablauf_kontrolle_1213 zwilling:admin_voll_1205 zwilling:alle_sinne_1213 zwilling:alt_rueckbau_1213 zwilling:autopilot_1214 zwilling:band_handeln_1213 zwilling:bilanz_gemessen_1213 zwilling:cockpit_fuenf_offen_1214 zwilling:concept_reste_1213 zwilling:digzw_premium_1213 zwilling:ein_zustand_1213 zwilling:eine_seite_rueckbau_1213 zwilling:eine_verteilung_1213 zwilling:eskalation_1204 zwilling:eskalation_verantwortung_1204 zwilling:f2b_fristen_1213 zwilling:fokus_premium_1213 zwilling:fristen_portee_1213 zwilling:fristen_wirken_1213 zwilling:funktion_regler_1204 zwilling:gleichlauf_signal_weg_1204 zwilling:grenzen_l7_1213 zwilling:impakt_mehr_1213 zwilling:katalog_1204 zwilling:katalog_ueberall_1213 zwilling:katalog_verteilung_1213 zwilling:kette_fusion_1204 zwilling:kette_premium_1213 zwilling:leitstand_1201 zwilling:leitstand_premium_1213 zwilling:leitstand_reste_1214 zwilling:leitstand_voll_1213 zwilling:lernen_1203 zwilling:lernen_komplett_1204 zwilling:lohn_pruefung_1213 zwilling:ma_erweitert_1208 zwilling:material_lehren_1213 zwilling:material_objekt_1213 zwilling:material_warum_1213 zwilling:mein_fokus_1208 zwilling:mein_profil_schritte_1208 zwilling:mein_zwilling_1205 zwilling:mein_zwilling_ma_1205 zwilling:messung_1203 zwilling:messung_alles_1213 zwilling:modul_band_1213 zwilling:modul_verhalten_1213 zwilling:notation_im_rang_1213 zwilling:objekt_unterkunft_1213 zwilling:ort_im_rang_1213 zwilling:plan_wirkung_1213 zwilling:premium_ueberall_1213 zwilling:profil_regelkreis_1213 zwilling:q1_konzept_1213 zwilling:q2_konzept_1213 zwilling:q3_konzept_1213 zwilling:q5_t7_1213 zwilling:q6_konzept_1213 zwilling:qv2_entlastung_1203 zwilling:raccord_36_1213 zwilling:raccord_7_1213 zwilling:regler_1213 zwilling:regler_eine_seite_1213 zwilling:regler_premium_1213 zwilling:rejeu_global_1204 zwilling:rejeu_reglage_1203 zwilling:schliessen_katalog_1213 zwilling:schritt_ende_1204 zwilling:schritt_steuerung_1204 zwilling:signal_regler_1204 zwilling:signal_schwelle_1204 zwilling:steuerung_1201 zwilling:steuerung_tempo_1204 zwilling:stufe5_1213 zwilling:stundenkette_1213 zwilling:uploads_verbunden_1214 zwilling:verlauf_ehrlich_1213 zwilling:verteilung_1204 zwilling:verteilung_sofort_1213 zwilling:vorwoche_uebung_1213 zwilling:warum_erstes_1213 zwilling:was_waere_1203 zwilling:was_waere_komplett_1204 zwilling:was_waere_ueberall_1213 hotfix:kette_kopf_1215`.split(" ").map((k) => [k, "an"]));

// ---- R51 : la Lage ----
const UHR = { acht: "06:00-14:30 P30", siebenhalb: "06:00-14:00 P30" };
const person = (k, i) => `Mitarbeiter ${k}${String(i + 1).padStart(2, "0")} (erfunden)`;
const tagLeer = (sid) => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
export const BAUSTELLEN = Object.freeze({ A: "Gleis 7 · Nordkopf (erfunden)", B: "Weiche 3 · Ostbahnhof (erfunden)", C: "Brücke Hafenstraße (erfunden)", D: "Bahnübergang km 8,4 (erfunden)" });
/** Un Kasten : `n` personnes, lundi et mardi, à l'horaire `uhr`. */
function kasten(k, uhr, n) {
  const days = Array.from({ length: 7 }, (_, d) => { const t = tagLeer(`${KW51}-${k}-${d}`); if (d <= 1) t.uhrzeit = uhr; return t; });
  const pers = Array.from({ length: n }, (_, i) => ({ perDay: { 0: { gemeldet: person(k, i), funktion: "150" }, 1: { gemeldet: person(k, i), funktion: "150" } } }));
  return { titles: Array.from({ length: 7 }, (_, d) => (d <= 1 ? BAUSTELLEN[k] : "")), days, pers };
}
export const R51_KAESTEN = Object.freeze({ A: [UHR.acht, 12, 12], B: [UHR.acht, 9, 6], C: [UHR.siebenhalb, 9, 9], D: [UHR.siebenhalb, 6, 0] });   // [horaire, personnes, dont confirmées]
export const r51Wochen = () => [{ tag: KW51, monday: "2026-12-14", blocks: Object.entries(R51_KAESTEN).map(([k, [uhr, n]]) => kasten(k, uhr, n)) }];
/** La porte de Bestätigung : confirmées = les premières personnes de chaque Kasten (R51_KAESTEN[k][2]). */
export function r51Tor() {
  const conf = {};
  for (const [k, [, , bestaetigt]] of Object.entries(R51_KAESTEN)) for (let i = 0; i < bestaetigt; i++) conf[`${KW51}_${namensSchluessel(person(k, i))}`] = "2026-12-11T10:00:00.000Z|erfunden";
  return { conf, conf2: {}, ab: "2026-08-04" };
}
/** L'historique hebdomadaire mesuré : la Durchführung n'a jamais été constatée (passage 3 → 4 à 0 %). */
export function r51Historie() {
  const z = [];
  for (const m of ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"]) {
    z.push({ montag: m, glied: 1, stunden: 300 }, { montag: m, glied: 2, stunden: 300 }, { montag: m, glied: 3, stunden: 240 }, { montag: m, glied: 4, stunden: 0 });
  }
  return z;
}
/** La lecture du Leitstand (leitstandLesen) : constats lus et vides (`wahr`), aucun LN, aucune Ist-Zeit, aucun projet. */
export const r51Daten = () => ({ weeks: r51Wochen(), lnState: {}, istState: {}, wahr: { durch: {}, ist: {}, anwesen: {}, abschluss: null }, projekte: [], lvMeldungen: null,
  soll: null, historie: { zeilen: r51Historie() }, fristen: [], quellen: {}, stand: JETZT });

// ---- R39 : le Vorausblick ----
const R39_MONTAG = new Date(2026, 11, 14);   // lundi 14.12.2026, minuit local (la règle du plan)
const R39_TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
export const R39_PERSON = { id: "ma-si-1", name: "Mitarbeiter S01 (erfunden)" };
/** Un Kasten R39 : `funktionen` ouvertes (posées sans personne) le jour `d`. */
export function r39Kasten(titel, d, uhrzeit, funktionen) {
  const b = emptyBlock();
  b.titles = Array(7).fill(titel);
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Kunde (erfunden)" };
  b.pers = funktionen.map((fn) => { const p = { perDay: Array(7).fill(null).map(() => ({})) }; p.perDay[d] = { funktion: fn, gemeldet: "" }; return p; });
  return b;
}
/** ① un Kasten, 3 postes SI ; ② trois Kästen simultanés, 1 poste SI chacun. Mercredi 16.12., 06:00-14:00. */
export const R39_DARSTELLUNG = Object.freeze({
  einKasten: () => [r39Kasten("Baustelle Ost (erfunden)", 2, "06:00-14:00", ["100 SI", "100 SI", "100 SI"])],
  dreiKaesten: () => ["Baustelle Ost (erfunden)", "Baustelle West (erfunden)", "Baustelle Mitte (erfunden)"].map((t) => r39Kasten(t, 2, "06:00-14:00", ["100 SI"])),
});
/** Les sources du Vorausblick (ce que l'hôte donne) : une personne SI, disponible (« ja ») toute la semaine, Schein valable. */
export function r39Quellen(kaesten, verf = "ja") {
  const week = { tag: "KW51-r39", monday: R39_MONTAG.toISOString(), blocks: kaesten };
  return { weeks: [week], sd: { mitarbeiter: [{ ...R39_PERSON }] }, verf: { [R39_PERSON.id]: Object.fromEntries(R39_TAGE.map((i) => [i, verf])) }, antraege: [],
    qualis: [{ id: "q-si-1", maId: R39_PERSON.id, name: "SiPo-Schein", ablauf: "2030-01-01" }],
    vw: { schulungen: [], maDokumente: [], dokumentTypen: [] } };
}

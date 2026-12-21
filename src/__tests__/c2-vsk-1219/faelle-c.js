// C2-VSK (I150k) · LOT C — §7.1, §9.1 sur VRAIES données. L'exercice du concept 9.1, déposé dans le lecteur réel comme le relais
// de l'app le dépose (echtStand(extra) : Kästen, Stammdaten, Verfügbarkeit, titres, Fuhrpark, Unterkünfte). INVENTÉ.
// Lundi 14.12.2026, 22–6 Uhr, trois sites « Los A/B/C » (le concept dit A, B, C ; « Baustelle A » est une marque de la Kopie) ; chaque équipe = 150 (R) + 100 (SI), indivisible, 8 Std. par poste.
// R-A (MA-01) et R-B (MA-02) maintenus, SI de A et B à pourvoir ; C : poste nouveau, R-C (MA-03) disponible ; S1 (MA-04) et
// S2 (MA-05) sont les deux SI candidats. Fuhrpark : V-A disponible (MA-01), V-B en atelier (MA-02). Unterkunft à C : 1 place.
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";

export const HEUTE = "2026-12-14";
const P = (n) => [`MA-0${n}`, `e0${n}`];
const nacht = (titel, leute) => {
  const days = Array.from({ length: 7 }, () => ({})); const titles = Array(7).fill("");
  days[0] = { uhrzeit: "22:00-06:00" }; titles[0] = titel;
  return { titles, days, soll: [{ funktion: "SAKRA", anzahl: 1 }, { funktion: "SIPO", anzahl: 1 }],
    pers: leute.map(([funktion, wer]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? (wer ? { gemeldet: wer[0], maId: wer[1], funktion } : { funktion }) : {})) })) };
};
const WOCHE = () => ({ tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
  nacht("Los A", [["SAKRA", P(1)], ["SIPO", null]]), nacht("Los B", [["SAKRA", P(2)], ["SIPO", null]]), nacht("Los C", [["SAKRA", null], ["SIPO", null]])] });
const TAGE = ["2026-12-13", "2026-12-14", "2026-12-15"];
const FAHRZEUGE = (b = "werkstatt") => ({ fahrzeuge: [{ id: "VA", kennzeichen: "V-A", status: "verfuegbar", sitze: 2 }, { id: "VB", kennzeichen: "V-B", status: b, sitze: 2 }],
  zuordnungen: [{ id: "za", fahrzeugId: "VA", mitarbeiterId: "e01", von: "2026-12-14", bis: "2026-12-14" }, { id: "zb", fahrzeugId: "VB", mitarbeiterId: "e02", von: "2026-12-14", bis: "2026-12-14" }] });
/** Le stand réel du lot C (frais à chaque appel). */
export function weltC({ vb = "werkstatt" } = {}) {
  const w = WOCHE();
  const ids = [1, 2, 3, 4, 5].map((n) => P(n));
  return echtStand({ weeks: [w], week: w,
    sd: { mitarbeiter: ids.map(([k, id]) => ({ id, name: `Person ${k}`, kuerzel: k })) },
    verf: Object.fromEntries(ids.map(([, id]) => [id, Object.fromEntries(TAGE.map((t) => [t, "ja"]))])),
    qualis: [["e01", "SAKRA"], ["e02", "SAKRA"], ["e03", "SAKRA"], ["e04", "SIPO"], ["e05", "SIPO"]].map(([maId, n]) => ({ maId, name: `Prüfungsschein ${n}`, ablauf: "2027-06-30" })),
    fuhrpark: FAHRZEUGE(vb),
    unterkuenfte: [{ id: "H1", name: "Haus", baustelle: "Los C", plaetze: 1, status: "Aktiv", belegungen: [] }] });
}
const ohneFuhrpark = () => { const s = weltC(); delete s.fuhrpark; return s; };
const LEER_LAGE = [/Quellen: 15 nicht gelesen/];
const LEER_ECHT = [/Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen\./];

export const FAELLE = [
  {
    id: "§7.1", titel: "Le calcul attendu (plan réalisable, incompatibilité expliquée ou réponse incomplète, avec son domaine de validité)",
    echt: [{ stand: weltC, heute: HEUTE, schirme: ["vergleich", "krise", "lageVoll"], muss: [
      /P0 · Plan wie gelesen Verdikt nicht möglich 3 von 3 Schichten nicht bereit\. Std\. möglich, wenn bestätigt 16 Std\. Teams vollständig 2 von 3 Posten besetzt 5 von 6/,   // incompatibilité
      /P1 · mit Verstärkung je offenem Posten Verdikt nicht möglich 3 von 3 Schichten nicht bereit\. Std\. möglich, wenn bestätigt 16 Std\. Teams vollständig 3 von 3 Posten besetzt 6 von 6 Änderung 1 Verstärkung angenommen, nichts gespeichert/,   // l'équipe complète ne suffit pas
      /Los B · Mo 14\.12\., 22–6 Uhr: 1 × Fahrzeug: zulässiges Fahrzeug/, /Los C · Mo 14\.12\., 22–6 Uhr: 1 × 100, 1 × Unterkunft: Bett/,   // expliquée, par domaine
      /Fahrzeug: V-A: Im selben Zeitraum schon für einen anderen Einsatz vergeben/,   // mobilisable localement ≠ affectation de la semaine
      /Fahrzeug: 2 von 3 Schichten geprüft \(kein Fahrzeug für dieses Team zugeordnet\) · Unterkunft: 1 von 3 Schichten geprüft/,   // réponse incomplète : domaine
      // c0e9a2eb3e7 (fix:v2_r2_datum_1219) et concept:v2_quellen_zeit_voll_1219 / concept:v2_quellen_zeit_1218 : dates TT.MM.JJJJ à l'écran
      /nichts wird gespeichert, niemand wird benachrichtigt · 14\.12\.2026 – 20\.12\.2026/,   // période
    ] }],
    fehlt: [{ stand: null, heute: HEUTE, schirme: ["vergleich", "krise", "lageVoll"], muss: [...LEER_ECHT, ...LEER_LAGE] },
      { stand: ohneFuhrpark, teil: true, heute: HEUTE, schirme: ["krise"], muss: [
        // 1a81538f91c (V2 R2 R-2) : inconnu ≠ 0 — « nicht geprüft (… nicht gelesen) », jamais « 0 von 3 » quand la source manque
        /Fahrzeug: nicht geprüft \(Fahrzeuge nicht gelesen\) · Unterkunft: 1 von 3 Schichten geprüft/] }],
  },
  {
    id: "§9.1", titel: "État de départ (trois sites la même nuit, équipes indivisibles, V-B en panne, un seul lit à C)",
    echt: [{ stand: weltC, heute: HEUTE, schirme: ["wochenplan", "krise", "lageVoll"], muss: [
      // d35194252ff (V2 R2, arbitrage COORD) : fonctions dans l'écriture officielle (« 150 SA », « 100 SI »)
      /Los A · Mo 14\.12\., 22–6 Uhr 150 SA · MA-01 100 SI · offen zu bestätigen/,
      /Los B · Mo 14\.12\., 22–6 Uhr 150 SA · MA-02 100 SI · offen nicht möglich/,
      /Los C · Mo 14\.12\., 22–6 Uhr 150 SA · offen 100 SI · offen nicht möglich/,
      /Dienst-Std\. im Plan \(alle Posten\) 48 Std\. Std\. möglich, wenn bestätigt 16 Std\. Teams vollständig 2 von 3/,   // 3 × 2 × 8 Std.
      /Fahrzeug: V-B: Fahrzeug in der Werkstatt \(Panne\)/,
      // d35194252ff (« 150 SA + 100 SI ») et 6155fb07649 (concept:v2_lage_komplett_1219 : raison et chaîne par Einsatz) — chaîne EXACTE, sans .{0,20}
      /blockiert 2 nicht möglich Baustelle Los B Mo 14\.12\., 22–6 Uhr · Team 150 SA \+ 100 SI blockiert · Team nicht vollständig: 1 × Fahrzeug: zulässiges Fahrzeug fehlt Kette bricht bei 2 · Geplant: Posten offen: 1 × Fahrzeug: zulässiges Fahrzeug nicht möglich Baustelle Los C/,
      /Quellen: 8 gelesen · 7 nicht gelesen/,
    ] }],
    fehlt: [{ stand: null, heute: HEUTE, schirme: ["wochenplan", "krise", "lageVoll"], muss: [...LEER_ECHT, ...LEER_LAGE, /Diese Woche: nicht gelesen\./] }],
  },
];

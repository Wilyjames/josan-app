// M9 (02.12) netz-cockpit-1202 — les données INVENTÉES des bancs du Cockpit (aucun nom de personne : des fonctions et des
// Abläufe génériques ; les uuid sont fabriqués pour vérifier qu'aucun ne s'affiche).
export const JETZT = Date.parse("2026-12-02T10:00:00Z");
export const F = [{ id: "personal_buero", name: "Personalbüro" }, { id: "disposition_el", name: "Disposition" },
  { id: "lohn_buchhaltung", name: "Lohnbuchhaltung" }];
export const M = [
  { id: "urlaubsantrag", name: "Urlaubsantrag", version: 1, schritte: [
    { nr: 1, funktion_id: "personal_buero", titel: "Antrag prüfen", frist_werktage: 2 },
    { nr: 2, funktion_id: "disposition_el", titel: "Einsatz planen", frist_werktage: 2 },
    { nr: 3, funktion_id: "lohn_buchhaltung", titel: "Lohn vormerken", frist_werktage: 3 }] },
  { id: "krankmeldung", name: "Krankmeldung", version: 1, schritte: [
    { nr: 1, funktion_id: "personal_buero", titel: "AU ablegen", frist_werktage: 1 },
    { nr: 2, funktion_id: "disposition_el", titel: "Vertretung planen", frist_werktage: 1 }] },
  { id: "tankbeleg", name: "Tankbeleg", version: 1, schritte: [
    { nr: 1, funktion_id: "disposition_el", titel: "Beleg prüfen", frist_werktage: 2 },
    { nr: 2, funktion_id: "lohn_buchhaltung", titel: "Erstatten", frist_werktage: 3 }] },
];
const folge = (m) => ({ modell: { id: m.id, name: m.name, version: 1 }, schritte: m.schritte.map((s) => ({ ...s, funktion_name: (F.find((f) => f.id === s.funktion_id) || {}).name })) });
const zeile = (s, stand, aufgabe = null) => ({ nr: s.nr, funktion_id: s.funktion_id, funktion_name: (F.find((f) => f.id === s.funktion_id) || {}).name,
  titel: s.titel, frist_werktage: s.frist_werktage, stand, aufgabe, dossierStand: null, nachziehen: false });
const U = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
/** Trois dossiers : Urlaub (2/3 : étape 2 en retard), Krankmeldung (1/2, étape 2 attend la Weitergabe), Tankbeleg (fini aujourd'hui). */
export const LAUFEND = [
  { kette: { id: "funktion_folge:urlaubsantrag:k1", kette: "funktion_folge", abgebrochen: false, kontext: { anlass: "Woche 50", folge: folge(M[0]) } },
    lage: [zeile(M[0].schritte[0], "erledigt", { id: "t1", status: "erledigt", besitzerId: U, erledigtAm: "2026-12-02T08:00:00Z" }),
      zeile(M[0].schritte[1], "offen", { id: "t2", status: "zugewiesen", besitzerId: U, deadline: "2026-11-30" }),
      zeile(M[0].schritte[2], "spaeter")] },
  { kette: { id: "funktion_folge:krankmeldung:k2", kette: "funktion_folge", abgebrochen: false, kontext: { anlass: "Montag", folge: folge(M[1]) } },
    lage: [zeile(M[1].schritte[0], "erledigt", { id: "t3", status: "erledigt", besitzerId: U, erledigtAm: "2026-12-01T09:00:00Z" }),
      zeile(M[1].schritte[1], "wartet")] },
  { kette: { id: "funktion_folge:tankbeleg:k3", kette: "funktion_folge", abgebrochen: false, kontext: { anlass: "Beleg 7", folge: folge(M[2]) } },
    lage: [zeile(M[2].schritte[0], "erledigt", { id: "t4", status: "erledigt", besitzerId: U, erledigtAm: "2026-12-02T07:00:00Z" }),
      zeile(M[2].schritte[1], "erledigt", { id: "t5", status: "erledigt", besitzerId: U, erledigtAm: "2026-12-02T09:30:00Z" })] },
];
/** Les propositions du réseau (tagesbericht_netz_vorschlaege_lesen). */
export const VORSCHLAEGE = [
  { id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "urlaubsantrag", nr: null, anlass: "urlaubsantrag:pt_0123456789ab",
    quelle: "glocke:urlaub_beantragt", draht_id: "S31", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" },
  { id: "22222222-2222-4222-8222-222222222222", tun: "beenden", ablauf_id: "tankbeleg", nr: null, anlass: "tankbeleg:k3",
    quelle: "ende:tankbeleg", draht_id: null, stufe: 1, erstellt_am: "2026-12-02T09:40:00Z" },
];
/** La réponse de netz_leitung_lesen (20261201004200). */
export const LEITUNG = {
  testmodus: false, letzter_lauf: "2026-12-02T09:55:00Z", zaehler: { vorgeschlagen: 2, wuerde_laeuten: 0, glocken: 1 },
  offen: [
    { ref: "pt_aaaaaaaaaaaa", aktion: "erinnern", palier: 1, ablauf_id: "urlaubsantrag", nr: 2, anlass: "urlaubsantrag:pt_0123456789ab",
      zustand: "vorgeschlagen", erstellt_am: "2026-12-02T09:55:00Z", empfaenger: 1, schutz: "", grund: "" },
    { ref: "pt_bbbbbbbbbbbb", aktion: "weitergeben", ablauf_id: "krankmeldung", nr: 2, anlass: "krankmeldung:pt_0123456789ab",
      zustand: "vorgeschlagen", erstellt_am: "2026-12-02T09:55:00Z", empfaenger: 1, schutz: "", grund: "" },
    { ref: "pt_cccccccccccc", aktion: "schliessen", ablauf_id: "urlaubsantrag", nr: 3, anlass: "urlaubsantrag:pt_0123456789ab",
      zustand: "vorgeschlagen", erstellt_am: "2026-12-02T09:55:00Z", empfaenger: 1, schutz: "paie", grund: "" },
  ],
  schritte: [
    { ref: "s1", aktion_ref: "pt_dddddddddddd", ablauf_id: "tankbeleg", nr: 1, anlass: "tankbeleg:k9", funktion_id: "disposition_el",
      traeger: "andere", frist: "2026-12-01", abgelehnt: [{ zustand: "abgelehnt", grund: "fakt_fehlt", erledigt_am: "2026-12-01T10:00:00Z", von: "ich" }] },
  ],
  entschieden: [{ ref: "pt_eeeeeeeeeeee", aktion: "erinnern", ablauf_id: "krankmeldung", nr: 1, zustand: "ausgefuehrt", erledigt_am: "2026-12-02T08:30:00Z", von: "ich" }],
};
/** netz_steuerung_versionen : v7 = la décision (réel, automatique), v6 = l'instantané d'avant (testmodus). */
export const VERSIONEN = { version: 7, mit_momentaufnahme: true, liste: [
  { version: 7, art: "anwenden", wer: "Eigentümerin, schriftliche Entscheidung 02.12", werte: { testmodus: false, stufe_max: 3 }, stufen: [] },
  { version: 6, art: "ausgangslage", werte: { testmodus: true, stufe_max: 1 }, stufen: [] },
  { version: 5, art: "anwenden", werte: { testmodus: true, stufe_max: 1 }, stufen: [] },
] };
export const ECHT = { echt: true, automatisch: true };
/** Tout le réseau dans les clés (le Cockpit et ses blocs). */
export const KARTE_NETZ = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "netz:leitung_bildschirm_1201": "an", "zwilling:steuerung_1201": "an", "netz:echt_anwenden_1202": "an", "netz:schutz_liste_1202": "an",
  "zwilling:leitstand_1201": "an" };

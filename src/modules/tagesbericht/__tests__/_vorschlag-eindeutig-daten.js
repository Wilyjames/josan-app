// M3 (08.12) netz:vorschlag_eindeutig_1208 — DONNÉES INVENTÉES des bancs (aucun nom de personne réel : « Muster A/B/C »,
// Kennzeichen fictifs ; uuid fabriqués).
const u = (n) => `${n}${n}${n}${n}${n}${n}${n}${n}-${n}${n}${n}${n}-4${n}${n}${n}-8${n}${n}${n}-${n.repeat(12)}`;
export const P = { a: u("a"), b: u("b"), c: u("c") };
export const FUHRPARK = {
  fahrzeuge: [],
  protokolle: [
    { id: P.a, art: "uebernahme", kennzeichen: "B-JS 101", maName: "Muster A", ts: "2026-12-07T07:15:00Z" },
    { id: P.b, art: "rueckgabe", kennzeichen: "B-JS 202", maName: "Muster B", ts: "2026-12-06T16:40:00Z" },
    { id: P.c, art: "uebernahme", kennzeichen: "B-JS 303", maName: "Muster C", ts: "2026-12-07T23:30:00Z", zeitpunkt: "2026-12-05T09:00:00Z" },
  ],
};
export const F = [{ id: "fuhrpark", name: "Fuhrpark" }, { id: "kraftstoff", name: "Kraftstoff" }];
export const M = [
  { id: "fahrzeug_nehmen", name: "Fahrzeug übernehmen", version: 1, schritte: [
    { nr: 1, funktion_id: "fuhrpark", titel: "Fahrzeug bereitstellen", frist_werktage: 1 },
    { nr: 2, funktion_id: "fuhrpark", titel: "Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)", frist_werktage: 1 }] },
  { id: "fahrzeug_rueckgabe", name: "Fahrzeug zurückgeben", version: 1, schritte: [
    { nr: 1, funktion_id: "fuhrpark", titel: "Fahrzeugrückgabe prüfen (Protokoll, km, Schäden, Fotos)", frist_werktage: 1 }] },
  { id: "tankbeleg", name: "Tankbeleg", version: 1, schritte: [
    { nr: 1, funktion_id: "kraftstoff", titel: "Beleg prüfen", frist_werktage: 1 },
    { nr: 2, funktion_id: "kraftstoff", titel: "Tankbeleg prüfen", frist_werktage: 1 }] },
  { id: "fahrzeug_schaden", name: "Fahrzeugschaden", version: 1, schritte: [
    { nr: 1, funktion_id: "fuhrpark", titel: "Schaden aufnehmen", frist_werktage: 1 }] },
];
const v = (n, tun, ablauf, nr, anlass, quelle, draht) => ({ id: u(String(n)), tun, ablauf_id: ablauf, nr, anlass, quelle, draht_id: draht, stufe: 1,
  erstellt_am: "2026-12-07T08:00:00Z" });
/** Les propositions ouvertes APRÈS la correction serveur : une par protocole, du bon type ; trois Tankbelege ; un départ. */
export const VORSCHLAEGE = [
  v(1, "melden", "fahrzeug_nehmen", 2, `fz_protokoll:fz-protokoll:${P.a}`, "glocke:fz_protokoll", "R17"),
  v(2, "melden", "fahrzeug_rueckgabe", 1, `fz_protokoll:fz-protokoll:${P.b}`, "glocke:fz_protokoll", "R18"),
  v(3, "melden", "fahrzeug_nehmen", 2, `fz_protokoll:fz-protokoll:${P.c}`, "glocke:fz_protokoll", "R17"),
  v(4, "melden", "tankbeleg", 2, `tankbeleg_eingereicht:tankbeleg-eingereicht:${u("d")}`, "glocke:tankbeleg_eingereicht", "R12"),
  v(5, "melden", "tankbeleg", 2, `tankbeleg_eingereicht:tankbeleg-eingereicht:${u("e")}`, "glocke:tankbeleg_eingereicht", "R12"),
  v(6, "melden", "tankbeleg", 2, `tankbeleg_eingereicht:tankbeleg-eingereicht:${u("f")}`, "glocke:tankbeleg_eingereicht", "R12"),
  v(7, "starten", "fahrzeug_schaden", null, `fuhrpark:rueckgabe_mangel:${P.b}`, "ereignis:fuhrpark:rueckgabe_mangel", "S97"),
];
/** Ce que la capture de la propriétaire montrait (AVANT la correction) : 4 propositions pour UN protocole. */
export const VORHER = [
  v(1, "melden", "fahrzeug_nehmen", 2, `fz_protokoll:fz-protokoll:${P.a}`, "glocke:fz_protokoll", "R17"),
  v(2, "melden", "fahrzeug_nehmen", 2, `fz_protokoll:fz-protokoll-ma:${P.a}`, "glocke:fz_protokoll", "R17"),
  v(3, "melden", "fahrzeug_rueckgabe", 1, `fz_protokoll:fz-protokoll:${P.a}`, "glocke:fz_protokoll", "R18"),
  v(4, "melden", "fahrzeug_rueckgabe", 1, `fz_protokoll:fz-protokoll-ma:${P.a}`, "glocke:fz_protokoll", "R18"),
];
export const LEITUNG = { testmodus: false, letzter_lauf: "2026-12-08T07:55:00Z", zaehler: {}, offen: [], schritte: [], entschieden: [] };
export const ECHT = { echt: true, automatisch: false };
export const VERSIONEN = { version: 7, mit_momentaufnahme: true, liste: [] };
export const JETZT = Date.parse("2026-12-08T09:00:00Z");

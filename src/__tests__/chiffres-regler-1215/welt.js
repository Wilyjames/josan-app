// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_regler_1215 : le MONDE INVENTÉ des bancs. Il reproduit, avec des données
//  inventées, la forme des cas réels relevés en prod le 15.12 (lecture seule, agrégats seulement) :
//   · Autopilot : 3 départs du moteur aussi comptés comme « Vorschlag motor_erledigt » (16 au lieu de 13) ; 53 Vorschläge
//     en Einspruch dans « Wartet auf dich » quand la tuile « Einspruch läuft » dit 27 (les pas du moteur) ;
//   · Selbstständigkeit : aperçu de la Stufe 3 « 0 · 661 nach deinem Ja · 765 bleiben » (661 comptés deux fois) ;
//     « 765 Katalogeinträge » quand le Katalog a 1535 lignes (765 Aktionen) ; « heute 16 ausgeführt » = le Netz seul ;
//   · Autonomie : « Verlauf 4 Wochen: 0 ausgeführt » sur chaque ligne alors que rien n'est mesuré ; « 0 Zeilen bereit
//     für mehr » ; Stufe 5 « 3 Zeilen möglich » alors qu'aucune n'est libérable ;
//   · Übersicht : « Katalogzeilen 3.116 » = des attributions ligne × profil (602 lignes dans plusieurs profils).
//  Noms : « (erfunden) ». Aucun identifiant réel.
// ============================================================
export const KEY = "hotfix:chiffres_regler_1215";

const warum = (stufe) => ({ lohn: 14, stufe, eigene: 38, zeilen: 0, bereich: 0, projekte: 52 });
export const SELBST = Object.freeze({
  darf: true, lohn: 1, global: 4, version: 1,
  jetzt: { stufe: 4, warum: warum(0), allein: 661, bleiben: 104, nach_ja: 0, aktionen: 765, vorschlag: 104 },
  bereiche: [
    { stufe: null, bereich: "planung", wirksam: 4, aktionen: 71 }, { stufe: 2, bereich: "projekte", wirksam: 2, aktionen: 52 },
    { stufe: null, bereich: "ablaeufe", wirksam: 4, aktionen: 126 },
  ],
  vorschau: [
    { stufe: 1, warum: warum(661), allein: 0, bleiben: 765, nach_ja: 0, aktionen: 765, vorschlag: 765 },
    { stufe: 2, warum: warum(661), allein: 0, bleiben: 765, nach_ja: 0, aktionen: 765, vorschlag: 765 },
    { stufe: 3, warum: warum(661), allein: 0, bleiben: 765, nach_ja: 661, aktionen: 765, vorschlag: 104 },
    { stufe: 4, warum: warum(0), allein: 661, bleiben: 104, nach_ja: 0, aktionen: 765, vorschlag: 104 },
    { stufe: 5, warum: warum(0), allein: 661, bleiben: 104, nach_ja: 0, aktionen: 765, vorschlag: 104 },
  ],
});

/** netz_automatik_heute() — la forme de la prod (après la migration : 13 ; avant : 16). */
export const HEUTE = (n = 13) => ({ autopilot: true, automatisch_heute: n, einspruch: 27, einspruch_stunden: 24, motor_heute: 3, vorschlaege_heute: 9, laeuft: 13 });

const leer = { fehler: 0, erlaubt: 2, korrigiert: 0, ausgefuehrt: 0 };
const zeile = (i, art, stufe, grenze, verlauf = leer) => ({ id: `z${i}`, e: `Eintrag ${i} (erfunden)`, b: "Bildschirm (erfunden)", m: "Modul (erfunden)", d: "ablaeufe", v: [], art, stufe, grenze, gesetzt: null, verlauf });
/** 10 lignes : 4 Stufe 1 (3 libérables vers 2, 1 Obergrenze 1), 2 Stufe 2, 4 Stufe 4 ; rien de mesuré. */
export const AUTONOMIE = Object.freeze({
  darf_autonomie: true,
  zeilen: [zeile(1, "entscheidung", 1, 4), zeile(2, "meldung", 1, 4), zeile(3, "aktion", 1, 4), zeile(4, "aktion", 1, 1),
    zeile(5, "aktion", 2, 4), zeile(6, "aktion", 2, 4), zeile(7, "aktion", 4, 4), zeile(8, "aktion", 4, 4), zeile(9, "aktion", 4, 5), zeile(10, "aktion", 4, 4)],
});
/** La même, mais une ligne mesurée (le cas où « 0 ausgeführt » est un vrai zéro ailleurs). */
export const AUTONOMIE_GEMESSEN = Object.freeze({ ...AUTONOMIE, zeilen: AUTONOMIE.zeilen.map((z, i) => (i === 6 ? { ...z, verlauf: { fehler: 0, erlaubt: 3, korrigiert: 1, ausgefuehrt: 12 } } : z)) });

/** zwilling_stufe5_lesen : 3 lignes à seuil (Stufe 1, 2, 4), aucune Grenze posée. */
export const STUFE5 = Object.freeze({ darf_setzen: true, darf_zurueck: true, zeilen: [
  { id: "z1", e: "Schwelle 1 (erfunden)", wert: null, stufe: 1, letzte: null, grenzen: null, messung: { tage: 28, anzahl: 0, median: null, vorschlag: null, mindestens: 5 }, schwelle: { art: "vorwarnung", hier: null, einheit: "tage", element: "nachweis" } },
  { id: "z5", e: "Schwelle 2 (erfunden)", wert: null, stufe: 2, letzte: null, grenzen: null, messung: { tage: 28, anzahl: 0, median: null, vorschlag: null, mindestens: 5 }, schwelle: { art: "relance", hier: null, einheit: "tage", element: "nachtrag" } },
  { id: "z7", e: "Schwelle 3 (erfunden)", wert: 24, stufe: 4, letzte: null, grenzen: null, messung: { tage: 28, anzahl: 0, median: null, vorschlag: null, mindestens: 5 }, schwelle: { art: "relance", hier: 24, einheit: "stunden", element: "aufgabe_eskalation" } },
] });

/** zwilling_regler_lesen().matrix : 3 profils, 6 lignes de catalogue dont 2 dans deux profils → 8 attributions. */
export const MATRIX = Object.freeze([
  { konten: 2, profil: "profil_a_erfunden", stufen: { 1: 2, 4: 1 }, zeilen: 3, fristen: 0, abwesend: false, vertretung: null },
  { konten: 1, profil: "profil_b_erfunden", stufen: { 1: 1, 2: 2 }, zeilen: 3, fristen: 0, abwesend: false, vertretung: null },
  { konten: 1, profil: "profil_c_erfunden", stufen: { 4: 2 }, zeilen: 2, fristen: 0, abwesend: false, vertretung: null },
]);

/** La carte de l'autopilote telle que cockpitSicht la rend (la prod : 65 en attente dont 53 en Einspruch, 12 Lohn). */
export const AUTOPILOT = Object.freeze({ automatisch: 13, warten: 65, einspruch: 27, stunden: 24, probleme_automatisch: 0 });

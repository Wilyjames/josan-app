// ============================================================
//  REPRISE · K8/9/12 (15.12.2026, hotfix:lesbar_1215) — LE MONDE FACTICE FIXE des valeurs d'or (DONNÉES INVENTÉES, aucun nom
//  réel). Toutes les valeurs attendues des bancs sont calculées À LA MAIN ici, avant tout code :
//
//  Heute = mardi 15.12.2026 (KW 51), 08:14 à Berlin. Un chantier « Baustelle Nord · Gleis 3 (erfunden) », quatre personnes,
//  lundi–vendredi, 06:00–14:30 avec 30 min de pause = 8 Std. par Schicht. Deux semaines : KW 50 (lundi 07.12.) et KW 51
//  (lundi 14.12.). La porte de Bestätigung : tout le monde a confirmé KW 50 ; en KW 51, la personne n° 4 n'a pas confirmé.
//
//  ① Lage (Leitstand, curseur « Diese Woche », hotfix:anzeige_1214 AN comme en prod : jours clos seulement, bis gestern) :
//     fenêtre 14.12.–14.12.2026 = un seul jour (lundi) → « Zeitraum 14.12.2026 ».
//     Beauftragt = 4 × 8 = 32 Std. ; Geplant 32 ; Bestätigt 3 × 8 = 24 (− 8 : n° 4) ; Durchgeführt : pas de constat → non
//     mesuré ; Nachgewiesen : l'état des LN est lu et vide → 0 Std. (mesuré) ; Freigegeben : non lu ; Bilanz : aucun projet.
//     Dernier maillon mesuré = 5 « Nachgewiesen ». Ce qui arrive au bout : 0 von 32 Std → 0 %.
//     → « Zeitraum 14.12.2026 · Basis 32 Std. aus beendeten Schichten · gemessen bis „Nachgewiesen“ (Schritt 5 von 7) »
//  ② Ziele / Kette / Mein Zwilling (mesure commune ketteBerechnen : du lundi de la semaine passée à aujourd'hui inclus) :
//     fenêtre 07.12.–15.12.2026 (KW 50–51). Beauftragt = KW 50 : 5 jours × 4 × 8 = 160 ; KW 51 lundi + mardi : 2 × 4 × 8 = 64
//     → 224 Std. Geplant 224 ; Bestätigt 224 − 2 × 8 (n° 4, lundi et mardi) = 208. Aucune source de constat ni de LN lue :
//     les maillons 4 à 7 ne sont pas mesurés → dernier maillon mesuré = 3 « Bestätigt ». Ohne Verlust 208 / 224 = 92,857 %
//     → « 92,9 % » ; Lücke 16 Std.
//     → « Zeitraum 07.12.–15.12.2026 · Basis 224 Std. aus beendeten Schichten · gemessen bis „Bestätigt“ (Schritt 3 von 7) »
//  ③ Kraftstoff (R54), Vorausblick KW 52, prix connu : (a) sept Fahrten sans montant, 7 × 10 km, 7 × 1 l → aujourd'hui
//     « 0,00 € » ; sous la clé « unbekannt » ; (b) les mêmes sept + une Fahrt à 0 km = 0,00 € calculés (un vrai zéro) + une
//     Fahrt de 100 km, 8 l, 21,50 € → total inconnu ; sous-total connu 21,50 € (2 Fahrten, dont 1 à 0,00 €) ; 7 manquent ;
//     170 km ; 15 l.
//  ④ Selbstständigkeit (R56), niveau 4 : 661 seules + 104 chez toi = 765 lignes « aktion » du catalogue (l'aperçu du serveur
//     les compte : aktionen = 765) ; la trace du jour : automatisch_heute = 0 → « 765 Katalogeinträge, heute 0 ausgeführt ».
// ============================================================
import { namensSchluessel } from "../../lib/format.js";

export const HEUTE = "2026-12-15";
export const JETZT = "2026-12-15T07:14:00.000Z";   // 08:14 à Berlin
export const KW50 = "KW50-zahlen-erfunden", KW51 = "KW51-zahlen-erfunden";
const BAUSTELLE = "Baustelle Nord · Gleis 3 (erfunden)";
const person = (i) => `Mitarbeiter Z${i + 1} (erfunden)`;
const leer = (sid, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
const TAGE = [0, 1, 2, 3, 4];
function block(wTag) {
  return {
    titles: Array.from({ length: 7 }, (_, d) => (TAGE.includes(d) ? BAUSTELLE : "")),
    days: Array.from({ length: 7 }, (_, d) => leer(`${wTag}-nord-${d}`, TAGE.includes(d) ? "06:00-14:30 P30" : "")),
    pers: Array.from({ length: 4 }, (_, i) => ({ perDay: Object.fromEntries(TAGE.map((d) => [d, { gemeldet: person(i), funktion: "150" }])) })),
  };
}

/** Les deux semaines du plan. */
export function wochen() {
  return [{ tag: KW50, monday: "2026-12-07", blocks: [block(KW50)] }, { tag: KW51, monday: "2026-12-14", blocks: [block(KW51)] }];
}

/** La porte de Bestätigung : tout le monde confirme KW 50 ; en KW 51, la personne n° 4 ne confirme pas. */
export function bestaetigungsTor() {
  const conf = {};
  for (const tag of [KW50, KW51]) for (let i = 0; i < 4; i++) {
    if (tag === KW51 && i === 3) continue;
    conf[`${tag}_${namensSchluessel(person(i))}`] = "2026-12-01T10:00:00.000Z|erfunden";
  }
  return { conf, conf2: {}, ab: "2026-08-04" };
}

/** ① La lecture du Leitstand (Lage) : le plan, l'état des LN lu et vide, la Freigabe non lue, aucun projet, aucun Soll. */
export const leitstand = () => ({
  weeks: wochen(), lnState: {}, istState: null, projekte: [], lvMeldungen: null,
  soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT,
});

/** ② La lecture de la StundenKette (Ziele, Kette, Mein Zwilling › Regler) : le plan seul. */
export const kette = () => ({ weeks: wochen(), lnState: null, soll: null, stand: JETZT, zukunft: [], projekte: [] });

/** ③ Les Fahrten de la prévision Kraftstoff de KW 52 (la forme de wochenPrognose : summe + fahrten). */
const ohne = Array.from({ length: 7 }, (_, i) => ({ maId: `m${i}`, km: 10, liter: 1, eur: null }));
export const kraftstoffA = () => ({ summe: { anzahl: 7, offen: 7, geschaetzt: 0, vollstaendig: false, km: 70, liter: 7, eur: 0 }, fahrten: ohne });
export const kraftstoffB = () => ({
  summe: { anzahl: 9, offen: 7, geschaetzt: 0, vollstaendig: false, km: 170, liter: 15, eur: 21.5 },
  fahrten: [...ohne, { maId: "m7", km: 0, liter: 0, eur: 0 }, { maId: "m8", km: 100, liter: 8, eur: 21.5 }],
});
export const KRAFTSTOFF_WOCHE = { tag: "KW52-zahlen-erfunden", monday: "2026-12-21", blocks: [] };
export const KRAFTSTOFF_SD = { mitarbeiter: [], preis: 1.6 };
export const KRAFTSTOFF_BASIS = { matrix: {}, fahrzeuge: [], unterkuenfte: null, wegToleranzProzent: 0 };

/** ④ La lecture de la Selbstständigkeit au niveau 4 (zwilling_selbststaendigkeit_lesen) et la trace du jour. */
const stufe = (n, allein, nachJa) => ({ stufe: n, aktionen: 765, allein, nach_ja: nachJa, vorschlag: 765 - allein - nachJa, bleiben: 765 - allein,
  warum: { lohn: 31, projekte: 52, eigene: 0, zeilen: 0, bereich: 0, stufe: 765 - allein - 83 > 0 ? 765 - allein - 83 : 0 } });
export const selbst = () => ({
  global: 4, version: 3, bereiche: [], lohn: 1, darf: true,
  vorschau: [stufe(1, 0, 0), stufe(2, 0, 0), stufe(3, 0, 600), stufe(4, 661, 0), stufe(5, 661, 0)],
});
export const automatikHeute = (n = 0) => ({ motor_heute: 0, vorschlaege_heute: 0, laeuft: 0, autopilot: true, einspruch_stunden: 24, automatisch_heute: n, einspruch: 0, mensch: [], menschlich: [] });

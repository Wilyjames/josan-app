// ============================================================
//  V2 · ÉCRAN ZEIT · kopie.js (plan 1217, compte 2, C2-ECRAN-ZEIT, lot 25) — la COPIE de référence de l'écran (inventée,
//  aucune personne réelle) : deux faits datés de la tranche 17.2 et une prévision, lus à l'instant fixe de la copie V2
//  (KOPIE_JETZT de la Lage, lundi 14.12.2026, 18:00 Berlin). Toutes les dates : berlinMinuten (Europe/Berlin explicitement).
//  Une date non conservée reste ABSENTE (l'écran dit « nicht gelesen ») : rien n'est complété. PUR.
// ============================================================
import { berlinMinuten } from "../../kern/zeit.js";
import { fakt, prognose } from "../../zeit/zeitachse.js";
import { KOPIE_JETZT } from "../lage/kopie.js";

export const ZEIT_KOPIE_JETZT = KOPIE_JETZT;

/** Deux faits de la copie : un complet, un sans « Meldung » ni « Letzte Prüfung » (jamais inventées). */
export const kopieFakten = () => [
  { titel: "Schicht A, Baustelle R-A: Beginn verschoben", f: fakt({ id: "k-fakt-1", wert: "22:00 → 22:30",
    wirkung: berlinMinuten("2026-12-14", "22:30"), meldung: berlinMinuten("2026-12-14", "15:10"),
    eingang: berlinMinuten("2026-12-14", "15:40"), pruefung: berlinMinuten("2026-12-14", "17:05") }) },
  { titel: "Leistungsnachweis Baustelle R-B eingegangen", f: fakt({ id: "k-fakt-2", wert: "LN eingegangen",
    wirkung: berlinMinuten("2026-12-11", "06:00"), eingang: berlinMinuten("2026-12-14", "09:20") }) },
];

/** La prévision de la copie : 100 Std. pour la semaine du 07.12, trois cibles Ist, chacune à SA maturité. */
export const kopiePrognose = () => ({
  p: prognose({ id: "k-prog-1", ausgegeben: berlinMinuten("2026-12-07", "09:00"), faellig: berlinMinuten("2026-12-14", "00:00"),
    umfang: "Baustellen R-A und R-B", regelVersion: "v1", wert: 100, ziele: ["plan", "durchfuehrung", "nachweis"] }),
  reife: { plan: berlinMinuten("2026-12-14", "00:00"), durchfuehrung: berlinMinuten("2026-12-14", "12:00"), nachweis: berlinMinuten("2026-12-21", "00:00") },
  werte: [
    { ziel: "plan", wert: 96, eingang: berlinMinuten("2026-12-13", "20:00") },
    { ziel: "durchfuehrung", wert: 90, eingang: berlinMinuten("2026-12-14", "11:00") },
    { ziel: "durchfuehrung", wert: 91.5, eingang: berlinMinuten("2026-12-14", "16:30") },
  ],
});

// ── C2-SEUL-ZEITBAND (I122, 19.12.2026, audit final 13-09 / 13-32) — AJOUTS, sous concept:v2_ecran_zeit_schnitt_1219.
/** 13.1 · les lignes que le curseur coupe (zeit/audit13.js `zeitSchnitt`) : une ligne publiée, sa correction reçue le
 *  10.12 (après la vue « Rückblick 7 Tage » du 07.12 : rendue à part), la semaine en cours, un Planentwurf, une Annahme. */
export const kopieSchnitt = () => [
  { id: "k-s-1", titel: "Einsatz R-A, KW 50", von: berlinMinuten("2026-12-07", "00:00"), bis: berlinMinuten("2026-12-14", "00:00"),
    eingang: berlinMinuten("2026-11-30", "10:00"), stand: "veroeffentlicht", ergebnis: "durchgeführt" },
  { id: "k-s-2", titel: "Einsatz R-A, KW 50 (Korrektur: Beginn 22:30)", von: berlinMinuten("2026-12-07", "00:00"), bis: berlinMinuten("2026-12-14", "00:00"),
    eingang: berlinMinuten("2026-12-10", "09:00"), stand: "veroeffentlicht", ersetzt: "k-s-1", ergebnis: "durchgeführt, Beginn 22:30" },
  { id: "k-s-3", titel: "Einsatz R-A, KW 51", von: berlinMinuten("2026-12-14", "00:00"), bis: berlinMinuten("2026-12-21", "00:00"),
    eingang: berlinMinuten("2026-12-07", "12:00"), stand: "veroeffentlicht" },
  { id: "k-s-4", titel: "Einsatz R-B, KW 52", von: berlinMinuten("2026-12-21", "00:00"), bis: berlinMinuten("2026-12-28", "00:00"),
    eingang: berlinMinuten("2026-12-11", "08:00"), stand: "entwurf" },
  { id: "k-s-5", titel: "Einsatz R-C, Januar", von: berlinMinuten("2027-01-11", "00:00"), bis: berlinMinuten("2027-01-18", "00:00"),
    eingang: berlinMinuten("2026-12-12", "14:00"), stand: "annahme" },
];

/** 13.4 · des prévisions passées et leur Ist (Std.), avec la référence « letzte vergleichbare Woche » : 24 Std. et 7 Tage
 *  ont des cas, 30 Tage un cas sans Ist (exclu, dit), 90 Tage aucun (« nicht gemessen »). */
export const kopieFehlerFaelle = () => [
  { ausgegeben: berlinMinuten("2026-12-09", "18:00"), faellig: berlinMinuten("2026-12-10", "06:00"), prognose: 16, ist: 15, referenz: 16 },
  { ausgegeben: berlinMinuten("2026-12-10", "18:00"), faellig: berlinMinuten("2026-12-11", "06:00"), prognose: 16, ist: 16, referenz: 14 },
  { ausgegeben: berlinMinuten("2026-11-30", "09:00"), faellig: berlinMinuten("2026-12-07", "00:00"), prognose: 100, ist: 94, referenz: 90 },
  { ausgegeben: berlinMinuten("2026-12-01", "09:00"), faellig: berlinMinuten("2026-12-08", "00:00"), prognose: 80, ist: 83, referenz: 88 },
  { ausgegeben: berlinMinuten("2026-11-10", "09:00"), faellig: berlinMinuten("2026-12-07", "00:00"), prognose: 380, ist: null, referenz: 360, grund: "Ist nicht gelesen" },
];

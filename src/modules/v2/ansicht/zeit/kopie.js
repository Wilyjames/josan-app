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

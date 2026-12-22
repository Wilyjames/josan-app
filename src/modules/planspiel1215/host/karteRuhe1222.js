// ============================================================
//  COMPTE 4 · K6 · 22.12.2026 — perf:planspiel_karte_ruhe_1222 : la carte ne fait plus recalculer la page à chaque image.
//  Mesuré sur h94 au repos : chaque point qui roule (« lauf », docs/planspiel-1215/plan/p3-karte.js) écrit sa place, puis relit son tracé
//  POSÉ dans la page ; le navigateur recalcule alors toute la page, 20 ms par point et par image.
//  AN : la place se lit sur un jumeau du tracé, jamais posé. Mêmes courbes, mêmes points, mêmes images ; rien n'est retiré ni ralenti.
//  AUS (défaut) : le tracé posé, comme hier. La ville lit window.PL_KARTE_RUHE_1222.
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";

export const KARTE_RUHE_SCHALTER = "perf:planspiel_karte_ruhe_1222";
export const karteRuheAn = () => perfSchalterAn(KARTE_RUHE_SCHALTER) === true;
if (typeof window !== "undefined") window.PL_KARTE_RUHE_1222 = karteRuheAn;

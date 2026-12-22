// PLAN 1222 · HAND — die Gesten der Abläufe (tagesbericht/ablaufRepository.js) und wer gerade angemeldet ist, wie MeineAblaufSchritte.jsx.
import { ablaufGesten } from "../../../../tagesbericht/ablaufRepository.js";
import { sitzungsIch } from "../../../../tagesbericht/ablaufSicht.js";
import { kontoAktuell } from "../../../../../lib/storage.js";
import { verlaufAkteur } from "../../../../../lib/verlauf.js";

export const liste = () => ablaufGesten.liste();
export const weitergeben = (x) => ablaufGesten.weitergeben(x);
export const leitungWeitergeben = (x) => ablaufGesten.leitungWeitergeben(x);
export function ich() { let k = ""; try { k = kontoAktuell() || ""; } catch { k = ""; } return sitzungsIch(k, verlaufAkteur()); }

// Bascule de la ligne de montage d'App.jsx (règle 3sjf) : true = feuille de la
// palette, false = ancien composant MaSearch (repli en une ligne).
// REPRISE 18.12 (fenêtre V2, lot DÉFAUTS) : `blatt` n'est plus câblé à true, il se lit sous la clé
// `fix:ma_suche_ersatz_1218` (fiche docs/schalter/fix-ma-suche-ersatz-1218.md), livrée AUS : clé absente,
// carte illisible ou toute valeur ≠ « an » → true, comme hier ; « an » → le repli MaSearch.
import { readFromKarte } from "../../lib/schalterKarte.js";
export const MA_SUCHE_ERSATZ_SCHALTER = "fix:ma_suche_ersatz_1218";
export const suchBlattAn = () => { try { return readFromKarte()[MA_SUCHE_ERSATZ_SCHALTER] !== "an"; } catch { return true; } };
export const MQ_SUCHE = Object.freeze({ get blatt() { return suchBlattAn(); } });

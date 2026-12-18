// Bascule de la ligne de montage d'App.jsx (règle 3sjf) : true = feuille de la
// palette, false = ancien composant MaSearch (repli en une ligne).
// REPRISE 18.12 (fenêtre V2, lot DÉFAUTS) : `blatt` n'est plus câblé à true, il se lit sous la clé
// `fix:ma_suche_blatt_1218` (fiche docs/schalter/fix-ma-suche-blatt-1218.md). Défaut AN : clé absente,
// carte illisible ou toute valeur ≠ « aus » → true, comme hier ; « aus » → le repli MaSearch.
import { readFromKarte } from "../../lib/schalterKarte.js";
export const MA_SUCHE_BLATT_SCHALTER = "fix:ma_suche_blatt_1218";
export const suchBlattAn = () => { try { return readFromKarte()[MA_SUCHE_BLATT_SCHALTER] !== "aus"; } catch { return true; } };
export const MQ_SUCHE = Object.freeze({ get blatt() { return suchBlattAn(); } });

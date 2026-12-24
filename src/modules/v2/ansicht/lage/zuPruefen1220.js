// ============================================================
//  V2 · LAGE · zuPruefen1220.js (C3 ordre n°70, L2, 20.12.2026) — concept 1.2 (l.107) « Tenir le service » : les équipes
//  sont prêtes, fragiles, empêchées OU À VÉRIFIER, avec un chemin de résolution. Clé fix:v2_lage_zu_pruefen_1220 (AUS :
//  les groupes d'avant, à l'octet). Fiche : docs/schalter/fix-v2-lage-zu-pruefen-1220.md.
//  Le classement est celui de versprechen.js `dienstStand` (concept:v2_versprechen_1219) :
//   · verhindert (affiché « blockiert », comme avant) = nicht_moeglich ;
//   · zu prüfen = zu_bestaetigen, et tout état non lu ou inconnu (avant : l'Einsatz ne tombait dans AUCUN groupe) ;
//   · fragil = prêt, mais dépendant d'un point isolé (`einzelpunkte`) ; sans aucune mesure de ces points, le groupe n'est pas montré (LAGE KLAR 23.12) ;
//   · bereit = prêt sans point isolé.
//  Chaque Einsatz reçoit `weg` (le chemin de résolution), en texte allemand, sans id technique ni nom.
//  PUR : aucune horloge, aucune écriture, aucune paie.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js"; import { fehltText, istSache } from "./fehltWort1224.js";
import { dienstStand } from "../../versprechen/versprechen.js";

export const V2_LAGE_ZU_PRUEFEN = "fix:v2_lage_zu_pruefen_1220";
export const zuPruefenAn = () => { try { return schalterAn(V2_LAGE_ZU_PRUEFEN) === true; } catch { return false; } };

export const DIENST_GRUPPEN = Object.freeze([
  { key: "blockiert", stand: "verhindert", text: "nicht möglich" },
  { key: "zu_pruefen", stand: "zu_pruefen", text: "zu prüfen" },
  { key: "fragil", stand: "fragil", text: "fragil" },
  { key: "bereit", stand: "bereit", text: "bereit" },
]);

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (l) => (Array.isArray(l) ? l.filter(Boolean) : []);

/** Le chemin de résolution d'un Einsatz selon son état (texte, jamais un id). */
export function wegText(v, stand) {
  if (stand === "verhindert") {
    const f = liste(v && v.fehlend).map((x) => (typeof x === "object" ? txt(x.funktion || x.text || x.art) : txt(x))).filter(Boolean);
    return f.length ? `Fehlt: ${fehltText(f)} – ${f.every(istSache) ? "beschaffen" : "Ersatz suchen"} oder Zusage neu verhandeln` : "Nicht möglich: Ersatz suchen oder Zusage neu verhandeln";
  }
  if (stand === "zu_pruefen") {
    if (!v || v.zustand !== "zu_bestaetigen") return "Zustand nicht gelesen: Daten prüfen";
    const g = liste(v.gruende).map((x) => (typeof x === "object" ? txt(x.text) : txt(x))).filter(Boolean);
    return g.length ? `${g.join(" · ")} – Bestätigung einholen` : "Bestätigung fehlt: einholen";
  }
  if (stand === "fragil") {
    const n = new Set(liste(v && v.einzelpunkte).map(txt).filter(Boolean)).size;
    return `Hängt an ${n === 1 ? "einer einzelnen Ressource" : `${n} einzelnen Ressourcen`}: Reserve oder Ersatz vorsehen`;
  }
  return "Nichts zu tun";
}

/** Les Einsätze déjà ordonnés → les quatre groupes (ordre : le plus grave d'abord), chacun avec `gemessen`. */
export function dienstGruppen(geordnet = []) {
  const gemessen = !geordnet.length || geordnet.some((v) => Array.isArray(v.einzelpunkte));
  const mit = geordnet.map((v) => { const s = dienstStand(v, { einzelpunkte: liste(v.einzelpunkte) }).stand; return { s, v: { ...v, weg: wegText(v, s) } }; });
  return DIENST_GRUPPEN.filter((g) => gemessen || g.key !== "fragil").map((g) => ({ ...g, gemessen: g.key === "fragil" ? gemessen : true, eintraege: mit.filter((x) => x.s === g.stand).map((x) => x.v) }));
}

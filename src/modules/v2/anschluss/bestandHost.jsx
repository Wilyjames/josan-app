// ============================================================
//  V2 · ANSCHLUSS · bestandHost.jsx (K-R48, compte 3, 19.12.2026) — le relais du STOCK COMMUN sous le Wochenplan réel
//  (EchtAnsicht.jsx › EchtWochenplan : ligne du Büro complétée, aucune ligne ajoutée).
//  Clé concept:v2_bestand_gemeinsam_1219 AUS (absente, illisible, ≠ « an ») ou concept:v2_echte_daten_1217 AUS :
//  `bestandDazu()` rend `null` (React n'écrit rien) et l'écran n'est même pas chargé (import à la demande).
//  Fiche : docs/schalter/concept-v2-bestand-gemeinsam-1219.md.
// ============================================================
import { appFaul as faul } from "../kern/appFaul.js";
import { bestandGemeinsamAn } from "../ressourcen/bestand1219/bestandTor.js";
import { v2EchteDatenAn } from "./schalter.js";

export const bestandSichtbar = () => { try { return bestandGemeinsamAn() && v2EchteDatenAn() === true; } catch { return false; } };

const Bildschirm = faul(() => import("./BestandGemeinsam.jsx").then((m) => ({ default: m.BestandGemeinsam })), { still: true });

/** Clé AUS : null (rien). AN : la carte « Material · gemeinsamer Bestand ». */
export function bestandDazu() {
  if (!bestandSichtbar()) return null;
  return <Bildschirm />;
}

// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L3 — LES SOURCES DE RECHERCHE DU KRAFTSTOFF-LEITSTAND.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Les Anfragen que le
//  Leitstand a déjà lues (`useLeitstand` → lt.anfragen) et les véhicules de
//  `useFahrzeuge` : rien de neuf n'est lu, rien n'est écrit. Un clic ouvre
//  l'onglet « Anfragen » et se pose sur la carte (`data-such-key`).
//  La « Navigation » du module (useModulNavigation) reste ce qu'elle est :
//  un filtre de liste ; ceci est la recherche du module.
// ============================================================
import { statusInfo, anfrageZeitpunkt } from "./logic.js"; import { euro as euroFmt } from "../../lib/format.js";

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const tagDe = (iso) => { const t = s(iso); if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t.split("-").reverse().join("."); const d = new Date(t); const z = (n) => String(n).padStart(2, "0"); return t && !isNaN(d) ? `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}` : ""; };   // P013-F4 : le jour LOCAL (une Anfrage de 00:30 n'est pas de la veille)
const euro = (n) => (n == null || n === "" || Number.isNaN(+n) ? "" : euroFmt(n));

/** @param oeffnen (seg, schluessel) => void */
export function kraftstoffSuchQuellen({ anfragen, fahrzeuge, oeffnen } = {}) {
  const fz = new Map(liste(fahrzeuge).filter(Boolean).map((f) => [s(f.id), f]));
  const baustellenVon = (a) => [...new Set([s(a.schichtInfo && a.schichtInfo.baustelle), ...liste(a.baustellen).map((b) => s(b && (b.baustelle || b.name)))].filter(Boolean))];
  const kennzeichen = (a) => s((fz.get(s(a.fahrzeugId)) || {}).kennzeichen);
  return [
    {
      id: "anfrage", titel: "Kraftstoff-Anfragen",
      lesen: () => liste(anfragen).filter((a) => a && s(a.id) && !a.deletedAt),
      felder: (a) => [a.name, ...baustellenVon(a), kennzeichen(a), (fz.get(s(a.fahrzeugId)) || {}).name, statusInfo(a.status).label,
        a.besonderheitGrund, a.startAdresse, a.zielAdresse, euro(a.betragFreigegeben ?? a.betragVorschlag)],
      zeile: (a) => ({ titel: s(a.name), art: statusInfo(a.status).label,
        bezug: [baustellenVon(a)[0] || s(a.besonderheitGrund), tagDe(anfrageZeitpunkt(a)), euro(a.betragFreigegeben ?? a.betragVorschlag)].filter(Boolean).join(" · ") }),
      schluessel: (a) => "anfrage:" + s(a.id),
      oeffnen: (a) => { if (oeffnen) oeffnen("anfragen", "anfrage:" + s(a.id)); },
    },
  ];
}

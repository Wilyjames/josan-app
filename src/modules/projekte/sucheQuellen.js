// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L6 — LES SOURCES DE RECHERCHE DES PROJEKTE.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elles lisent ce que
//  ProjekteBereich lit déjà (`projekteRepository` : projekte, nachtraege) :
//  rien de neuf n'est lu, rien n'est écrit.
//    Projekte  → la liste « Projekte & Nachträge », la carte ;
//    Nachträge → le projet ouvert, la carte du Nachtrag.
// ============================================================
import { euro as euroFmt } from "../../lib/format.js";
const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const euro = (n) => (n == null || n === "" || Number.isNaN(+n) ? "" : euroFmt(n));

/**
 * @param projekte   projekte vivants
 * @param nachtraege nachtraege
 * @param label      { status(s) } — le mot de l'écran
 * @param oeffnen    (schluessel, projektId|null) => void — null : la liste
 */
export function projekteSuchQuellen({ projekte, nachtraege, label = {}, oeffnen } = {}) {
  const L = { status: (x) => s(x), ...label };
  const pj = liste(projekte).filter((p) => p && s(p.id) && !p.deletedAt);
  const titel = new Map(pj.map((p) => [s(p.id), s(p.titel) || s(p.pnr)]));
  const geh = (k, id) => { if (oeffnen) oeffnen(k, id); };
  return [
    {
      id: "projekt", titel: "Projekte",
      lesen: () => pj,
      felder: (p) => [p.titel, p.kunde, p.pnr, p.sap, p.shareId, ...liste(p.anrs), ...liste(p.baustellen)],
      zeile: (p) => ({ titel: s(p.titel) || s(p.pnr) || "—", art: s(p.kunde), bezug: [s(p.pnr), ...liste(p.anrs).slice(0, 2).map((a) => "A-Nr " + s(a))].filter(Boolean).join(" · ") }),
      schluessel: (p) => "projekt:" + s(p.id),
      oeffnen: (p) => geh("projekt:" + s(p.id), null),
    },
    {
      id: "nachtrag", titel: "Nachträge",
      lesen: () => liste(nachtraege).filter((n) => n && s(n.id) && !n.deletedAt && titel.has(s(n.projektId))),
      felder: (n) => [n.nr, n.betreff, n.begruendung, n.typLabel, L.status(n.status), euro(n.betrag), titel.get(s(n.projektId))],
      zeile: (n) => ({ titel: [s(n.nr), s(n.betreff)].filter(Boolean).join(" · ") || "—", art: L.status(n.status), bezug: titel.get(s(n.projektId)) }),
      schluessel: (n) => "nachtrag:" + s(n.id),
      oeffnen: (n) => geh("nachtrag:" + s(n.id), s(n.projektId)),
    },
  ];
}

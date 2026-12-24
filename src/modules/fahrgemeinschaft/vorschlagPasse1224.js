// ============================================================
//  24.12.2026 (ZWILLING-SMART-4, ordre de COORD 23:35) — « Fahrgemeinschaft: … — nichts mehr offen » : UNE cloche
//  par personne et par passe. Un recalcul de dix Baustellen sonnait dix fois chez chacun des deux profils ; ici les
//  fins d'une même passe s'assemblent et la cloche les nomme toutes. La cloche « möglich » de chaque Baustelle, elle,
//  part tout de suite : ce qu'elle annonçait n'existe plus.
//  Une passe finit après PASSE_RUHE_MS sans nouvelle fin. Fermer l'app pendant ces secondes perd l'avis (« info »),
//  jamais un fait : la liste des Vorschläge est déjà écrite.
//  Clé : read_from["fix:fg_vorschlag_passe_1224"] = "an" ; absente → hier, une cloche par Baustelle et par jour.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PASSE_KEY = "fix:fg_vorschlag_passe_1224";
export const passeAn = () => { try { return schalterAn(PASSE_KEY); } catch { return false; } };
export const PASSE_RUHE_MS = 4000;

/** Le texte de la cloche : combien, puis chaque Baustelle avec ses jours. `tag(iso)` = la date de la maison. */
export function passeGlocke(faelle, tag) {
  const je = new Map();
  for (const f of faelle) { const s = je.get(f.baustelle) || new Set(); s.add(f.datum); je.set(f.baustelle, s); }
  return {
    titel: je.size === 1 ? `Fahrgemeinschaft: ${[...je.keys()][0]} — nichts mehr offen` : `Fahrgemeinschaft: ${je.size} Baustellen — nichts mehr offen`,
    text: `${[...je].map(([b, tage]) => `${b} (${[...tage].sort().map(tag).join(", ")})`).join(" · ")}: keine offenen Vorschläge mehr.`,
  };
}

/** Assemble les fins ; `fertig(faelle, nr)` une fois par passe. Un cas rouvert pendant la passe en sort. */
export function passeSammler({ fertig, ruheMs = PASSE_RUHE_MS, warte = (f, ms) => setTimeout(f, ms), lass = (t) => clearTimeout(t), jetzt = () => Date.now() }) {
  let faelle = new Map(), uhr = null;
  const schl = (datum, baustelle) => `${datum}|${baustelle}`;
  const ende = () => { uhr = null; const l = [...faelle.values()]; faelle = new Map(); if (l.length) fertig(l, jetzt()); };
  return {
    leer(datum, baustelle) { faelle.set(schl(datum, baustelle), { datum, baustelle }); if (uhr != null) lass(uhr); uhr = warte(ende, ruheMs); },
    offen(datum, baustelle) { faelle.delete(schl(datum, baustelle)); },
  };
}

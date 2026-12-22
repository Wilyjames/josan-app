// ============================================================
//  PLAN 1222 · STUNDE (audit du Chef § 5, AU-5.2 et AU-5.8) — LE SOLL DE CHAQUE MAILLON EST LE MÊME SUR TOUS LES ÉCRANS :
//  celui du Leitstand (leitstandRechnen : Leitung, contrat, échéances, Gesamtziel, historique, valeur de départ).
//  Avant : la Zwilling-Steuerung ne lisait ni l'historique ni le contrat ; « Freigegeben » y visait 95 %, partout ailleurs 90 %.
//  Clé `fix:ein_fenster_1222`. AUS : null (l'appelant garde son calcul d'hier). PUR.
// ============================================================
import { einFensterAn, startZeitraum } from "../../../lib/einFenster1222.js";
import { wocheQuelle } from "./zahlenQuelle1216.js";

/** @param daten la lecture du Leitstand → { [nr]: { wert, quelle, stand, erreichbar… } } ; {} = pas lue (jamais un autre Ziel à la place) ; null : clé AUS. */
export function sollGemeinsam(daten, heute) {
  if (!einFensterAn()) return null;
  if (!daten) return {};
  try { const w = wocheQuelle(daten, [], heute, startZeitraum(heute)); return (w && w.soll) || {}; } catch { return {}; }
}

/** La chaîne que Josan récite : l'Ist PROUVÉ, l'ouvert à part, le Soll et le goulot du Leitstand. Aucune Schicht, aucun nom. null = plan pas lu. */
export function ketteFuerJosan(daten, heute, zeitraum) {
  const w = wocheQuelle(daten, [], heute, zeitraum);
  if (!w) return null;
  return { basis: w.basis, luecke: w.luecke, engpass: w.engpass ? { nr: w.engpass.nr, stunden: w.engpass.stunden, regel: w.engpass.regel } : null, soll: w.soll,
    glieder: w.modell.kette.glieder.map((g, i) => ({ nr: g.nr, key: g.key, label: g.label, profil: g.profil, gemessen: !!g.gemessen, geschaetzt: g.geschaetzt === true, stand: g.stand || null,
      wirksam: w.glieder[i].ist, offen: w.glieder[i].offen, verlust: g.verlust || 0, jeProjekt: g.jeProjekt || [] })) };
}

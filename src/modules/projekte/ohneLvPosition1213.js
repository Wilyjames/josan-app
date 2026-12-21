// ============================================================
//  Z1 · LOT N3 (13.12.2026) — audit app-BUSINESS-1213, MOYEN « 1→2 LV / fonction » : DES HEURES SANS POSITION AU LV.
//
//  Clé business:stunden_ohne_lv_position_1213 (AUS par défaut). PUR : `heute` = « AAAA-MM-JJ » (Berlin) passé.
//  Constat : les heures faites sur une fonction sans position au LV ne se voyaient que dans l'écran Projekte (« Ohne
//  LV-Position » / Nachtrag-Kandidat « Funktion außerhalb des Solls ») ; aucune règle ne prévenait le Projektmanager.
//  Ici : pour chaque projet actif, les candidats `funktion_fremd` que l'écran calcule déjà (nachtragKandidaten — même
//  règle : Soll LV-Gruppen si la clé de la grille est AN, sinon un Soll saisi et cette fonction sans Soll), un fait par
//  (projet, fonction), AVEC les heures. Le fait se ferme quand un Nachtrag porte la ref (ff:<code>) ou quand un Soll est
//  saisi pour la fonction. Aucun montant dans le texte (le prix reste à l'écran Projekte). Aucune paie lue.
// ============================================================
import { projektIst, nachtragKandidaten, zahlDe } from "./logic.js";
import { fnLabel } from "./sollLvGruppen1212.js";

export const OHNE_LV_SCHALTER = "business:stunden_ohne_lv_position_1213";
const aktiv = (p) => p && p.id && !p.geloescht && !p.archiviert;

/** [{ id, name, baustelle, grund, stand, stunden, projektId, code }], le plus d'heures d'abord. */
export function stundenOhneLvPosition(projekte, { weeks = [], nachtraege = [], heute = null } = {}) {
  if (!Array.isArray(projekte) || !Array.isArray(weeks)) return [];
  const out = [];
  for (const p of projekte) {
    if (!aktiv(p)) continue;
    let ist;
    try { ist = projektIst({ weeks, projekt: p, katalogKunde: {}, heute }); } catch { continue; }
    let kand;
    try { kand = nachtragKandidaten({ projekt: p, ist, katalogKunde: {}, vorhandene: nachtraege }); } catch { continue; }
    for (const k of kand) {
      if (!k || k.typ !== "funktion_fremd" || !(k.menge > 0)) continue;
      const code = String(k.ref).replace(/^ff:/, "");
      const titel = String(p.titel || p.name || p.kunde || p.id).trim();
      out.push({ id: `ohne-lv:${p.id}:${code}`, name: `${titel} · Funktion ${fnLabel(code)}`, baustelle: "",
        grund: `${zahlDe(k.menge)} h geleistet — keine LV-Position (Nachtrag prüfen)`, stand: "offen",
        stunden: k.menge, projektId: p.id, code });
    }
  }
  return out.sort((a, b) => b.stunden - a.stunden || a.id.localeCompare(b.id));
}

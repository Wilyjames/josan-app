// ============================================================
//  08.11.2026 · LAUF 4 · B1-r3 — « Für dich · Offen » sur la PALETTE MA : le modèle, pur.
//  Trois sources, aucune règle recopiée (le serveur et le magasin décident) :
//   · team_fuer_dich_lesen → fuerDichAnsicht (groupes Dringend / Heute & morgen / Später, étiquette d'échéance) ;
//   · team_tausch_lesen    → tauschKarten(tauschFuerDich) (« Tausch an mich », réponse team_tausch_antworten) ;
//   · TS-02 : les Anträge Schichttausch au statut TS-1 « kollege » qui me NOMMENT (zielMitarbeiterId) —
//     même filtre que MaSonstigeAntraege (anMich), réponse par tauschKollegeAntwort.
// ============================================================
import { fuerDichAnsicht } from "../anforderungen/fuerDichAnsicht.js";
import { tauschFuerDich } from "../anforderungen/tauschRepository.js";
import { tauschKarten } from "../anforderungen/tauschAnsicht.js";

/** TS-02 : les Schichttausch-Anträge qui attendent MA réponse (TS-1, statut « kollege »). */
export function antraegeAnMich(uebersicht, meId) {
  const l = uebersicht && Array.isArray(uebersicht.antraege) ? uebersicht.antraege : [];
  if (!meId) return [];
  return l.filter((a) => a && a.typ === "tausch" && a.status === "kollege" && a.zielMitarbeiterId === meId && !a.geloescht)
    .map((a) => ({ id: a.id, von: a.name || "Ein Kollege", schicht: (a.schichtRef && a.schichtRef.label) || "", grund: a.grund || "" }));
}

/** Le tout : `null` partout (Nur-Ansicht, hors ligne) = rien n'est montré, rien n'est inventé. */
export function fuerDichOffen({ fuerDich = null, tausch = null, uebersicht = null, meId = null } = {}) {
  const ansicht = fuerDich ? fuerDichAnsicht(fuerDich) : { gruppen: [], offen: 0 };
  const t = tausch ? tauschKarten(tauschFuerDich(tausch)) : [];
  const ts1 = antraegeAnMich(uebersicht, meId);
  return { gruppen: ansicht.gruppen, tausch: t, ts1, n: ansicht.offen + t.length + ts1.length, ue: Number(ansicht.ueberfaellig) || 0 };   // mod-mateam 4 : `ue` pour la carte verte
}

// t-mateam · V-07 (Vidéo, 11.11) : la pastille « Für dich » dit le compte de l'écran dès qu'il est lu
// (seed compris : le chiffre fixe de team.png ne vaut que tant que rien n'est lu) ; avant lecture ou sur
// erreur, le chiffre d'avant (seed, sinon les Anträge ouverts) — jamais « 0 » tant que rien n'est lu.
export function fuerDichPastille({ daten = null, seed = null, offen = 0 } = {}) {
  if (daten && !daten.laedt && !daten.fehler && Number.isFinite(Number(daten.n))) return Number(daten.n);
  return seed != null ? seed : offen;
}

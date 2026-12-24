// ============================================================
//  Z1 · Q2 6.V2 (13.12.2026, clé zwilling:q2_konzept_1213) — « un document reçu se rattache à son objet et ferme la
//  demande correspondante » (Datencenter, Dateien).
//
//  Ce qui existait (nuit 21.11, verwaltung/anforderungGlocke.js) : sous DEUX clés séparées, l'enregistrement d'une pièce
//  RETIRAIT la cloche de réclamation (Verwaltung « Dokument angefordert », Datencenter « Unterlage angefordert ») — en
//  silence : ni la demande ni la pièce ne disaient au journal que l'une avait réglé l'autre.
//  Sous la clé Q2, au même endroit (`dokumentSpeichern`) et dans le même ordre :
//   · on lit les demandes ENCORE OUVERTES (les cloches des deux types) ; seules celles que la pièce règle — même homme,
//     même type, pièce neuve ou nouvelle date ; pour le Datencenter, l'entrée renouvelée ou une plus ancienne du type —
//     sont fermées (rien d'autre ne tombe) ;
//   · une ligne de Verlauf « Anforderung erfüllt » rattache la pièce à son objet : la personne (mitarbeiterId), la pièce
//     (dokumentId), les demandes fermées. Une pièce médicale ne dit ni son type ni son nom (comme `dokument_erfasst`) : le
//     nombre de demandes fermées seul, leurs ids portant le type.
//  Aucune demande ouverte = rien n'est écrit. Ne lève jamais : l'enregistrement de la pièce n'attend pas.
// ============================================================
import { erledigteAnforderung, erledigteUnterlagen, mitSammlungen } from "../../verwaltung/anforderungGlocke.js";

export const ANFORDERUNG_TYPEN = Object.freeze(["dokument_angefordert", "unterlage_angefordert"]);

/** Les ids de demande que la pièce `neu` règle (Verwaltung + Datencenter). `liste` : maDokumente AVANT l'écriture. Pur. */
export function erfuellteAnforderungIds(neu, alt = null, liste = []) {
  const v = erledigteAnforderung(neu, alt);
  return [...new Set([v, ...erledigteUnterlagen(neu, alt, liste)].filter(Boolean))];
}

/**
 * Ferme les demandes ouvertes que la pièce règle et trace le rattachement. Ne lève jamais.
 * @param {object} neu  la pièce enregistrée ; @param {object|null} alt  la version d'avant ; @param {Array} liste  maDokumente d'avant
 * @param {{ repo:{meldungenVomTyp:Function, zurueckziehenAlle:Function}, spure:Function, heikel?:boolean }} o
 * @returns {Promise<{ geschlossen:string[] }>}
 */
export async function anforderungErfuellen(neu, alt, liste, { repo, spure, heikel = false } = {}) {
  try {
    const einfach = erfuellteAnforderungIds(neu, alt, liste);
    if (!einfach.length || !repo) return { geschlossen: [] };
    const ids = await mitSammlungen(einfach, neu, liste, repo);   // une liste de pièces se ferme avec la dernière
    const offen = ((await repo.meldungenVomTyp([...ANFORDERUNG_TYPEN])) || []).filter((m) => m && ids.includes(m.id) && !m.erledigt_am);
    if (!offen.length) return { geschlossen: [] };
    const geschlossen = offen.map((m) => m.id);
    await repo.zurueckziehenAlle(geschlossen);
    if (typeof spure === "function") {
      await spure({ aktion: "anforderung_erfuellt", ref: neu.id, vorher: "angefordert", nachher: "erfüllt",
        details: { mitarbeiterId: neu.mitarbeiterId, dokumentId: neu.id,
          ...(heikel ? { medizinisch: true, anzahl: geschlossen.length } : { typId: neu.typId, anforderungen: geschlossen }) } });   // médical : l'id de demande porte le type → le nombre seul
    }
    return { geschlossen };
  } catch (e) { console.warn("[verwaltung] Anforderung erfüllt", e); return { geschlossen: [] }; }
}

// ============================================================
//  V2 · DOSSIER · LECTEUR (T-A, 16.12.2026) · lesen/unterkunft.js — LECTURE SEULE des logements DÉJÀ ENREGISTRÉS.
//  Aucune API Booking/Airbnb (CONTRAT §0) ; externeSuche (unterkunft/ukBedarf.js:110) reste éteinte ; Josan ne réserve jamais.
//  Forme native : unterkuenfte [{ id, name, betten?, plaetze?, belegungen: [{ id, maId, name, von, bis, bett, status }] }]
//  (unterkunft/logic.js:43-51 `deckt`/`belegungAm` : bornes INCLUSES, bis vide = ouvert ; repository.js:647 pose une
//  nuitée d'un jour comme von = bis = datum). Donc ici : nuitées = chaque jour de `von` à `bis` INCLUS (nuit D = Nacht(D),
//  kern/zeit.js) ; bis vide → relation ouverte. CHAQUE NUIT est une relation propre (règle 3 : une nuit ne valide pas un séjour).
//  · Belegung avec lit nommé et maId → personne → bett « <haus>#<lit> », vérifiée.
//  · Sans lit nommé → personne → haus (« kapazitaet »), pruefung « offen » : capacité ≠ affectation prouvée (R43).
//  · Sans maId → « nicht zugeordnet » (un nom ne suffit pas, R11). Statut annulé → exclu, listé (R43).
// ============================================================
import { nacht, plusTage, istIsoTag } from "../../kern/zeit.js";
import { beziehung } from "../beziehung.js";

export const QUELLE = "unterkunft";
const txt = (v) => (v == null ? "" : String(v)).trim();
const STORNO = /storn|abgesagt|annul/i;
export const MAX_NAECHTE = 400;   // garde : une belegung mal saisie ne produit pas des milliers de relations

export function unterkunftLesen(unterkuenfte, { version = null, gelesenAm = null } = {}) {
  if (unterkuenfte == null) return { quelle: QUELLE, zustand: "nicht gelesen", beziehungen: [], storniert: [], fehlendeDaten: [], nichtZugeordnet: [] };
  const beziehungen = [], storniert = [], fehlendeDaten = [], nichtZugeordnet = [];
  for (const u of Array.isArray(unterkuenfte) ? unterkuenfte : []) {
    if (!u || !txt(u.id)) continue;
    for (const b of Array.isArray(u.belegungen) ? u.belegungen : []) {
      if (!b) continue;
      if (STORNO.test(txt(b.status))) { storniert.push({ haus: txt(u.id), belegung: txt(b.id) }); continue; }
      const von = txt(b.von).slice(0, 10), bis = txt(b.bis).slice(0, 10);
      if (!istIsoTag(von) || (bis && !istIsoTag(bis))) { fehlendeDaten.push(`Zeitraum der Belegung ${txt(b.id) || "ohne Kennung"} in ${txt(u.id)}`); continue; }
      const maId = txt(b.maId);
      if (!maId) { nichtZugeordnet.push({ haus: txt(u.id), belegung: txt(b.id), fehlt: "Personalnummer", zustaendig: "Unterkunft" }); continue; }
      const bett = txt(b.bett);
      const nach = bett ? { art: "bett", id: `${txt(u.id)}#${bett}` } : { art: "haus", id: txt(u.id) };
      const typ = bett ? "schlaeft" : "kapazitaet";
      const pruefung = bett ? "geprueft" : "offen";
      const basis = { von: { art: "person", id: maId }, nach, typ, bindung: "pflicht", quelle: QUELLE, version, gelesenAm, pruefung, merkmale: { belegung: txt(b.id) } };
      if (!bis) { beziehungen.push(beziehung({ ...basis, segment: { von: nacht(von).segment.von, bis: null } })); continue; }
      if (bis < von) { fehlendeDaten.push(`Zeitraum der Belegung ${txt(b.id)} (Ende vor Beginn)`); continue; }
      let n = 0;
      for (let d = von; d <= bis && n < MAX_NAECHTE; d = plusTage(d, 1), n += 1) {
        beziehungen.push(beziehung({ ...basis, segment: nacht(d).segment, merkmale: { belegung: txt(b.id), nacht: d } }));
      }
    }
  }
  return { quelle: QUELLE, zustand: "gelesen", beziehungen, storniert, fehlendeDaten, nichtZugeordnet };
}

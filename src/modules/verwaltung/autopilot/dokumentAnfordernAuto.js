// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — VOIE A (décision DOK, 14.12) : l'étape nachweis_ablauf#1 « Dokument beim Mitarbeiter
//  anfordern » est faite par le VRAI geste, dans le navigateur, à l'endroit même où l'événement nachweis_ablauf est émis
//  (VerwaltungBereich, la même Vorschau ; n3Emittenten1213.js). Aucun second canal, aucune seconde demande :
//   · le geste est verwaltungRepository.dokumentAnfordern, celui du bouton « Dokument anfordern » — même cloche
//     (id déterministe dokument-angefordert:<ma>:<type>), même trace au Verlauf, même fermeture de l'étape (R30) ;
//   · idempotent : une demande identique déjà posée est rendue « unveraendert », sans seconde ligne de Verlauf ;
//   · une fois par (personne, type) et par session du navigateur.
//  QUAND : clé du domaine (autopilot:verw_1214 + maîtresse) ET niveau du domaine ≥ 4 (« agit seul », lecteur unique
//  d'AUTO : autopilotDarf('verw', AUTOPILOT_REGEL.ALLEIN)) ET la garde d'écriture du bouton est ouverte (useSchreibWache).
//  En dessous de 4 : rien de neuf — le bouton d'aujourd'hui reste la proposition et le « Ja ». AUS : rien n'est calculé.
//  QUOI : seulement les pièces du dossier personnel (quelle maDokument) d'une personne connue, dont le type est retrouvé
//  par le document ; jamais une Qualifikation sans type, jamais un document inconnu. Un document médical reste tu dans la
//  cloche (règle du geste : le type n'est pas nommé).
//  Aucune donnée de paie. Un échec ne remonte jamais à l'écran (le geste humain reste là).
// ============================================================
import { useEffect, useState } from "react";
import { autopilotDarf, autopilotStufe, autopilotStufenLaden, AUTOPILOT_REGEL } from "../../../lib/autopilot/autopilot.js";
import { autopilotVerwAn, VERW_DOMAENE } from "./schalter.js";

export const AUTO_AKTEUR = "automatisch";
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Le domaine agit-il seul ? (clés ET niveau ≥ 4) */
export function anfordernAutoAn() {
  try { return autopilotVerwAn() && autopilotDarf(VERW_DOMAENE, AUTOPILOT_REGEL.ALLEIN) === true; } catch { return false; }
}

/** Les demandes à faire : une par (personne, type), depuis la Vorschau et les documents du dossier personnel. */
export function anfordernKandidaten(vorschau, maDokumente) {
  const liste = vorschau && Array.isArray(vorschau.dossiers) ? vorschau.dossiers : [];
  const docs = new Map((Array.isArray(maDokumente) ? maDokumente : [])
    .filter((d) => d && txt(d.id) && !d.deletedAt).map((d) => [txt(d.id), d]));
  const gesehen = new Set();
  const out = [];
  for (const d of liste) {
    const maId = txt(d && d.person && d.person.maId);
    const st = d && d.stueck;
    if (!maId || !st || st.quelle !== "maDokument") continue;
    const doc = docs.get(txt(st.dokumentId));
    const typId = txt(doc && doc.typId);
    if (!doc || !typId || txt(doc.mitarbeiterId) !== maId) continue;
    const k = `${maId}|${typId}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    out.push({ mitarbeiterId: maId, typId, dokumentId: txt(doc.id) });
  }
  return out;
}

const gemacht = new Set();   // par session du navigateur : une tentative par (personne, type)
export function _gemachtLeeren() { gemacht.clear(); }

/** Fait les demandes dues ; rend le nombre de gestes tentés. */
export async function anfordernAusfuehren(kandidaten, anfordern) {
  let n = 0;
  for (const k of kandidaten) {
    const id = `${k.mitarbeiterId}|${k.typId}`;
    if (gemacht.has(id)) continue;
    gemacht.add(id);
    n += 1;
    try { await anfordern({ ...k, akteur: AUTO_AKTEUR, notiz: "" }); } catch { /* le bouton reste ; rien à l'écran */ }
  }
  return n;
}

// Les niveaux du lecteur unique ne sont lus nulle part au démarrage de l'app (14.12) : clés AN seulement, une lecture par
// session (autopilotStufenLaden, la porte d'AUTO). AUS : aucun appel.
let laden = null;
export function _ladenLeeren() { laden = null; }
function stufenSicher(rpc) {
  if (!autopilotVerwAn() || autopilotStufe(VERW_DOMAENE) != null) return null;
  if (!laden) laden = autopilotStufenLaden(rpc).catch(() => null);
  return laden;
}

/** Crochet de VerwaltungBereich : `wache` = la garde d'écriture du bouton (null = ouverte). AUS : rien n'est bâti. */
export function useDokumentAnfordernAuto(vorschau, vw, wache, { rpc = null } = {}) {
  const [, neu] = useState(0);
  useEffect(() => { const p = stufenSicher(rpc); if (p) p.then(() => neu((x) => x + 1)); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const an = !wache && !!vw && typeof vw.dokumentAnfordern === "function" && anfordernAutoAn();
  const liste = an ? anfordernKandidaten(vorschau, vw.maDokumente) : null;
  const sig = liste && liste.length ? JSON.stringify(liste) : "";
  useEffect(() => {
    if (sig) anfordernAusfuehren(JSON.parse(sig), (a) => vw.dokumentAnfordern(a));
  }, [sig]);   // eslint-disable-line react-hooks/exhaustive-deps
}

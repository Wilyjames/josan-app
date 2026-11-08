// ============================================================
//  EXT-28 · D2 ② (K3-D2, #20 6492572997) — LES VUES LISENT LEUR DOCUMENT PAR
//  `einDokument`, derrière read_from["kvs:dokumente"] (Standard kv).
//
//  · kv (Standard, et toute valeur inconnue) : le crochet ne fait RIEN — aucun
//    appel, `null` : la vue garde ce que l'hôte lui passe (le catalogue).
//  · dual : einDokument lit le catalogue et compare le serveur (la mesure) ;
//    la vue garde le catalogue (`vomServer` faux : la source rendue est
//    « katalog »).
//  · tables : la fiche et sa chaîne viennent du serveur (dokument_lesen /
//    dokument_kette_lesen) ; une fiche introuvable au serveur, ou une panne,
//    laisse la vue sur ce que l'hôte lui passe.
//  Relu quand `anlass` change (l'hôte passe ce qu'il a lu : une nouvelle
//  lecture du catalogue, après un geste, relit aussi la fiche). Sans React
//  Query : les vues se rendent aussi hors QueryClientProvider (bancs).
//  Deux vues imbriquées (MaDokument → DokumentAnsicht) partagent la même
//  lecture : une promesse par id, gardée tant que `anlass` est le même.
// ============================================================
import { useEffect, useState } from "react";
import { einDokument, D2_DOMAENE } from "./einDokument.js";
import { modusFuer } from "../../data/backendFlag.js";

const laufend = new Map();   // id → { anlass, p }
const fertig = new Map();    // id → la dernière lecture serveur aboutie (l'ouverture suivante la montre tout de suite, puis relit)

/** Lit (ou reprend la lecture en cours de) la fiche `id` et sa chaîne. */
export function einDokumentLaden(id, anlass = null) {
  const l = laufend.get(id);
  if (l && l.anlass === anlass) return l.p;
  const p = (async () => {
    const d = await einDokument.lesen(id);
    if (!d.da || !d.dokument) return { da: false, dokument: null, kette: [], quelle: d.quelle };
    const k = await einDokument.kette(d.dokument.wurzel || d.dokument.id);
    return { da: true, dokument: d.dokument, kette: Array.isArray(k.kette) ? k.kette : [], quelle: d.quelle };
  })();
  laufend.set(id, { anlass, p });
  p.then((s) => fertig.set(id, s), () => {});
  p.catch(() => { if (laufend.get(id) && laufend.get(id).p === p) laufend.delete(id); });
  return p;
}

/** Le mode de lecture des documents, synchrone (backendFlag) ; kv au moindre doute. */
export function einDokumentModus() {
  try { return modusFuer(D2_DOMAENE); } catch { return "kv"; }
}

/** `null` (kv, ou pas encore lu) | { da, dokument, kette, quelle }. */
export function useEinDokument(id, anlass = null) {
  const i = String(id == null ? "" : id).trim();
  const aktiv = !!i && einDokumentModus() !== "kv";
  const [stand, setStand] = useState(() => ({ id: i, s: aktiv ? fertig.get(i) || null : null }));   // la lecture est liée à SON id
  useEffect(() => {
    if (!aktiv) return undefined;
    let weg = false;
    einDokumentLaden(i, anlass).then((s) => { if (!weg) setStand({ id: i, s }); }, () => { if (!weg) setStand({ id: i, s: null }); });
    return () => { weg = true; };
  }, [aktiv, i, anlass]);
  return aktiv && stand.id === i ? stand.s : null;
}

/** Vrai quand la fiche vient du SERVEUR (tables) et y existe : la vue la prend. */
export function vomServer(stand) {
  return !!(stand && stand.da && stand.dokument && stand.quelle !== "katalog");
}

/** Banc : oublier les lectures partagées. */
export function _einDokumentVergessen() { laufend.clear(); fertig.clear(); }

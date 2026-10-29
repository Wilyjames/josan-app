// ============================================================
//  K3-SCHALTER-D2 · 29.10.2026 (#20 6500331232, EGRESS #43) — LES VUES DE
//  LISTE LISENT LES TÊTES QUAND read_from["kvs:dokumente"] = tables.
//
//  POURQUOI. LnPostfach, LnwTab, useLnDossiers, AkteAnsicht,
//  BaustellenPostfach et GlobalSearch tiraient chacune `dokumentAblage.liste()`
//  — la ligne entière `state:dokumente` (Prod ≈ 3,7 Mo) — pour n'en lire que
//  des champs de tête (zustand, vorlage, zeitraum, sids, zuErgaenzen …).
//
//  LA RÈGLE (le mode = useEinDokument.js#einDokumentModus, kv au moindre doute) :
//   · kv / dual → RIEN ne change : `DOKUMENTE_QK`, `dokumentAblage.liste()` ;
//   · tables    → `DOKUMENTE_KOEPFE_QK`, `dokumenteKoepfe()` (la porte
//     `dokumente_koepfe_stand_lesen`, une lecture partagée avec le menu par la
//     même clé de cache ; repli sur le catalogue réduit, koepfe.js).
//  Une vue qui lit le CONTENU d'une fiche (LnwTab : `tabellen`, quittance)
//  le recharge par `dokument_lesen` (einDokument.lesen), pour les seules
//  fiches qu'elle montre : `useVolleDokumente`. Les écritures restent celles
//  d'ablage.js ; `speichern` refuse une tête (kopfWache.js).
//  Bancs : src/__tests__/schalter/d2-leser-*.test.js(x)
// ============================================================
import { useEffect, useState } from "react";
import { dokumentAblage, DOKUMENTE_QK } from "./ablage.js";
import { dokumenteKoepfe, DOKUMENTE_KOEPFE_QK } from "./koepfe.js";
import { einDokument } from "./einDokument.js";
import { einDokumentModus } from "./useEinDokument.js";

/** Vrai quand les vues de liste lisent les têtes (tables seulement). */
export const koepfeAktiv = (modus = einDokumentModus()) => modus === "tables";

/** Les options de useQuery de la liste des documents d'une vue. */
export function dokumenteListeAbfrage(modus = einDokumentModus()) {
  return koepfeAktiv(modus)
    ? { queryKey: DOKUMENTE_KOEPFE_QK, queryFn: () => dokumenteKoepfe() }
    : { queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste() };
}

/** Pur : la liste où les fiches choisies sont remplacées par leur fiche
 *  complète (`lesen(id)` → { da, dokument }). Une fiche introuvable garde sa
 *  tête (la garde de speichern la protège). */
export async function volleLaden(liste, auswahl, lesen = (id) => einDokument.lesen(id)) {
  if (!Array.isArray(liste)) return liste;
  const ids = liste.filter((d) => d && auswahl(d)).map((d) => d.id);
  const voll = new Map();
  await Promise.all(ids.map(async (id) => {
    const r = await lesen(id);
    if (r && r.da && r.dokument) voll.set(id, r.dokument);
  }));
  return liste.map((d) => (d && voll.has(d.id) ? voll.get(d.id) : d));
}

/** Le document COMPLET d'un geste qui lit le contenu (envoi, impression, PDF) :
 *  sous tables par dokument_lesen (einDokument.lesen) — jamais la tête de la
 *  liste ; sinon pris dans la liste de la vue, comme avant. `null` si absent.
 *  (PRÜFER-20, #36 6501764298 : `sendenGeste` composait le gabarit d'une tête.) */
export async function vollesDokument(id, liste, { modus = einDokumentModus(), lesen = (i) => einDokument.lesen(i) } = {}) {
  if (koepfeAktiv(modus)) { const r = await lesen(id); return r && r.da && r.dokument ? r.dokument : null; }
  return (Array.isArray(liste) ? liste : []).find((d) => d && d.id === id) || null;
}

/** kv / dual : `liste` telle quelle. tables : `null` (pas encore lu) jusqu'à
 *  ce que les fiches choisies soient chargées complètes, puis la liste. */
export function useVolleDokumente(liste, auswahl) {
  const aktiv = koepfeAktiv();
  const [stand, setStand] = useState({ liste: null, ergebnis: null });
  useEffect(() => {
    if (!aktiv || !Array.isArray(liste)) return undefined;
    let weg = false;
    volleLaden(liste, auswahl).then((r) => { if (!weg) setStand({ liste, ergebnis: r }); },
      () => { if (!weg) setStand({ liste, ergebnis: liste }); });
    return () => { weg = true; };
  }, [aktiv, liste, auswahl]);
  if (!aktiv || !Array.isArray(liste)) return liste;
  return stand.liste === liste ? stand.ergebnis : null;
}

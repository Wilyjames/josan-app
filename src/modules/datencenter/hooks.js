// ============================================================
//  Hook DATENCENTER — agrège les documents de tous les domaines et applique
//  le tri choisi (persisté). Aucune écriture métier.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { aufSchreiben } from "../../lib/storage.js";
import { datencenterRepository, DATENCENTER_QK } from "./repository.js";
import { sammleDokumente, sortiereDokumente, filtereDokumente, zaehleNachKategorie, wendeOverlayAn } from "./logic.js";

const QUELLEN_QK = ["datencenter", "quellen"];

/** Clés KV dont dépend le centre — une écriture sur l'une d'elles (ici OU
 *  chez un collègue, via le temps réel) doit rafraîchir la liste. */
const QUELL_KEYS = ["state:ln", "state:fuelreq", "state:fuhrpark", "state:verwaltung"];

/** Wortlaut 24.07 (20) : « le datencenter devrait être DYNAMIQUE et SYNCHRONE
 *  avec toute l'application ». Deux canaux, car une modification peut venir
 *  de CE navigateur (invalidation TanStack du domaine) ou d'un AUTRE
 *  utilisateur (temps réel sur app_state). */
function useQuellenSynchron() {
  useEffect(() => {
    const neuLaden = () => {
      try { queryClient.invalidateQueries({ queryKey: QUELLEN_QK }); } catch { /* hors React */ }
    };
    // (a) Écritures LOCALES : on écoute sSet lui-même — le point de passage
    //     unique de toute écriture. Se fier à l'invalidation de chaque module
    //     ne marchait pas : plusieurs méthodes écrivent sans invalider
    //     (p. ex. fahrzeugDokumentAnlegen) et le centre restait figé.
    const abCache = aufSchreiben((key) => { if (QUELL_KEYS.includes(key)) neuLaden(); });
    // (b) Écritures d'un AUTRE navigateur : temps réel sur les clés sources.
    let abRt = null;
    try {
      if (typeof window !== "undefined" && window.storage && window.storage.subscribe) {
        abRt = window.storage.subscribe((ch) => {
          const key = ch && ch.key;
          if (!key || QUELL_KEYS.includes(key)) neuLaden(); // pas de clé = rechargement global
        });
      }
    } catch { /* pas de temps réel (mode local/démo) */ }
    return () => {
      try { abCache && abCache(); } catch { /* déjà libéré */ }
      try { abRt && abRt(); } catch { /* déjà libéré */ }
    };
  }, []);
}

export function useDatencenter(weeks) {
  useQuellenSynchron();
  const einstQ = useQuery({ queryKey: DATENCENTER_QK, queryFn: () => datencenterRepository.einstellungen() });
  const quellenQ = useQuery({ queryKey: QUELLEN_QK, queryFn: () => datencenterRepository.quellen() });
  const [suche, setSuche] = useState("");
  const [kategorie, setKategorie] = useState(null);

  // Objet stable : recréé à chaque rendu, il ferait retourner tous les useMemo
  // qui en dépendent (tri, filtre) — donc une liste « qui bouge » à l'écran.
  const einst = useMemo(
    () => einstQ.data || { sortFeld: "datum", sortRichtung: "desc", kategorien: null },
    [einstQ.data]
  );
  const [papierkorb, setPapierkorb] = useState(false);
  const roh = useMemo(
    () => sammleDokumente({ weeks: weeks || [], ...(quellenQ.data || {}) }),
    [weeks, quellenQ.data]
  );
  // Couche document : renommage / re-classement / retrait — sans toucher au métier.
  const alle = useMemo(
    () => wendeOverlayAn(roh, einst.dokumente || {}, { papierkorb }),
    [roh, einst.dokumente, papierkorb]
  );
  const imPapierkorb = useMemo(
    () => wendeOverlayAn(roh, einst.dokumente || {}, { papierkorb: true }).length,
    [roh, einst.dokumente]
  );
  const zaehler = useMemo(() => zaehleNachKategorie(alle), [alle]);
  const sichtbar = useMemo(() => sortiereDokumente(
    filtereDokumente(alle, { suche, kategorie }),
    { feld: einst.sortFeld, richtung: einst.sortRichtung, kategorien: einst.kategorien }
  ), [alle, suche, kategorie, einst]);

  return {
    laedt: einstQ.isLoading || quellenQ.isLoading,
    alle, sichtbar, zaehler, papierkorb, setPapierkorb, imPapierkorb,
    dokumentSetzen: (id, patch, akteur) => datencenterRepository.dokumentSetzen(id, patch, akteur),
    suche, setSuche, kategorie, setKategorie,
    einst,
    sortSetzen: (feld, richtung) => datencenterRepository.einstellungenSpeichern({ sortFeld: feld, sortRichtung: richtung }),
    kategorienSetzen: (ids) => datencenterRepository.einstellungenSpeichern({ kategorien: ids }),
    refresh: () => { einstQ.refetch(); quellenQ.refetch(); },
  };
}

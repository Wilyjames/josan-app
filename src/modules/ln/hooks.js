// ============================================================
//  Hook Leistungsnachweis (Sakra) — TanStack Query autour du
//  repository. Lecture live de state:ln + actions einreichen/
//  entfernen. `onSync` (optionnel) est rappelé après chaque écriture
//  pour que l'état React legacy (lnState) relise state:ln — la clé v1
//  garde ainsi UN seul contenu, partagé par la vue v1 et le module.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { prepFile, saveFile } from "../../lib/files.js";
import { uid } from "../../lib/format.js";
import { lnRepository } from "./repository.js";
import { lnEintraege, lnBilanz, istSakra } from "./logic.js";

export function useSakraLn(data, name, { onSync } = {}) {
  const q = useQuery({
    queryKey: ["ln", "state"],
    queryFn: () => lnRepository.list(),
  });
  const lnState = q.data || {};

  const onSyncRef = useRef(onSync);
  useEffect(() => { onSyncRef.current = onSync; });

  const eintraege = useMemo(
    () => lnEintraege(data, name, lnState),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, name, q.data]
  );

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["ln", "state"] });

    /** Dépôt/correction d'un LN : compresse le fichier, l'archive, écrit le rec
     *  v1 'hochgeladen'. Aligné 1:1 sur le upLn de la vue MA legacy. */
    const einreichen = async (eintrag, file) => {
      const pf = await prepFile(file, 1600);
      const fileId = uid();
      await saveFile(fileId, pf);
      await lnRepository.einreichen({
        key: eintrag.key, fileId, fname: pf.name, wer: name, lnId: eintrag.lnId || null,
      });
      if (onSyncRef.current) await onSyncRef.current();
      refresh();
      return pf;
    };

    const entfernen = async (eintrag) => {
      const r = await lnRepository.entfernen({ key: eintrag.key });
      if (onSyncRef.current) await onSyncRef.current();
      refresh();
      return r;
    };

    return {
      laedt: q.isLoading,
      eintraege,
      bilanz: lnBilanz(eintraege),
      eligible: istSakra(data, name),
      einreichen, entfernen, refresh,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.isLoading, eintraege, data, name]);
}

// ============================================================
//  AUD-D15-003 (04.11.2026) — LES SOURCES QM DE LA FILE (lib/smart/qmQuellen.js).
//  `aktiv` = le profil lit une de ces règles (brauchtQuelle) : sinon rien n'est
//  lu et les clés restent absentes. Les têtes des documents passent par la
//  MÊME requête que le Postfach LN du menu (DOKUMENTE_KOEPFE_QK) : un profil qui
//  les lit déjà ne paie rien de plus.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DOKUMENTE_KOEPFE_QK, dokumenteKoepfe } from "../lib/dokument/koepfe.js";
import { einweisungFehltZahl, kontrolleOffenZahl } from "../lib/smart/qmQuellen.js";

export function useQmQuellen({ week, aktivEinweisung = false, aktivKontrolle = false, jetzt = null } = {}) {
  const q = useQuery({ queryKey: DOKUMENTE_KOEPFE_QK, queryFn: () => dokumenteKoepfe(), enabled: !!aktivKontrolle });
  const tag = jetzt ? String(jetzt).slice(0, 10) : "";
  return useMemo(() => {
    const aus = {};
    if (aktivEinweisung) aus.einweisungFehlt = einweisungFehltZahl(week, jetzt);
    if (aktivKontrolle) aus.kontrolleOffen = q.isSuccess && Array.isArray(q.data) ? kontrolleOffenZahl(q.data, jetzt) : undefined;
    return aus;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week, aktivEinweisung, aktivKontrolle, q.isSuccess, q.data, tag]);
}

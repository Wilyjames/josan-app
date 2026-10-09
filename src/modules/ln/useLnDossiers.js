// 09.10.2026 · Wortlaut 526 — la lecture commune du haut du LN-Management et
// du pied de chaque Kasten : la même que celle du Postfach (`postfachLesen`),
// sans le flux classique. `lesung` vaut `null` tant que la lecture n'a pas eu
// lieu ; `fehler` porte le motif d'un refus. Un fichier à lui : un module de
// composants n'exporte que des composants (rafraîchissement à chaud).
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { dokumentAblage, DOKUMENTE_QK } from "../../lib/dokument/ablage.js";
import { postfachLesen } from "./postfach.js";
import { kaestenAusWochen } from "./postfachAdapter.js";

export function useLnDossiers(weeks) {
  const q = useQuery({ queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste() });
  const lesung = useMemo(() => (q.data === undefined ? null
    : postfachLesen({ dokumente: q.data || [], klassisch: null, kaesten: kaestenAusWochen(weeks) })),
  [q.data, weeks]);
  return { lesung, fehler: q.error ? String(q.error.message || q.error) : "" };
}

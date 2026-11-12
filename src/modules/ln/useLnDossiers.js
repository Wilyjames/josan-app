// 09.10.2026 · Wortlaut 526 — la lecture commune du haut du LN-Management et
// du pied de chaque Kasten : la même que celle du Postfach (`postfachLesen`).
// `lesung` vaut `null` tant que la lecture n'a pas eu lieu ; `fehler` porte le
// motif d'un refus. Un fichier à lui : un module de composants n'exporte que
// des composants (rafraîchissement à chaud).
//
// 17.10.2026, le propriétaire : « le Leistungsnachweis a 2 possibilités — un qu'on
// peut signer sur papier, et un qu'on peut vorbereiten sur l'app et signer
// digitalement … ce qui compte c'est le LN zugeordnet par le LN-Manager ».
// Cette lecture passait `klassisch: null` (« sans le flux classique ») : le
// pied du Kasten ne montrait que la forme document (vorbereitet, signée
// digitalement ou scan rattaché) et IGNORAIT les LN papier que le manager
// zuordnet dans `state:ln`. Les deux formes se lisent désormais, comme au
// Postfach ; trois états partout, `null` tant qu'une source n'est pas lue.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { dokumenteListeAbfrage } from "../../lib/dokument/listenLeser.js";   // K3-SCHALTER-D2 : têtes sous tables
import { lnRepository } from "./repository.js";
import { postfachLesen } from "./postfach.js";
import { kaestenAusWochen } from "./postfachAdapter.js";

export function useLnDossiers(weeks) {
  const q = useQuery(dokumenteListeAbfrage());
  const lnQ = useQuery({ queryKey: ["ln", "state"], queryFn: () => lnRepository.list() });
  const kaesten = useMemo(() => kaestenAusWochen(weeks), [weeks]);
  const lesung = useMemo(() => (q.data === undefined || lnQ.data === undefined ? null
    : postfachLesen({ dokumente: q.data || [], klassisch: lnQ.data || {}, kaesten, weeks })),
  [q.data, lnQ.data, kaesten, weeks]);
  const fehler = q.error ? String(q.error.message || q.error)
    : lnQ.error ? String(lnQ.error.message || lnQ.error) : "";
  return { lesung, fehler, kaesten };
}

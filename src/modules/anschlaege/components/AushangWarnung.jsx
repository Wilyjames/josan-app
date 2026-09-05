// ============================================================
//  AushangWarnung — LE BANDEAU DU WOCHENPLAN : « il n'a pas signé l'avis ».
//  05.09.2026, S62.
//
//  CE QUE LE CAHIER DEMANDE, MOT POUR MOT (SZENARIEN-100-TERRAIN.md l.2409) :
//  « Jörg planifie Ionuț sur P-4103 le Lu 14.09 : le Wochenplan lui rappelle
//  en bandeau “Unterweisung nicht bestätigt” — mais NE BLOQUE PAS la
//  planification. » Et la signature d'échec, juste en dessous : « le bandeau
//  du Wochenplan BLOQUE la planification (nommer n'est pas condamner) ».
//
//  IL AVERTIT, IL NE BLOQUE PAS — ET C'EST LA MOITIÉ DIFFICILE. Ce composant
//  ne rend qu'un JETON. Il ne reçoit aucun `onChange`, aucun `disabled`,
//  aucune porte : il n'a physiquement pas de quoi empêcher quoi que ce soit.
//  C'est la même doctrine que le `StellungnahmeBanner` d'à côté (« nommé ≠
//  fautif ») et que le n°54 : un écran qui SAIT le dit ; ce qu'on fait de ce
//  qu'on sait appartient à celui qui planifie.
//
//  IL NE REFAIT PAS LA RÈGLE. « Pas signé » veut dire trois choses écrites
//  ailleurs (l'avis me vise, il est en vigueur, ma signature porte sur le
//  texte d'aujourd'hui) : `offeneLesebestaetigungen` les appelle, ce
//  composant ne les recopie pas.
//
//  IL NE FAIT PAS UNE SECONDE REQUÊTE. Les deux clefs interrogées ici sont
//  celles du Schwarzes Brett (`ANSCHLAEGE_QK`, `LESUNGEN_QK`) : sur un écran
//  qui les a déjà chargées, il lit le cache ; ailleurs, il paie une lecture
//  que le Brett paierait de toute façon.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import {
  anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK,
} from "../repository.js";
import { offeneLesebestaetigungen } from "../logic.js";

export default function AushangWarnung({ personen = [], istSakra = () => false }) {
  const storeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list() });
  const lesQ = useQuery({ queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen() });
  const offen = useMemo(
    () => offeneLesebestaetigungen(storeQ.data, lesQ.data || {}, personen, { istSakra }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storeQ.data, lesQ.data, personen]
  );
  // Rien à signaler ⇒ rien à l'écran. Un jeton vert « tout le monde a signé »
  // ferait du bruit sur chaque Kasten de chaque semaine pour ne rien dire.
  if (!offen.length) return null;
  const noms = offen.map((p) => p.name).join(", ");
  return (
    <span className="wchip amber"
      title={`${tt("Betroffen")}: ${noms} — ${tt("ohne Lesebestätigung")}`}>
      📌 {tt("Lesebestätigung fehlt")} ({offen.length})
    </span>
  );
}

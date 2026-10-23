// ============================================================
//  TRAIN 5 · 23.10.2026 — LA RELANCE, VUE PAR CELUI QUI DÉCIDE.
//
//  L'ordre de Wilfrid : le QM « pointe ce qui traîne », et ce pointage
//  doit être VISIBLE par le décideur. La cloche le lui dit une fois ; la
//  carte de la demande le lui redit chaque fois qu'il l'ouvre — quand, et
//  qui. Sans cela, une relance lue puis oubliée ne laisserait aucune trace
//  là où la décision se prend.
//
//  LA RELANCE EST UN FAIT À ELLE (`state:nachfassen`, voir
//  nachfassenRepository.js) : on la LIT ici, on ne l'écrit jamais dans la
//  demande. Le crochet ne demande aucun `QueryClient` — les bancs qui
//  rendent les écrans nus (renderToStaticMarkup) restent verts, et
//  l'effet ne joue pas au rendu statique : la marque part alors vide.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { tsLabel } from "../../../lib/format.js";
import { nachfassenRepository } from "../nachfassenRepository.js";
import { nachfassRegardeVon } from "../nachfassen.js";

/** `{ refId: { ts, autor, akteurRolle } }` pour une file, ou `null` tant
 *  que rien n'est lu. `neu` relit après un geste (un compteur). */
export function useNachfassRegarde(art, neu = 0) {
  const [regarde, setRegarde] = useState(null);
  useEffect(() => {
    let lebt = true;
    nachfassenRepository.liste()
      .then((l) => { if (lebt) setRegarde(nachfassRegardeVon(l, art)); })
      .catch(() => { if (lebt) setRegarde({}); });
    return () => { lebt = false; };
  }, [art, neu]);
  return regarde;
}

/** La marque d'une relance : QUAND et QUI. Rien quand rien n'a été pointé. */
export default function NachfassMarke({ eintrag = null, anker = "nachfassen.marke" }) {
  if (!eintrag || !eintrag.ts) return null;
  return (
    <span className="wchip amber" data-anker={anker} data-nachgefasst={eintrag.ts}>
      🔔 {tt("Nachgefasst")} · {tsLabel(eintrag.ts)}{eintrag.autor ? ` · ${eintrag.autor}` : ""}
    </span>
  );
}

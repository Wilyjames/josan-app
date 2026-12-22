// C2-PLAN-QUELLEN 1222 — le crochet de lib/lesungVollstaendig1222.js : la lecture d'un écran suit l'état qui la juge (clé fix:lesung_vollstaendig_1222).
import { useEffect, useState } from "react";
import { lesungVollstaendigAn, beiNeuerWelt, weltZeichen, weltFehlt } from "./lesungVollstaendig1222.js";

/** La même lecture sous un nouvel état : un seul objet neuf par état, rien ne se recalcule deux fois. */
const NEU = new WeakMap();
function mitWelt(daten, welt) { let n = NEU.get(daten); if (!n || n.welt !== welt) { n = { ...daten, welt }; NEU.set(daten, n); } return n; }

/** `daten` : la lecture ; `neu` : la relire. L'état change → le même contenu dans un objet neuf (tout se recalcule) ; il manquait → relire. AUS : `daten`. */
export function useLesungVollstaendig(daten, neu) {
  const an = lesungVollstaendigAn();
  const [z, setZ] = useState(null);
  useEffect(() => (an ? beiNeuerWelt(setZ) : undefined), [an]);
  const fehlte = !!(an && daten && daten.weltFehlt), alt = !!(an && daten && daten.welt && !fehlte && daten.welt !== weltZeichen());
  useEffect(() => { if (fehlte && !weltFehlt().length) neu(); }, [fehlte, z, daten]);   // eslint-disable-line react-hooks/exhaustive-deps
  return alt ? mitWelt(daten, weltZeichen()) : daten;
}

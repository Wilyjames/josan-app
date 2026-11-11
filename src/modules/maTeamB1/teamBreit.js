// rev-mateam (N1, reste de l'audit) : la borne bureau de Team (liste | volet). UNE requête matchMedia par montage —
// avant, TeamMaB1 créait un MediaQueryList neuf à chaque rendu, et l'effet (deps [mq]) se réabonnait à chaque rendu.
import { useEffect, useState } from "react";

export function useBreit(abfrage) {
  const [mq] = useState(() => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(abfrage) : null));
  const [b, setB] = useState(() => !!(mq && mq.matches));
  useEffect(() => { if (!mq) return undefined; const f = (e) => setB(e.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [mq]);
  return b;
}

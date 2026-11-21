// ============================================================
//  M8.material · nuit 21.11.2026 (n°147, repris de lnw — M6 ojns ; constat gi8f) — L'ANCIEN MaChat (repli
//  `ma.team = alt`, App.jsx) SOLDE AUSSI « Neue Mitteilung » QUAND LE FIL EST LU.
//
//  Le fil Dispo du nouveau Team (DispoFaden.jsx) solde, sous team:dispofaden_glocke_gelesen_1121, la cloche
//  `mitteilung:<msgId>:ma:<maId>` de chaque message lu (n°36). L'ancien MaChat pose la quittance (`rm:true`)
//  et laissait la cloche non lue dans « Für dich ».
//
//  Sous la clé NEUVE `team:machat_glocke_gelesen_1121` ("an" seul allume) : quand le segment « Dispo » est
//  ouvert et que la quittance vaut (mêmes conditions : quittiert, jamais en Nur-Ansicht), les cloches non
//  lues des messages Dispo du fil sont marquées lues — MÊMES règles que le nouveau fil (`fadenGlockenOffen`,
//  `glockenLesen` de dispoFaden.js), en TÂCHE DE FOND (règle du train n°1 : le fil n'attend jamais la cloche),
//  une fois par cloche et par montage. La cloche de la maison se relit ensuite.
//  Clé éteinte (ou illisible) : l'effet ne fait rien — aucune lecture, aucun abonnement, le rendu d'hier.
//  Fiche : docs/schalter/team-machat-glocke-gelesen-1121.md. Banc : src/__tests__/m8-nuit-1121/machat-glocke-gelesen.test.jsx.
// ============================================================
import { useEffect, useRef } from "react";
import { schalterAn } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository, notifKey } from "../notifications/repository.js";
import { fadenGlockenOffen, glockenLesen } from "./dispoFaden.js";

export const MACHAT_GLOCKE_SCHALTER = "team:machat_glocke_gelesen_1121";

export function maChatGlockeAn() {
  try { return schalterAn(MACHAT_GLOCKE_SCHALTER) === true; } catch { return false; }
}

/** Lit la cloche du Mitarbeiter et marque lues celles des messages Dispo du fil. Rend le nombre de cloches
 *  envoyées en lecture ; ne jette jamais. Clé éteinte : 0, sans rien lire. */
export async function maChatGlockenLesen({ maId, quittiert, nurLesen = false, msgs, versucht = null, repo = notificationsRepository, qc = queryClient } = {}) {
  if (!maChatGlockeAn() || !maId || !quittiert || nurLesen) return 0;
  const who = { art: "ma", id: maId };
  let liste;
  try { liste = await repo.list(who); } catch { return 0; }
  const ids = fadenGlockenOffen({ an: true, quittiert, nurLesen, maId, msgs, liste: Array.isArray(liste) ? liste : [] });
  return glockenLesen(ids, (id) => Promise.resolve(repo.markGelesen(who, id)).finally(() => {
    try { if (qc && typeof qc.invalidateQueries === "function") void Promise.resolve(qc.invalidateQueries({ queryKey: ["notifications", notifKey(who)] })).catch(() => {}); } catch { /* la cloche se relira d'elle-même */ }
  }), versucht);
}

/** Le crochet de MaChat : segment « Dispo » ouvert → les cloches des messages lus tombent (tâche de fond). */
export function useMaChatGlocke({ me, quittiert, nurLesen = false, msgs, seg }) {
  const versucht = useRef(null);
  const maId = me && me.id;
  const n = (msgs || []).length;
  useEffect(() => {
    if (seg !== "dispo" || !maId || !maChatGlockeAn()) return;
    if (!versucht.current) versucht.current = new Set();
    void maChatGlockenLesen({ maId, quittiert, nurLesen, msgs, versucht: versucht.current }).catch(() => {});
  }, [seg, maId, n, quittiert, nurLesen]);   // eslint-disable-line react-hooks/exhaustive-deps
}

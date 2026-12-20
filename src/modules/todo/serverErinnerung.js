// ============================================================
//  M13 · 05.12.2026 — « DOUBLE CLOCHE » DES RAPPELS D'ÉCHÉANCE (décision M3, option A ; règle (a) seule).
//
//  MESURÉ EN PROD (lecture seule M3, 05.12 08:00Z) : depuis minuit UTC, 8 tâches ont sonné
//  côté client (`aufgabe:<id>:erinnerung`, ce module, allumé par todo:frist_erinnerung à 07:49Z)
//  ET côté serveur (`auto-taeglich:<jour>:todo:<id>`, T44 notify_auto_taeglich, cron 06:41 UTC,
//  notify:auto_taeglich = an) : les MÊMES 8, au même porteur, avec le même texte — 8 doublons sur 8.
//  Le serveur ne dédoublonne que dans un sens (il se tait si le client a sonné AVANT lui) ; le
//  client ne regardait que son propre registre.
//
//  LA RÈGLE (client seulement ; ni SQL, ni edge, ni nouvelle clé) — quand notify:auto_taeglich est
//  « an », le client se tait SUR PREUVE, et seulement sur preuve : une cloche
//  `auto-taeglich:<jour de Berlin>:todo:<id>`, non retirée, est déjà dans le flux de cloches chargé
//  côté client. Pas de flux chargé, pas de cloche serveur pour cette tâche, ou cloche d'un autre jour
//  de Berlin : la tâche sonne, exactement comme avant.
//
//  RELECTURE M3 (05.12 08:46Z) : une première version se taisait aussi D'APRÈS L'HEURE (« le serveur a
//  dû la voir à 06:41 UTC »), sans preuve. Elle perdait des rappels en silence — cron en retard ou
//  absent, destinataire qui diverge entre serveur et client, tâche saisie hors ligne avant 06:41 et
//  synchronisée après, carte des clés périmée. Un rappel perdu est pire qu'un rappel en double : cette
//  règle est retirée. Le doublon résiduel (cloche serveur absente du cache local, p. ex. un
//  dispo:<rôle> lu par une autre personne) est accepté par M3.
//  notify:auto_taeglich AUS : rien ne change du tout (le client est le seul à sonner).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { berlinTag } from "../../lib/dates.js";

export const SERVER_ERINNERUNG_SCHALTER = "notify:auto_taeglich";

/** Le serveur sonne-t-il les rappels d'échéance ? `an` force la valeur (bancs). */
export function serverErinnertAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(SERVER_ERINNERUNG_SCHALTER) === true; } catch { return false; }
}

/** Les tâches qui ont déjà une cloche serveur pour le JOUR DE BERLIN de `now`, lues dans le flux de
 *  cloches CHARGÉ (cache react-query `["notifications", …]`) — aucune requête de plus. */
export function serverGlockenHeute(now = new Date(), { listen = null } = {}) {
  const tag = berlinTag(now instanceof Date ? now : new Date(now));
  const ids = new Set();
  if (!tag) return ids;
  const re = new RegExp("^auto-taeglich:" + tag + ":todo:(.+)$");
  let quellen = listen;
  if (!quellen) {
    try { quellen = queryClient.getQueriesData({ queryKey: ["notifications"] }).map(([, d]) => d); } catch { quellen = []; }
  }
  for (const l of quellen || []) {
    const zeilen = Array.isArray(l) ? l : (l && Array.isArray(l.liste) ? l.liste : []);
    for (const n of zeilen) {
      const m = re.exec(String((n && (n.quelle_id || n.id)) || ""));
      if (m && !(n && n.zurueckgezogen_am)) ids.add(m[1]);
    }
  }
  return ids;
}

/** Le filtre : retire les rappels dont la cloche serveur du jour est DÉJÀ dans le flux chargé.
 *  `_todos` reste dans la signature (appels de repository.js inchangés, lignes citées). */
export function ohneServerDoppel(neue, _todos, now = new Date(), { an, listen } = {}) {
  if (!serverErinnertAn({ an })) return neue;
  const schon = serverGlockenHeute(now, { listen });
  if (!schon.size) return neue;
  return neue.filter((n) => !schon.has(String(n.aufgabeId)));
}

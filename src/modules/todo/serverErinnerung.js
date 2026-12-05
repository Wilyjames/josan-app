// ============================================================
//  M13 · 05.12.2026 — « DOUBLE CLOCHE » DES RAPPELS D'ÉCHÉANCE (décision M3, option A).
//
//  MESURÉ EN PROD (lecture seule M3, 05.12 08:00Z) : depuis minuit UTC, 8 tâches ont sonné
//  côté client (`aufgabe:<id>:erinnerung`, ce module, allumé par todo:frist_erinnerung à 07:49Z)
//  ET côté serveur (`auto-taeglich:<jour>:todo:<id>`, T44 notify_auto_taeglich, cron 06:41 UTC,
//  notify:auto_taeglich = an) : les MÊMES 8, au même porteur, avec le même texte — 8 doublons sur 8.
//  Le serveur ne dédoublonne que dans un sens (il se tait si le client a sonné AVANT lui) ; le
//  client ne regardait que son propre registre.
//
//  LA RÈGLE (client seulement ; ni SQL, ni edge, ni nouvelle clé) — quand notify:auto_taeglich est
//  « an » :
//   ① le client ne sonne une tâche que si elle est devenue échue APRÈS le passage du serveur du jour
//     (créée ou modifiée après 06:41 UTC) — ce que le serveur a vu, il l'a sonné ;
//   ② et jamais une tâche pour laquelle une cloche `auto-taeglich:<jour>:todo:<id>` est déjà dans le
//     flux de cloches chargé côté client (les deux sens du dédoublonnement).
//  Avant le passage du serveur, rien ne change : le client sonne, et le serveur se tait ensuite
//  (son propre contrôle `schon_heute`, migration 20261112402130 l.144-150).
//  notify:auto_taeglich AUS : rien ne change du tout (le client est le seul à sonner).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { berlinTag } from "../../lib/dates.js";

export const SERVER_ERINNERUNG_SCHALTER = "notify:auto_taeglich";
/** L'heure du cron « notify-auto-taeglich » (T44) : 06:41 UTC, chaque jour. */
export const SERVER_LAUF_UTC = Object.freeze({ h: 6, m: 41 });

/** Le serveur sonne-t-il les rappels d'échéance ? `an` force la valeur (bancs). */
export function serverErinnertAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(SERVER_ERINNERUNG_SCHALTER) === true; } catch { return false; }
}

/** L'instant du passage serveur du jour UTC de `now`. */
export function serverLaufVon(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), SERVER_LAUF_UTC.h, SERVER_LAUF_UTC.m));
}

/** Le serveur a-t-il déjà vu cette tâche aujourd'hui ? Oui si son passage est fait et que la tâche
 *  n'a pas bougé depuis (créée et modifiée avant). Sans horodatage lisible : oui (le serveur la porte). */
export function vomServerGesehen(t, now = new Date()) {
  const lauf = serverLaufVon(now);
  if ((now instanceof Date ? now : new Date(now)) < lauf) return false;
  const zeiten = [t && t.createdAt, t && t.updatedAt].map((x) => Date.parse(x)).filter((x) => !Number.isNaN(x));
  if (!zeiten.length) return true;
  return Math.max(...zeiten) <= lauf.getTime();
}

/** Les tâches qui ont déjà une cloche serveur aujourd'hui, lues dans le flux de cloches CHARGÉ
 *  (cache react-query `["notifications", …]`) — aucune requête de plus. */
export function serverGlockenHeute(now = new Date(), { listen = null } = {}) {
  const tag = berlinTag((now instanceof Date ? now : new Date(now)).toISOString());
  const re = new RegExp("^auto-taeglich:" + tag + ":todo:(.+)$");
  const ids = new Set();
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

/** Le filtre : garde les rappels que le serveur n'a PAS déjà sonnés. `todos` : la source des
 *  rappels (pour lire createdAt / updatedAt). Serveur AUS : la liste telle quelle. */
export function ohneServerDoppel(neue, todos, now = new Date(), { an, listen } = {}) {
  if (!serverErinnertAn({ an })) return neue;
  const schon = serverGlockenHeute(now, { listen });
  const je = new Map((todos || []).map((t) => [String(t && t.id), t]));
  return neue.filter((n) => !schon.has(String(n.aufgabeId)) && !vomServerGesehen(je.get(String(n.aufgabeId)), now));
}

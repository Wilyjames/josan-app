// ============================================================
//  25.12.2026 — ordre du Chef : « aucune fonction sans écran ». « Plan senden » REMPLACE le plan non lu au lieu d'empiler
//  (lib/planMitteilung.js, 06.11.). Clé planung:plan_ersetzt_ungelesen_1225, AUS par défaut.
//
//  Le 06.11. le branchement est tombé pour UNE raison : l'archive des messages remplacés voulait une clé neuve
//  (state:msgs_archiv), que le verrou des droits refuse à un profil Dispo (Revert 2af9051c6c6). Ici aucune clé neuve :
//  le message remplacé reste DANS le nouveau, sous `vorher` ({ id, ts, text }), même magasin, mêmes droits, même ligne.
//  Rien n'est perdu ; le bureau le relit sous le message (modules/mitteilungen/components/PlanVorher.jsx).
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { planMitteilungenEinfuegen } from "./planMitteilung.js";

export const PLAN_ERSETZT = "planung:plan_ersetzt_ungelesen_1225";
export const planErsetztAn = () => { try { return schalterAn(PLAN_ERSETZT) === true; } catch { return false; } };

/** La marque de semaine d'un envoi ; AUS : rien, le message d'hier à l'octet. */
export const planMarke = (week) => (planErsetztAn() && week && week.tag ? { planTag: String(week.tag) } : {});

/** `liste` : le résultat de l'envoi (l'ancien + le nouveau). AN : un plan du même homme et de la même semaine, pas encore lu, passe dans `vorher` du nouveau. */
export function planErsetzen(liste, add) {
  if (!planErsetztAn() || !Array.isArray(liste)) return liste;
  const neuIds = new Set((add || []).filter((a) => a && a.planTag).map((a) => a.id)), neu = liste.filter((m) => m && neuIds.has(m.id));
  if (!neu.length) return liste;
  const { liste: rest, ersetzt } = planMitteilungenEinfuegen(liste.filter((m) => !m || !neuIds.has(m.id)), neu);
  if (!ersetzt.length) return liste;
  const wem = (m) => `${m.maId}|${m.planTag}`, je = new Map();
  for (const e of ersetzt) je.set(wem(e), [...(je.get(wem(e)) || []), ...planVorher(e), { id: e.id, ts: e.ts, text: e.text }]);
  return rest.map((m) => (m && neuIds.has(m.id) && je.has(wem(m)) ? { ...m, vorher: je.get(wem(m)) } : m));
}

/** Les plans que ce message a remplacés, le plus ancien d'abord. */
export const planVorher = (m) => (m && Array.isArray(m.vorher) ? m.vorher.filter((x) => x && x.text) : []);

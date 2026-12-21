// ============================================================
//  M3 vague 4 · G4 point 8 (30.11.2026) — la quittance de lecture AUTOMATIQUE (ouvrir un fil le lit) ne boucle plus
//  hors ligne. La couche G2 de setMsgs (App.jsx) montre la liste lue tout de suite, puis, refusée (hors ligne,
//  collision perdue), REMET la liste d'avant et rend false : l'effet de lecture revoyait alors des non-lus et
//  réécrivait — sans fin (MaFaden, DispoFaden, MsgsView). Sous read_from["komm:quittung_einmal_1130"] = "an" :
//  une quittance par état (le fil + les messages qu'elle change) ; refusée, elle n'est pas rejouée tant que ni le
//  fil ni ses non-lus ne changent (un message neuf, un autre fil, la réouverture du fil la relancent). AUS : comme avant.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const QUITTUNG_EINMAL_SCHALTER = "komm:quittung_einmal_1130";

/** L'état d'une quittance : le fil et les ids des messages qu'elle change vraiment (contenu, pas identité). */
export function quittungsSchluessel(kontext, alt, neu) {
  const a = Array.isArray(alt) ? alt : [], n = Array.isArray(neu) ? neu : [];
  const ids = [];
  for (let i = 0; i < n.length; i++) if (n[i] !== a[i] && JSON.stringify(n[i]) !== JSON.stringify(a[i])) ids.push(String(n[i] && n[i].id));
  return String(kontext) + "|" + ids.sort().join(",");
}

/**
 * ref : un useRef(null) du composant ; kontext : le fil ; alt/neu : la liste vue, sans et avec la quittance ;
 * schreiben : l'appel à setMsgs. Rend ce que rend schreiben, ou false quand la même quittance a déjà été refusée.
 */
export function quittungAuto(ref, kontext, alt, neu, schreiben) {
  if (!schalterAn(QUITTUNG_EINMAL_SCHALTER)) return schreiben();
  const k = quittungsSchluessel(kontext, alt, neu);
  if (ref.current === k) return false;
  ref.current = k;
  const r = schreiben();
  Promise.resolve(r).then((ok) => { if (ok !== false && ref.current === k) ref.current = null; }, () => {});
  return r;
}
